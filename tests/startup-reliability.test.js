const assert = require('assert');
const fs = require('fs');
const path = require('path');

function stripJsAndKotlinComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

function runStartupReliabilityTests() {
  console.log('--- Testing Deja v1.9.1 Startup Reliability & Dual-Platform Release Regression Suite ---');

  const rootDir = path.join(__dirname, '..');

  // 1. No render-blocking external <link rel="stylesheet" href="http..."> in src/renderer/*.html
  const rendererDir = path.join(rootDir, 'src/renderer');
  const rendererHtmlFiles = fs.readdirSync(rendererDir).filter(f => f.toLowerCase().endsWith('.html'));
  assert.ok(rendererHtmlFiles.length > 0, 'src/renderer/ must contain HTML files');
  for (const file of rendererHtmlFiles) {
    const htmlRaw = fs.readFileSync(path.join(rendererDir, file), 'utf8');
    const htmlNoCommentsOrScripts = htmlRaw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '');
    const linkTags = htmlNoCommentsOrScripts.match(/<link\b[^>]*>/gi) || [];
    for (const tag of linkTags) {
      const isStylesheet = /\brel\s*=\s*["']?stylesheet["']?/i.test(tag);
      const isExternalHref = /\bhref\s*=\s*["']?(?:https?:)?\/\//i.test(tag);
      const isNonBlockingMedia = /\bmedia\s*=\s*["']print["']/i.test(tag) || /\bdisabled\b/i.test(tag);
      assert.ok(
        !(isStylesheet && isExternalHref && !isNonBlockingMedia),
        `src/renderer/${file} must NOT include render-blocking external stylesheet link: ${tag}`
      );
    }
  }
  console.log(`  ✓ Verified ${rendererHtmlFiles.length} renderer HTML file(s) have zero render-blocking external stylesheets.`);

  // 2. No unconditional --enable-zero-copy / --enable-gpu-rasterization in src/main/main.js
  const mainJsPath = path.join(rootDir, 'src/main/main.js');
  const mainJsRaw = fs.readFileSync(mainJsPath, 'utf8');
  const mainJs = stripJsAndKotlinComments(mainJsRaw);
  assert.ok(
    !/appendSwitch\s*\(\s*['"]enable-zero-copy['"]/i.test(mainJs),
    'src/main/main.js must NOT unconditionally append --enable-zero-copy'
  );
  assert.ok(
    !/appendSwitch\s*\(\s*['"]enable-gpu-rasterization['"]/i.test(mainJs),
    'src/main/main.js must NOT unconditionally append --enable-gpu-rasterization'
  );
  assert.ok(
    !/CanvasOopRasterization/i.test(mainJs),
    'src/main/main.js must NOT unconditionally force CanvasOopRasterization'
  );
  assert.ok(
    mainJs.includes('child-process-gone') && mainJs.includes('render-process-gone'),
    'src/main/main.js must handle GPU/renderer crashes via child-process-gone and render-process-gone'
  );
  console.log('  ✓ Verified main.js removes unsafe GPU flags and wires GPU/renderer crash recovery.');

  // 3. src/preload/preload.js guards apple-theme.css / YouTube observer away from file://
  const preloadPath = path.join(rootDir, 'src/preload/preload.js');
  const preloadJs = stripJsAndKotlinComments(fs.readFileSync(preloadPath, 'utf8'));
  const hasOriginProtocolGuard =
    /location(?:\.protocol|\.hostname|\.href)?/i.test(preloadJs) &&
    (/file:/i.test(preloadJs) || /music\.youtube\.com|youtube\.com/i.test(preloadJs));
  assert.ok(
    hasOriginProtocolGuard,
    'src/preload/preload.js must inspect window/document location protocol or host to guard away from file://'
  );
  const insertCssIdx = preloadJs.indexOf('apple-theme.css');
  assert.ok(insertCssIdx > 0, 'src/preload/preload.js must still reference apple-theme.css for YouTube Music web mode');
  const preloadBeforeCss = preloadJs.slice(0, insertCssIdx);
  assert.ok(
    /location(?:\.protocol|\.hostname|\.href)?/i.test(preloadBeforeCss) &&
      (/file:/i.test(preloadBeforeCss) || /youtube\.com/i.test(preloadBeforeCss)),
    'src/preload/preload.js must guard apple-theme.css injection before reading/inserting it'
  );
  console.log('  ✓ Verified preload.js guards apple-theme.css and YouTube observer away from file://.');

  // 4. Windows 10+ installer guard in assets/installer.nsh
  const installerNshPath = path.join(rootDir, 'assets/installer.nsh');
  const installerNsh = fs.readFileSync(installerNshPath, 'utf8');
  assert.ok(
    installerNsh.includes('WinVer.nsh') && installerNsh.includes('AtLeastWin10'),
    'assets/installer.nsh must include WinVer.nsh and enforce AtLeastWin10 Windows 10/11 guard'
  );
  console.log('  ✓ Verified assets/installer.nsh enforces Windows 10/11 (AtLeastWin10) check.');

  // 5. Dual-platform version parity: package.json = 1.9.1 & app/build.gradle.kts = 38 / "1.9.1"
  const pkgJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  assert.strictEqual(pkgJson.version, '1.9.1', 'package.json version must be 1.9.1');
  const gradleKts = fs.readFileSync(path.join(rootDir, 'app/build.gradle.kts'), 'utf8');
  assert.ok(
    gradleKts.includes('versionCode = 38') && gradleKts.includes('versionName = "1.9.1"'),
    'app/build.gradle.kts must set versionCode = 38 and versionName = "1.9.1"'
  );
  assert.ok(
    !/versionCode\s*=\s*37\b/.test(gradleKts) && !/versionName\s*=\s*"1\.8\.0"/.test(gradleKts),
    'app/build.gradle.kts must not leave stale versionCode = 37 or versionName = "1.8.0"'
  );
  console.log('  ✓ Verified version parity (Windows 1.9.1, Android versionCode 38 / 1.9.1).');

  // 6. BitChordApplication.kt must NOT call backgroundInit.join() on main thread
  const appKtPath = path.join(rootDir, 'app/src/main/java/com/music/bitchord/BitChordApplication.kt');
  const appKt = stripJsAndKotlinComments(fs.readFileSync(appKtPath, 'utf8'));
  assert.ok(
    !/backgroundInit\.join\s*\(/.test(appKt),
    'BitChordApplication.kt must NOT call backgroundInit.join() on the main thread'
  );
  console.log('  ✓ Verified BitChordApplication.kt does not block main thread with backgroundInit.join().');

  // 7. RecapVisualBackdrop.kt must NOT call .recycle() on Compose bitmaps
  const backdropKtPath = path.join(rootDir, 'app/src/main/java/com/music/bitchord/ui/screens/recap/RecapVisualBackdrop.kt');
  const backdropKt = stripJsAndKotlinComments(fs.readFileSync(backdropKtPath, 'utf8'));
  assert.ok(
    !/\.recycle\s*\(\s*\)/.test(backdropKt),
    'RecapVisualBackdrop.kt must NOT manually call .recycle() on Compose bitmaps'
  );
  console.log('  ✓ Verified RecapVisualBackdrop.kt does not call .recycle() on Compose bitmaps.');

  // 8. CI workflows (.github/workflows/release.yml & android.yml) target v1.9.1 dual-platform with NO [windows-only] marker
  const releaseYml = fs.readFileSync(path.join(rootDir, '.github/workflows/release.yml'), 'utf8');
  const androidYml = fs.readFileSync(path.join(rootDir, '.github/workflows/android.yml'), 'utf8');
  const expectedTitle = 'Deja v1.9.1 — Startup Reliability & Freeze Fix (Windows & Android)';

  assert.ok(
    releaseYml.includes("default: 'v1.9.1'") &&
      releaseYml.includes("inputs.tag_name || 'v1.9.1'") &&
      releaseYml.includes(expectedTitle) &&
      releaseYml.includes('Deja.Setup.1.9.1.exe') &&
      releaseYml.includes('Deja.1.9.1.exe') &&
      releaseYml.includes('Deja.apk') &&
      releaseYml.includes('Deja-arm64-v8a.apk') &&
      releaseYml.includes('(deja://finish)'),
    'release.yml must target v1.9.1 with matching dual-platform title, assets, and deja://finish helper'
  );
  assert.ok(
    !releaseYml.includes('[windows-only]'),
    'release.yml must NOT include [windows-only] marker for dual-platform v1.9.1'
  );
  assert.ok(
    releaseYml.includes("github.ref_name == 'v1.9.0' || inputs.tag_name == 'v1.9.0'"),
    'release.yml must keep Carry Forward v1.8.0 Signed Android APKs strictly gated to v1.9.0'
  );

  assert.ok(
    androidYml.includes('RELEASE_TAG="v1.9.1"') &&
      androidYml.includes(`RELEASE_TITLE="${expectedTitle}"`) &&
      androidYml.includes('Deja.Setup.1.9.1.exe') &&
      androidYml.includes('Deja.1.9.1.exe') &&
      androidYml.includes('Deja.apk') &&
      androidYml.includes('Deja-arm64-v8a.apk') &&
      androidYml.includes('(deja://finish)'),
    'android.yml must target v1.9.1 with matching dual-platform title, release notes, and APK assets'
  );
  const androidReleaseSection = androidYml.slice(androidYml.indexOf('Attach APK to Latest GitHub Release'));
  assert.ok(
    !androidReleaseSection.includes('[windows-only]') && !androidReleaseSection.includes('[android-only]'),
    'android.yml v1.9.1 release notes/title must NOT include [windows-only] or [android-only] markers'
  );

  for (const [name, content] of [['release.yml', releaseYml], ['android.yml', androidYml]]) {
    assert.ok(!/\bsosu(?:music|men)?\b/i.test(content), `${name} must contain zero Sosu references`);
    assert.ok(!/\bwrapped\b/i.test(content), `${name} must contain zero Wrapped references`);
    assert.ok(!/\bechoes\b/i.test(content), `${name} must contain zero Echoes references`);
  }
  console.log('  ✓ Verified release.yml and android.yml target dual-platform v1.9.1 cleanly.');

  // 9. Website (docs/index.html) updated to v1.9.1, fixes ARM64 APK size (~35 MB, not ~53 MB), and adds First-Launch & Compatibility guidance
  const docsHtml = fs.readFileSync(path.join(rootDir, 'docs/index.html'), 'utf8');
  const docsVisible = docsHtml.replace(/<!--[\s\S]*?-->/g, '');
  assert.ok(
    !docsHtml.includes('~53 MB') && !docsHtml.includes('53 MB'),
    'docs/index.html must NOT display stale ~53 MB size for Deja-arm64-v8a.apk'
  );
  assert.ok(
    /Deja-arm64-v8a\.apk[^>]*>[^<]*~35 MB/i.test(docsHtml),
    'docs/index.html must label Deja-arm64-v8a.apk as ~35 MB'
  );
  assert.ok(
    docsHtml.includes('v1.9.1') &&
      docsHtml.includes('Deja.Setup.1.9.1.exe') &&
      docsHtml.includes('Deja.1.9.1.exe') &&
      docsHtml.includes('/releases/latest/download/Deja.apk') &&
      docsHtml.includes('/releases/latest/download/Deja-arm64-v8a.apk'),
    'docs/index.html must display v1.9.1 and keep /releases/latest/download permanent links intact'
  );
  assert.ok(
    docsVisible.includes('First-Launch &amp; Compatibility') &&
      docsVisible.includes('Windows 10 or 11 (64-bit)') &&
      docsVisible.includes('SmartScreen') &&
      docsVisible.includes('More info') &&
      docsVisible.includes('Run anyway') &&
      docsVisible.includes('Android 8.0+') &&
      docsVisible.includes('Play Protect') &&
      docsVisible.includes('More details') &&
      docsVisible.includes('Install anyway'),
    'docs/index.html must include First-Launch & Compatibility guidance for Windows SmartScreen and Android Play Protect'
  );
  console.log('  ✓ Verified docs/index.html v1.9.1 links, ~35 MB ARM64 size fix, and compatibility guidance.');

  console.log('✓ Startup Reliability & v1.9.1 Release regression tests passed successfully.');
}

module.exports = runStartupReliabilityTests;

if (require.main === module) {
  runStartupReliabilityTests();
}
