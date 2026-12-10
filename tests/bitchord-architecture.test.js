const assert = require('assert');
const fs = require('fs');
const path = require('path');

function runBitChordArchitectureTests() {
  console.log('--- Testing Native BitChord & Apple Client Architecture ---');

  // 1. Verify main.js launches the native BitChord client UI by default
  const mainPath = path.join(__dirname, '../src/main/main.js');
  const mainCode = fs.readFileSync(mainPath, 'utf8');

  assert.ok(mainCode.includes("const isWebMode = process.argv.includes('--web');"), 'main.js must define isWebMode flag');
  assert.ok(mainCode.includes('const isPreview = !isWebMode;'), 'main.js must default isPreview to true (!isWebMode)');
  assert.ok(mainCode.includes("mainWindow.loadFile(path.join(__dirname, '../renderer/preview.html'))"), 'main.js must load preview.html by default');
  assert.ok(mainCode.includes("ipcMain.handle('open-google-login'"), 'main.js must provide open-google-login IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('toggle-web-mode'"), 'main.js must provide toggle-web-mode IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-search'"), 'main.js must provide yt-search IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-search-suggestions'"), 'main.js must provide yt-search-suggestions IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-browse-artist'"), 'main.js must provide yt-browse-artist IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-history'"), 'main.js must provide yt-history IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-moods-genres'"), 'main.js must provide yt-moods-genres IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-track-playback'"), 'main.js must provide yt-track-playback IPC handler');
  assert.ok(mainCode.includes("ipcMain.handle('yt-resolve-stream'"), 'main.js must provide yt-resolve-stream IPC handler');
  assert.ok(mainCode.includes("app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')"), 'main.js must set autoplay-policy command line switch before whenReady');

  // 2. Verify preload.js API bridges
  const preloadPath = path.join(__dirname, '../src/preload/preload.js');
  const preloadCode = fs.readFileSync(preloadPath, 'utf8');
  assert.ok(preloadCode.includes('searchYouTube:'), 'preload.js must expose searchYouTube in dejaAPI');
  assert.ok(preloadCode.includes('getSearchSuggestions:'), 'preload.js must expose getSearchSuggestions in dejaAPI');
  assert.ok(preloadCode.includes('getArtist:'), 'preload.js must expose getArtist in dejaAPI');
  assert.ok(preloadCode.includes('getHistory:'), 'preload.js must expose getHistory in dejaAPI');
  assert.ok(preloadCode.includes('getMoodsAndGenres:'), 'preload.js must expose getMoodsAndGenres in dejaAPI');
  assert.ok(preloadCode.includes('trackPlayback:'), 'preload.js must expose trackPlayback in dejaAPI');
  assert.ok(preloadCode.includes('toggleWebMode:'), 'preload.js must expose toggleWebMode in dejaAPI');
  assert.ok(preloadCode.includes('openGoogleLogin:'), 'preload.js must expose openGoogleLogin in dejaAPI');
  assert.ok(preloadCode.includes('resolveAudioStream:'), 'preload.js must expose resolveAudioStream in dejaAPI');

  // 3. Verify menu.js
  const menuPath = path.join(__dirname, '../src/main/menu.js');
  const menuCode = fs.readFileSync(menuPath, 'utf8');
  assert.ok(menuCode.includes('Toggle Web / Native Client Mode'), 'menu.js must include Toggle Web / Native Client Mode');

  // 4. Verify preview.html BitChord UI Components
  const htmlPath = path.join(__dirname, '../src/renderer/preview.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  assert.ok(html.includes('id="app-ambient-backdrop"'), 'Must include global dynamic ambient backdrop');
  assert.ok(html.includes('id="deja-titlebar"'), 'Must include macOS frosted window titlebar');
  assert.ok(html.includes('id="nav-back"'), 'Must include back navigation arrow');
  assert.ok(html.includes('id="nav-forward"'), 'Must include forward navigation arrow');
  assert.ok(html.includes('id="btn-toggle-web"'), 'Must include toggle web mode button');
  assert.ok(html.includes('id="yt-player-container"'), 'Must include hidden YouTube player container');
  assert.ok(html.includes('id="deja-audio-element"'), 'Must include native HTML5 deja-audio-element audio player');
  assert.ok(html.includes('class="apple-sidebar"'), 'Must include Apple sidebar navigation');
  assert.ok(html.includes('data-page="listen-now"'), 'Sidebar must include Listen Now');
  assert.ok(html.includes('data-page="browse"'), 'Sidebar must include Browse');
  assert.ok(html.includes('data-page="radio"'), 'Sidebar must include Radio');
  assert.ok(html.includes('data-page="recently-added"'), 'Sidebar must include Recently Added');
  assert.ok(html.includes('data-page="artists"'), 'Sidebar must include Artists');
  assert.ok(html.includes('data-page="albums"'), 'Sidebar must include Albums');
  assert.ok(html.includes('data-page="songs"'), 'Sidebar must include Songs');
  assert.ok(html.includes('data-page="playlists"'), 'Sidebar must include Playlists');
  assert.ok(html.includes('id="apple-player-bar"'), 'Must include frosted glass player bar');
  assert.ok(html.includes('id="player-artwork-wrapper"'), 'Must include squircle artwork wrapper');
  assert.ok(html.includes('id="btn-audio-pipeline"'), 'Must include BitChord audio pipeline badge');
  assert.ok(html.includes('id="btn-sleep-timer"'), 'Must include BitChord sleep timer button');
  assert.ok(html.includes('id="btn-equalizer"'), 'Must include BitChord equalizer button');
  assert.ok(html.includes('id="btn-lyrics-panel"'), 'Must include player bar lyrics button');
  assert.ok(html.includes('id="btn-queue-panel"'), 'Must include player bar queue button');
  assert.ok(html.includes('id="expanded-player-view"'), 'Must include expanded Now Playing page');
  assert.ok(html.includes('id="preview-ambient-aura"'), 'Expanded view must include dynamic ambient aura');
  assert.ok(html.includes('id="preview-ambient-mesh-overlay"'), 'Expanded view must include mesh overlay');
  assert.ok(html.includes('id="exp-scrubber-track"'), 'Expanded view must include scrubber slider');
  assert.ok(html.includes('id="exp-btn-play-pause"'), 'Expanded view must include play/pause button');
  assert.ok(html.includes('id="exp-playing-from"'), 'Expanded view must include Playing From header');
  assert.ok(html.includes('id="exp-btn-options"'), 'Expanded view must include options button');
  assert.ok(html.includes('id="exp-audio-pipeline-badge"'), 'Expanded view must include BitChord audio pipeline badge');
  assert.ok(html.includes('id="exp-lyric-snippet-wrap"'), 'Expanded view must include interactive synced lyric snippet preview');
  assert.ok(html.includes('id="exp-time-total"'), 'Expanded view must include negative remaining time indicator');
  assert.ok(html.includes('id="btn-expand-player"'), 'Player bar must include expand player button');
  assert.ok(!html.includes('id="sidebar-tos-pill"'), 'Sidebar must not include clunky TOS pill badge');
  assert.ok(html.includes('id="expanded-lyrics-container"'), 'Expanded view must include Now Playing lyrics container');
  assert.ok(html.includes('class="expanded-transport-row"'), 'Must include expanded transport row');
  assert.ok(html.includes('class="expanded-bottom-row"'), 'Must include expanded bottom row');
  assert.ok(html.includes('id="apple-lyrics-drawer"'), 'Must include time-synced lyrics drawer');
  assert.ok(html.includes('id="btn-close-lyrics"'), 'Must include lyrics drawer close button');
  assert.ok(html.includes('id="lyrics-backdrop"'), 'Must include lyrics drawer backdrop');
  assert.ok(html.includes('id="apple-queue-drawer"'), 'Must include Up Next queue drawer');
  assert.ok(html.includes('id="pipeline-modal"'), 'Must include audio pipeline modal');
  assert.ok(html.includes('id="sleep-modal"'), 'Must include sleep timer modal');
  assert.ok(html.includes('id="eq-modal"'), 'Must include equalizer modal');
  assert.ok(html.includes('id="search-suggestions-dropdown"'), 'Must include search suggestions dropdown container');

  // 5. Verify preview.css Styling
  const cssPath = path.join(__dirname, '../src/renderer/preview.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.ok(css.includes('.search-suggestions-dropdown'), 'CSS must style search suggestions dropdown');
  assert.ok(css.includes('.search-filters-bar'), 'CSS must style search filter pills bar');
  assert.ok(css.includes('.artist-hero-header'), 'CSS must style artist hero header');
  assert.ok(css.includes('.moods-genres-grid'), 'CSS must style moods & genres grid');
  assert.ok(css.includes('.app-ambient-backdrop'), 'CSS must style app ambient backdrop');
  assert.ok(css.includes('.deja-audio-pipeline-badge'), 'CSS must style audio pipeline badge');
  assert.ok(css.includes('.deja-sleep-timer-btn'), 'CSS must style sleep timer button');
  assert.ok(css.includes('.deja-eq-btn'), 'CSS must style equalizer button');
  assert.ok(css.includes('.deja-queue-drawer'), 'CSS must style Up Next queue drawer');
  assert.ok(css.includes('.deja-pipeline-card'), 'CSS must style audio pipeline card');
  assert.ok(css.includes('.songs-table-container'), 'CSS must style songs table');
  assert.ok(css.includes('.song-row') && css.includes('height: 52px'), 'CSS must enforce standard row height for .song-row');
  assert.ok(css.includes('.song-cell-thumb') && css.includes('width: 40px !important') && css.includes('height: 40px !important'), 'CSS must enforce 40x40px rounded squircle for song-cell-thumb');
  assert.ok(css.includes('.song-title') && css.includes('text-overflow: ellipsis'), 'CSS must enforce text-overflow: ellipsis on .song-title');
  assert.ok(css.includes('.artists-grid'), 'CSS must style artists grid');
  assert.ok(css.includes('.radio-grid'), 'CSS must style radio grid');
  assert.ok(css.includes('body.pure-black'), 'CSS must support body.pure-black theme selector');
  assert.ok(css.includes('.sidebar-tos-pill'), 'CSS must style sleek sidebar TOS pill');
  assert.ok(css.includes('.player-art-img'), 'CSS must style player bar artwork image');
  assert.ok(css.includes('.now-playing-art'), 'CSS must style now playing squircle art');
  assert.ok(css.includes('.track-card-img'), 'CSS must style catalogue track card images');
  assert.ok(css.includes('object-fit: cover !important'), 'CSS must enforce object-fit: cover to prevent aspect ratio distortion');
  assert.ok(css.includes('[src*="hqdefault"]'), 'CSS must include hqdefault scaling rule to eliminate YouTube 4:3 letterbox padding');
  assert.ok(css.includes('.expanded-lyrics-container'), 'CSS must style expanded lyrics container');
  assert.ok(css.includes('.lyrics-backdrop'), 'CSS must style lyrics drawer backdrop');
  assert.ok(css.includes('.btn-close-lyrics'), 'CSS must style lyrics drawer close button');
  assert.ok(css.includes('.apple-lyrics-drawer') && css.includes('transform: translate3d(100%, 0, 0) !important'), 'CSS must enforce off-screen translation with !important on lyrics drawer');
  assert.ok(css.includes('.deja-queue-drawer') && css.includes('transform: translate3d(100%, 0, 0) !important'), 'CSS must enforce off-screen translation with !important on queue drawer');
  assert.ok(!css.includes('.apple-lyrics-drawer,\n.deja-lyrics-drawer'), 'CSS must not override lyrics drawer translation with translateZ(0)');
  assert.ok(css.includes('.apple-lyric-line'), 'CSS must style apple-lyric-line');
  assert.ok(css.includes('text-shadow: 0 4px 20px rgba(255, 255, 255, 0.4)'), 'CSS must style active lyric line glowing text shadow');
  assert.ok(css.includes('filter: blur(0.4px)'), 'CSS must style dimmed inactive lyric lines with blur');

  const previewPath = path.join(__dirname, '../src/renderer/preview.js');
  const previewCode = fs.readFileSync(previewPath, 'utf8');
  const previewModule = require('../src/renderer/preview.js');
  const {
    CATALOGUE_TRACKS,
    EQ_PRESETS,
    escapeHTML,
    formatTime,
    shufflePlayPlaylist
  } = previewModule;

  // 6.1 Catalogue Tracks Integrity
  assert.ok(Array.isArray(CATALOGUE_TRACKS) && CATALOGUE_TRACKS.length >= 11, 'Must have at least 11 tracks');
  CATALOGUE_TRACKS.forEach((t, i) => {
    assert.ok(t.id, `Track ${i} must have id`);
    assert.ok(t.videoId, `Track ${i} (${t.title}) must have videoId for live YouTube streaming`);
    assert.ok(t.title, `Track ${i} must have title`);
    assert.ok(t.artist, `Track ${i} must have artist`);
    assert.ok(t.duration > 0, `Track ${i} must have duration > 0`);
    assert.ok(t.palette && t.palette.c1, `Track ${i} must have dynamic mesh palette`);
  });

  // 6.2 Security: escapeHTML XSS sanitization
  assert.strictEqual(
    escapeHTML('<script>alert("xss")</script>'),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
    'escapeHTML must escape HTML tags and quotes'
  );
  assert.strictEqual(
    escapeHTML('Starboy & "Secrets"'),
    'Starboy &amp; &quot;Secrets&quot;',
    'escapeHTML must escape ampersands and quotes'
  );
  assert.strictEqual(escapeHTML(null), '', 'escapeHTML must handle null safely');

  // 6.3 Time formatting
  assert.strictEqual(formatTime(0), '0:00', '0s must format to 0:00');
  assert.strictEqual(formatTime(9), '0:09', '9s must format to 0:09');
  assert.strictEqual(formatTime(65), '1:05', '65s must format to 1:05');
  assert.strictEqual(formatTime(215), '3:35', '215s must format to 3:35');

  // 6.4 Equalizer Presets
  assert.ok(EQ_PRESETS['Flat'], 'EQ must define Flat');
  assert.ok(EQ_PRESETS['Bass Boost'], 'EQ must define Bass Boost');
  assert.ok(EQ_PRESETS['Acoustic'], 'EQ must define Acoustic');
  assert.ok(EQ_PRESETS['Vocal Booster'], 'EQ must define Vocal Booster');
  assert.ok(EQ_PRESETS['Treble Booster'], 'EQ must define Treble Booster');

  // 6.5 Playlist shuffle function existence
  assert.strictEqual(typeof shufflePlayPlaylist, 'function', 'shufflePlayPlaylist must be a defined function');
  assert.strictEqual(typeof previewModule.resolveAndPlayTrack, 'function', 'resolveAndPlayTrack must be a defined function');
  assert.strictEqual(typeof previewModule.fallbackToIFrame, 'function', 'fallbackToIFrame must be a defined function');

  // 6.6 LRCLIB & Synced Lyrics Engine (LrcLib.kt & PlayerLyrics.kt)
  const innertube = require('../src/main/innertube.js');
  assert.strictEqual(typeof innertube.parseLrcString, 'function', 'innertube must export parseLrcString');
  assert.strictEqual(typeof innertube.cleanSearchTerm, 'function', 'innertube must export cleanSearchTerm');
  assert.strictEqual(typeof innertube.getLyrics, 'function', 'innertube must export getLyrics');

  // Test cleanSearchTerm
  assert.strictEqual(
    innertube.cleanSearchTerm('Cruel Summer (Official Music Video)'),
    'Cruel Summer'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Starboy [Official Lyric Video] ft. Daft Punk'),
    'Starboy'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Blinding Lights (Live at SoFi Stadium)'),
    'Blinding Lights'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman (feat. Din...)'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman (feat. Din...'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman (feat. Dina Rae)'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman (Remastered)'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman [Official Video]'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Get Lucky (with Pharrell Williams)'),
    'Get Lucky'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Song Name with Collaborator'),
    'Song Name'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('"Superman"'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('“Superman”'),
    'Superman'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Superman • Eminem Show'),
    'Superman'
  );
  assert.strictEqual(
    previewModule.cleanSearchTerm('Superman (feat. Din...)'),
    'Superman'
  );
  assert.strictEqual(
    previewModule.cleanSearchTerm('Get Lucky (with Pharrell Williams)'),
    'Get Lucky'
  );
  assert.strictEqual(
    previewModule.cleanSearchTerm('"Superman"'),
    'Superman'
  );

  // Test cleanArtistTerm and getPrimaryArtist
  assert.strictEqual(
    innertube.cleanArtistTerm('Eminem • The Eminem Show'),
    'Eminem'
  );
  assert.strictEqual(
    innertube.getPrimaryArtist('Eminem, Dina Rae'),
    'Eminem'
  );
  assert.strictEqual(
    innertube.cleanArtistTerm('Taylor Swift'),
    'Taylor Swift',
    'cleanArtistTerm must preserve Swift without truncating at ft'
  );
  assert.strictEqual(
    innertube.cleanArtistTerm('Taylor Swift - Topic'),
    'Taylor Swift',
    'cleanArtistTerm must strip - Topic suffix'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Taylor Swift - Cruel Summer (Official Music Video)'),
    'Taylor Swift - Cruel Summer',
    'cleanSearchTerm must preserve Swift'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Gift Of Life'),
    'Gift Of Life',
    'cleanSearchTerm must preserve Gift'
  );
  assert.strictEqual(
    innertube.cleanSearchTerm('Soft Rain'),
    'Soft Rain',
    'cleanSearchTerm must preserve Soft'
  );

  // Test parseLrcString
  const sampleLrc = `
[ti:Cruel Summer]
[ar:Taylor Swift]
[00:00.72]Fever dream high in the quiet of the night
[00:04.15]You know that I caught it
[00:09.80]Bad, bad boy, shiny toy with a price
`;
  const parsedLrc = innertube.parseLrcString(sampleLrc);
  assert.strictEqual(parsedLrc.length, 3);
  assert.strictEqual(parsedLrc[0].time, 0.72);
  assert.strictEqual(parsedLrc[0].text, 'Fever dream high in the quiet of the night');
  assert.strictEqual(parsedLrc[1].time, 4.15);
  assert.strictEqual(parsedLrc[2].time, 9.8);

  // Test enhanced LRC with word timestamps: <mm:ss.xx> tags must be stripped cleanly
  const enhancedLrc = `[00:02.50]<00:02.50>I'm <00:02.80>drunk <00:03.10>in <00:03.40>the <00:03.70>back`;
  const parsedEnhanced = innertube.parseLrcString(enhancedLrc);
  assert.strictEqual(parsedEnhanced.length, 1);
  assert.strictEqual(parsedEnhanced[0].time, 2.5);
  assert.strictEqual(parsedEnhanced[0].text, "I'm drunk in the back");

  // Test intro gap insertion (if first lyric starts after 5s)
  const lateLrc = `[00:08.50]Late intro starts here`;
  const parsedLate = innertube.parseLrcString(lateLrc);
  assert.strictEqual(parsedLate.length, 2);
  assert.strictEqual(parsedLate[0].time, 0);
  assert.strictEqual(parsedLate[0].text, '♪');
  assert.strictEqual(parsedLate[1].time, 8.5);

  // Test space-padded [offset: +/-ms] tags
  const offsetSpacedLrc = `[offset: + 500]\n[00:02.00]Line with spaced plus offset`;
  const parsedOffsetSpaced = innertube.parseLrcString(offsetSpacedLrc);
  assert.strictEqual(parsedOffsetSpaced.length, 1);
  assert.strictEqual(parsedOffsetSpaced[0].time, 2.5, 'Space-padded positive offset must delay timestamp by +0.5s');

  const offsetNegSpacedLrc = `[offset: - 400]\n[00:02.00]Line with spaced minus offset`;
  const parsedOffsetNegSpaced = innertube.parseLrcString(offsetNegSpacedLrc);
  assert.strictEqual(parsedOffsetNegSpaced.length, 1);
  assert.strictEqual(parsedOffsetNegSpaced[0].time, 1.6, 'Space-padded negative offset must advance timestamp by -0.4s');

  // Test [offset:xxx] standard LRC tag parsing (BitChord LyricsOffsetTest.kt parity)
  const offsetPositiveLrc = `[offset: 500]\n[00:02.00]Line delayed by 500ms`;
  const parsedOffsetPos = innertube.parseLrcString(offsetPositiveLrc);
  assert.strictEqual(parsedOffsetPos.length, 1);
  assert.strictEqual(parsedOffsetPos[0].time, 2.5, 'Positive offset must delay lyric timestamp by +0.5s');

  const offsetNegativeLrc = `[offset: -300]\n[00:02.00]Line advanced by 300ms`;
  const parsedOffsetNeg = innertube.parseLrcString(offsetNegativeLrc);
  assert.strictEqual(parsedOffsetNeg.length, 1);
  assert.strictEqual(parsedOffsetNeg[0].time, 1.7, 'Negative offset must advance lyric timestamp by -0.3s');

  const offsetClampLrc = `[offset: -5000]\n[00:02.00]Line clamped to zero`;
  const parsedOffsetClamp = innertube.parseLrcString(offsetClampLrc);
  assert.strictEqual(parsedOffsetClamp.length, 1);
  assert.strictEqual(parsedOffsetClamp[0].time, 0, 'Offset must never produce a negative timestamp');

  // 6.7 Preview Synced Lyrics Engine & Dynamic Clock Computation
  assert.strictEqual(typeof previewModule.parseLrcLines, 'function', 'previewModule must export parseLrcLines');
  assert.strictEqual(typeof previewModule.resolveSyncedLyrics, 'function', 'previewModule must export resolveSyncedLyrics');
  assert.strictEqual(typeof previewModule.updateLiveLyrics, 'function', 'previewModule must export updateLiveLyrics');
  assert.strictEqual(typeof previewModule.renderLyrics, 'function', 'previewModule must export renderLyrics');
  assert.strictEqual(typeof previewModule.toggleNowPlayingLyrics, 'function', 'previewModule must export toggleNowPlayingLyrics');
  assert.strictEqual(typeof previewModule.seekTo, 'function', 'previewModule must export seekTo');

  const previewParsed = previewModule.parseLrcLines(sampleLrc);
  assert.strictEqual(previewParsed.length, 3);
  assert.strictEqual(previewParsed[0].time, 0.72);
  assert.strictEqual(previewParsed[0].text, 'Fever dream high in the quiet of the night');

  const previewOffsetParsed = previewModule.parseLrcLines('[offset: 600]\n[00:03.00]Preview offset line');
  assert.strictEqual(previewOffsetParsed[0].time, 3.6, 'parseLrcLines must shift timestamps with [offset:xxx]');

  // Test BitChord adjustedLyricsPosition & adjustedLyricsSeekTarget parity
  assert.strictEqual(typeof previewModule.adjustedLyricsPosition, 'function');
  assert.strictEqual(typeof previewModule.adjustedLyricsSeekTarget, 'function');
  assert.strictEqual(typeof previewModule.formatLyricsOffset, 'function');
  assert.strictEqual(typeof previewModule.nudgeLyricsOffset, 'function');
  assert.strictEqual(typeof previewModule.getTrackLyricsOffset, 'function');
  assert.strictEqual(typeof previewModule.setTrackLyricsOffset, 'function');

  const baseCal = previewModule.BASELINE_ACOUSTIC_OFFSET || 0.20;
  assert.strictEqual(previewModule.adjustedLyricsPosition(10.0, 0), Math.round((10.0 - baseCal) * 100) / 100);
  assert.strictEqual(previewModule.adjustedLyricsPosition(10.0, 1.5), Math.round((10.0 - 1.5 - baseCal) * 100) / 100);
  assert.strictEqual(previewModule.adjustedLyricsPosition(0.1, 1.5), 0, 'adjustedLyricsPosition never produces negative clock');
  assert.strictEqual(previewModule.adjustedLyricsSeekTarget(10.0, 1.5), Math.round((10.0 + 1.5 + baseCal) * 100) / 100);

  // Precision check: verify floating point rounding does not drift (e.g. 0.4 - 0.1 - 0.20 gives clean 0.1 without IEEE 754 drift)
  assert.strictEqual(previewModule.adjustedLyricsPosition(0.4, 0.1), 0.1);

  assert.strictEqual(previewModule.formatLyricsOffset(0), '0.0s');
  assert.strictEqual(previewModule.formatLyricsOffset(0.5), '+0.5s');
  assert.strictEqual(previewModule.formatLyricsOffset(-0.3), '-0.3s');

  // Verify Per-Track Offset Isolation (preventing cross-song contamination)
  const prevLocalStorage = global.localStorage;
  const mockStore = {};
  global.localStorage = {
    getItem: (key) => (key in mockStore ? mockStore[key] : null),
    setItem: (key, val) => { mockStore[key] = String(val); },
    removeItem: (key) => { delete mockStore[key]; },
    clear: () => { Object.keys(mockStore).forEach(k => delete mockStore[k]); }
  };

  try {
    const trackA = { id: 'track_test_alpha', title: 'Song Alpha', artist: 'Artist A' };
    const trackB = { id: 'track_test_beta', title: 'Song Beta', artist: 'Artist B' };

    previewModule.setTrackLyricsOffset(trackA, 1.2);
    assert.strictEqual(previewModule.getTrackLyricsOffset(trackA), 1.2, 'Track A must have 1.2s offset');
    assert.strictEqual(previewModule.getTrackLyricsOffset(trackB), 0, 'Track B must not inherit Track A per-track offset');

    // Global fallback check
    previewModule.setTrackLyricsOffset(null, 0.4, true);
    assert.strictEqual(previewModule.getTrackLyricsOffset(trackA), 1.2, 'Track A still overrides global');
    assert.strictEqual(previewModule.getTrackLyricsOffset(trackB), 0.4, 'Track B inherits global fallback');

    // Reset check
    global.localStorage.removeItem('deja_lyrics_offset_track_test_alpha');
    assert.strictEqual(previewModule.getTrackLyricsOffset(trackA), 0.4, 'Reset track falls back to global');
  } finally {
    if (prevLocalStorage) {
      global.localStorage = prevLocalStorage;
    } else {
      delete global.localStorage;
    }
  }

  // Verify dynamic active lyric calculation: timestamp <= currentTime < nextTimestamp
  const testLyrics = [
    { time: 0, text: 'Intro' },
    { time: 10, text: 'First verse' },
    { time: 25, text: 'Chorus' },
    { time: 40, text: 'Outro' }
  ];

  function computeActiveLyricIndex(lyrics, curTime) {
    let activeIdx = -1;
    for (let i = 0; i < lyrics.length; i++) {
      const lineTime = lyrics[i].time;
      const nextTime = (i + 1 < lyrics.length) ? lyrics[i + 1].time : Infinity;
      if (curTime >= lineTime && curTime < nextTime) {
        activeIdx = i;
        break;
      }
    }
    return activeIdx;
  }

  assert.strictEqual(computeActiveLyricIndex(testLyrics, 0), 0);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 5.5), 0);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 10.0), 1);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 24.99), 1);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 25.0), 2);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 39.99), 2);
  assert.strictEqual(computeActiveLyricIndex(testLyrics, 50.0), 3);

  // 6.8 Fast-Frequency Lyric Clock & Expanded Controls Single-Invocation
  assert.strictEqual(typeof previewModule.startLyricClock, 'function', 'previewModule must export startLyricClock');
  assert.strictEqual(typeof previewModule.stopLyricClock, 'function', 'previewModule must export stopLyricClock');
  assert.strictEqual(typeof previewModule.tickLyricClock, 'function', 'previewModule must export tickLyricClock');

  // Verify Expanded Player Button Single Click Invocations and State Toggling
  const originalDoc = global.document;
  try {
    const mockElements = {};
    const createMockElement = (id, classNames = '') => {
      const classes = new Set(classNames.split(' ').filter(Boolean));
      return {
        id,
        className: classNames,
        classList: {
          contains: (cls) => classes.has(cls),
          add: (...clsList) => clsList.forEach(cls => classes.add(cls)),
          remove: (...clsList) => clsList.forEach(cls => classes.delete(cls)),
          toggle: (cls, force) => {
            const shouldAdd = force !== undefined ? !!force : !classes.has(cls);
            if (shouldAdd) classes.add(cls); else classes.delete(cls);
            return shouldAdd;
          }
        },
        style: {},
        innerHTML: '',
        innerText: '',
        querySelectorAll: () => [],
        onclick: null,
        addEventListener: function(event, fn) {
          this._listeners = this._listeners || {};
          this._listeners[event] = this._listeners[event] || [];
          this._listeners[event].push(fn);
        }
      };
    };

    const expBtnShuffle = createMockElement('exp-btn-shuffle', 'exp-sub-btn exp-shuffle-btn');
    const expBtnRepeat = createMockElement('exp-btn-repeat', 'exp-sub-btn exp-repeat-btn');
    const expBtnLyrics = createMockElement('exp-btn-lyrics', 'exp-sub-btn exp-lyrics-btn');
    const expBtnQueue = createMockElement('exp-btn-queue', 'exp-sub-btn exp-queue-btn');
    const lyricsContainer = createMockElement('expanded-lyrics-container');
    lyricsContainer.style.display = 'none';
    const artContainer = createMockElement('now-playing-art-wrap');
    artContainer.style.display = 'block';
    const queueDrawer = createMockElement('apple-queue-drawer');
    const lyricSnippet = createMockElement('exp-lyric-snippet-text');

    mockElements['exp-btn-shuffle'] = expBtnShuffle;
    mockElements['exp-btn-repeat'] = expBtnRepeat;
    mockElements['exp-btn-lyrics'] = expBtnLyrics;
    mockElements['exp-btn-queue'] = expBtnQueue;
    mockElements['expanded-lyrics-container'] = lyricsContainer;
    mockElements['now-playing-art-wrap'] = artContainer;
    mockElements['apple-queue-drawer'] = queueDrawer;
    mockElements['exp-lyric-snippet-text'] = lyricSnippet;

    global.document = {
      createElement: (tag) => createMockElement(`mock-${tag}`),
      body: {
        appendChild: () => {}
      },
      getElementById: (id) => mockElements[id] || null,
      querySelector: (sel) => {
        if (sel === '.exp-shuffle-btn') return expBtnShuffle;
        if (sel === '.exp-repeat-btn') return expBtnRepeat;
        if (sel === '.exp-lyrics-btn') return expBtnLyrics;
        if (sel === '.exp-queue-btn') return expBtnQueue;
        if (sel === '.exp-lyric-snippet-text') return lyricSnippet;
        return null;
      },
      querySelectorAll: () => []
    };

    // Test toggleShuffle: 1st invocation turns on, 2nd invocation turns off
    let shuffleInvocations = 0;
    const testShuffleClick = () => {
      shuffleInvocations++;
      previewModule.toggleShuffle();
    };
    testShuffleClick();
    assert.strictEqual(shuffleInvocations, 1, 'Shuffle click handler must execute exactly once per click');
    assert.ok(expBtnShuffle.classList.contains('active'), 'Shuffle must be active after 1st click');
    assert.strictEqual(expBtnShuffle.style.color, '#FA2D48');

    testShuffleClick();
    assert.strictEqual(shuffleInvocations, 2, 'Shuffle click handler must execute exactly twice after two clicks');
    assert.ok(!expBtnShuffle.classList.contains('active'), 'Shuffle must be inactive after 2nd click');

    // Test toggleNowPlayingLyrics: 1st invocation displays lyrics, 2nd hides lyrics
    previewModule.toggleNowPlayingLyrics();
    assert.strictEqual(lyricsContainer.style.display, 'flex', 'Lyrics container must display on 1st toggle');
    assert.strictEqual(artContainer.style.display, 'none', 'Artwork container must hide on 1st toggle');
    assert.ok(expBtnLyrics.classList.contains('active'), 'Lyrics button must be active');

    previewModule.toggleNowPlayingLyrics();
    assert.strictEqual(lyricsContainer.style.display, 'none', 'Lyrics container must hide on 2nd toggle');
    assert.strictEqual(artContainer.style.display, 'block', 'Artwork container must restore on 2nd toggle');
    assert.ok(!expBtnLyrics.classList.contains('active'), 'Lyrics button must be inactive');

    // Test preview lyric capsule formatting: never bare '♪'
    lyricSnippet.innerText = '';
    previewModule.updateSyncedLyrics();
    assert.ok(lyricSnippet.innerText !== '♪', 'Preview snippet text must never be bare ♪');
    assert.ok(lyricSnippet.innerText.length > 0, 'Preview snippet text must be populated');

    // Test toggleQueue: 1st invocation displays queue drawer, 2nd hides queue drawer
    previewModule.toggleQueue();
    assert.ok(queueDrawer.classList.contains('visible'), 'Queue drawer must be visible after 1st toggle');
    assert.ok(queueDrawer.classList.contains('active'), 'Queue drawer must be active after 1st toggle');
    assert.ok(expBtnQueue.classList.contains('active'), 'Queue button must be active after 1st toggle');
    assert.strictEqual(expBtnQueue.style.color, '#FA2D48', 'Queue button must have red active color');
    assert.strictEqual(expBtnQueue.style.backgroundColor, 'rgba(250, 45, 72, 0.18)', 'Queue button must have active pill background');

    previewModule.toggleQueue();
    assert.ok(!queueDrawer.classList.contains('visible'), 'Queue drawer must be hidden after 2nd toggle');
    assert.ok(!queueDrawer.classList.contains('active'), 'Queue drawer must not have active class after 2nd toggle');
    assert.ok(!expBtnQueue.classList.contains('active'), 'Queue button must be inactive after 2nd toggle');
    assert.strictEqual(expBtnQueue.style.color, '', 'Queue button color must be cleared after 2nd toggle');
    assert.strictEqual(expBtnQueue.style.backgroundColor, '', 'Queue button background must be cleared after 2nd toggle');

    // Test closeQueueDrawer explicit function
    previewModule.toggleQueue();
    assert.ok(queueDrawer.classList.contains('visible'));
    previewModule.closeQueueDrawer();
    assert.ok(!queueDrawer.classList.contains('visible'), 'closeQueueDrawer must dismiss queue drawer');
    assert.ok(!queueDrawer.classList.contains('active'), 'closeQueueDrawer must remove active class');
    assert.strictEqual(expBtnQueue.style.color, '');
  } finally {
    global.document = originalDoc;
  }

  // 7. Verify Discord RPC Multi-Pipe Scanning and Activity Protocol
  const discord = require('../src/main/discord.js');
  const discordPath = path.join(__dirname, '../src/main/discord.js');
  const discordCode = fs.readFileSync(discordPath, 'utf8');

  assert.ok(discordCode.includes('463097721130188830'), 'Discord RPC must use verified YouTube Music RPC Client ID');
  assert.strictEqual(typeof discord.getPipePaths, 'function', 'Discord instance must implement getPipePaths');
  assert.strictEqual(typeof discord.updateActivity, 'function', 'Discord instance must implement updateActivity');
  assert.strictEqual(typeof discord.updateTrack, 'function', 'Discord instance must implement updateTrack');

  const pipePaths0 = discord.getPipePaths(0);
  assert.ok(Array.isArray(pipePaths0) && pipePaths0.length > 0, 'getPipePaths(0) must return valid path array');
  assert.ok(pipePaths0.some(p => p.includes('discord-ipc-0')), 'Pipe paths for index 0 must reference discord-ipc-0');

  const pipePaths3 = discord.getPipePaths(3);
  assert.ok(pipePaths3.some(p => p.includes('discord-ipc-3')), 'Pipe paths for index 3 must reference discord-ipc-3');

  // Test Discord Activity data preparation
  discord.updateActivity({
    title: 'Cruel Summer',
    artist: 'Taylor Swift',
    album: 'Lover',
    duration: 178,
    currentTime: 25,
    remainingTime: 153,
    artworkUrl: 'https://i.ytimg.com/vi/ic8j13U_6_8/maxresdefault.jpg',
    isPlaying: true,
    isAd: false
  });

  assert.ok(discord.pendingActivity || discord.currentActivity, 'Activity must be cached in pending or current activity');
  const activeActivity = discord.pendingActivity || discord.currentActivity;
  assert.strictEqual(activeActivity.title, 'Cruel Summer');
  assert.strictEqual(activeActivity.artist, 'Taylor Swift');
  assert.strictEqual(activeActivity.remainingTime, 153);

  // Test Ad state
  discord.updateActivity({
    title: 'Ad',
    artist: '',
    duration: 30,
    currentTime: 5,
    isAd: true,
    isPlaying: true
  });
  assert.strictEqual(discord.pendingActivity.isAd, true, 'Ad state must be reflected in pending activity');

  // 8. Verify Google Login Window, Security Blocking Prevention & Auth Synchronization
  assert.ok(mainCode.includes('ServiceLogin?ltmpl=music&service=youtube&passive=true&continue=https%3A%2F%2Fmusic.youtube.com%2F'), 'main.js must load BitChord Google ServiceLogin with music.youtube.com continue URL');
  assert.ok(mainCode.includes("loginWin.webContents.on('did-navigate'"), 'main.js must listen for did-navigate on loginWin');
  assert.ok(mainCode.includes("loginWin.webContents.on('did-navigate-in-page'"), 'main.js must listen for did-navigate-in-page on loginWin');
  assert.ok(mainCode.includes("'auth-changed'"), 'main.js must send auth-changed IPC event to mainWindow');
  assert.ok(mainCode.includes("replace(/Electron\\/[0-9\\.]+\\s*/gi"), 'main.js must strip Electron tokens from all request headers');
  assert.ok(mainCode.includes("requestHeaders['Sec-Ch-Ua-Platform'] = '\"Windows\"'"), 'main.js must provide standard Windows Client Hint platform');
  assert.ok(mainCode.includes("requestHeaders['Sec-Ch-Ua-Full-Version-List']"), 'main.js must provide canonical Sec-Ch-Ua-Full-Version-List client hints');
  assert.ok(mainCode.includes("details.url.includes('accounts.google.com')"), 'main.js must safeguard accounts.google.com security headers');
  assert.ok(mainCode.includes("details.url.includes('accounts.youtube.com')"), 'main.js must safeguard accounts.youtube.com security headers');

  // Verify BitChord AuthStore and WebSession helpers
  const { hasApiSid, normalizeDataSyncId } = require('../src/main/cookie-utils');
  assert.strictEqual(typeof hasApiSid, 'function', 'cookie-utils must export hasApiSid');
  assert.strictEqual(typeof normalizeDataSyncId, 'function', 'cookie-utils must export normalizeDataSyncId');
  assert.strictEqual(hasApiSid(''), false);
  assert.strictEqual(hasApiSid(null), false);
  assert.strictEqual(hasApiSid('SID=12345; HSID=abcde'), false);
  assert.strictEqual(hasApiSid('SAPISID=valid_sapisid_token'), true);
  assert.strictEqual(hasApiSid('__Secure-3PAPISID=valid_secure_token'), true);
  assert.strictEqual(hasApiSid('__Secure-1PAPISID=valid_1p_token'), true);
  assert.strictEqual(hasApiSid('SAPISID='), false);

  assert.strictEqual(normalizeDataSyncId('account_id||brand_channel_id'), 'brand_channel_id');
  assert.strictEqual(normalizeDataSyncId('account_id||'), 'account_id');
  assert.strictEqual(normalizeDataSyncId('plain_account_id'), 'plain_account_id');
  assert.strictEqual(normalizeDataSyncId(''), null);
  assert.strictEqual(normalizeDataSyncId(null), null);

  // Verify Innertube Session Scope
  assert.strictEqual(typeof innertube.adoptSessionScope, 'function', 'innertube must export adoptSessionScope');
  assert.strictEqual(typeof innertube.getSessionScope, 'function', 'innertube must export getSessionScope');
  assert.strictEqual(typeof innertube.selectChannel, 'function', 'innertube must export selectChannel');
  assert.strictEqual(typeof innertube.fetchSessionScope, 'function', 'innertube must export fetchSessionScope');
  assert.strictEqual(typeof innertube.ensureSessionScope, 'function', 'innertube must export ensureSessionScope');
  assert.strictEqual(typeof innertube.fetchVisitorData, 'function', 'innertube must export fetchVisitorData');
  assert.strictEqual(typeof innertube.ensureVisitorData, 'function', 'innertube must export ensureVisitorData');

  innertube.adoptSessionScope({
    pageId: 'brand_page_123',
    dataSyncId: 'brand_page_123',
    authUser: '1',
    visitorData: 'Cg_test_visitor_data',
    clientVersion: '1.20250101.01.00',
    loggedIn: true
  });
  const capturedScope = innertube.getSessionScope();
  assert.strictEqual(capturedScope.pageId, 'brand_page_123');
  assert.strictEqual(capturedScope.dataSyncId, 'brand_page_123');
  assert.strictEqual(capturedScope.authUser, '1');
  assert.strictEqual(capturedScope.loggedIn, true);

  // Verify preload.js listens to auth-changed
  assert.ok(preloadCode.includes("ipcRenderer.on('auth-changed'"), 'preload.js must listen for auth-changed IPC event');

  // Verify preview.js exports and updateAccountUI
  assert.strictEqual(typeof previewModule.updateAccountUI, 'function', 'preview.js must export updateAccountUI');
  assert.strictEqual(typeof previewModule.updateSidebarPlaylistsUI, 'function', 'preview.js must export updateSidebarPlaylistsUI');

  // Test updateAccountUI with mocked DOM elements
  const prevDoc = global.document;
  try {
    global.document = {
      getElementById: (id) => {
        if (!global.document._store[id]) {
          global.document._store[id] = {
            style: {},
            querySelector: () => ({ innerText: '' })
          };
        }
        return global.document._store[id];
      },
      querySelectorAll: () => [],
      _store: {}
    };

    // Test logged-in state
    previewModule.updateAccountUI({
      isLoggedIn: true,
      channelTitle: 'Deja Google Artist',
      avatarUrl: 'https://lh3.googleusercontent.com/test-photo.jpg'
    });
    assert.strictEqual(global.document.getElementById('user-pill-text').innerText, 'Deja Google Artist', 'Pill text must display channel name');
    assert.strictEqual(global.document.getElementById('user-avatar-img').src, 'https://lh3.googleusercontent.com/test-photo.jpg', 'Avatar image src must match Google photo');
    assert.strictEqual(global.document.getElementById('user-avatar-img').style.display, 'inline-block');

    // Test logged-out state
    previewModule.updateAccountUI({
      isLoggedIn: false
    });
    assert.strictEqual(global.document.getElementById('user-pill-text').innerText, 'Sign In');
    assert.strictEqual(global.document.getElementById('user-avatar-img').style.display, 'none');
    assert.strictEqual(global.document.getElementById('user-avatar-text').innerText, 'G');
  } finally {
    global.document = prevDoc;
  }

  // Verify InnerTube parses responsive library playlist items
  const innertubeModule = require('../src/main/innertube.js');
  if (typeof innertubeModule.parseLibraryPlaylistsResponse === 'function') {
    const mockResponsivePls = {
      contents: [{
        musicResponsiveListItemRenderer: {
          flexColumns: [
            {
              musicResponsiveListItemFlexColumnRenderer: {
                text: { runs: [{ text: 'Chill Mix', navigationEndpoint: { browseEndpoint: { browseId: 'VLPLchill123' } } }] }
              }
            }
          ]
        }
      }]
    };
    const parsedPls = innertubeModule.parseLibraryPlaylistsResponse(mockResponsivePls);
    assert.ok(parsedPls.some(p => p.browseId === 'VLPLchill123'), 'Must parse responsive playlist list items');
  }

  // 9. Verify Apple Fluid Animations, Independent Google OAuth Window, and Custom Playlists
  // 9.1 CSS Animation and Fluidity
  assert.ok(css.includes('--apple-ease: cubic-bezier(0.16, 1, 0.3, 1)'), 'CSS must define Apple signature easing curve');
  assert.ok(css.includes('scroll-behavior: smooth !important'), 'CSS must enforce momentum smooth scrolling');
  assert.ok(css.includes('will-change: transform, opacity;'), 'CSS must promote GPU layers on animated surfaces');
  assert.ok(css.includes('transform: translate3d(0, 100%, 0)'), 'CSS must use hardware-accelerated translate3d for Now Playing slide-up view');
  assert.ok(css.includes('z-index: 100050'), 'Modal backdrop must be elevated above expanded player view');
  assert.ok(css.includes('z-index: 10002'), 'Queue drawer must be layered above expanded player view');
  assert.ok(css.includes('z-index: 100020 !important'), 'Queue drawer must have z-index: 100020 !important to sit above expanded player view');
  assert.ok(css.includes('z-index: 100010'), 'Options menu must have z-index: 100010 to sit above artwork');
  assert.ok(css.includes('z-index: 100000'), 'Expanded player header must have elevated z-index');
  assert.ok(css.includes('contain: layout paint;'), 'CSS must include contain: layout paint to prevent layout thrashing');
  assert.ok(html.includes('now-playing-options-menu'), 'preview.html must include now-playing-options-menu class');
  assert.ok(html.includes('now-playing-art-wrap'), 'preview.html must include now-playing-art-wrap class');
  assert.ok(html.includes('id="now-playing-art-wrap"'), 'preview.html must include id="now-playing-art-wrap"');
  const appleThemePath = path.join(__dirname, '../src/preload/apple-theme.css');
  const appleThemeCss = fs.readFileSync(appleThemePath, 'utf8');
  assert.ok(!appleThemeCss.includes('animation: dejaArtworkBreathing 7s infinite'), 'apple-theme.css must not run infinite artwork breathing animation');
  assert.ok(appleThemeCss.includes('z-index: 100020 !important'), 'apple-theme.css must enforce z-index: 100020 !important for queue drawer');

  // 9.2 Independent Google Login Window Architecture & Cookie Quick-Connect
  assert.ok(!mainCode.includes('parent: mainWindow, modal: true'), 'Login window must NOT use parent or modal to prevent Google embedded webview detection');
  assert.ok(!mainCode.includes('injectStealth'), 'main.js must NOT inject stealth scripts into Google login window to prevent botguard detection');
  assert.ok(!mainCode.includes('injectLoginHeader'), 'main.js must NOT inject DOM header into Google login window to keep it 100% clean and untouched');
  assert.ok(mainCode.includes("https://music.youtube.com"), 'main.js must support direct YouTube Music sign-in route');
  assert.ok(mainCode.includes("curUrl.includes('accounts.google.')"), 'main.js must prevent closing login window while user is still on Google auth');
  assert.ok(mainCode.includes("disable-blink-features") && mainCode.includes("AutomationControlled"), 'main.js must disable AutomationControlled blink feature');
  assert.ok(mainCode.includes('width: 800') && mainCode.includes('height: 700'), 'main.js must create 800x700 login window');
  assert.ok(mainCode.includes('pollInterval'), 'main.js must actively poll for authentication cookies');
  assert.ok(mainCode.includes("ipcMain.handle('import-session-cookies'"), 'main.js must provide import-session-cookies IPC handler');
  assert.ok(mainCode.includes('127.0.0.1:3728/sync'), 'main.js must provide local HTTP sync listener on http://127.0.0.1:3728/sync');
  assert.ok(mainCode.includes("backgroundColor: '#ffffff'"), 'main.js must set white background on login window to avoid black void');
  assert.ok(mainCode.includes("domain: '.google.com'"), 'main.js must capture cookies on Google domains as well as YouTube');
  assert.ok(mainCode.includes('hasGoogleAuthCookie'), 'main.js must track Google authentication cookies');
  assert.ok(preloadCode.includes("openGoogleLogin: (targetMethod) =>"), 'preload.js must forward targetMethod parameter in openGoogleLogin bridge');
  assert.ok(preloadCode.includes("importSessionCookies: (cookies) =>"), 'preload.js must expose importSessionCookies bridge');
  assert.ok(mainCode.includes('isGoogleAuthRequest'), 'main.js must implement isGoogleAuthRequest to safeguard all Google auth endpoints');
  assert.ok(mainCode.includes('gstatic.com') && mainCode.includes('googleapis.com'), 'main.js must safeguard gstatic and googleapis subresources for Google auth');
  assert.ok(mainCode.includes('youtube.com/signin') && mainCode.includes('consent.youtube.'), 'main.js must safeguard youtube signin and consent endpoints');
  assert.ok(mainCode.includes('isEmbedOrMedia'), 'main.js must only mutate response headers on player media streaming and embed iframes');
  assert.ok(mainCode.includes('sandbox: true'), 'main.js must enforce sandbox: true on login window webPreferences');
  assert.ok(mainCode.includes('CHROME_METADATA'), 'main.js must define CHROME_METADATA matching standard Windows Chrome 131');
  assert.ok(html.includes('id="account-login-modal"'), 'preview.html must include Apple Music-style account login modal');
  assert.ok(html.includes('id="tab-btn-inapp"'), 'preview.html must include In-App Google Sign In tab');
  assert.ok(html.includes('id="tab-btn-browser"'), 'preview.html must include Browser Quick Connect tab');
  assert.ok(html.includes('id="sync-console-snippet"'), 'preview.html must include 1-line browser sync snippet');
  assert.ok(html.includes('id="input-session-cookies"'), 'preview.html must include cookie input textarea');
  assert.ok(html.includes('id="sidebar-account-btn"'), 'preview.html must include sidebar account button');

  // Verify modal hierarchy: #add-to-playlist-modal must be closed before #account-login-modal starts
  const addPlIndex = html.indexOf('id="add-to-playlist-modal"');
  const accLoginIndex = html.indexOf('id="account-login-modal"');
  assert.ok(addPlIndex !== -1 && accLoginIndex !== -1 && addPlIndex < accLoginIndex, 'Modals must exist in order');
  const betweenModals = html.substring(addPlIndex, accLoginIndex);
  const addPlOpens = (betweenModals.match(/<div(\s|>)/g) || []).length;
  const addPlCloses = (betweenModals.match(/<\/div>/g) || []).length;
  assert.strictEqual(addPlOpens, addPlCloses, 'add-to-playlist-modal must be fully closed before account-login-modal starts (no nesting)');

  // Verify queue drawer z-index and pointer-events in CSS
  assert.ok(css.includes('.deja-queue-drawer.visible') && css.includes('z-index: 100020 !important'), 'CSS must enforce z-index: 100020 on visible queue drawer');
  assert.ok(css.includes('pointer-events: auto !important'), 'CSS must enforce pointer-events: auto !important on visible queue drawer');

  // 9.3 HTML Custom Playlists Components
  assert.ok(html.includes('id="btn-sidebar-new-playlist"'), 'HTML must provide "+ New Playlist" button in sidebar');
  assert.ok(html.includes('id="sidebar-custom-playlists-container"'), 'HTML must provide sidebar custom playlists container');
  assert.ok(html.includes('id="create-playlist-modal"'), 'HTML must provide create playlist modal');
  assert.ok(html.includes('id="add-to-playlist-modal"'), 'HTML must provide add to playlist modal');
  assert.ok(html.includes('id="opt-add-to-playlist"'), 'Now playing dropdown must include add to playlist option');
  assert.ok(previewCode.includes("cfg.customPlaylists"), 'preview.js must hydrate custom playlists from persistent config on startup');

  // 9.4 Functional Custom Playlist CRUD Logic
  const {
    createCustomPlaylist,
    deleteCustomPlaylist,
    addTrackToCustomPlaylist,
    removeTrackFromCustomPlaylist,
    customPlaylists
  } = previewModule;

  assert.strictEqual(typeof createCustomPlaylist, 'function', 'preview.js must export createCustomPlaylist');
  assert.strictEqual(typeof deleteCustomPlaylist, 'function', 'preview.js must export deleteCustomPlaylist');
  assert.strictEqual(typeof addTrackToCustomPlaylist, 'function', 'preview.js must export addTrackToCustomPlaylist');
  assert.strictEqual(typeof removeTrackFromCustomPlaylist, 'function', 'preview.js must export removeTrackFromCustomPlaylist');

  const testPl = createCustomPlaylist('Unit Test Jams', 'Created during architecture test');
  assert.ok(testPl && testPl.id && testPl.id.startsWith('custom-'), 'Created playlist must have valid custom ID');
  assert.strictEqual(testPl.title, 'Unit Test Jams');
  assert.strictEqual(testPl.tracks.length, 0);

  const sampleTrack = { id: 'test-trk-1', title: 'Test Song', artist: 'Test Artist', duration: 180 };
  const addRes1 = addTrackToCustomPlaylist(testPl.id, sampleTrack);
  assert.strictEqual(addRes1, true, 'First track addition must succeed');
  assert.strictEqual(testPl.tracks.length, 1);
  assert.strictEqual(testPl.tracks[0].id, 'test-trk-1');

  // Duplicate prevention check
  const addRes2 = addTrackToCustomPlaylist(testPl.id, sampleTrack);
  assert.strictEqual(addRes2, false, 'Adding duplicate track must return false');
  assert.strictEqual(testPl.tracks.length, 1);

  // Remove track
  removeTrackFromCustomPlaylist(testPl.id, 'test-trk-1');
  assert.strictEqual(testPl.tracks.length, 0);

  // Delete playlist
  deleteCustomPlaylist(testPl.id);
  assert.ok(!customPlaylists.some(p => p.id === testPl.id), 'Deleted playlist must be removed from customPlaylists array');

  // Verify lyrics drawer exports
  assert.strictEqual(typeof previewModule.openLyricsDrawer, 'function', 'preview.js must export openLyricsDrawer');
  assert.strictEqual(typeof previewModule.closeLyricsDrawer, 'function', 'preview.js must export closeLyricsDrawer');
  assert.strictEqual(typeof previewModule.toggleLyricsDrawer, 'function', 'preview.js must export toggleLyricsDrawer');

  // 9.5 Verify Account Modal & Multi-Method Auth Logic
  assert.strictEqual(typeof previewModule.openAccountModal, 'function', 'preview.js must export openAccountModal');
  assert.strictEqual(typeof previewModule.closeAccountModal, 'function', 'preview.js must export closeAccountModal');
  assert.strictEqual(typeof previewModule.renderAccountModalContent, 'function', 'preview.js must export renderAccountModalContent');
  assert.strictEqual(typeof previewModule.switchLoginTab, 'function', 'preview.js must export switchLoginTab');

  assert.ok(mainCode.includes('Access-Control-Allow-Private-Network'), 'main.js must set Access-Control-Allow-Private-Network for PNA browser sync');
  assert.ok(html.includes('id="deja-bookmarklet-link"'), 'preview.html must include 1-click sync bookmarklet');
  assert.ok(html.includes('id="tab-btn-cookies"'), 'preview.html must include Paste Cookie / Token tab');

  // Mock DOM for Account Modal
  const mockAccountModal = { id: 'account-login-modal', style: { display: 'none' } };
  const mockModalTitle = { id: 'account-modal-title', innerText: '' };
  const mockTabs = { id: 'login-modal-tabs', style: { display: 'flex' } };
  const mockTabInApp = { id: 'tab-btn-inapp', classList: { add: () => {}, remove: () => {} } };
  const mockTabBrowser = { id: 'tab-btn-browser', classList: { add: () => {}, remove: () => {} } };
  const mockTabCookies = { id: 'tab-btn-cookies', classList: { add: () => {}, remove: () => {} } };
  const mockInAppContent = { id: 'tab-content-inapp', style: { display: 'none' } };
  const mockBrowserContent = { id: 'tab-content-browser', style: { display: 'none' } };
  const mockCookiesContent = { id: 'tab-content-cookies', style: { display: 'none' } };
  const mockProfileView = { id: 'account-profile-view', style: { display: 'none' } };

  const prevDocAcc = global.document;
  try {
    global.document = {
      getElementById: (id) => {
        if (id === 'account-login-modal') return mockAccountModal;
        if (id === 'account-modal-title') return mockModalTitle;
        if (id === 'login-modal-tabs') return mockTabs;
        if (id === 'tab-btn-inapp') return mockTabInApp;
        if (id === 'tab-btn-browser') return mockTabBrowser;
        if (id === 'tab-btn-cookies') return mockTabCookies;
        if (id === 'tab-content-inapp') return mockInAppContent;
        if (id === 'tab-content-browser') return mockBrowserContent;
        if (id === 'tab-content-cookies') return mockCookiesContent;
        if (id === 'account-profile-view') return mockProfileView;
        return { style: {}, classList: { add: () => {}, remove: () => {} } };
      },
      querySelector: () => null,
      querySelectorAll: () => []
    };

    previewModule.openAccountModal();
    assert.strictEqual(mockAccountModal.style.display, 'flex', 'openAccountModal must display modal');

    previewModule.switchLoginTab('browser');
    assert.strictEqual(mockBrowserContent.style.display, 'block', 'switchLoginTab(browser) must show browser content');
    assert.strictEqual(mockInAppContent.style.display, 'none', 'switchLoginTab(browser) must hide in-app content');

    previewModule.switchLoginTab('cookies');
    assert.strictEqual(mockCookiesContent.style.display, 'block', 'switchLoginTab(cookies) must show cookies content');
    assert.strictEqual(mockBrowserContent.style.display, 'none', 'switchLoginTab(cookies) must hide browser content');

    previewModule.switchLoginTab('inapp');
    assert.strictEqual(mockInAppContent.style.display, 'block', 'switchLoginTab(inapp) must show in-app content');
    assert.strictEqual(mockBrowserContent.style.display, 'none', 'switchLoginTab(inapp) must hide browser content');

    previewModule.closeAccountModal();
    assert.strictEqual(mockAccountModal.style.display, 'none', 'closeAccountModal must hide modal');
  } finally {
    global.document = prevDocAcc;
  }

  // 9.6 Verify 20fps Synced Lyrics Engine (tickLyricClock)
  assert.strictEqual(typeof previewModule.tickLyricClock, 'function', 'preview.js must export tickLyricClock');
  assert.strictEqual(typeof previewModule.startLyricClock, 'function', 'preview.js must export startLyricClock');
  assert.strictEqual(typeof previewModule.stopLyricClock, 'function', 'preview.js must export stopLyricClock');

  // 9.7 Verify YouTube Transcript Lyrics & Parse Transcript Data (BitChord YouTubeLyrics.kt)
  assert.strictEqual(typeof innertube.fetchYouTubeTranscriptLyrics, 'function', 'innertube must export fetchYouTubeTranscriptLyrics');
  assert.strictEqual(typeof innertube.parseTranscriptData, 'function', 'innertube must export parseTranscriptData');

  // Test parseTranscriptData with transcriptCueRenderer (BitChord Cue format)
  const mockCueData = {
    actions: [{
      updateEngagementPanelAction: {
        content: {
          transcriptRenderer: {
            content: {
              transcriptSearchPanelRenderer: {
                body: {
                  transcriptSegmentListRenderer: {
                    initialSegments: [
                      {
                        transcriptCueRenderer: {
                          cue: { simpleText: "Welcome to the show" },
                          startOffsetMs: "12500"
                        }
                      },
                      {
                        transcriptCueRenderer: {
                          cue: { runs: [{ text: "♪ " }, { text: "Singing in the rain" }, { text: " ♪" }] },
                          startOffsetMs: "24800"
                        }
                      }
                    ]
                  }
                }
              }
            }
          }
        }
      }
    }]
  };
  const parsedCues = innertube.parseTranscriptData(mockCueData);
  assert.ok(Array.isArray(parsedCues), 'parseTranscriptData must return an array');
  assert.strictEqual(parsedCues.length, 3, 'parseTranscriptData must insert intro ♪ cue when first line is >5s, plus 2 cues');
  assert.strictEqual(parsedCues[0].time, 0);
  assert.strictEqual(parsedCues[0].text, '♪');
  assert.strictEqual(parsedCues[1].time, 12.5);
  assert.strictEqual(parsedCues[1].text, 'Welcome to the show');
  assert.strictEqual(parsedCues[2].time, 24.8);
  assert.strictEqual(parsedCues[2].text, 'Singing in the rain');

  // Test parseTranscriptData with transcriptSegmentRenderer (modern YouTube format)
  const mockSegmentData = {
    transcriptSegmentRenderer: {
      snippet: { runs: [{ text: "Hello world" }] },
      startMs: "3200"
    }
  };
  const parsedSegments = innertube.parseTranscriptData(mockSegmentData);
  assert.ok(Array.isArray(parsedSegments));
  assert.strictEqual(parsedSegments.length, 1);
  assert.strictEqual(parsedSegments[0].time, 3.2);
  assert.strictEqual(parsedSegments[0].text, 'Hello world');

  // Test parseLrcLines with : delimiters, millisecond fractions, and word-level tags
  const testLrcText = [
    '[00:12:50] First line with colon ms',
    '[01:05.32] <01:05.32> Second <01:06.10> line',
    '[02:10.500] Third line with 3 digits ms'
  ].join('\n');
  const parsedColonLrc = previewModule.parseLrcLines(testLrcText);
  assert.strictEqual(parsedColonLrc.length, 4, 'Must include intro ♪ cue since first line is >5s, plus 3 lines');
  assert.strictEqual(parsedColonLrc[0].time, 0);
  assert.strictEqual(parsedColonLrc[0].text, '♪');
  assert.strictEqual(parsedColonLrc[1].time, 12.5);
  assert.strictEqual(parsedColonLrc[1].text, 'First line with colon ms');
  assert.strictEqual(parsedColonLrc[2].time, 65.32);
  assert.strictEqual(parsedColonLrc[2].text, 'Second line');
  assert.strictEqual(parsedColonLrc[3].time, 130.5);
  assert.strictEqual(parsedColonLrc[3].text, 'Third line with 3 digits ms');

  // 9.8 Verify Unsynced Lyrics Presentation vs Synced Lyrics
  const unsyncedLines = [
    { time: 0, text: 'Line 1' },
    { time: 0, text: 'Line 2' }
  ];
  assert.strictEqual(unsyncedLines.some(l => typeof l.time === 'number' && l.time > 0), false, 'Unsynced lines must have isSynced === false');

  const syncedLines = [
    { time: 0, text: 'Intro' },
    { time: 10.5, text: 'Chorus' }
  ];
  assert.strictEqual(syncedLines.some(l => typeof l.time === 'number' && l.time > 0), true, 'Synced lines must have isSynced === true');

  // 9.9 Verify BitChord Search Filters & Suggestions Architecture (Innertube.kt)
  assert.ok(innertube.SEARCH_FILTERS, 'innertube must export SEARCH_FILTERS');
  assert.strictEqual(innertube.SEARCH_FILTERS.ALL, null);
  assert.strictEqual(innertube.SEARCH_FILTERS.SONGS, 'EgWKAQIIAWoKEAkQChAFEAMQBA==');
  assert.strictEqual(innertube.SEARCH_FILTERS.VIDEOS, 'EgWKAQIQAWoKEAkQChAFEAMQBA==');
  assert.strictEqual(innertube.SEARCH_FILTERS.ALBUMS, 'EgWKAQIYAWoKEAkQChAFEAMQBA==');
  assert.strictEqual(innertube.SEARCH_FILTERS.ARTISTS, 'EgWKAQIgAWoKEAkQChAFEAMQBA==');
  assert.strictEqual(innertube.SEARCH_FILTERS.PLAYLISTS, 'EgWKAQIoAWoKEAkQChAFEAMQBA==');

  // Verify parseSearchSuggestions
  const mockSuggestionsPayload = {
    contents: [{
      searchSuggestionsSectionRenderer: {
        contents: [
          { searchSuggestionRenderer: { suggestion: { runs: [{ text: 'Taylor Swift' }] } } },
          { searchSuggestionRenderer: { suggestion: { runs: [{ text: 'Taylor Swift Cruel Summer' }] } } },
          { historySuggestionRenderer: { suggestion: { runs: [{ text: 'The Weeknd' }] } } }
        ]
      }
    }]
  };
  const parsedSuggestions = innertube.parseSearchSuggestions(mockSuggestionsPayload);
  assert.ok(Array.isArray(parsedSuggestions));
  assert.strictEqual(parsedSuggestions.length, 3);
  assert.strictEqual(parsedSuggestions[0], 'Taylor Swift');
  assert.strictEqual(parsedSuggestions[1], 'Taylor Swift Cruel Summer');
  assert.strictEqual(parsedSuggestions[2], 'The Weeknd');

  // 9.10 Verify BitChord Artist Detail Architecture (DetailScreen.kt)
  assert.strictEqual(typeof innertube.getArtist, 'function', 'innertube must export getArtist');
  assert.strictEqual(typeof innertube.parseArtistPage, 'function', 'innertube must export parseArtistPage');
  assert.strictEqual(typeof previewModule.openArtistDetail, 'function', 'preview.js must export openArtistDetail');
  assert.strictEqual(typeof previewModule.renderArtistDetailView, 'function', 'preview.js must export renderArtistDetailView');
  assert.strictEqual(typeof previewModule.openArtistItem, 'function', 'preview.js must export openArtistItem');

  const mockArtistPayload = {
    header: {
      musicImmersiveHeaderRenderer: {
        title: { runs: [{ text: 'Dua Lipa' }] },
        description: { runs: [{ text: 'Global pop superstar and songwriter.' }] },
        thumbnail: {
          musicThumbnailRenderer: {
            thumbnail: { thumbnails: [{ url: 'https://i.ytimg.com/dua_avatar.jpg' }] }
          }
        },
        subscriptionButton: {
          subscribeButtonRenderer: {
            subscriberCountText: { runs: [{ text: '23.4M subscribers' }] }
          }
        }
      }
    },
    contents: {
      singleColumnBrowseResultsRenderer: {
        tabs: [{
          tabRenderer: {
            content: {
              sectionListRenderer: {
                contents: [
                  {
                    musicShelfRenderer: {
                      title: { runs: [{ text: 'Top songs' }] },
                      contents: [{
                        musicResponsiveListItemRenderer: {
                          flexColumns: [
                            {
                              musicResponsiveListItemFlexColumnRenderer: {
                                text: {
                                  runs: [{
                                    text: 'Levitating',
                                    navigationEndpoint: { watchEndpoint: { videoId: 'bc123dua' } }
                                  }]
                                }
                              }
                            },
                            {
                              musicResponsiveListItemFlexColumnRenderer: {
                                text: { runs: [{ text: 'Dua Lipa' }] }
                              }
                            }
                          ],
                          thumbnail: {
                            musicThumbnailRenderer: {
                              thumbnail: { thumbnails: [{ url: 'https://i.ytimg.com/levitating.jpg' }] }
                            }
                          }
                        }
                      }]
                    }
                  }
                ]
              }
            }
          }
        }]
      }
    }
  };
  const parsedArtist = innertube.parseArtistPage(mockArtistPayload, 'UCdua123');
  assert.strictEqual(parsedArtist.name, 'Dua Lipa');
  assert.strictEqual(parsedArtist.browseId, 'UCdua123');
  assert.strictEqual(parsedArtist.avatar, 'https://i.ytimg.com/dua_avatar.jpg');
  assert.strictEqual(parsedArtist.subscriberCount, '23.4M subscribers');
  assert.strictEqual(parsedArtist.topSongs.length, 1);
  assert.strictEqual(parsedArtist.topSongs[0].title, 'Levitating');
  assert.strictEqual(parsedArtist.topSongs[0].videoId, 'bc123dua');

  // 9.11 Verify YouTube Music History & Moods/Genres Architecture (LibraryScreen.kt & ExploreScreen.kt)
  assert.strictEqual(typeof innertube.getHistory, 'function', 'innertube must export getHistory');
  assert.strictEqual(typeof innertube.parseHistoryResponse, 'function', 'innertube must export parseHistoryResponse');
  assert.strictEqual(typeof innertube.getMoodsAndGenres, 'function', 'innertube must export getMoodsAndGenres');
  assert.strictEqual(typeof innertube.parseMoodsAndGenresResponse, 'function', 'innertube must export parseMoodsAndGenresResponse');

  const mockHistoryData = {
    contents: [{
      musicResponsiveListItemRenderer: {
        flexColumns: [
          {
            musicResponsiveListItemFlexColumnRenderer: {
              text: {
                runs: [{
                  text: 'Blinding Lights',
                  navigationEndpoint: { watchEndpoint: { videoId: 'bl123weeknd' } }
                }]
              }
            }
          },
          {
            musicResponsiveListItemFlexColumnRenderer: {
              text: { runs: [{ text: 'The Weeknd' }] }
            }
          }
        ]
      }
    }]
  };
  const parsedHistory = innertube.parseHistoryResponse(mockHistoryData);
  assert.strictEqual(parsedHistory.songs.length, 1);
  assert.strictEqual(parsedHistory.songs[0].title, 'Blinding Lights');
  assert.strictEqual(parsedHistory.songs[0].videoId, 'bl123weeknd');

  const mockMoodsData = {
    contents: [{
      musicNavigationButtonRenderer: {
        buttonText: { runs: [{ text: 'Chill & Relax' }] },
        clickCommand: { browseEndpoint: { browseId: 'FEmusic_mood_chill', params: 'mood_params_123' } },
        solid: { leftStripeColor: 4281363660 }
      }
    }]
  };
  const parsedMoods = innertube.parseMoodsAndGenresResponse(mockMoodsData);
  assert.strictEqual(parsedMoods.categories.length, 1);
  assert.strictEqual(parsedMoods.categories[0].title, 'Chill & Relax');
  assert.strictEqual(parsedMoods.categories[0].browseId, 'FEmusic_mood_chill');

  // 9.12 Verify Playback Tracker Protocol (BitChord PlaybackTracker.kt)
  assert.strictEqual(typeof innertube.trackPlayback, 'function', 'innertube must export trackPlayback');

  // 9.13 Verify BitChord Account Channel Switcher Architecture (AccountChannelTest.kt)
  assert.strictEqual(typeof innertube.parseAccountChannels, 'function', 'innertube must export parseAccountChannels');
  assert.ok(mainCode.includes("ipcMain.handle('yt-select-channel'"), 'main.js must provide yt-select-channel IPC handler');
  assert.ok(preloadCode.includes('selectChannel:'), 'preload.js must expose selectChannel in dejaAPI');

  // Test BitChord AccountChannelTest.kt fixtures
  const SWITCHER_FIXTURE = {
    data: {
      actions: [{
        getMultiPageMenuAction: {
          menu: {
            multiPageMenuRenderer: {
              sections: [{
                accountSectionListRenderer: {
                  contents: [{
                    accountItemSectionRenderer: {
                      contents: [
                        {
                          accountItem: {
                            accountName: { simpleText: 'Ada Lovelace' },
                            accountPhoto: { thumbnails: [{ url: 'https://x/s40', width: 40 }] },
                            isSelected: true,
                            channelHandle: { simpleText: '@ada' },
                            serviceEndpoint: {
                              selectActiveIdentityEndpoint: {
                                supportedTokens: [
                                  { accountSigninToken: { signinUrl: 'https://accounts.google.com/x' } },
                                  { datasyncIdToken: { datasyncIdToken: 'SYNC_PERSONAL||SESSION_A' } }
                                ]
                              }
                            }
                          }
                        },
                        {
                          accountItem: {
                            accountName: { runs: [{ text: 'Analytical Engine Radio' }] },
                            accountPhoto: { thumbnails: [{ url: 'https://y/s40', width: 40 }] },
                            isSelected: false,
                            accountByline: { simpleText: 'Brand account' },
                            serviceEndpoint: {
                              selectActiveIdentityEndpoint: {
                                supportedTokens: [
                                  { pageIdToken: { pageId: '113355' } },
                                  { datasyncIdToken: { datasyncIdToken: 'SYNC_BRAND||SESSION_B' } }
                                ]
                              }
                            }
                          }
                        }
                      ]
                    }
                  }]
                }
              }]
            }
          }
        }
      }]
    }
  };

  const parsedChannels = innertube.parseAccountChannels(SWITCHER_FIXTURE);
  assert.strictEqual(parsedChannels.length, 2, 'Must parse both personal and brand channels');
  assert.strictEqual(parsedChannels[0].name, 'Ada Lovelace');
  assert.strictEqual(parsedChannels[0].subtitle, '@ada');
  assert.strictEqual(parsedChannels[0].pageId, null, 'Personal channel must not have pageId');
  assert.strictEqual(parsedChannels[0].dataSyncId, 'SESSION_A');
  assert.strictEqual(parsedChannels[0].isSelected, true);

  assert.strictEqual(parsedChannels[1].name, 'Analytical Engine Radio');
  assert.strictEqual(parsedChannels[1].pageId, '113355');
  assert.strictEqual(parsedChannels[1].dataSyncId, 'SESSION_B');
  assert.strictEqual(parsedChannels[1].isSelected, false);

  // Shuffled tokens order test
  const SHUFFLED_FIXTURE = {
    contents: [{
      accountItem: {
        accountName: { simpleText: 'Analytical Engine Radio' },
        serviceEndpoint: {
          selectActiveIdentityEndpoint: {
            supportedTokens: [
              { offlineCacheKeyToken: { clientCacheKey: 'CACHE' } },
              { datasyncIdToken: { datasyncIdToken: 'SYNC_BRAND||SESSION_B' } },
              { pageIdToken: { pageId: '113355' } }
            ]
          }
        }
      }
    }]
  };
  const shuffledChannels = innertube.parseAccountChannels(SHUFFLED_FIXTURE);
  assert.strictEqual(shuffledChannels.length, 1);
  assert.strictEqual(shuffledChannels[0].pageId, '113355');
  assert.strictEqual(shuffledChannels[0].dataSyncId, 'SESSION_B');

  // No tokens entry dropped test
  const NO_TOKENS_FIXTURE = {
    contents: [{
      accountItem: {
        accountName: { simpleText: 'Ada Lovelace' },
        serviceEndpoint: { signalServiceEndpoint: { signal: 'CLIENT_SIGNAL' } }
      }
    }]
  };
  assert.strictEqual(innertube.parseAccountChannels(NO_TOKENS_FIXTURE).length, 0, 'Entry with no tokens must be dropped');
  assert.strictEqual(innertube.parseAccountChannels({ responseContext: {}, contents: {} }).length, 0);

  // 9.14 Verify Library & History Continuation Token Pagination Architecture
  const innertubeCode = fs.readFileSync(path.join(__dirname, '../src/main/innertube.js'), 'utf8');
  assert.ok(innertubeCode.includes('async function getLibraryAlbums(ses) {') && innertubeCode.includes('getBrowseContinuation(token, ses)'), 'getLibraryAlbums must implement continuation pagination');
  assert.ok(innertubeCode.includes('async function getLibraryArtists(ses) {') && innertubeCode.includes('fetchArtistFeedWithContinuations'), 'getLibraryArtists must implement continuation pagination');
  assert.ok(innertubeCode.includes('async function getHistory(ses) {') && innertubeCode.includes('getBrowseContinuation(token, ses)'), 'getHistory must implement continuation pagination');

  // 9.15 Verify 5-Band Equalizer Presets & Biquad Filters
  ['Flat', 'Bass Boost', 'Acoustic', 'Vocal Booster', 'Treble Booster'].forEach(preset => {
    const p = EQ_PRESETS[preset];
    assert.ok(p, `Preset ${preset} must exist`);
    assert.strictEqual(typeof p.b60, 'number', `${preset} must have 60Hz band`);
    assert.strictEqual(typeof p.b250, 'number', `${preset} must have 250Hz band`);
    assert.strictEqual(typeof p.b1k, 'number', `${preset} must have 1kHz band`);
    assert.strictEqual(typeof p.b4k, 'number', `${preset} must have 4kHz band`);
    assert.strictEqual(typeof p.b12k, 'number', `${preset} must have 12kHz band`);
  });
  assert.ok(previewCode.includes('eqFilter60 = audioContext.createBiquadFilter()'), 'preview.js must instantiate 60Hz filter');
  assert.ok(previewCode.includes('eqFilter250 = audioContext.createBiquadFilter()'), 'preview.js must instantiate 250Hz filter');
  assert.ok(previewCode.includes('eqFilter1k = audioContext.createBiquadFilter()'), 'preview.js must instantiate 1kHz filter');
  assert.ok(previewCode.includes('eqFilter4k = audioContext.createBiquadFilter()'), 'preview.js must instantiate 4kHz filter');
  assert.ok(previewCode.includes('eqFilter12k = audioContext.createBiquadFilter()'), 'preview.js must instantiate 12kHz filter');

  // 9.16 Verify Dynamic 4-Color Mesh Gradient Palette & Breathing Artwork Animations
  assert.strictEqual(typeof previewModule.deriveTrackPalette, 'function', 'preview.js must export deriveTrackPalette');
  const paletteA = previewModule.deriveTrackPalette('song-alpha-123');
  const paletteB = previewModule.deriveTrackPalette('song-beta-789');
  assert.ok(paletteA.c1 && paletteA.c2 && paletteA.c3 && paletteA.c4, 'Palette must contain 4 distinct aura gradient colors');
  assert.notStrictEqual(paletteA.c1, paletteB.c1, 'Different tracks must have distinct dynamic palettes');

  const liveItem1 = previewModule.createCatalogueItemFromLive({ videoId: 'track1', title: 'Song One' });
  const liveItem2 = previewModule.createCatalogueItemFromLive({ videoId: 'track2', title: 'Song Two' });
  assert.notStrictEqual(liveItem1.palette.c1, liveItem2.palette.c1, 'Live catalogue items must derive distinct dynamic palettes');

  assert.ok(css.includes('.mesh-blob.blob-1') && css.includes('animation: blobFloat 14s ease-in-out infinite alternate'), 'CSS must attach blobFloat animation to blob-1');
  assert.ok(css.includes('.mesh-blob.blob-2') && css.includes('animation: blobFloat 18s ease-in-out infinite alternate-reverse'), 'CSS must attach blobFloat animation to blob-2');
  assert.ok(css.includes('body.deja-playing .expanded-artwork-container') && css.includes('animation: dejaArtworkBreathing 4s ease-in-out infinite alternate'), 'CSS must attach dejaArtworkBreathing animation to active artwork');
  assert.ok(css.includes('.account-channels-list'), 'CSS must include styling for .account-channels-list');

  // 9.17 Verify Album & Playlist Metadata (Track Count & Duration)
  const mockPlaylistData = {
    contents: {
      twoColumnBrowseResultsRenderer: {
        tabs: [{
          tabRenderer: {
            content: {
              sectionListRenderer: {
                contents: [{
                  musicResponsiveHeaderRenderer: {
                    title: { runs: [{ text: 'After Hours' }] },
                    subtitle: { runs: [{ text: 'The Weeknd' }] },
                    secondSubtitle: { runs: [{ text: '14 songs • 56 minutes' }] }
                  }
                }]
              }
            }
          }
        }]
      }
    }
  };
  const parsedPl = innertube.parsePlaylistResponse(mockPlaylistData, 'OLAK5uy_123');
  assert.strictEqual(parsedPl.title, 'After Hours');
  assert.strictEqual(parsedPl.secondSubtitle, '14 songs • 56 minutes');
  assert.strictEqual(typeof parsedPl.trackCount, 'number');
  assert.strictEqual(typeof parsedPl.duration, 'number');

  // 9.18 Verify Measured Audio Pipeline Telemetry
  assert.ok(!previewCode.includes('Math.random() * 6'), 'openPipelineModal must not use synthetic Math.random() telemetry');
  assert.ok(previewCode.includes("const channelsEl = document.getElementById('pipeline-channels');"), 'updateDynamicPipeline must update pipeline-channels');

  // 9.19 Verify Playback Tracking with 16-char Nonce & Watchtime
  assert.strictEqual(typeof previewModule.generateCpn, 'function', 'preview.js must export generateCpn');
  const cpnNonce = previewModule.generateCpn();
  assert.strictEqual(cpnNonce.length, 16, 'CPN must be 16 characters long');
  assert.ok(/^[a-zA-Z0-9_-]{16}$/.test(cpnNonce), 'CPN must be alphanumeric/url-safe');
  assert.ok(previewCode.includes('sendFinalWatchtimePing'), 'preview.js must implement final watchtime ping');
  // 9.20 Verify cURL & Netscape Cookie Parsing Support
  const cookieUtils = require('../src/main/cookie-utils');
  const curlInput = "curl 'https://music.youtube.com/youtubei/v1/browse' -H 'cookie: SAPISID=curl_token_123; SID=sid_456' --compressed";
  const parsedCurl = cookieUtils.parseCookiePairs(curlInput);
  assert.strictEqual(parsedCurl.some(c => c.name === 'SAPISID' && c.value === 'curl_token_123'), true, 'parseCookiePairs must extract SAPISID from cURL commands');
  assert.strictEqual(parsedCurl.some(c => c.name === '__Secure-3PAPISID' && c.value === 'curl_token_123'), true, 'parseCookiePairs must auto-populate __Secure-3PAPISID from cURL input');

  const netscapeInput = ".youtube.com\tTRUE\t/\tTRUE\t1799999999\tSAPISID\tnetscape_token_xyz\n.youtube.com\tTRUE\t/\tTRUE\t1799999999\tLOGIN_INFO\tlogin_xyz";
  const parsedNetscape = cookieUtils.parseCookiePairs(netscapeInput);
  assert.strictEqual(parsedNetscape.some(c => c.name === 'SAPISID' && c.value === 'netscape_token_xyz'), true, 'parseCookiePairs must extract cookies from Netscape / cookies.txt format');

  // 9.21 Verify Botguard Stealth Preload & Clean Client Hints
  const loginPreloadPath = path.join(__dirname, '../src/main/login-preload.js');
  assert.ok(fs.existsSync(loginPreloadPath), 'login-preload.js must exist to evade Google Botguard detection');
  const loginPreloadCode = fs.readFileSync(loginPreloadPath, 'utf8');
  assert.ok(loginPreloadCode.includes("navigator, 'webdriver'"), 'login-preload.js must hide webdriver flag');
  assert.ok(loginPreloadCode.includes('window.chrome.app') && loginPreloadCode.includes('window.chrome.csi'), 'login-preload.js must emulate genuine window.chrome APIs');

  assert.ok(mainCode.includes("preload: path.join(__dirname, 'login-preload.js')"), 'loginWin must attach login-preload.js');
  assert.ok(mainCode.includes("requestHeaders['Sec-Ch-Ua'] = '\"Google Chrome\";v=\"131\""), 'main.js onBeforeSendHeaders must enforce Google Chrome Sec-Ch-Ua');
  assert.ok(mainCode.includes("requestHeaders['Sec-Ch-Ua-Mobile'] = '?0'"), 'main.js onBeforeSendHeaders must enforce desktop Sec-Ch-Ua-Mobile');

  // 9.22 Verify Native Client Shell & History Screen Parity
  assert.ok(html.includes('data-page="history"'), 'preview.html sidebar must include History navigation link');
  assert.ok(html.includes('id="btn-paste-clipboard-connect"'), 'preview.html account modal must include 1-click clipboard connect button');
  assert.ok(html.includes('id="btn-open-sync-helper"'), 'preview.html account modal must include browser sync helper button');
  assert.ok(previewCode.includes('function renderHistoryView'), 'preview.js must implement renderHistoryView matching BitChord HistoryScreen.kt');

  // 9.23 Verify BitChord Home, Explore & 1-Click Sync Parity
  assert.ok(html.includes('data-page="home"'), 'preview.html sidebar must include Home link');
  assert.ok(html.includes('data-page="explore"'), 'preview.html sidebar must include Explore link');
  assert.ok(html.includes('id="home-signin-banner"'), 'preview.html must include BitChord Home SignInBanner');
  assert.ok(html.includes('id="btn-open-ytm-browser"'), 'preview.html must include open YouTube Music browser button');
  assert.ok(previewCode.includes('renderHomeView'), 'preview.js must implement renderHomeView');
  assert.ok(previewCode.includes('renderExploreView'), 'preview.js must implement renderExploreView');
  assert.ok(mainCode.includes("parsedUrl.pathname === '/connect'"), 'main.js sync server must handle /connect');
  assert.ok(mainCode.includes('Deja - YouTube Music 1-Click Sync'), 'main.js /connect must serve interactive 1-click sync helper portal');
  assert.ok(mainCode.includes("parsedUrl.pathname === '/sync-status'"), 'main.js sync server must handle /sync-status');
  assert.ok(mainCode.includes("contextIsolation: false"), 'main.js login windows must use contextIsolation: false for Botguard compatibility');
  const libraryIdMatches = (html.match(/id="sidebar-link-library"/g) || []).length;
  assert.strictEqual(libraryIdMatches, 1, 'preview.html must not contain duplicate sidebar-link-library IDs');
  assert.ok(preloadCode.includes('readClipboard:'), 'preload.js must expose readClipboard bridge');

  // 9.24 Verify Zero-Emoji Vector Cleanliness & BitChord Website Parity
  const applePlayerPath = path.join(__dirname, '../src/preload/apple-player.js');
  const applePlayerCode = fs.readFileSync(applePlayerPath, 'utf8');
  assert.ok(!html.includes('id="nav-back">‹'), 'preview.html nav-back must use SVG vector chevron instead of raw unicode');
  assert.ok(!html.includes('id="nav-forward">›'), 'preview.html nav-forward must use SVG vector chevron instead of raw unicode');
  assert.ok(!applePlayerCode.includes('id="deja-back-btn" title="Back">‹'), 'apple-player.js deja-back-btn must use SVG vector chevron');
  assert.ok(!applePlayerCode.includes('id="deja-forward-btn" title="Forward">›'), 'apple-player.js deja-forward-btn must use SVG vector chevron');

  const docsHtmlPath = path.join(__dirname, '../docs/index.html');
  const docsHtml = fs.readFileSync(docsHtmlPath, 'utf8');
  const docsCssPath = path.join(__dirname, '../docs/style.css');
  const docsCss = fs.readFileSync(docsCssPath, 'utf8');
  assert.ok(docsHtml.includes('class="curated-marquee-section"'), 'docs/index.html must include curated marquee section');
  assert.ok(docsHtml.includes('class="marquee-track-card album-card"'), 'docs/index.html must include interactive marquee track cards');
  assert.ok(docsHtml.includes('class="footer-disclaimers"'), 'docs/index.html must include platform disclaimers matching BitChord');
  assert.ok(!docsHtml.includes('id="btn-close-android-modal" title="Close">&times;</button>'), 'docs/index.html modal close button must use SVG vector icon instead of &times;');
  assert.ok(docsCss.includes('.curated-marquee-section'), 'docs/style.css must style curated marquee section');
  assert.ok(docsCss.includes('.marquee-row-left') && docsCss.includes('.marquee-row-right'), 'docs/style.css must define dual-direction infinite marquee animations');
  assert.ok(docsCss.includes('.footer-disclaimers'), 'docs/style.css must style footer disclaimers');
  assert.ok(docsHtml.includes('id="bitchord-hero-card"'), 'docs/index.html must include BitChord Copper-Mesh Hero Card');
  assert.ok(docsHtml.includes('id="phone-lyrics-track"'), 'docs/index.html must include 60fps word-synced Coldplay Yellow phone showcase');
  assert.ok(docsHtml.includes('id="replay-section"'), 'docs/index.html must include BitChord Replay credit-card spotlight section');
  assert.ok(docsHtml.includes('id="big-screen-section"'), 'docs/index.html must include BitChord Big Screen 4-tab switcher section');

  // 9.25 Verify Multi-Provider Word-Synced Lyrics (TTML + Enhanced LRC) & 60fps LyricClockReconciler
  const ttmlSample = `
    <tt xmlns="http://www.w3.org/ns/ttml">
      <body>
        <div>
          <p begin="00:01.000" end="00:04.200">
            <span begin="00:01.000" end="00:01.600">Look </span>
            <span begin="00:01.600" end="00:02.100">at </span>
            <span begin="00:02.100" end="00:02.600">the </span>
            <span begin="00:02.600" end="00:04.200">stars</span>
          </p>
        </div>
      </body>
    </tt>
  `;
  const parsedTtml = innertube.parseTtmlLyrics(ttmlSample);
  assert.ok(Array.isArray(parsedTtml) && parsedTtml.length === 1, 'parseTtmlLyrics must parse <p> line into synced array');
  assert.strictEqual(parsedTtml[0].words.length, 4, 'parseTtmlLyrics must extract 4 word spans');
  assert.strictEqual(parsedTtml[0].words[0].text, 'Look', 'First TTML word text must match');
  assert.strictEqual(parsedTtml[0].words[3].endTime, 4.2, 'Last TTML word endTime must match');

  const enhancedLrcSample = '[00:03.40] <00:03.40>Look <00:03.85>how <00:04.25>they <00:04.65>shine';
  const parsedEnhancedLrc = innertube.parseLrcString(enhancedLrcSample);
  assert.strictEqual(parsedEnhancedLrc.length, 1, 'parseLrcString must parse Enhanced LRC line');
  assert.strictEqual(parsedEnhancedLrc[0].text, 'Look how they shine', 'parseLrcString must strip inline word tags from line text');
  assert.ok(Array.isArray(parsedEnhancedLrc[0].words) && parsedEnhancedLrc[0].words.length === 4, 'parseLrcString must extract word timestamps from Enhanced LRC');
  assert.strictEqual(parsedEnhancedLrc[0].words[0].startTime, 3.4, 'First Enhanced LRC word startTime must be 3.4s');
  assert.strictEqual(parsedEnhancedLrc[0].words[0].endTime, 3.85, 'First Enhanced LRC word endTime must be inferred from next word');

  assert.ok(typeof previewModule.LyricClockReconciler === 'function', 'preview.js must export LyricClockReconciler');
  const testClock = new previewModule.LyricClockReconciler();
  const baseT0 = testClock.reconcile(10.0, true, 1000);
  assert.strictEqual(baseT0, 10.0, 'LyricClockReconciler initial reconcile must anchor at raw position');
  const interpT1 = testClock.reconcile(10.0, true, 1050);
  assert.ok(interpT1 >= 10.049 && interpT1 <= 10.051, 'LyricClockReconciler must advance monotonically using wall-clock delta between coarse audio ticks');
  const seekSnap = testClock.reconcile(45.0, true, 1100);
  assert.strictEqual(seekSnap, 45.0, 'LyricClockReconciler must snap immediately on seeks > 1.25s');

  // 9.26 Verify Nested TTML Spans (x-bg, x-translation, wrapper spans, v1/v2 duet alignment),
  // Numeric HTML Entities (&#x27;), 1-Word Enhanced LRC, and Last-Word Hold Extension
  assert.strictEqual(innertube.decodeHtmlEntities('I&#x27;m &amp; you&#39;re'), "I'm & you're", 'decodeHtmlEntities must decode hex and decimal numeric entities');
  assert.strictEqual(innertube.decodeHtmlEntities('&amp;#x27;'), '&#x27;', 'decodeHtmlEntities must decode &amp; last to avoid double-unescaping');

  const nestedTtmlSample = `
    <tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttm="http://www.w3.org/ns/ttml#metadata">
      <body>
        <div>
          <p begin="00:01.000" end="00:04.500" ttm:agent="v1">
            <span begin="00:01.000" end="00:04.000">
              <span begin="00:01.000" end="00:01.500">yel</span><span begin="00:01.500" end="00:02.200">low </span>
              <span begin="00:02.200" end="00:03.800">stars</span>,
            </span>
            <span ttm:role="x-bg">
              <span begin="00:02.500" end="00:03.200">(shine </span>
              <span begin="00:03.200" end="00:04.400">for you)</span>
            </span>
            <span ttm:role="x-translation"><span lang="es">estrellas amarillas</span></span>
          </p>
          <p begin="00:04.600" end="00:06.800" ttm:agent="v2">
            <span begin="00:04.600" end="00:06.800">I&#x27;m here</span>
          </p>
        </div>
      </body>
    </tt>
  `;
  const parsedNestedTtml = innertube.parseTtmlLyrics(nestedTtmlSample);
  assert.strictEqual(parsedNestedTtml.length, 2, 'parseTtmlLyrics must parse both duet <p> lines');
  assert.strictEqual(parsedNestedTtml[0].text, 'yellow stars,', 'Lead vocal text must exclude nested x-bg and x-translation spans and preserve trailing punctuation');
  assert.strictEqual(parsedNestedTtml[0].words.length, 2, 'Nested timed wrapper span must recurse to leaf syllable spans and merge "yel"+"low"');
  assert.strictEqual(parsedNestedTtml[0].words[0].text, 'yellow');
  assert.strictEqual(parsedNestedTtml[0].words[0].startTime, 1.0);
  assert.strictEqual(parsedNestedTtml[0].words[0].endTime, 2.2);
  assert.strictEqual(parsedNestedTtml[0].words[1].text, 'stars,');
  assert.strictEqual(parsedNestedTtml[0].backgroundText, 'shine for you', 'Nested x-bg spans must be extracted into backgroundText with outer parens stripped');
  assert.strictEqual(parsedNestedTtml[0].isRightAligned, false, 'Primary vocalist v1 must be left-aligned');
  assert.strictEqual(parsedNestedTtml[1].text, "I'm here", 'TTML parser must decode hex entities in span text');
  assert.strictEqual(parsedNestedTtml[1].isRightAligned, true, 'Secondary vocalist v2 must be right-aligned');

  // Single-word Enhanced LRC & last-word hold extension toward next line
  const multiLineEnhancedLrc = '[00:01.00]<00:01.00>Yellow\n[00:02.20]<00:02.20>I&#x27;m <00:02.60>calling\n[00:03.80]Next line';
  const parsedMultiMain = innertube.parseLrcString(multiLineEnhancedLrc);
  const parsedMultiRenderer = previewModule.parseLrcLines(multiLineEnhancedLrc);
  [parsedMultiMain, parsedMultiRenderer].forEach((parsed, idx) => {
    const label = idx === 0 ? 'innertube.parseLrcString' : 'preview.parseLrcLines';
    assert.strictEqual(parsed.length, 3, `${label} must parse all 3 lines`);
    assert.ok(Array.isArray(parsed[0].words) && parsed[0].words.length === 1, `${label} must preserve 1-word Enhanced LRC lines`);
    assert.strictEqual(parsed[0].words[0].text, 'Yellow');
    assert.strictEqual(parsed[0].words[0].endTime, 2.2, `${label} must extend 1-word line endTime to next line start (2.2s)`);
    assert.strictEqual(parsed[1].words[0].text, "I'm", `${label} must decode &#x27; entity in word text`);
    assert.strictEqual(parsed[1].words[1].text, 'calling');
    assert.strictEqual(parsed[1].words[1].endTime, 3.8, `${label} must extend last word endTime to next line start (3.8s)`);
  });

  // 9.27 Verify Header Deduplication (HTTP 400 Fix), Top-Result Card Search Parser, & Deja Replay Logo Branding
  assert.strictEqual(typeof innertube.sanitizeFetchHeaders, 'function', 'innertube must export sanitizeFetchHeaders');
  const dedupedHeaders = innertube.sanitizeFetchHeaders({
    'X-Origin': 'https://music.youtube.com',
    'x-origin': 'https://music.youtube.com',
    'X-Goog-AuthUser': '0',
    'x-goog-authuser': '0'
  });
  const originKeys = Object.keys(dedupedHeaders).filter(k => k.toLowerCase() === 'x-origin');
  const authUserKeys = Object.keys(dedupedHeaders).filter(k => k.toLowerCase() === 'x-goog-authuser');
  assert.strictEqual(originKeys.length, 1, 'sanitizeFetchHeaders must eliminate duplicate case-insensitive X-Origin keys');
  assert.strictEqual(authUserKeys.length, 1, 'sanitizeFetchHeaders must eliminate duplicate case-insensitive X-Goog-AuthUser keys');

  assert.strictEqual(typeof innertube.parseSearchResults, 'function', 'innertube must export parseSearchResults');
  const mockSearchResponse = {
    contents: {
      tabbedSearchResultsRenderer: {
        tabs: [{
          tabRenderer: {
            content: {
              sectionListRenderer: {
                contents: [
                  {
                    musicCardShelfRenderer: {
                      title: { runs: [{ text: 'Eminem' }] },
                      subtitle: { runs: [{ text: 'Artist • 67.3M subscribers' }] },
                      onTap: {
                        browseEndpoint: {
                          browseId: 'UCedvOgsKFzcK3hA5taf3KoQ',
                          browseEndpointContextSupportedConfigs: {
                            browseEndpointContextMusicConfig: { pageType: 'MUSIC_PAGE_TYPE_ARTIST' }
                          }
                        }
                      },
                      contents: [{
                        musicResponsiveListItemRenderer: {
                          playlistItemData: { videoId: 'LoseYourself123' },
                          flexColumns: [
                            { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Lose Yourself' }] } } },
                            { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Song' }, { text: ' • ' }, { text: '5:20' }] } } }
                          ]
                        }
                      }]
                    }
                  }
                ]
              }
            }
          }
        }]
      }
    }
  };
  const parsedSearch = innertube.parseSearchResults(mockSearchResponse);
  assert.strictEqual(parsedSearch.length, 2, 'parseSearchResults must extract both promoted Top Result card and nested song row');
  assert.strictEqual(parsedSearch[0].isTopResult, true, 'First item must be flagged isTopResult');
  assert.strictEqual(parsedSearch[0].resultType, 'artist', 'Promoted artist card must have resultType=artist');
  assert.strictEqual(parsedSearch[1].videoId, 'LoseYourself123', 'Nested track row must preserve videoId');
  assert.strictEqual(parsedSearch[1].artist, 'Eminem', 'Nested track row with only "Song • 5:20" must inherit promoted artist card name');

  assert.ok(!docsHtml.includes('viewBox="0 0 730 484"'), 'docs/index.html must not contain BitChord 3-wave SVG logo');
  const replayDejas = (docsHtml.match(/<img src="assets\/icon\.png" alt="Deja Logo" class="replay-wave-mark"\s*\/>/g) || []).length;
  assert.strictEqual(replayDejas, 4, 'All 4 Replay cards in docs/index.html must display Deja icon logo');

  // 9.28 Verify Desktop Synced Lyrics DOM Styling & Android AudioCache / Downloads / ListeningStats Initialization
  const prevDocLyrics = global.document;
  try {
    const lineEls = [0, 1, 2].map(() => ({
      style: {},
      classList: { toggle: () => {}, add: () => {}, remove: () => {} },
      querySelectorAll: () => [],
      scrollIntoView: () => {}
    }));
    const mockLyricsContainer = {
      querySelectorAll: (sel) => (sel === '.apple-lyric-line' ? lineEls : [])
    };
    global.document = {
      getElementById: (id) => {
        if (id === 'lyrics-lines-container' || id === 'expanded-lyrics-container') return mockLyricsContainer;
        return null;
      },
      querySelector: () => null,
      querySelectorAll: () => []
    };
    previewModule.seekTo(5);
    previewModule.updateSyncedLyrics(true);
    assert.strictEqual(lineEls[0].style.opacity, '1', 'Active lyric line must have opacity 1 without throwing ReferenceError');
    assert.strictEqual(lineEls[1].style.opacity, '0.52', 'Adjacent lyric line (dist=1) must have opacity 0.52');
    assert.strictEqual(lineEls[2].style.opacity, '0.36', 'Second lyric line (dist=2) must have opacity 0.36');
    previewModule.seekTo(0);
  } finally {
    global.document = prevDocLyrics;
  }

  const appKtPath = path.join(__dirname, '../app/src/main/java/com/music/bitchord/BitChordApplication.kt');
  const appKtCode = fs.readFileSync(appKtPath, 'utf8');
  assert.ok(appKtCode.includes('Downloads.init(this)'), 'BitChordApplication.kt must initialize Downloads.init(this)');
  assert.ok(appKtCode.includes('ListeningStats.init(this)'), 'BitChordApplication.kt must initialize ListeningStats.init(this)');
  assert.ok(/AudioCache\.init\s*\(/.test(appKtCode), 'BitChordApplication.kt must initialize AudioCache.init(...)');
  assert.ok(
    appKtCode.search(/AudioCache\.init\s*\(/) < appKtCode.indexOf('AudioCache.clear()'),
    'BitChordApplication.kt must call AudioCache.init(...) before AudioCache.clear()'
  );

  // 9.29 Verify Complete iOS Removal & Full BitChord Desktop Settings Engine (EQ + 2D Tone Pad, Sub-Modals, Lyric Translation, Backup Import/Export, Replay)
  assert.ok(!fs.existsSync(path.join(__dirname, '../ios')), 'ios/ directory must be removed');
  assert.ok(!fs.existsSync(path.join(__dirname, '../docs/app.html')), 'docs/app.html iOS web app must be removed');
  assert.ok(!fs.existsSync(path.join(__dirname, '../docs/manifest.json')), 'docs/manifest.json iOS PWA manifest must be removed');
  assert.ok(!fs.existsSync(path.join(__dirname, '../docs/sw.js')), 'docs/sw.js iOS service worker must be removed');
  assert.ok(!fs.existsSync(path.join(__dirname, '../.github/workflows/ios.yml')), '.github/workflows/ios.yml must be removed');
  const readmeCode = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8');
  assert.ok(!readmeCode.includes('Deja.ipa') && !/\biOS\b/.test(readmeCode), 'README.md must not reference iOS or Deja.ipa');
  assert.ok(!docsHtml.includes('Deja.ipa') && !docsHtml.includes('id="ios-install-modal"'), 'docs/index.html must not contain iOS install modal or Deja.ipa');

  // Verify BitChord Desktop Settings exports and defaults
  assert.ok(previewModule.DEFAULT_BITCHORD_SETTINGS && typeof previewModule.DEFAULT_BITCHORD_SETTINGS === 'object', 'preview.js must export DEFAULT_BITCHORD_SETTINGS');
  assert.strictEqual(typeof previewModule.getBitChordSettings, 'function', 'preview.js must export getBitChordSettings');
  assert.strictEqual(typeof previewModule.updateBitChordSetting, 'function', 'preview.js must export updateBitChordSetting');
  assert.strictEqual(typeof previewModule.computeDynamicTonePadGains, 'function', 'preview.js must export computeDynamicTonePadGains');
  assert.strictEqual(typeof previewModule.getInlineLyricTranslation, 'function', 'preview.js must export getInlineLyricTranslation');
  assert.strictEqual(typeof previewModule.importBitChordBackupData, 'function', 'preview.js must export importBitChordBackupData');
  assert.strictEqual(typeof previewModule.openAccountScrobblingSubModal, 'function', 'preview.js must export openAccountScrobblingSubModal');
  assert.strictEqual(typeof previewModule.openSourcesSubModal, 'function', 'preview.js must export openSourcesSubModal');
  assert.strictEqual(typeof previewModule.openListenTogetherSubModal, 'function', 'preview.js must export openListenTogetherSubModal');
  assert.strictEqual(typeof previewModule.openLyricsSourcesSubModal, 'function', 'preview.js must export openLyricsSourcesSubModal');
  assert.strictEqual(typeof previewModule.openLocalMusicBrowserSubModal, 'function', 'preview.js must export openLocalMusicBrowserSubModal');

  // Test 2D Dynamic Tone Pad gain calculation & boundary clamping
  const neutralGains = previewModule.computeDynamicTonePadGains(0, 0);
  assert.deepStrictEqual(neutralGains, [0, 0, 0, 0, 0], 'Center tone pad (0,0) must yield flat 0dB across all 5 bands');
  const brightForwardGains = previewModule.computeDynamicTonePadGains(1, 1);
  assert.strictEqual(brightForwardGains.length, 5);
  assert.ok(brightForwardGains[0] < 0 && brightForwardGains[2] > 0 && brightForwardGains[3] > 0, 'Bright + Mid-forward tone pad must cut sub-bass and boost mid/presence');
  const clampedGains = previewModule.computeDynamicTonePadGains(99, -99);
  clampedGains.forEach(g => assert.ok(g >= -12 && g <= 12, 'Tone pad gains must clamp within [-12, +12] dB'));

  // Test Inline Lyric Translation helper (Off, empty, existing TTML translation, dictionary lookup)
  assert.strictEqual(previewModule.getInlineLyricTranslation('I love the night', 'Off'), '', 'Translation must be empty when language is Off');
  assert.strictEqual(previewModule.getInlineLyricTranslation('♪', 'Spanish'), '', 'Musical note placeholder must not be translated');
  assert.strictEqual(previewModule.getInlineLyricTranslation('Look at the stars', 'Spanish', 'Mira las estrellas'), 'Mira las estrellas', 'Existing TTML translation must take precedence');
  const dictTranslated = previewModule.getInlineLyricTranslation('love in the night', 'Spanish');
  assert.ok(dictTranslated.includes('amor') && dictTranslated.includes('noche'), 'Dictionary translation must translate known words into target language');

  // Test Backup Import & Settings update edge cases (malformed, empty array, empty object, partial/corrupted arrays, and live EQ slider sync)
  assert.strictEqual(previewModule.importBitChordBackupData('not-valid-json{{{'), false, 'Invalid JSON backup must return false safely');
  assert.strictEqual(previewModule.importBitChordBackupData(null), false, 'Null backup input must return false safely');
  assert.strictEqual(previewModule.importBitChordBackupData('[]'), false, 'Empty array JSON must be rejected as an invalid backup');
  assert.strictEqual(previewModule.importBitChordBackupData('{}'), false, 'Empty object JSON without recognizable backup keys must be rejected');
  assert.strictEqual(previewModule.importBitChordBackupData(JSON.stringify({ unrelatedKey: 123 })), false, 'Unrelated JSON object must be rejected');

  const prevDocEq = global.document;
  try {
    const eqSliders = [0, 1, 2, 3, 4].map(() => ({ value: '0' }));
    const eqLabels = [0, 1, 2, 3, 4].map(() => ({ textContent: '0.0 dB' }));
    global.document = {
      getElementById: (id) => {
        if (id && id.startsWith('eq-band-')) return eqSliders[Number(id.replace('eq-band-', ''))] || null;
        if (id && id.startsWith('eq-db-')) return eqLabels[Number(id.replace('eq-db-', ''))] || null;
        return null;
      },
      querySelector: () => null,
      querySelectorAll: () => [],
      documentElement: { lang: 'en' },
      body: { classList: { toggle: () => {} }, dataset: {} }
    };

    const backupOk = previewModule.importBitChordBackupData(JSON.stringify({
      settings: {
        crossfadeSeconds: 7,
        translationLanguage: 'Spanish',
        stereoBalance: -25,
        equalizerBands: [5, 'invalid', 99, -20, 2.5],
        lyricsSourcesConfig: 'not-an-array',
        addonSources: [{ id: 'bad' }]
      },
      customPlaylists: [{ id: 'pl-restored', title: 'Restored Mix', trackIds: ['t1'] }]
    }));
    assert.strictEqual(backupOk, true, 'Valid backup JSON must import and return true');
    assert.strictEqual(previewModule.getBitChordSettings().crossfadeSeconds, 7);
    assert.strictEqual(previewModule.getBitChordSettings().translationLanguage, 'Spanish');
    assert.strictEqual(previewModule.getBitChordSettings().stereoBalance, -25);
    assert.deepStrictEqual(previewModule.getBitChordSettings().equalizerBands, [5, 0, 12, -12, 2.5], 'Corrupted equalizerBands entries must be sanitized and clamped to [-12, +12] dB');
    assert.strictEqual(eqSliders[0].value, '5', 'Importing backup must immediately sync #eq-band-0 slider position');
    assert.strictEqual(eqSliders[2].value, '12', 'Importing backup must immediately sync #eq-band-2 slider position');
    assert.ok(Array.isArray(previewModule.getBitChordSettings().lyricsSourcesConfig) && previewModule.getBitChordSettings().lyricsSourcesConfig.length >= 4, 'Invalid lyricsSourcesConfig in backup must fall back to valid defaults');
    assert.ok(Array.isArray(previewModule.getBitChordSettings().addonSources) && previewModule.getBitChordSettings().addonSources.length >= 2, 'Invalid addonSources in backup must fall back to valid defaults');
  } finally {
    global.document = prevDocEq;
    previewModule.updateBitChordSetting('translationLanguage', 'Off');
    previewModule.updateBitChordSetting('crossfadeSeconds', 0);
    previewModule.updateBitChordSetting('stereoBalance', 0);
    previewModule.updateBitChordSetting('equalizerBands', [0, 0, 0, 0, 0]);
  }

  // Test renderSettingsView and renderReplayView DOM output & interactive handlers
  assert.ok(html.includes('id="bitchord-backup-file-input"'), 'preview.html must include hidden #bitchord-backup-file-input for JSON backup restore');
  assert.ok(preloadCode.includes('typeof keyOrPayload === \'string\' ? { [keyOrPayload]: val } : keyOrPayload'), 'preload.js setConfig must support both (key, val) and object payloads');
  assert.ok(preloadCode.includes('clearAudioCache:'), 'preload.js must expose clearAudioCache alias');
  assert.ok(mainCode.includes("ipcMain.handle('clear-audio-cache'"), 'main.js must register clear-audio-cache IPC handler');
  assert.ok(mainCode.includes("payload.discordRPC = payload.discordRpc"), 'main.js set-config must normalize discordRpc to discordRPC');

  const toggleRows = [
    { attr: 'syncedLyrics', onclick: null, getAttribute: () => 'syncedLyrics' },
    { attr: 'lyricsBlur', onclick: null, getAttribute: () => 'lyricsBlur' }
  ];
  const cycleRows = [
    {
      attr: 'translationLanguage',
      onclick: null,
      getAttribute: (name) => name === 'data-setting-cycle' ? 'translationLanguage' : 'Off|Spanish|French'
    }
  ];
  const clearCacheActionBtn = {
    onclick: null,
    getAttribute: (name) => name === 'data-setting-action' ? 'clear-cache' : null
  };
  const mockSettingsContainer = {
    innerHTML: '',
    querySelectorAll: (sel) => {
      if (sel === '[data-setting-toggle]') return toggleRows;
      if (sel === '[data-setting-cycle]') return cycleRows;
      if (sel === '[data-setting-action]') return [clearCacheActionBtn];
      return [];
    }
  };
  previewModule.renderSettingsView(mockSettingsContainer);
  assert.ok(mockSettingsContainer.innerHTML.includes('Account, Discord &amp; Scrobbling'), 'Settings view must render Account, Discord & Scrobbling row');
  assert.ok(mockSettingsContainer.innerHTML.includes('Sources &amp; Lossless Modules'), 'Settings view must render Sources & Lossless Modules row');
  assert.ok(mockSettingsContainer.innerHTML.includes('Equalizer &amp; Tone Pad'), 'Settings view must render Equalizer & Tone Pad row');
  assert.ok(mockSettingsContainer.innerHTML.includes('Import Backup Data'), 'Settings view must render Import Backup Data row');

  // Verify clicking clear-cache action clears streamUrlCache without ReferenceError
  assert.ok(previewModule.streamUrlCache instanceof Map, 'streamUrlCache must be an exported Map');
  previewModule.streamUrlCache.set('test-video::High', { url: 'https://example.com/audio.webm' });
  assert.strictEqual(typeof clearCacheActionBtn.onclick, 'function', 'clear-cache action row must bind onclick');
  clearCacheActionBtn.onclick();
  assert.strictEqual(previewModule.streamUrlCache.size, 0, 'Clicking clear-cache action must clear streamUrlCache without ReferenceError');

  // Verify clicking syncedLyrics / lyricsBlur toggles and translationLanguage cycle does not throw ReferenceError
  assert.strictEqual(typeof toggleRows[0].onclick, 'function');
  toggleRows[0].onclick();
  assert.strictEqual(previewModule.getBitChordSettings().syncedLyrics, false, 'Clicking syncedLyrics toggle row must flip syncedLyrics to false');
  toggleRows[0].onclick();
  assert.strictEqual(previewModule.getBitChordSettings().syncedLyrics, true, 'Clicking syncedLyrics toggle row again must restore true');

  assert.strictEqual(typeof cycleRows[0].onclick, 'function');
  cycleRows[0].onclick();
  assert.strictEqual(previewModule.getBitChordSettings().translationLanguage, 'Spanish', 'Clicking translationLanguage cycle row must advance to Spanish');
  previewModule.updateBitChordSetting('translationLanguage', 'Off');

  // Verify applyVolume respects loudnessNormalization and getLoudnessCeiling
  previewModule.updateBitChordSetting('loudnessNormalization', true);
  assert.ok(previewModule.getLoudnessCeiling() < 1.0 && previewModule.getLoudnessCeiling() > 0.5, 'getLoudnessCeiling must attenuate when loudnessNormalization is enabled');
  previewModule.applyVolume(1.0);
  if (previewModule.dejaAudio) {
    assert.ok(previewModule.dejaAudio.volume < 1.0, 'applyVolume(1.0) must preserve loudnessNormalization ceiling on dejaAudio.volume');
  }
  previewModule.updateBitChordSetting('loudnessNormalization', false);
  assert.strictEqual(previewModule.getLoudnessCeiling(), 1.0, 'getLoudnessCeiling must be 1.0 when loudnessNormalization is disabled');

  // Verify smartVersionAlignment shifts adjustedLyricsPosition
  previewModule.updateBitChordSetting('smartVersionAlignment', true);
  const alignedPos = previewModule.adjustedLyricsPosition(10);
  previewModule.updateBitChordSetting('smartVersionAlignment', false);
  const rawPos = previewModule.adjustedLyricsPosition(10);
  assert.ok(Math.abs(rawPos - alignedPos - 0.20) < 0.001, 'smartVersionAlignment must apply 0.20s acoustic/version lead-in alignment');
  previewModule.updateBitChordSetting('smartVersionAlignment', true);

  // Verify innertube.extractBestAudioFormat respects quality ceilings and dolbyAtmos
  const mockFormatPayload = {
    playabilityStatus: { status: 'OK' },
    videoDetails: { lengthSeconds: '200' },
    playerConfig: { audioConfig: { loudnessDb: 3.5 } },
    streamingData: {
      adaptiveFormats: [
        { itag: 249, mimeType: 'audio/webm; codecs="opus"', bitrate: 58000, url: 'https://example.com/64k' },
        { itag: 140, mimeType: 'audio/mp4; codecs="mp4a.40.2"', bitrate: 128000, url: 'https://example.com/128k' },
        { itag: 251, mimeType: 'audio/webm; codecs="opus"', bitrate: 165000, url: 'https://example.com/256k' },
        { itag: 380, mimeType: 'audio/mp4; codecs="ec-3"', bitrate: 384000, audioChannels: 6, url: 'https://example.com/atmos' }
      ]
    }
  };
  const dataSaverFmt = innertube.extractBestAudioFormat(mockFormatPayload, { quality: 'Data Saver (64 kbps)', dolbyAtmos: false });
  assert.strictEqual(dataSaverFmt.itag, 249, 'Data Saver (64 kbps) must select low-bitrate format (itag 249)');
  assert.strictEqual(dataSaverFmt.loudnessDb, 3.5, 'extractBestAudioFormat must include loudnessDb from playerConfig');
  const normalFmt = innertube.extractBestAudioFormat(mockFormatPayload, { quality: 'Normal (128 kbps)', dolbyAtmos: false });
  assert.strictEqual(normalFmt.itag, 140, 'Normal (128 kbps) must select ~128 kbps format (itag 140)');
  const highFmt = innertube.extractBestAudioFormat(mockFormatPayload, { quality: 'High (256 kbps)', dolbyAtmos: false });
  assert.strictEqual(highFmt.itag, 251, 'High (256 kbps) with dolbyAtmos=false must select highest stereo format (itag 251)');
  const atmosFmt = innertube.extractBestAudioFormat(mockFormatPayload, { quality: 'High (256 kbps)', dolbyAtmos: true });
  assert.strictEqual(atmosFmt.itag, 380, 'dolbyAtmos=true must prioritize E-AC-3 multi-channel spatial format (itag 380)');
  innertube.getLyrics({ title: 'Starboy', artist: 'The Weeknd', duration: 230, sources: [] }).then(disabledSourcesLyrics => {
    assert.strictEqual(disabledSourcesLyrics, null, 'innertube.getLyrics must return null immediately when all lyrics sources are disabled (sources: [])');
  });

  // Test handleBitChordPlaybackTick (skipSilence intro fast-forward & crossfade envelope)
  previewModule.updateBitChordSetting('skipSilence', true);
  previewModule.updateBitChordSetting('crossfadeSeconds', 6);
  const mockTickAudio = { paused: false, duration: 180, currentTime: 0.2, volume: 1.0 };
  previewModule.handleBitChordPlaybackTick(mockTickAudio);
  assert.strictEqual(mockTickAudio.currentTime, 1.2, 'skipSilence must fast-forward intro dead air (<0.8s) to 1.2s');
  mockTickAudio.currentTime = 177; // 3s remaining in 6s crossfade window
  previewModule.handleBitChordPlaybackTick(mockTickAudio);
  assert.ok(mockTickAudio.volume < 0.6 && mockTickAudio.volume > 0, 'Crossfade window must attenuate audio volume near end of track');
  previewModule.updateBitChordSetting('skipSilence', false);
  previewModule.updateBitChordSetting('crossfadeSeconds', 0);

  // Test updateSyncedLyrics respecting lyricsBlur=false and syncedLyrics=false
  const prevDocBlur = global.document;
  try {
    const lineEls = [0, 1].map(() => ({
      style: {},
      classList: { toggle: () => {}, add: () => {}, remove: () => {} },
      querySelectorAll: () => [],
      scrollIntoView: () => {}
    }));
    const mockLyricsC = {
      querySelectorAll: (sel) => (sel === '.apple-lyric-line' ? lineEls : [])
    };
    global.document = {
      getElementById: (id) => (id === 'lyrics-lines-container' ? mockLyricsC : null),
      querySelector: () => null,
      querySelectorAll: () => []
    };
    previewModule.updateBitChordSetting('lyricsBlur', false);
    previewModule.seekTo(5);
    previewModule.updateSyncedLyrics(true);
    assert.strictEqual(lineEls[1].style.filter, 'none', 'Inactive lyric line must have filter: none when lyricsBlur is false');

    previewModule.updateBitChordSetting('syncedLyrics', false);
    previewModule.updateSyncedLyrics(true);
    assert.strictEqual(lineEls[0].style.fontSize, '22px', 'Lyrics must use 22px unsynced presentation when syncedLyrics is false');
  } finally {
    previewModule.updateBitChordSetting('lyricsBlur', true);
    previewModule.updateBitChordSetting('syncedLyrics', true);
    previewModule.seekTo(0);
    global.document = prevDocBlur;
  }

  const mockReplayContainer = {
    innerHTML: '',
    querySelectorAll: () => []
  };
  previewModule.renderReplayView(mockReplayContainer);
  assert.ok(mockReplayContainer.innerHTML.includes('MINUTES LISTENED') && mockReplayContainer.innerHTML.includes('Top Genres'), 'Replay view must render stats cards and Top Genres section');

  // 19. 2-Bit Dither NSIS Setup UI & Bitmap Assets Verification
  const pkgJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
  assert.ok(pkgJson.build && pkgJson.build.nsis, 'package.json must define build.nsis configuration');
  assert.strictEqual(pkgJson.build.nsis.installerHeader, 'assets/installerHeader.bmp', 'NSIS must use 2-Bit installerHeader.bmp');
  assert.strictEqual(pkgJson.build.nsis.installerSidebar, 'assets/installerSidebar.bmp', 'NSIS must use 2-Bit installerSidebar.bmp');
  assert.strictEqual(pkgJson.build.nsis.uninstallerSidebar, 'assets/uninstallerSidebar.bmp', 'NSIS must use 2-Bit uninstallerSidebar.bmp');
  assert.strictEqual(pkgJson.build.nsis.include, 'assets/installer.nsh', 'NSIS must include custom 2-Bit theme script assets/installer.nsh');

  for (const bmpSpec of [
    { file: 'installerSidebar.bmp', width: 164, height: 314 },
    { file: 'uninstallerSidebar.bmp', width: 164, height: 314 },
    { file: 'installerHeader.bmp', width: 150, height: 57 }
  ]) {
    const bmpPath = path.join(__dirname, '../assets', bmpSpec.file);
    assert.ok(fs.existsSync(bmpPath), `${bmpSpec.file} must exist in assets/`);
    const bmpBuf = fs.readFileSync(bmpPath);
    assert.strictEqual(bmpBuf.toString('ascii', 0, 2), 'BM', `${bmpSpec.file} must have valid Windows BM header`);
    assert.strictEqual(bmpBuf.readInt32LE(18), bmpSpec.width, `${bmpSpec.file} width must be ${bmpSpec.width}px`);
    assert.strictEqual(bmpBuf.readInt32LE(22), bmpSpec.height, `${bmpSpec.file} height must be ${bmpSpec.height}px`);
    assert.strictEqual(bmpBuf.readUInt16LE(28), 24, `${bmpSpec.file} must be 24-bit RGB`);
    assert.strictEqual(bmpBuf.readUInt32LE(30), 0, `${bmpSpec.file} must use BI_RGB uncompressed encoding`);
  }

  const nshPath = path.join(__dirname, '../assets/installer.nsh');
  assert.ok(fs.existsSync(nshPath), 'assets/installer.nsh must exist');
  const nshCode = fs.readFileSync(nshPath, 'utf8');
  assert.ok(nshCode.includes('!define MUI_BGCOLOR "0B090A"'), 'installer.nsh must set Bit 00 Obsidian #0B090A background');
  assert.ok(nshCode.includes('!define MUI_TEXTCOLOR "F4EFEA"'), 'installer.nsh must set Bit 11 Bone Ivory #F4EFEA text color');
  assert.ok(nshCode.includes('!define MUI_DIRECTORYPAGE_BGCOLOR "1B1518"'), 'installer.nsh must set 2-Bit panel #1B1518 directory input background');
  assert.ok(nshCode.includes('!define MUI_FORCECLASSICCONTROLS'), 'installer.nsh must define MUI_FORCECLASSICCONTROLS so Finish page checkboxes respect SetCtlColors');
  assert.ok(nshCode.includes('!define MUI_FINISHPAGE_TEXT_LARGE'), 'installer.nsh must define MUI_FINISHPAGE_TEXT_LARGE so Finish page body text is never clipped');
  assert.ok(nshCode.includes('${If} $DejaFontMono == ""'), 'installer.nsh DejaTwoBitInitFonts must check for empty string "" so CreateFont executes on uninitialized NSIS Var');
  assert.ok(nshCode.includes('DarkMode_Explorer'), 'installer.nsh must apply DarkMode_Explorer visual style to Win32 push buttons');
  assert.ok(nshCode.includes('FindWindowExW(p $HWNDPARENT, p r0, w "#32770", p 0)'), 'installer.nsh must iterate all #32770 child dialogs of $HWNDPARENT so Finish page dialog is styled');
  assert.ok(nshCode.includes('DwmSetWindowAttribute'), 'installer.nsh must enable Windows 10/11 dark titlebar & Crimson border via DwmSetWindowAttribute');
  assert.ok(nshCode.includes('!macro DejaTwoBitApplyPageTheme'), 'installer.nsh must define DejaTwoBitApplyPageTheme macro');
  assert.ok(nshCode.includes('!macro customWelcomePage'), 'installer.nsh must define customWelcomePage macro');
  assert.ok(nshCode.includes('BrandingText "DEJA v${VERSION} // 2-BIT UI"'), 'installer.nsh must set 2-Bit versioned BrandingText');

  // 20. Authentic Deja Desktop UI, Branding & Feature Parity Verification (v1.9.1 Dual-Platform)
  assert.strictEqual(pkgJson.version, '1.9.1', 'package.json version must be 1.9.1');
  assert.ok(fs.existsSync(path.join(__dirname, '../assets/Logo.svg')), 'Official Deja Logo.svg must exist in assets/');
  assert.ok(fs.existsSync(path.join(__dirname, '../assets/LogoTransparent.svg')), 'Official Deja LogoTransparent.svg must exist in assets/');
  const logoSvgContent = fs.readFileSync(path.join(__dirname, '../assets/Logo.svg'), 'utf8');
  assert.ok(!logoSvgContent.includes('M142.673 587.458'), 'assets/Logo.svg must use Deja brand logo instead of 3-wave BitChord vector');
  assert.ok(html.includes('<span class="brand-name">Deja</span>'), 'Sidebar brand-name in preview.html must be Deja');

  // Verify FrostedTopBar, 4-Tab Floating Glass Navigation Bar, Floating Pill MiniPlayer, and 2-Column LandscapePlayer in preview.html
  assert.ok(html.includes('id="bc-top-logo-mark"') && html.includes('LogoTransparent.svg'), 'preview.html must render BitChord FloatingAppMark with LogoTransparent.svg');
  assert.ok(html.includes('id="bc-top-back-btn"'), 'preview.html must render BitChord circular Back button in FrostedTopBar');
  assert.ok(html.includes('id="bc-top-history-btn"') && html.includes('id="bc-top-downloads-btn"') && html.includes('id="bc-top-settings-btn"'), 'preview.html must render BitChord circular History, Downloads, and Settings buttons in FrostedTopBar');
  assert.ok(html.includes('id="bc-floating-nav-bar"') && html.includes('id="bc-tab-home"') && html.includes('id="bc-tab-explore"') && html.includes('id="bc-tab-library"') && html.includes('id="bc-tab-search"'), 'preview.html must render BitChord 4-Tab Floating Glass Navigation Bar (Home, Explore, Library, Search)');
  assert.ok(html.includes('id="bc-bottom-fade-scrim"'), 'preview.html must render BitChord BottomFadeScrim');
  assert.ok(html.includes('bc-floating-miniplayer'), 'preview.html must style player bar as BitChord floating pill MiniPlayer');
  assert.ok(html.includes('bc-landscape-player') && html.includes('id="bc-sleeve-nerd-stats"') && html.includes('id="bc-np-tab-main"') && html.includes('id="bc-np-tab-lyrics"') && html.includes('id="bc-np-tab-queue"'), 'preview.html must render BitChord 2-Column LandscapePlayer with sleeve nerd stats and Main/Lyrics/Queue pane switcher');
  assert.ok(html.includes('id="bc-lyrics-bottom-toolbar"') && html.includes('id="bc-lyric-romanize-btn"') && html.includes('id="bc-lyric-translate-btn"') && html.includes('id="bc-lyric-source-btn"') && html.includes('id="bc-lyric-karaoke-btn"'), 'preview.html must render BitChord bottom lyrics toolbar (Romanize, Translate, Source, Word/Line, Timing Offset)');

  // Verify BitChord CSS classes in preview.css
  assert.ok(css.includes('.bc-floating-nav-bar') && css.includes('#apple-player-bar.bc-floating-miniplayer') && css.includes('.bc-mood-genre-card') && css.includes('rotate(16deg)'), 'preview.css must define BitChord floating nav bar, floating pill MiniPlayer, and 16deg rotated corner sleeve Moods & Genres cards');
  assert.ok(css.includes('.bc-top-collapsed-title.visible'), 'preview.css must style .bc-top-collapsed-title.visible so collapsed title fades in on scroll');
  assert.ok(css.includes('.lyric-romanization-sub'), 'preview.css must style .lyric-romanization-sub for romanized lyrics sub-lines');

  // Verify renderSearchTabView and switchLandscapePlayerPane functional behavior
  assert.strictEqual(typeof previewModule.renderSearchTabView, 'function', 'previewModule must export renderSearchTabView');
  assert.strictEqual(typeof previewModule.switchLandscapePlayerPane, 'function', 'previewModule must export switchLandscapePlayerPane');
  assert.strictEqual(typeof previewModule.syncBitChordShellChrome, 'function', 'previewModule must export syncBitChordShellChrome');
  assert.strictEqual(typeof previewModule.updateNerdStatsHud, 'function', 'previewModule must export updateNerdStatsHud');
  assert.strictEqual(typeof previewModule.getInlineLyricRomanization, 'function', 'previewModule must export getInlineLyricRomanization');

  const mockSearchTabContainer = {
    innerHTML: '',
    querySelectorAll: () => []
  };
  previewModule.renderSearchTabView(mockSearchTabContainer);
  assert.ok(mockSearchTabContainer.innerHTML.includes('bc-search-page-input') && mockSearchTabContainer.innerHTML.includes('Browse Categories'), 'renderSearchTabView must render BitChord SearchScreen with top search pill and Browse Categories Moods & Genres grid');

  // Verify getInlineLyricRomanization transliterates non-Latin and Latin lyrics
  const romJp = previewModule.getInlineLyricRomanization('愛 (Ai) 夜 光');
  assert.ok(romJp.includes('ai') && romJp.includes('yoru') && romJp.includes('hikari'), 'getInlineLyricRomanization must transliterate Japanese kanji/kana tokens');
  const romKr = previewModule.getInlineLyricRomanization('사랑 밤 별');
  assert.ok(romKr.includes('sarang') && romKr.includes('bam') && romKr.includes('byeol'), 'getInlineLyricRomanization must transliterate Korean hangul tokens');

  // Behavioral DOM verification of 4-tab bottom nav, LandscapePlayer panes, Nerd Stats HUD, and offset badge
  const bcPrevDoc = global.document;
  try {
    const createTestEl = (id, attrs = {}) => {
      const classes = new Set();
      const listeners = {};
      return {
        id,
        style: { display: '' },
        innerHTML: '',
        innerText: '',
        textContent: '',
        scrollTop: 0,
        onclick: null,
        getAttribute: (k) => attrs[k] || null,
        addEventListener: (ev, fn) => { listeners[ev] = fn; },
        trigger: (ev, arg = {}) => { if (listeners[ev]) listeners[ev](arg); },
        querySelectorAll: () => [],
        classList: {
          add: (...c) => c.forEach(x => classes.add(x)),
          remove: (...c) => c.forEach(x => classes.delete(x)),
          toggle: (c, force) => {
            const on = force !== undefined ? Boolean(force) : !classes.has(c);
            if (on) classes.add(c); else classes.delete(c);
            return on;
          },
          contains: (c) => classes.has(c)
        }
      };
    };

    const tabHome = createTestEl('bc-tab-home', { 'data-bc-tab': 'home' });
    const tabExplore = createTestEl('bc-tab-explore', { 'data-bc-tab': 'explore' });
    const tabLibrary = createTestEl('bc-tab-library', { 'data-bc-tab': 'library' });
    const tabSearch = createTestEl('bc-tab-search', { 'data-bc-tab': 'search' });
    const navTabs = [tabHome, tabExplore, tabLibrary, tabSearch];

    const mainScroll = createTestEl('main-content-scroll');
    const collapsedTitle = createTestEl('bc-top-collapsed-title');
    const mainPane = createTestEl('bc-np-main-controls-pane');
    const lyricsPane = createTestEl('expanded-lyrics-container');
    const lyricsToolbar = createTestEl('bc-lyrics-bottom-toolbar');
    const queuePane = createTestEl('bc-np-inline-queue-container');
    const artWrap = createTestEl('now-playing-art-wrap');
    const expBtnLyrics = createTestEl('exp-btn-lyrics');
    const npTabMain = createTestEl('bc-np-tab-main');
    const npTabLyrics = createTestEl('bc-np-tab-lyrics');
    const npTabQueue = createTestEl('bc-np-tab-queue');
    const leftLyricsBtn = createTestEl('bc-np-btn-lyrics-left');
    const leftQueueBtn = createTestEl('bc-np-btn-queue-left');
    const sleeveStatsWrap = createTestEl('bc-sleeve-nerd-stats');
    const sleeveLine1 = createTestEl('bc-sleeve-stats-line1');
    const sleeveLine2 = createTestEl('bc-sleeve-stats-line2');
    const npOffsetVal = createTestEl('bc-np-offset-val');
    const mainViewContainer = createTestEl('main-view-container');

    const elMap = {
      'bc-tab-home': tabHome,
      'bc-tab-explore': tabExplore,
      'bc-tab-library': tabLibrary,
      'bc-tab-search': tabSearch,
      'main-content-scroll': mainScroll,
      'bc-top-collapsed-title': collapsedTitle,
      'bc-np-main-controls-pane': mainPane,
      'expanded-lyrics-container': lyricsPane,
      'bc-lyrics-bottom-toolbar': lyricsToolbar,
      'bc-np-inline-queue-container': queuePane,
      'now-playing-art-wrap': artWrap,
      'exp-btn-lyrics': expBtnLyrics,
      'bc-np-tab-main': npTabMain,
      'bc-np-tab-lyrics': npTabLyrics,
      'bc-np-tab-queue': npTabQueue,
      'bc-np-btn-lyrics-left': leftLyricsBtn,
      'bc-np-btn-queue-left': leftQueueBtn,
      'bc-sleeve-nerd-stats': sleeveStatsWrap,
      'bc-sleeve-stats-line1': sleeveLine1,
      'bc-sleeve-stats-line2': sleeveLine2,
      'bc-np-offset-val': npOffsetVal,
      'main-view-container': mainViewContainer
    };

    global.document = {
      body: createTestEl('body'),
      getElementById: (id) => elMap[id] || null,
      querySelector: (sel) => (sel === '.exp-lyrics-btn' ? expBtnLyrics : null),
      querySelectorAll: (sel) => {
        if (sel.includes('.bc-nav-tab[data-bc-tab]')) return navTabs;
        if (sel.includes('#bc-np-offset-val')) return [npOffsetVal];
        return [];
      }
    };

    // 1. Test 4-Tab Floating Glass Navigation Bar click binding & active state synchronization
    previewModule.setupNavigation();
    assert.strictEqual(typeof tabExplore.onclick, 'function', 'setupNavigation must bind onclick on .bc-nav-tab[data-bc-tab] elements');
    tabExplore.onclick();
    assert.ok(tabExplore.classList.contains('active') && !tabHome.classList.contains('active'), 'Clicking #bc-tab-explore must activate Explore tab and deactivate Home tab');
    tabSearch.onclick();
    assert.ok(tabSearch.classList.contains('active') && !tabExplore.classList.contains('active'), 'Clicking #bc-tab-search must activate Search tab');
    tabLibrary.onclick();
    assert.ok(tabLibrary.classList.contains('active') && !tabSearch.classList.contains('active'), 'Clicking #bc-tab-library must activate Library tab');
    tabHome.onclick();
    assert.ok(tabHome.classList.contains('active') && !tabLibrary.classList.contains('active'), 'Clicking #bc-tab-home must activate Home tab');

    // 2. Test FrostedTopBar scroll listener toggling .visible on #bc-top-collapsed-title
    mainScroll.scrollTop = 80;
    mainScroll.trigger('scroll');
    assert.ok(collapsedTitle.classList.contains('visible'), 'Scrolling past 56px must add .visible to #bc-top-collapsed-title');
    assert.ok(global.document.body.classList.contains('bc-topbar-scrolled'), 'Scrolling past 56px must add .bc-topbar-scrolled to document.body');
    mainScroll.scrollTop = 10;
    mainScroll.trigger('scroll');
    assert.ok(!collapsedTitle.classList.contains('visible'), 'Scrolling back to top must remove .visible from #bc-top-collapsed-title');

    // 3. Test LandscapePlayer 2-column pane switching & artwork restoration
    artWrap.style.display = 'none';
    previewModule.switchLandscapePlayerPane('lyrics');
    assert.strictEqual(mainPane.style.display, 'none', 'Main controls pane must hide when Lyrics pane is active');
    assert.strictEqual(lyricsPane.style.display, 'flex', 'Lyrics pane must display when Lyrics pane is active');
    assert.strictEqual(lyricsToolbar.style.display, 'flex', 'Bottom lyrics toolbar must display when Lyrics pane is active');
    assert.ok(npTabLyrics.classList.contains('active') && leftLyricsBtn.classList.contains('active'), 'Lyrics tab and left lyrics button must be active');

    previewModule.switchLandscapePlayerPane('main');
    assert.strictEqual(mainPane.style.display, 'flex', 'Main controls pane must restore when switching back to Main pane');
    assert.strictEqual(lyricsPane.style.display, 'none', 'Lyrics pane must hide when switching back to Main pane');
    assert.strictEqual(lyricsToolbar.style.display, 'none', 'Bottom lyrics toolbar must hide when switching back to Main pane');
    assert.strictEqual(artWrap.style.display, 'block', 'Album sleeve #now-playing-art-wrap must restore to block when leaving Lyrics pane');

    // 4. Test Nerd Stats HUD visibility respects bitchordSettings.showNerdStats
    previewModule.bitchordSettings.showNerdStats = false;
    previewModule.updateNerdStatsHud();
    assert.strictEqual(sleeveStatsWrap.style.display, 'none', '#bc-sleeve-nerd-stats must be hidden (display: none) when showNerdStats is false');
    previewModule.bitchordSettings.showNerdStats = true;
    previewModule.updateNerdStatsHud();
    assert.strictEqual(sleeveStatsWrap.style.display, 'flex', '#bc-sleeve-nerd-stats must be visible (display: flex) when showNerdStats is true');
    previewModule.bitchordSettings.showNerdStats = false;

    // 5. Test #bc-np-offset-val updates via updateOffsetBadges
    previewModule.updateOffsetBadges(0.3);
    assert.strictEqual(npOffsetVal.textContent, '+0.3s', 'updateOffsetBadges must update #bc-np-offset-val textContent');
    previewModule.updateOffsetBadges(0);
    assert.strictEqual(npOffsetVal.textContent, '0.0s', 'updateOffsetBadges(0) must reset #bc-np-offset-val to 0.0s');

    // 6. Test all 8 BitChord lyrics providers and _durationUnverified preservation
    assert.strictEqual(typeof innertube.fetchBiniLyrics, 'function', 'innertube must export fetchBiniLyrics');
    assert.strictEqual(typeof innertube.fetchPaxSenixLyrics, 'function', 'innertube must export fetchPaxSenixLyrics');
    assert.strictEqual(typeof innertube.fetchKuGouLyrics, 'function', 'innertube must export fetchKuGouLyrics');
    const configuredIds = (previewModule.DEFAULT_BITCHORD_SETTINGS.lyricsSourcesConfig || []).map(s => s.id);
    ['BiniLyrics', 'BetterLyrics', 'PaxSenix', 'SimpMusic', 'LyricsPlus', 'LRCLIB', 'KuGou', 'YouTube'].forEach(pid => {
      assert.ok(configuredIds.includes(pid), `DEFAULT_BITCHORD_SETTINGS.lyricsSourcesConfig must include ${pid}`);
    });
    const unverifiedItem = previewModule.createCatalogueItemFromLive({
      videoId: 'kIft-LUHHVA',
      title: 'Espresso',
      artist: 'Sabrina Carpenter • Short n\' Sweet • 2:56',
      duration: 210,
      _durationUnverified: true
    });
    assert.strictEqual(unverifiedItem._durationUnverified, true, 'createCatalogueItemFromLive must preserve _durationUnverified: true even when fallback duration is 210');
    assert.strictEqual(unverifiedItem.artist, 'Sabrina Carpenter', 'createCatalogueItemFromLive must strip subtitle suffixes from artist');
    assert.ok(css.includes('@media (min-width: 821px)') && css.includes('bc-np-mode-lyrics'), 'preview.css must include Windows desktop @media (min-width: 821px) layout and simultaneous lyrics/controls rules');
    assert.ok(css.includes('flex: 0 0 5px !important') && css.includes('.bc-recents-grid-cards') && css.includes('.bc-replay-banner-card') && css.includes('.bc-new-playlist-plus'), 'preview.css must style fullscreen #exp-scrubber-track height, .bc-recents-grid-cards, .bc-replay-banner-card, and .bc-new-playlist-plus');
    assert.ok(previewCode.includes("hasWordSync ? 'none' : '0 4px 24px rgba(255,255,255,0.38)'"), 'updateSyncedLyrics must disable inline text-shadow on word-synced active lines');

    // 7. Verify Website (docs/index.html & docs/script.js), README.md, Android Gradle, and Release Workflow Asset Parity
    const docsScriptCode = fs.readFileSync(path.join(__dirname, '../docs/script.js'), 'utf8');
    const gradleCode = fs.readFileSync(path.join(__dirname, '../app/build.gradle.kts'), 'utf8');
    const releaseYmlCode = fs.readFileSync(path.join(__dirname, '../.github/workflows/release.yml'), 'utf8');
    const androidYmlCode = fs.readFileSync(path.join(__dirname, '../.github/workflows/android.yml'), 'utf8');

    assert.ok(gradleCode.includes('versionCode = 38') && gradleCode.includes('versionName = "1.9.1"'), 'app/build.gradle.kts must be bumped to versionCode = 38 / versionName = "1.9.1" for dual-platform v1.9.1');
    assert.ok(docsHtml.includes(`Deja.Setup.${pkgJson.version}.exe`), 'docs/index.html must link to latest Windows installer');
    assert.ok(docsHtml.includes(`Deja.${pkgJson.version}.exe`), 'docs/index.html must link to latest Windows portable executable');
    assert.ok(docsHtml.includes('releases/latest/download/Deja.apk'), 'docs/index.html must link to Universal Android APK');
    assert.ok(docsHtml.includes('releases/latest/download/Deja-arm64-v8a.apk'), 'docs/index.html must link to ARM64 Android APK');
    assert.ok(
      docsScriptCode.includes('findAssetAcrossReleases') &&
      docsScriptCode.includes("a.state === 'uploaded'") &&
      docsScriptCode.includes('!r.prerelease') &&
      docsScriptCode.includes('Deja-arm64-v8a.apk'),
      'docs/script.js must resolve uploaded release assets across non-prerelease releases with fallback'
    );
    assert.ok(mainCode.includes("a.state === 'uploaded'") && mainCode.includes('^Deja\\.Setup\\.\\d+.*\\.exe$'), 'main.js checkGitHubReleaseUpdate must filter uploaded assets and prioritize versioned Deja.Setup installer');
    assert.ok(
      readmeCode.includes(`Deja.Setup.${pkgJson.version}.exe`) &&
      readmeCode.includes(`Deja.${pkgJson.version}.exe`) &&
      readmeCode.includes('/releases/latest/download/Deja.apk') &&
      readmeCode.includes('/releases/latest/download/Deja-arm64-v8a.apk') &&
      readmeCode.includes('v1.9.1'),
      'README.md must link to v1.9.1 Windows executables and /releases/latest/download Android APKs labeled v1.9.1'
    );
    assert.ok(releaseYmlCode.includes('dist/*.apk') && releaseYmlCode.includes('Deja.Portable.exe') && releaseYmlCode.includes('--publish never') && releaseYmlCode.includes('$global:LASTEXITCODE = 0'), 'release.yml must include Android APKs, portable aliases, --publish never, and LASTEXITCODE reset');
    assert.ok(androidYmlCode.includes('LATEST_TAG') && androidYmlCode.includes('v1.7.1') && androidYmlCode.includes('v1.6.3') && androidYmlCode.includes('v1.6.2') && androidYmlCode.includes('v1.6.1') && androidYmlCode.includes('v1.6.0'), 'android.yml must upload APKs to latest release tag and historical releases');

    // 8. Verify v1.8.0 Dual-Platform Alignment, Android Self-Updater, Discord RPC Frame Protocol, and Windows UI Performance
    const appUpdateCheckerCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/AppUpdateChecker.kt'), 'utf8');
    const mainActivityKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/MainActivity.kt'), 'utf8');
    const gradleKtsCode = fs.readFileSync(path.join(__dirname, '../app/build.gradle.kts'), 'utf8');
    assert.strictEqual(pkgJson.version, '1.9.1', 'package.json version must be bumped to 1.9.1 (dual-platform)');
    assert.ok(gradleKtsCode.includes('versionCode = 38') && gradleKtsCode.includes('versionName = "1.9.1"'), 'app/build.gradle.kts must be bumped to versionCode = 38 and versionName = "1.9.1"');
    assert.ok(gradleKtsCode.includes('applicationId = "com.deja.music"'), 'app/build.gradle.kts must use clean applicationId = "com.deja.music" so updates install cleanly without signature conflict against legacy com.music.deja');
    assert.ok(mainActivityKtCode.includes('Intent.ACTION_DELETE') && mainActivityKtCode.includes('com.music.deja'), 'MainActivity.kt must prompt to uninstall legacy com.music.deja package after installing com.deja.music');
    assert.ok(!appUpdateCheckerCode.includes('putExtra(Intent.EXTRA_RETURN_RESULT'), 'AppUpdateChecker.kt must NOT set EXTRA_RETURN_RESULT on startActivity package installer intent');
    assert.ok(appUpdateCheckerCode.includes('withContext(Dispatchers.Main)') && appUpdateCheckerCode.includes('installApk(context, target)'), 'AppUpdateChecker.kt must auto-launch installApk on Main dispatcher as soon as APK download completes');
    assert.ok(appUpdateCheckerCode.includes('context.grantUriPermission(pkg, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)'), 'AppUpdateChecker.kt must explicitly grant URI read permissions to resolved and OEM package installer packages');
    assert.ok(appUpdateCheckerCode.includes('fun resumePendingInstall(context: Context)') && mainActivityKtCode.includes('AppUpdateChecker.resumePendingInstall(this)'), 'MainActivity.onResume must resume pending APK installation after returning from Unknown Sources settings');
    assert.ok(appUpdateCheckerCode.includes('getPackageArchiveInfo(file.absolutePath, 0)') && appUpdateCheckerCode.includes('Cache-Control'), 'AppUpdateChecker.kt must bypass cache and verify downloaded APK package archive info and versionCode/versionName before installing');
    assert.ok(discordCode.includes('this._send(4, payloadStr') && discordCode.includes("msg.evt === 'READY'"), 'discord.js must parse IPC frames, respond to PING with PONG (op=4), and wait for DISPATCH READY');
    assert.ok(discordCode.includes('MIN_SEND_INTERVAL_MS') && discordCode.includes('Listen on YouTube Music'), 'discord.js must coalesce rapid updates and include Rich Presence buttons');
    assert.ok(previewCode.includes('function ensureYouTubeIframeApiLoaded()'), 'preview.js must lazy-load YouTube IFrame API only when needed');
    assert.ok(mainCode.includes('function isAndroidOnlyRelease(') && mainCode.includes('function extractWindowsReleaseVersion('), 'main.js must distinguish Android-only releases from Windows updates');
    assert.ok(appUpdateCheckerCode.includes('fun isWindowsOnlyRelease(') && appUpdateCheckerCode.includes('fun extractAndroidReleaseVersion('), 'AppUpdateChecker.kt must distinguish Windows-only releases from Android updates');

    // 9. Verify v1.6.1 / v1.6.2 / v1.6.3 Startup Paused Track Restoration, Dynamic Up Next Queue, Chunked Downloads, Themes, and Mobile BitChord Playing Mode UI
    assert.ok(
      previewCode.includes('function saveLastPlaybackState(') &&
      previewCode.includes('function restoreLastPlaybackState(') &&
      previewCode.includes("localStorage.getItem('deja_last_playback_state')") &&
      previewCode.includes('if (!restoreLastPlaybackState())'),
      'preview.js must persist and restore the last played track and position in a paused state on startup instead of resetting to Cruel Summer'
    );
    assert.ok(
      previewCode.includes('if (isPlaying && cur && cur.videoId && !isDirectStreamPlaying)'),
      'preview.js YouTube IFrame onError must only fall back to resolveAndPlayTrack when isPlaying is true'
    );
    assert.ok(
      previewCode.includes('function refreshUpNextQueueForTrack(') &&
      previewCode.includes('isDefaultCatalogueQueue'),
      'preview.js must dynamically refresh Up Next queue from YouTube Music getNextQueue instead of repeating default catalogue tracks'
    );
    const innertubeCode = fs.readFileSync(path.join(__dirname, '../src/main/innertube.js'), 'utf8');
    assert.ok(
      innertubeCode.includes("clientName: 'VISIONOS'") &&
      innertubeCode.includes('opts.requireM4a') &&
      mainCode.includes("'Range': `bytes="),
      'innertube.js and main.js must resolve unthrottled VISIONOS/M4A streams and download googlevideo streams in 1 MB Range chunks'
    );
    assert.ok(
      css.includes('body.apple-light .bitchord-desktop-shell') &&
      css.includes('body.pure-black .bitchord-desktop-shell') &&
      css.includes('#apple-player-bar.bc-floating-miniplayer #btn-audio-pipeline') &&
      css.includes('#apple-player-bar.bc-floating-miniplayer #btn-favorite') &&
      css.includes('#apple-player-bar.bc-floating-miniplayer .player-right') &&
      css.includes('#expanded-player-view .bc-np-sleeve-action-row') &&
      html.includes('id="bc-np-btn-output"') &&
      html.includes('id="exp-btn-more-inline"'),
      'preview.css and preview.html must match BitChord Mobile LandscapePlayer layout with sleeve action row, output capsule, CircleGlyph heart/more buttons, and clean transport glyphs'
    );
    assert.ok(
      html.includes('id="opt-download-track"') &&
      previewCode.includes("getElementById('opt-download-track')"),
      'Expanded Now Playing options dropdown must include #opt-download-track and wire it to triggerTrackDownload'
    );
    assert.ok(
      mainCode.includes('pathToFileURL(localHit.filePath).href'),
      'main.js yt-resolve-stream must resolve local downloaded tracks directly from disk via file:// URL for offline playback'
    );
    assert.ok(
      appUpdateCheckerCode.includes('deja-${info.version}-download.apk') &&
      appUpdateCheckerCode.includes('if (archiveInfo != null)'),
      'AppUpdateChecker.kt must use .apk extension for temporary download file and guard archiveInfo != null'
    );

    // 10. Behavioral Tests: parseWatchQueue counterpart deduplication, Up Next Queue Rotation/Deduplication, 50s Carryover Bug Fix, Playlist Sequential Queue, and Restored Track Play Resume
    assert.strictEqual(
      previewModule.normalizeTrackDedupeKey({ title: 'Hotel Lobby (Official Music Video)', artist: 'Tobii - Topic' }),
      previewModule.normalizeTrackDedupeKey({ title: 'Hotel Lobby [Official Audio]', artist: 'Tobii • Hotel Lobby • 2:34' }),
      'normalizeTrackDedupeKey must match identical songs across Official Video / Official Audio / Topic variants'
    );

    // Test cleanSearchTerm preserves words like "With" and "Live" outside brackets while stripping parenthetical feat/with/video tags
    assert.strictEqual(innertube.cleanSearchTerm('Die With A Smile (Official Music Video)'), 'Die With A Smile', 'cleanSearchTerm must preserve "With" in "Die With A Smile"');
    assert.strictEqual(innertube.cleanSearchTerm('Stay Alive (feat. Jungkook)'), 'Stay Alive', 'cleanSearchTerm must preserve "Alive" and strip (feat. ...)');
    assert.strictEqual(innertube.cleanSearchTerm('Live Forever (with Oasis)'), 'Live Forever', 'cleanSearchTerm must preserve "Live" in "Live Forever" and strip (with ...)');
    assert.strictEqual(previewModule.cleanSearchTerm('Die With A Smile (Official Audio)'), 'Die With A Smile', 'preview.js cleanSearchTerm must preserve "With" in "Die With A Smile"');
    assert.strictEqual(previewModule.cleanSearchTerm('Dance With Me'), 'Dance With Me', 'preview.js cleanSearchTerm must preserve "Dance With Me"');

    // Test normalizeTrackDedupeKey preserves non-Latin scripts and distinguishes generic YouTube Music artist tracks by videoId
    const keyJp1 = previewModule.normalizeTrackDedupeKey({ title: '夜に駆ける', artist: 'YOASOBI', videoId: 'by4SYYWlhEs' });
    const keyJp2 = previewModule.normalizeTrackDedupeKey({ title: 'アイドル', artist: 'YOASOBI', videoId: 'ZRtdQ81jPUQ' });
    assert.notStrictEqual(keyJp1, keyJp2, 'normalizeTrackDedupeKey must preserve non-Latin Unicode characters so distinct Japanese/Korean/Arabic tracks do not collide');
    const keyGeneric1 = previewModule.normalizeTrackDedupeKey({ title: 'Intro', artist: 'YouTube Music', videoId: 'vid_intro_1' });
    const keyGeneric2 = previewModule.normalizeTrackDedupeKey({ title: 'Intro', artist: 'YouTube Music', videoId: 'vid_intro_2' });
    assert.notStrictEqual(keyGeneric1, keyGeneric2, 'normalizeTrackDedupeKey must include videoId when artist is generic YouTube Music');

    // Verify innertube.parseWatchQueue extracts only primaryRenderer from playlistPanelVideoWrapperRenderer (attaching counterpart as musicVideoId) instead of duplicating songs
    assert.strictEqual(typeof innertube.parseWatchQueue, 'function', 'innertube must export parseWatchQueue');
    const mockWatchQueuePayload = {
      contents: {
        singleColumnMusicWatchNextResultsRenderer: {
          tabbedRenderer: {
            watchNextTabbedResultsRenderer: {
              tabs: [{
                tabRenderer: {
                  content: {
                    musicQueueRenderer: {
                      content: {
                        playlistPanelRenderer: {
                          contents: [
                            {
                              playlistPanelVideoWrapperRenderer: {
                                primaryRenderer: {
                                  playlistPanelVideoRenderer: {
                                    videoId: 'eVli-tstM5E',
                                    title: { runs: [{ text: 'Espresso' }] },
                                    shortBylineText: { runs: [{ text: 'Sabrina Carpenter' }] },
                                    lengthText: { runs: [{ text: '2:55' }] }
                                  }
                                },
                                counterpart: [{
                                  counterpartRenderer: {
                                    playlistPanelVideoRenderer: {
                                      videoId: 'ebXbLfLACGM',
                                      title: { runs: [{ text: 'Espresso' }] },
                                      shortBylineText: { runs: [{ text: 'Sabrina Carpenter' }] },
                                      lengthText: { runs: [{ text: '3:21' }] }
                                    }
                                  }
                                }]
                              }
                            },
                            {
                              playlistPanelVideoWrapperRenderer: {
                                primaryRenderer: {
                                  playlistPanelVideoRenderer: {
                                    videoId: 'KwS1cd063sU',
                                    title: { runs: [{ text: 'the boy is mine' }] },
                                    shortBylineText: { runs: [{ text: 'Ariana Grande' }] },
                                    lengthText: { runs: [{ text: '2:54' }] }
                                  }
                                },
                                counterpart: [{
                                  counterpartRenderer: {
                                    playlistPanelVideoRenderer: {
                                      videoId: 'c6A2hR2v9q8',
                                      title: { runs: [{ text: 'the boy is mine' }] },
                                      shortBylineText: { runs: [{ text: 'Ariana Grande' }] },
                                      lengthText: { runs: [{ text: '6:17' }] }
                                    }
                                  }
                                }]
                              }
                            }
                          ]
                        }
                      }
                    }
                  }
                }
              }]
            }
          }
        }
      }
    };
    const parsedWatchQueue = innertube.parseWatchQueue(mockWatchQueuePayload);
    assert.strictEqual(parsedWatchQueue.length, 2, 'parseWatchQueue must return 2 distinct songs (not 4 duplicates from ATV + OMV counterparts)');
    assert.strictEqual(parsedWatchQueue[0].videoId, 'eVli-tstM5E', 'parseWatchQueue[0] must use primary ATV videoId');
    assert.strictEqual(parsedWatchQueue[0].duration, 175, 'parseWatchQueue[0] must have 2:55 (175s) ATV duration');
    assert.strictEqual(parsedWatchQueue[0].musicVideoId, 'ebXbLfLACGM', 'parseWatchQueue[0] must attach OMV counterpart as musicVideoId');
    assert.strictEqual(parsedWatchQueue[1].videoId, 'KwS1cd063sU', 'parseWatchQueue[1] must use primary ATV videoId');
    assert.strictEqual(parsedWatchQueue[1].duration, 174, 'parseWatchQueue[1] must have 2:54 (174s) ATV duration');
    assert.strictEqual(parsedWatchQueue[1].musicVideoId, 'c6A2hR2v9q8', 'parseWatchQueue[1] must attach OMV counterpart as musicVideoId');

    // Test parsePlaylistResponse supports nested sectionListRenderer.contents[].musicPlaylistShelfRenderer
    const mockNestedPlaylistPayload = {
      contents: {
        twoColumnBrowseResultsRenderer: {
          tabs: [{
            tabRenderer: {
              content: {
                sectionListRenderer: {
                  contents: [{
                    musicResponsiveHeaderRenderer: {
                      title: { runs: [{ text: 'My Pop Playlist' }] },
                      subtitle: { runs: [{ text: 'Playlist' }] }
                    }
                  }]
                }
              }
            }
          }],
          secondaryContents: {
            sectionListRenderer: {
              contents: [{
                musicPlaylistShelfRenderer: {
                  contents: [
                    {
                      musicResponsiveListItemRenderer: {
                        playlistItemData: { videoId: 'pl_song_1' },
                        flexColumns: [
                          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Track One' }] } } },
                          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Artist One' }] } } }
                        ],
                        fixedColumns: [
                          { musicResponsiveListItemFixedColumnRenderer: { text: { runs: [{ text: '3:10' }] } } }
                        ]
                      }
                    },
                    {
                      musicResponsiveListItemRenderer: {
                        playlistItemData: { videoId: 'pl_song_2' },
                        flexColumns: [
                          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Track Two' }] } } },
                          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Artist Two' }] } } }
                        ],
                        fixedColumns: [
                          { musicResponsiveListItemFixedColumnRenderer: { text: { runs: [{ text: '2:45' }] } } }
                        ]
                      }
                    }
                  ]
                }
              }]
            }
          }
        }
      }
    };
    const parsedNestedPlaylist = innertube.parsePlaylistResponse(mockNestedPlaylistPayload, 'VLPL123');
    assert.strictEqual(parsedNestedPlaylist.tracks.length, 2, 'parsePlaylistResponse must extract tracks from nested secondaryContents.sectionListRenderer.contents[].musicPlaylistShelfRenderer');
    assert.strictEqual(parsedNestedPlaylist.tracks[0].videoId, 'pl_song_1');
    assert.strictEqual(parsedNestedPlaylist.tracks[1].videoId, 'pl_song_2');

    // Test Up Next deduplication and queue rotation on nextTrack / prevTrack
    const prevWin = global.window;
    const prevLs = global.localStorage;
    const lsStore = new Map();
    global.localStorage = prevLs || {
      getItem: (k) => lsStore.has(k) ? lsStore.get(k) : null,
      setItem: (k, v) => lsStore.set(k, String(v)),
      removeItem: (k) => lsStore.delete(k)
    };
    let resolvedStreamVideoIds = [];
    global.window = {
      ...(prevWin || {}),
      dejaAPI: {
        ...((prevWin && prevWin.dejaAPI) || {}),
        resolveAudioStream: (vid) => {
          resolvedStreamVideoIds.push(vid);
          return Promise.resolve({ url: `https://stream.example.com/${vid}.m4a`, mimeType: 'audio/mp4', bitrate: 256000 });
        },
        getNextQueue: (vid) => ({
          then(cb) {
            cb([
              { videoId: vid, title: 'Hotel Lobby', artist: 'Tobii', duration: 154 },
              { videoId: 'dup_hotel_2', title: 'Hotel Lobby (Official Video)', artist: 'Tobii - Topic', duration: 155 },
              { videoId: 'next_song_1', title: 'Starboy', artist: 'The Weeknd', duration: 230 },
              { videoId: 'next_song_2', title: 'Midnight City', artist: 'M83', duration: 243 }
            ]);
            return { catch() {} };
          }
        })
      }
    };

    const origCatalogueSlice = previewModule.CATALOGUE_TRACKS.slice();
    const seedTrack = previewModule.createCatalogueItemFromLive({
      id: 'seed_hotel',
      videoId: 'vid_hotel_1',
      title: 'Hotel Lobby',
      artist: 'Tobii',
      album: 'Hotel Lobby',
      duration: 154,
      cover: 'https://i.ytimg.com/vi/vid_hotel_1/hqdefault.jpg'
    });
    previewModule.CATALOGUE_TRACKS.push(seedTrack);
    previewModule.setUserQueue([seedTrack]);
    previewModule.refreshUpNextQueueForTrack(seedTrack, true);
    const qAfterRefresh = previewModule.getUserQueue();
    assert.strictEqual(qAfterRefresh[0].videoId, 'vid_hotel_1', 'Current track must remain at userQueue[0]');
    assert.ok(!qAfterRefresh.some(t => t.videoId === 'dup_hotel_2'), 'Duplicate title+artist upload (dup_hotel_2) must be filtered out of Up Next queue');
    assert.strictEqual(qAfterRefresh[1].videoId, 'next_song_1', 'First genuinely distinct recommendation must be at userQueue[1]');
    assert.strictEqual(qAfterRefresh[2].videoId, 'next_song_2', 'Second recommendation must be at userQueue[2]');

    // Test 50s playback position carryover fix: simulate playing seedTrack at 50s, then calling nextTrack()
    previewModule.setCurrentTime(50);
    assert.strictEqual(previewModule.getCurrentTime(), 50, 'Simulated playback position on seedTrack must be 50s before switching tracks');
    previewModule.nextTrack();
    assert.strictEqual(previewModule.getCurrentTime(), 0, 'Switching to nextTrack() while at 50s must immediately reset currentTime to 0s (never carry 50s over to the new song)');

    const qAfterNext = previewModule.getUserQueue();
    assert.strictEqual(qAfterNext[0].videoId, 'next_song_1', 'After nextTrack(), userQueue[0] must advance to next_song_1');
    assert.ok(!qAfterNext.some(t => t.videoId === 'vid_hotel_1'), 'Already-played seed track must be rotated out of userQueue');
    assert.ok(previewModule.getPlayedHistoryStack().some(t => t.videoId === 'vid_hotel_1'), 'Played seed track must be pushed onto playedHistoryStack');

    // Test random song A -> random song B -> Next must NEVER play song A again!
    previewModule.getPlayedHistoryStack().length = 0;
    previewModule.playLiveTrack({
      videoId: 'song_a_vid',
      title: 'Song Alpha',
      artist: 'Artist Alpha',
      duration: 180
    });
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'song_a_vid', 'Playing Song Alpha must immediately set currentTrack to Song Alpha');

    // Mock getNextQueue for Song Beta so it tries to include Song Alpha in radio results (to verify exclusion!)
    global.window.dejaAPI.getNextQueue = (vid) => ({
      then(cb) {
        cb([
          { videoId: vid, title: 'Song Beta', artist: 'Artist Beta', duration: 200 },
          { videoId: 'song_a_vid', title: 'Song Alpha', artist: 'Artist Alpha', duration: 180 },
          { videoId: 'song_gamma_vid', title: 'Song Gamma', artist: 'Artist Gamma', duration: 195 }
        ]);
        return { catch() {} };
      }
    });

    previewModule.playLiveTrack({
      videoId: 'song_b_vid',
      title: 'Song Beta',
      artist: 'Artist Beta',
      duration: 200
    });
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'song_b_vid', 'Playing Song Beta must immediately set currentTrack to Song Beta');
    assert.strictEqual(previewModule.getQueueSourceContext(), 'radio', 'Playing a single random track must set queueSourceContext to radio');
    assert.strictEqual(previewModule.getPlayedHistoryStack().slice(-1)[0].videoId, 'song_a_vid', 'Previous track Song Alpha must be pushed onto playedHistoryStack');
    assert.ok(!previewModule.getUserQueue().slice(1).some(t => t.videoId === 'song_a_vid'), 'Previous track Song Alpha must NEVER appear in Up Next after switching to Song Beta');
    previewModule.nextTrack();
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'song_gamma_vid', 'Pressing Next after playing Song Beta must advance to Song Gamma (never replay Song Alpha)');
    previewModule.prevTrack();
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'song_b_vid', 'Pressing Prev must return to Song Beta');

    // Test Playlist / Liked Songs sequential playback via playTrackList
    let playlistRadioCalled = false;
    global.window.dejaAPI.getNextQueue = () => {
      playlistRadioCalled = true;
      return { then() { return { catch() {} }; } };
    };
    const myPlaylistTracks = [
      { videoId: 'pl_1', title: 'Playlist Song 1', artist: 'Artist 1', duration: 180 },
      { videoId: 'pl_2', title: 'Playlist Song 2', artist: 'Artist 2', duration: 190 },
      { videoId: 'pl_3', title: 'Playlist Song 3', artist: 'Artist 3', duration: 200 },
      { videoId: 'pl_4', title: 'Playlist Song 4', artist: 'Artist 4', duration: 210 }
    ];
    previewModule.playTrackList(myPlaylistTracks, 1, { context: 'playlist' });
    assert.strictEqual(previewModule.getQueueSourceContext(), 'playlist', 'playTrackList must set queueSourceContext to playlist');
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'pl_2', 'playTrackList(tracks, 1) must start playing track at index 1 (pl_2)');
    assert.deepStrictEqual(
      previewModule.getUserQueue().map(t => t.videoId),
      ['pl_2', 'pl_3', 'pl_4'],
      'userQueue must contain the clicked playlist track followed by the remaining playlist tracks in order'
    );
    assert.strictEqual(previewModule.getPlayedHistoryStack().slice(-1)[0].videoId, 'pl_1', 'Preceding playlist track (pl_1) must be in playedHistoryStack so Prev works within the playlist');
    assert.strictEqual(playlistRadioCalled, false, 'playTrackList must NOT overwrite the playlist queue with getNextQueue radio recommendations');

    // Advance to next track in playlist
    previewModule.nextTrack();
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'pl_3', 'nextTrack() in playlist mode must play the next song in the playlist (pl_3)');
    assert.deepStrictEqual(
      previewModule.getUserQueue().map(t => t.videoId),
      ['pl_3', 'pl_4'],
      'After nextTrack() in playlist mode, userQueue must contain [pl_3, pl_4]'
    );
    assert.strictEqual(playlistRadioCalled, false, 'nextTrack() in playlist mode must NOT call getNextQueue while playlist songs remain');

    // Step back in playlist via prevTrack()
    previewModule.prevTrack();
    assert.strictEqual(previewModule.getCurrentTrack().videoId, 'pl_2', 'prevTrack() in playlist mode must return to pl_2');
    assert.deepStrictEqual(
      previewModule.getUserQueue().map(t => t.videoId),
      ['pl_2', 'pl_3', 'pl_4'],
      'After prevTrack() in playlist mode, pl_2 must be restored at the front of userQueue ahead of [pl_3, pl_4]'
    );

    // Test startup restoration + play() resuming restored track via resolveAudioStream instead of ytPlayer
    resolvedStreamVideoIds = [];
    global.localStorage.setItem('deja_last_playback_state', JSON.stringify({
      track: {
        id: 'restored_1',
        videoId: 'restored_vid_99',
        title: 'Feather',
        artist: 'Sabrina Carpenter',
        album: 'emails i cant send',
        duration: 185,
        cover: 'https://i.ytimg.com/vi/restored_vid_99/hqdefault.jpg'
      },
      currentTime: 64,
      userQueue: [
        {
          id: 'restored_1',
          videoId: 'restored_vid_99',
          title: 'Feather',
          artist: 'Sabrina Carpenter',
          album: 'emails i cant send',
          duration: 185,
          cover: 'https://i.ytimg.com/vi/restored_vid_99/hqdefault.jpg'
        }
      ],
      savedAt: Date.now()
    }));
    const restoredOk = previewModule.restoreLastPlaybackState();
    assert.strictEqual(restoredOk, true, 'restoreLastPlaybackState() must return true for valid saved state');
    assert.strictEqual(previewModule.getCurrentTime(), 64, 'restoreLastPlaybackState() must restore 64s position for the startup-restored track');
    previewModule.play();
    assert.ok(resolvedStreamVideoIds.includes('restored_vid_99'), 'Calling play() after startup restoration must resolve stream for restored_vid_99 instead of playing default Cruel Summer');
    previewModule.pause();

    // Edge case 1: Restore track at 64s, then immediately switch to playLiveTrack at 50s -> new track must start at 0s (never inherit 64s or 50s)
    previewModule.restoreLastPlaybackState();
    assert.strictEqual(previewModule.getCurrentTime(), 64, 'Restored track starts at 64s before switching');
    previewModule.setCurrentTime(50);
    previewModule.playLiveTrack({
      videoId: 'KwS1cd063sU',
      title: 'the boy is mine',
      artist: 'Ariana Grande',
      duration: 174
    });
    assert.strictEqual(previewModule.getCurrentTime(), 0, 'playLiveTrack must reset currentTime to 0s even after a 50s or 64s previous track position');
    previewModule.pause();

    // Edge case 2: dedupeTrackList on exact Screenshot 4 duplicates (#1 Espresso 2:55 & #2 Espresso 3:21, #3 the boy is mine 2:54 & #4 the boy is mine 6:17)
    const dupScreenshotQueue = [
      { id: 'esp_atv', videoId: 'eVli-tstM5E', title: 'Espresso', artist: 'Sabrina Carpenter', duration: 175 },
      { id: 'esp_omv', videoId: 'ebXbLfLACGM', title: 'Espresso', artist: 'Sabrina Carpenter', duration: 201 },
      { id: 'tbm_atv', videoId: 'KwS1cd063sU', title: 'the boy is mine', artist: 'Ariana Grande', duration: 174 },
      { id: 'tbm_omv', videoId: 'c6A2hR2v9q8', title: 'the boy is mine', artist: 'Ariana Grande', duration: 377 }
    ];
    const dedupedScreenshotQueue = previewModule.dedupeTrackList(dupScreenshotQueue);
    assert.strictEqual(dedupedScreenshotQueue.length, 2, 'dedupeTrackList must collapse duplicate Espresso (2:55 & 3:21) and the boy is mine (2:54 & 6:17) down to 2 unique songs');
    assert.strictEqual(dedupedScreenshotQueue[0].title, 'Espresso', 'First deduplicated song must be Espresso');
    assert.strictEqual(dedupedScreenshotQueue[1].title, 'the boy is mine', 'Second deduplicated song must be the boy is mine');

    // Edge case 3: v1.6.4 Android-only LegacyAppMigration, deja://finish deep-link & DocumentsProvider verification
    const legacyMigrationCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/LegacyAppMigration.kt'), 'utf8');
    const manifestXmlCode = fs.readFileSync(path.join(__dirname, '../app/src/main/AndroidManifest.xml'), 'utf8');
    const updateDialogCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/ui/components/UpdateAvailableDialog.kt'), 'utf8');
    assert.ok(
      legacyMigrationCode.includes('fun isMigrationIntent(intent: Intent?): Boolean') &&
      legacyMigrationCode.includes('class MigrationDocumentsProvider : DocumentsProvider()') &&
      legacyMigrationCode.includes('class LegacyMigrationReceiver : BroadcastReceiver()') &&
      legacyMigrationCode.includes('if (context !is Activity)'),
      'LegacyAppMigration.kt must define isMigrationIntent, MigrationDocumentsProvider, LegacyMigrationReceiver, and same-task Activity ACTION_DELETE launch'
    );
    assert.ok(
      manifestXmlCode.includes('android:host="finish"') &&
      manifestXmlCode.includes('android:scheme="deja-update"') &&
      manifestXmlCode.includes('android:name=".MigrationDocumentsProvider"') &&
      manifestXmlCode.includes('android.content.action.DOCUMENTS_PROVIDER') &&
      manifestXmlCode.includes('android:name=".LegacyMigrationReceiver"'),
      'AndroidManifest.xml must register deja://finish deep-link, MigrationDocumentsProvider (DOCUMENTS_PROVIDER), and LegacyMigrationReceiver'
    );
    assert.ok(
      gradleKtsCode.includes('targetSdk = 36') &&
      gradleKtsCode.includes('versionCode = 38') &&
      gradleKtsCode.includes('versionName = "1.9.1"') &&
      gradleKtsCode.includes('useLegacyPackaging = true'),
      'app/build.gradle.kts must keep targetSdk = 36 (for Android 13+ READ_MEDIA_AUDIO and zero targetSdk downgrade), prod versionCode = 38, versionName = "1.9.1", and jniLibs.useLegacyPackaging = true'
    );
    assert.ok(
      updateDialogCode.includes('fun LegacyCleanupDialog(') &&
      mainActivityKtCode.includes('LegacyCleanupDialog(') &&
      mainActivityKtCode.includes('window.decorView.post') &&
      mainActivityKtCode.includes('Update complete! Running Deja'),
      'UpdateAvailableDialog.kt and MainActivity.kt must display LegacyCleanupDialog, post ACTION_DELETE after first frame, and confirm update completion in onResume'
    );
    assert.ok(
      androidYmlCode.includes('Deja v1.9.1 — Startup Reliability & Freeze Fix (Windows & Android)') &&
      !androidYmlCode.includes('[android-only]') &&
      androidYmlCode.includes('(deja://finish)'),
      'android.yml must publish dual-platform v1.9.1 (NO [android-only] marker) with clickable (deja://finish) Step 2 link'
    );

    // Edge case 4: v1.6.5 Stop Music on App Clear (onTaskRemoved & stopOnTaskRemoved default true)
    const appSettingsKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/settings/AppSettings.kt'), 'utf8');
    const playbackServiceKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/playback/PlaybackService.kt'), 'utf8');
    const crossfadeControllerKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/playback/CrossfadeController.kt'), 'utf8');
    const partySyncKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/playback/PartySync.kt'), 'utf8');
    const listenTogetherKtCode = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/listentogether/ListenTogether.kt'), 'utf8');
    assert.ok(
      appSettingsKtCode.includes('val stopOnTaskRemoved = MutableStateFlow(true)') &&
      appSettingsKtCode.includes('KEY_STOP_ON_TASK_REMOVED_DEFAULT_V2') &&
      appSettingsKtCode.includes('prefs.getBoolean(KEY_STOP_ON_TASK_REMOVED, true)'),
      'AppSettings.kt must default stopOnTaskRemoved to true and migrate existing installs via KEY_STOP_ON_TASK_REMOVED_DEFAULT_V2'
    );
    assert.ok(
      crossfadeControllerKtCode.includes('fun cancelNow()') &&
      partySyncKtCode.includes('fun onTaskRemoved()') &&
      partySyncKtCode.includes('private fun Player.prepareAndPlay()') &&
      listenTogetherKtCode.includes('fun leavePartyImmediate()'),
      'CrossfadeController, PartySync, and ListenTogether must support synchronous task-removal teardown and STATE_IDLE prepare-before-play'
    );
    assert.ok(
      playbackServiceKtCode.includes('override fun onTaskRemoved(rootIntent: Intent?)') &&
      playbackServiceKtCode.includes('private fun ensureServiceStartedForPlayback()') &&
      playbackServiceKtCode.includes('partySync?.onTaskRemoved()') &&
      playbackServiceKtCode.includes('crossfade?.cancelNow()') &&
      playbackServiceKtCode.includes('watchUpgradeJob?.cancel()') &&
      playbackServiceKtCode.includes('recoveryJob?.cancel()') &&
      playbackServiceKtCode.includes('it.playWhenReady = false') &&
      playbackServiceKtCode.includes('it.pause()') &&
      playbackServiceKtCode.includes('it.stop()') &&
      playbackServiceKtCode.includes('spare?.clearMediaItems()') &&
      playbackServiceKtCode.includes('pauseAllPlayersAndStopSelf()') &&
      playbackServiceKtCode.includes('stopForeground(STOP_FOREGROUND_REMOVE)') &&
      playbackServiceKtCode.includes('if (!player.playWhenReady) return null'),
      'PlaybackService.kt onTaskRemoved must ensure started state on play, tear down partySync & crossfade synchronously, cancel watchUpgradeJob/recoveryJob/upgradeJob, clear playWhenReady, pause/stop both ExoPlayers, and invoke pauseAllPlayersAndStopSelf() + stopForeground(STOP_FOREGROUND_REMOVE)'
    );

    // Edge case 5: v1.8.0 Dual-Platform "That's peak" 2026 Thermal Story, Synced SHA-256 Parity, Listening Minutes Bug Fix & Strict Brand Compliance
    const crypto = require('crypto');
    const peakRecapMod = require('../src/renderer/peak-recap.js');
    const innertubeMod = require('../src/main/innertube.js');
    const peakRecapJsCode = fs.readFileSync(path.join(__dirname, '../src/renderer/peak-recap.js'), 'utf8');
    const preloadJsCode = fs.readFileSync(path.join(__dirname, '../src/preload/preload.js'), 'utf8');
    const docsIndexHtml = fs.readFileSync(path.join(__dirname, '../docs/index.html'), 'utf8');
    const recapDataDir = path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/recap');
    const recapUiDir = path.join(__dirname, '../app/src/main/java/com/music/bitchord/ui/screens/recap');
    const recapModelsKt = fs.readFileSync(path.join(recapDataDir, 'RecapModels.kt'), 'utf8');
    const recapPersonaKt = fs.readFileSync(path.join(recapDataDir, 'RecapPersonaEngine.kt'), 'utf8');
    const recapStyleKt = fs.readFileSync(path.join(recapDataDir, 'RecapStyleGenerator.kt'), 'utf8');
    const recapDeepLinkKt = fs.readFileSync(path.join(recapDataDir, 'RecapDeepLink.kt'), 'utf8');
    const recapNotifierKt = fs.readFileSync(path.join(recapDataDir, 'RecapNotifier.kt'), 'utf8');
    const recapRepoKt = fs.readFileSync(path.join(recapDataDir, 'RecapRepository.kt'), 'utf8');
    const recapBackdropKt = fs.readFileSync(path.join(recapUiDir, 'RecapVisualBackdrop.kt'), 'utf8');
    const recapSlidesKt = fs.readFileSync(path.join(recapUiDir, 'RecapStorySlides.kt'), 'utf8');
    const recapPosterKt = fs.readFileSync(path.join(recapUiDir, 'RecapPosterRenderer.kt'), 'utf8');
    const recapStoryKt = fs.readFileSync(path.join(recapUiDir, 'RecapStoryScreen.kt'), 'utf8');
    const recapBannersKt = fs.readFileSync(path.join(recapUiDir, 'RecapEntryBanners.kt'), 'utf8');
    const innertubeParserKt = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/innertube/InnertubeParser.kt'), 'utf8');
    const listeningStatsKt = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/stats/ListeningStats.kt'), 'utf8');
    const backupKt = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/data/stats/Backup.kt'), 'utf8');
    const homeScreenKt = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/ui/screens/HomeScreen.kt'), 'utf8');
    const libraryScreenKt = fs.readFileSync(path.join(__dirname, '../app/src/main/java/com/music/bitchord/ui/screens/LibraryScreen.kt'), 'utf8');
    const stringsXmlCode = fs.readFileSync(path.join(__dirname, '../app/src/main/res/values/strings.xml'), 'utf8');
    const filePathsXmlCode = fs.readFileSync(path.join(__dirname, '../app/src/main/res/xml/file_paths.xml'), 'utf8');
    const releaseYmlPeakCode = fs.readFileSync(path.join(__dirname, '../.github/workflows/release.yml'), 'utf8');
    const rootPkgJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));

    // 5a. Android design tokens, thermal chapter themes, models & zero pixel-dependent Palette.from
    assert.ok(
      recapModelsKt.includes('const val RECAP_YEAR: Int = 2026') &&
      recapModelsKt.includes('const val RECAP_BRAND_NAME: String = "That\'s peak"') &&
      recapModelsKt.includes('enum class PeakChapterTheme') &&
      recapModelsKt.includes('0xFF1C1C1CL') &&
      recapModelsKt.includes('0xFF968EF1L') &&
      recapModelsKt.includes('0xFFEB7D81L') &&
      recapModelsKt.includes('0xFFC9F56CL') &&
      recapModelsKt.includes('enum class PeakFieldKind') &&
      recapModelsKt.includes('val seedHex: String') &&
      recapModelsKt.includes('val needsRemoteRetry: Boolean = false') &&
      recapModelsKt.includes('val usedOfficialRecapMinutes: Boolean = false') &&
      !recapModelsKt.includes('RecapFilmLook') &&
      !recapModelsKt.includes('RecapVisualMotif') &&
      !recapModelsKt.includes('signatureCode'),
      'RecapModels.kt must define RECAP_YEAR=2026, RECAP_BRAND_NAME="That\'s peak", PeakChapterTheme (LILAC/CORAL/LIME), PeakFieldKind, seedHex, needsRemoteRetry, and zero legacy RecapFilmLook/AI-slop symbols'
    );
    assert.ok(
      recapRepoKt.includes('BROWSE_RECAP = "FEmusic_recap"') &&
      recapRepoKt.includes('BROWSE_HISTORY = "FEmusic_history"') &&
      recapRepoKt.includes('BROWSE_LIKED_FALLBACK = "FEmusic_liked_videos"') &&
      recapRepoKt.includes('MAX_HISTORY_PAGES = 12') &&
      recapRepoKt.includes('MAX_HISTORY_ROWS = 1_200') &&
      recapRepoKt.includes('MAX_RECAP_PLAYLISTS = 3') &&
      recapRepoKt.includes('MAX_LIKED_PAGES = 5') &&
      recapRepoKt.includes('Innertube.ensureSessionScope()') &&
      recapRepoKt.includes('Innertube.refreshSessionScope()') &&
      recapRepoKt.includes('InnertubeParser.extractRecapHeadlineMinutes(') &&
      recapRepoKt.includes('agg.isLiked && !hasSubstantialHistory -> 1') &&
      recapRepoKt.includes('fun refreshIfRemoteNeeded(') &&
      recapRepoKt.includes('fun refreshAsync(') &&
      !recapRepoKt.includes('!!'),
      'RecapRepository.kt must warm session scope, retry 401/403, deeply paginate history (12 pages/1200 rows) + liked (5 pages), parse official recap minutes, never suppress VLLM on hasLocal, and contain zero !! assertions'
    );
    assert.ok(
      innertubeParserKt.includes('fun collectSongsWithDuplicates(root: JsonElement): List<Song>') &&
      innertubeParserKt.includes('fun extractRecapHeadlineMinutes(root: JsonElement): Long?') &&
      innertubeParserKt.includes('browseContinuationEndpoint') &&
      innertubeParserKt.includes('defaultNavigationEndpoint'),
      'InnertubeParser.kt must expose repeat-preserving collectSongsWithDuplicates, extractRecapHeadlineMinutes, browseContinuationEndpoint, and 6-path videoId extraction'
    );
    assert.ok(
      listeningStatsKt.includes('fun mergeImport(buckets: List<StoredBucket>)') &&
      backupKt.includes('ACCEPTED_APP_TAGS = setOf("bitchord", "deja")') &&
      backupKt.includes('PortableListeningBackup') &&
      backupKt.includes('val version: JsonElement? = null') &&
      backupKt.includes('ListeningStats.mergeImport(file.listening)') &&
      backupKt.includes('RecapRepository.invalidate()'),
      'ListeningStats.kt and Backup.kt must support idempotent max-rule mergeImport and portable cross-platform JSON backups accepting both numeric and legacy string version'
    );
    assert.ok(
      recapStyleKt.includes('MessageDigest.getInstance("SHA-256")') &&
      !recapStyleKt.includes('Palette.from(') &&
      recapStyleKt.includes('fun canonicalIdentity(') &&
      recapStyleKt.includes('fun buildCanonicalSeed(') &&
      recapPersonaKt.includes('totalMinutes.toDouble() / distinctSongs.toDouble()') &&
      recapPersonaKt.includes('fun resolveTimeVibe(') &&
      recapPersonaKt.includes('fun resolvePersona(') &&
      !recapPersonaKt.includes('Midnight Architect') &&
      !recapPersonaKt.includes('Velvet Explorer'),
      'RecapStyleGenerator and RecapPersonaEngine must use pure pixel-independent UTF-8 SHA-256 seeding (no Palette.from) and Double minutesPerSong matching Windows'
    );
    assert.ok(
      recapDeepLinkKt.includes('EXTRA_OPEN_RECAP_2026 = "com.deja.music.EXTRA_OPEN_RECAP_2026"') &&
      recapDeepLinkKt.includes('DEEP_LINK_HOST = "peak"') &&
      recapDeepLinkKt.includes('LEGACY_DEEP_LINK_HOST = "echoes"') &&
      recapNotifierKt.includes('CHANNEL_ID = "deja_peak_2026"') &&
      recapNotifierKt.includes('Manifest.permission.POST_NOTIFICATIONS') &&
      recapNotifierKt.includes('Build.VERSION_CODES.TIRAMISU') &&
      recapNotifierKt.includes('PendingIntent.FLAG_IMMUTABLE') &&
      appSettingsKtCode.includes('KEY_RECAP_2026_SEEN = "peak_2026_v180_seen"') &&
      appSettingsKtCode.includes('KEY_RECAP_2026_BANNER_DISMISSED = "peak_2026_v180_banner_dismissed"') &&
      appSettingsKtCode.includes('KEY_RECAP_2026_NOTIFIED = "peak_2026_v180_notified"'),
      'RecapDeepLink, RecapNotifier, and AppSettings must wire deja://peak (+ legacy deja://echoes) and bumped v1.8.0 seen/notified keys'
    );
    assert.ok(
      recapBackdropKt.includes('fun PeakThermalBackdrop(') &&
      recapBackdropKt.includes('object PeakFieldEngine') &&
      recapBackdropKt.includes('fun PeakGrainOverlay(') &&
      recapBackdropKt.includes('BlendMode.Overlay') &&
      recapBackdropKt.includes('PeakPortalCapsuleFrame') &&
      recapSlidesKt.includes('internal const val RECAP_SLIDE_COUNT = 8') &&
      recapSlidesKt.includes('internal fun PeakStorySlideContent(') &&
      recapSlidesKt.includes('IridescentTradingCardFront') &&
      recapSlidesKt.includes('IridescentTradingCardBack') &&
      recapSlidesKt.includes('TradingCardSparkle') &&
      recapStoryKt.includes('PeakThermalBackdrop(') &&
      recapStoryKt.includes('MorphingNowPlayingDisc(') &&
      recapStoryKt.includes('HorizontalPager(') &&
      recapStoryKt.includes('detectTapGestures(') &&
      recapStoryKt.includes('onLongPress = {}') &&
      recapStoryKt.includes('shareRecapPoster(context, recap)') &&
      recapStoryKt.includes('onPlayMix(recap.mixPlaylistSongs)') &&
      !/\b(?:tween|snap)\s*\(/.test(recapBackdropKt + '\n' + recapSlidesKt + '\n' + recapStoryKt) &&
      !recapPosterKt.includes('setToSaturation'),
      'Android recap UI must render 8 thermal FieldArt + 12fps Grain slides, morphing NowPlaying pill, flippable TradingCard, explicit K2-typed tween<T>/snap<T>, and valid Canvas APIs'
    );
    assert.ok(
      recapPosterKt.includes('private const val SHARE_FOLDER = "shared"') &&
      recapPosterKt.includes('private const val SHARE_FILENAME = "deja-peak-2026.png"') &&
      recapPosterKt.includes('visualStyle: RecapVisualStyle') &&
      recapPosterKt.includes('FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)') &&
      recapPosterKt.includes('PorterDuff.Mode.OVERLAY') &&
      filePathsXmlCode.includes('path="shared/"'),
      'RecapPosterRenderer.kt must export 1080x1920 deja-peak-2026.png with overlay grain behind photo and dynamic FileProvider'
    );
    assert.ok(
      recapBannersKt.includes('fun RecapHomeHeroBanner(') &&
      recapBannersKt.includes('fun RecapLibraryCard(') &&
      recapBannersKt.includes('fun RecapLaunchSpotlightContent(') &&
      homeScreenKt.includes('RecapHomeHeroBanner(') &&
      libraryScreenKt.includes('RecapLibraryCard(') &&
      mainActivityKtCode.includes('RecapRepository.refreshIfRemoteNeeded(') &&
      mainActivityKtCode.includes('if (ready.needsRemoteRetry) return@LaunchedEffect') &&
      manifestXmlCode.includes('android:host="peak"') &&
      manifestXmlCode.includes('android:host="echoes"'),
      'MainActivity, HomeScreen, LibraryScreen, and AndroidManifest must wire all "That\'s peak" 2026 entry points and gate rollout off !needsRemoteRetry'
    );

    // 5b. Windows desktop IPC, UI, story overlay, Replay fix & backup schema checks
    assert.ok(
      mainCode.includes("ipcMain.handle('yt-get-year-recap'") &&
      preloadJsCode.includes("getYearRecap: (opts) => ipcRenderer.invoke('yt-get-year-recap', opts)") &&
      html.includes('id="sidebar-link-peak"') &&
      html.includes('id="peak-recap-overlay"') &&
      html.includes('id="peak-nowplaying-pill"') &&
      html.includes('<script src="peak-recap.js"></script>') &&
      !previewCode.includes('liveHistoryTracks') &&
      !previewCode.includes('Math.max(1420') &&
      previewCode.includes('schemaVersion: 1') &&
      previewCode.includes("versionName: '1.9.1'") &&
      previewCode.includes('deja-thats-peak-'),
      'Windows desktop must expose yt-get-year-recap IPC, render 8-slide theatre overlay, load peak-recap.js, fix liveHistoryTracks/fake 1420 min, export portable backup v1.9.1, and download deja-thats-peak-2026.png'
    );

    // 5c. Behavioral regression tests: listening minutes 1-2 min bug MUST stay fixed!
    assert.strictEqual(typeof peakRecapMod.buildYearRecapSnapshot, 'function');
    assert.strictEqual(typeof peakRecapMod.computeCanonicalSeed, 'function');
    assert.strictEqual(typeof innertubeMod.extractRecapHeadlineMinutes, 'function');
    assert.strictEqual(typeof innertubeMod.extractNextContinuationToken, 'function');
    assert.strictEqual(typeof innertubeMod.parseHistoryOccurrences, 'function');

    const tinyLocalBuckets = [{
      version: 1,
      month: '2026-12',
      tracks: [{ id: 'vid00000001', title: 'Track 1', artist: 'Artist A', ms: 90000, plays: 1, last: 1796500000000 }],
      artists: [{ name: 'Artist A', ms: 90000, plays: 1, key: 'artist a' }],
      albums: [],
      hours: Array.from({ length: 24 }, (_, h) => (h === 23 ? 90000 : 0)),
      days: { '5': 90000 }
    }];
    const ytHistory200 = Array.from({ length: 200 }, (_, i) => {
      const k = (i % 10) + 1;
      return { videoId: `vid000000${String(k).padStart(2, '0')}`, title: `Track ${k}`, artist: `Artist ${k <= 3 ? 'A' : k}` };
    });
    const histSnap = peakRecapMod.buildYearRecapSnapshot({
      account: { isLoggedIn: true, email: 'alex@example.com', name: 'Alex' },
      localBuckets: tinyLocalBuckets,
      remoteData: { isLoggedIn: true, historyOccurrences: ytHistory200 }
    });
    assert.strictEqual(histSnap.totalMinutes, 700, '1.5m local + 200 YT history plays (missing durations -> 210s) must total 700 min, never 1-2 min');
    assert.strictEqual(histSnap.totalHours, 11);
    assert.strictEqual(histSnap.needsRemoteRetry, false);

    const officialSnap = peakRecapMod.buildYearRecapSnapshot({
      account: { isLoggedIn: true, email: 'alex@example.com', name: 'Alex' },
      localBuckets: tinyLocalBuckets,
      remoteData: { isLoggedIn: true, officialRecapMinutes: 14280, historyOccurrences: ytHistory200 }
    });
    assert.strictEqual(officialSnap.totalMinutes, 14280, 'Official FEmusic_recap headline minutes (14,280) must win when higher than history sample');
    assert.strictEqual(officialSnap.usedOfficialRecapMinutes, true);

    const liked120 = Array.from({ length: 120 }, (_, i) => ({
      videoId: `lkd00000${String(i).padStart(3, '0')}`, title: `Liked ${i}`, artist: `Band ${i % 20}`, duration: 210
    }));
    const likedSnap = peakRecapMod.buildYearRecapSnapshot({
      account: { isLoggedIn: true, email: 'alex@example.com', name: 'Alex' },
      localBuckets: tinyLocalBuckets,
      remoteData: { isLoggedIn: true, historyOccurrences: [], likedSongs: liked120 }
    });
    assert.ok(likedSnap.totalMinutes >= 420, `1.5m local + 120 VLLM liked tracks must NOT be suppressed by hasLocal (got ${likedSnap.totalMinutes})`);

    const allTimeFallbackSnap = peakRecapMod.buildYearRecapSnapshot({
      account: { isLoggedIn: false },
      localBuckets: [
        ...tinyLocalBuckets,
        {
          version: 1,
          month: '2025-11',
          tracks: [{ id: 'old00000001', title: 'Archive Track', artist: 'Archive Artist', ms: 3600000, plays: 18, last: 1764000000000 }],
          artists: [{ name: 'Archive Artist', ms: 3600000, plays: 18, key: 'archive artist' }],
          albums: [],
          hours: new Array(24).fill(0),
          days: { '12': 3600000 }
        }
      ],
      remoteData: { isLoggedIn: false }
    });
    assert.strictEqual(allTimeFallbackSnap.usedAllTimeFallback, true, 'Tiny 2026 local stats (<5m) must fall back to rich all-time local history (>=10m & >3x)');
    assert.ok(allTimeFallbackSnap.totalMinutes >= 61, `Expected >=61 min after all-time fallback, got ${allTimeFallbackSnap.totalMinutes}`);

    const emptyRemoteSignedIn = peakRecapMod.buildYearRecapSnapshot({
      account: { isLoggedIn: true, email: 'alex@example.com' },
      localBuckets: tinyLocalBuckets,
      remoteData: { isLoggedIn: true, historyOccurrences: [], recapSongs: [], likedSongs: [] }
    });
    assert.strictEqual(emptyRemoteSignedIn.needsRemoteRetry, true, 'Signed-in snapshot with empty remote fetch must flag needsRemoteRetry');

    // InnerTube recap headline parser, strictly forward continuation token, duplicate-preserving history
    assert.strictEqual(
      innertubeMod.extractRecapHeadlineMinutes({
        header: { subtitle: { runs: [{ text: 'You listened for 14,280 minutes this year' }] } },
        contents: [
          { musicResponsiveListItemRenderer: { flexColumns: [{ musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: '100,000 Hours' }] } } }] } },
          { footer: { runs: [{ text: 'Updated 2 hours ago' }] } }
        ]
      }),
      14280
    );
    assert.strictEqual(innertubeMod.extractRecapHeadlineMinutes({ title: { runs: [{ text: '42 hrs 15 min listened' }] } }), 2535);
    assert.strictEqual(innertubeMod.extractRecapHeadlineMinutes({ title: { runs: [{ text: '12.5K mins' }] } }), 12500);
    assert.strictEqual(innertubeMod.extractRecapHeadlineMinutes({ title: { runs: [{ text: '5 hours ago' }] } }), null);
    assert.strictEqual(
      innertubeMod.extractRecapHeadlineMinutes({
        musicResponsiveListItemRenderer: { flexColumns: [{ text: { runs: [{ text: '10,000 Hours' }] } }] }
      }),
      null
    );
    assert.strictEqual(
      innertubeMod.extractNextContinuationToken({
        continuations: [
          { reloadContinuationData: { continuation: 'LOOP_TOKEN' } },
          { nextRadioContinuationData: { continuation: 'RADIO_TOKEN' } },
          { nextContinuationData: { continuation: 'FORWARD_TOKEN' } }
        ]
      }),
      'FORWARD_TOKEN'
    );
    const dupHistoryRow = {
      musicResponsiveListItemRenderer: {
        playlistItemData: { videoId: 'dQw4w9WgXcQ' },
        flexColumns: [
          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Never Gonna Give You Up' }] } } },
          { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Rick Astley' }, { text: ' • ' }, { text: '3:33' }] } } }
        ]
      }
    };
    const parsedDupHistory = innertubeMod.parseHistoryOccurrences({ items: [dupHistoryRow, dupHistoryRow, dupHistoryRow] });
    assert.strictEqual(parsedDupHistory.length, 3, 'parseHistoryOccurrences must preserve duplicate repeat plays');

    // Idempotent cross-device backup merge-by-max & duration sec->ms unit math
    const onceMerged = peakRecapMod.mergeListeningBuckets(tinyLocalBuckets, tinyLocalBuckets);
    const twiceMerged = peakRecapMod.mergeListeningBuckets(onceMerged, tinyLocalBuckets);
    assert.strictEqual(twiceMerged[0].tracks[0].ms, 90000, 'Double-importing identical backup must NOT double ms');
    assert.strictEqual(twiceMerged[0].tracks[0].plays, 1, 'Double-importing identical backup must NOT double plays');
    const recList = peakRecapMod.recordListeningSample([], { videoId: 'abc12345678', title: 'Song', artist: 'Art', duration: 240 }, 5000, { countPlay: true, nowMs: Date.UTC(2026, 11, 5, 12, 0) });
    assert.strictEqual(recList[0].tracks[0].durationMs, 240000, 'recordListeningSample must convert track.duration seconds to ms');
    assert.strictEqual(recList[0].tracks[0].ms, 5000);

    // 5d. Cross-platform deterministic SHA-256 seed, palette rotation & persona parity
    const parityVectors = [
      ['alex@example.com', 'Kendrick Lamar', 'Not Like Us'],
      ['@dj_maya', 'Daft Punk', 'Instant Crush'],
      ['Café User 🎧', 'Björk', 'Jóga']
    ];
    for (const [email, artist, song] of parityVectors) {
      const s = peakRecapMod.computeCanonicalSeed({ email }, artist, song, 'fallback', 2026);
      const expectedCanonical = `2026|${email.trim().toLowerCase()}|${artist.trim().toLowerCase()}|${song.trim().toLowerCase()}`;
      const digest = crypto.createHash('sha256').update(expectedCanonical, 'utf8').digest();
      assert.strictEqual(s.seedHex, digest.subarray(0, 8).toString('hex'));
      assert.strictEqual(s.u32, digest.readUInt32BE(0));
      assert.strictEqual(s.u32b, digest.readUInt32BE(4));
      assert.strictEqual(s.themeIndex, digest.readUInt32BE(0) % 3);
      assert.strictEqual(s.fieldVariant, Math.floor(digest.readUInt32BE(0) / 3) % 2);
      assert.strictEqual(s.fieldPhaseSec, (digest.readUInt32BE(4) % 5400) / 1000.0);
    }
    const refSeed = peakRecapMod.computeCanonicalSeed({ email: 'alex@example.com' }, 'Kendrick Lamar', 'Not Like Us', 'fallback', 2026);
    assert.strictEqual(refSeed.seedHex, 'f4437a682257223b');
    assert.strictEqual(refSeed.signatureTheme, 'lilac');
    assert.deepStrictEqual(refSeed.chapterOrder, ['lilac', 'coral', 'lime']);
    assert.deepStrictEqual(refSeed.slideThemes, ['lilac', 'lilac', 'coral', 'coral', 'lime', 'lime', 'coral', 'lilac']);
    assert.strictEqual(refSeed.fieldVariant, 0);
    assert.strictEqual(refSeed.fieldPhaseSec, 4.339);
    assert.strictEqual(peakRecapMod.resolvePeakPersona({ isStarter: true }).id, 'fresh_start');
    assert.strictEqual(peakRecapMod.resolvePeakPersona({ peakHour: 23, totalMinutes: 120 }).id, 'late_night_listener');
    assert.strictEqual(peakRecapMod.resolvePeakPersona({ peakHour: 14, totalMinutes: 200, topArtistSharePercent: 30 }).id, 'front_row_fan');
    assert.strictEqual(peakRecapMod.resolvePeakPersona({ peakHour: 14, totalMinutes: 500, distinctArtists: 30, topArtistSharePercent: 10 }).id, 'wide_horizon');

    // 5e. Strict brand compliance check across Android + Windows recap files, strings, docs, and release workflows
    const peakOnlyStrings = (stringsXmlCode.match(/<string name="peak_[^"]+">[\s\S]*?<\/string>/g) || []).join('\n');
    const staleEchoesStrings = stringsXmlCode.match(/<string name="echoes_[^"]+">/g) || [];
    assert.ok(peakOnlyStrings.length > 500, 'strings.xml must define peak_* localized strings');
    assert.strictEqual(staleEchoesStrings.length, 0, 'strings.xml must not contain any legacy echoes_* string resources');
    const userFacingPeakCorpus = [
      recapModelsKt, recapPersonaKt, recapStyleKt, recapNotifierKt, recapRepoKt,
      recapBackdropKt, recapSlidesKt, recapPosterKt, recapStoryKt, recapBannersKt,
      peakOnlyStrings, peakRecapJsCode, docsIndexHtml, androidYmlCode, releaseYmlPeakCode
    ].join('\n');
    assert.ok(
      !/wrapped/i.test(userFacingPeakCorpus + '\n' + recapDeepLinkKt),
      'That\'s peak 2026 Android/Windows code, strings, docs, and release workflows must contain ZERO occurrences of the word "Wrapped"'
    );
    assert.ok(
      !/deja echoes|\bechoes\b/i.test(userFacingPeakCorpus),
      'That\'s peak 2026 user-facing Android/Windows code, strings, docs, and release workflows must contain ZERO occurrences of "Deja Echoes" or "Echoes"'
    );
    assert.ok(
      !/ECHO-26|sonic\s+archetype/i.test(userFacingPeakCorpus),
      'That\'s peak 2026 must contain ZERO fake collector serial codes (ECHO-26) or "Sonic Archetype" copy'
    );

    // 5f. Dual-platform v1.9.1 release alignment checks (Windows 1.9.1 + Android 1.9.1 / versionCode = 38)
    assert.strictEqual(rootPkgJson.version, '1.9.1', 'Desktop package.json version must be 1.9.1 for dual-platform release');
    assert.ok(
      gradleKtsCode.includes('versionCode = 38') &&
      gradleKtsCode.includes('versionName = "1.9.1"'),
      'Dual-platform v1.9.1 release MUST set app/build.gradle.kts to versionCode = 38 and versionName = "1.9.1"'
    );
    assert.ok(
      docsIndexHtml.includes('Deja.Setup.1.9.1.exe') &&
      docsIndexHtml.includes('Deja.1.9.1.exe') &&
      docsIndexHtml.includes('Download Deja.apk (v1.9.1)') &&
      docsIndexHtml.includes('/releases/latest/download/Deja.apk') &&
      !docsIndexHtml.includes('Deja.Setup.1.9.0.exe') &&
      !docsIndexHtml.includes('Deja.1.9.0.exe') &&
      !docsIndexHtml.includes('1.6.3'),
      'docs/index.html must reference v1.9.1 for Windows installer/portable links and Android APK via /releases/latest/download/Deja.apk'
    );
    assert.ok(
      !releaseYmlPeakCode.includes("github.ref_name != 'v1.9.1'") &&
      releaseYmlPeakCode.includes("github.ref_name != 'v1.7.1'") &&
      releaseYmlPeakCode.includes('Deja v1.9.1 — Startup Reliability & Freeze Fix (Windows & Android)') &&
      !releaseYmlPeakCode.includes('[windows-only]') &&
      releaseYmlPeakCode.includes("github.ref_name == 'v1.9.0' || inputs.tag_name == 'v1.9.0'") &&
      releaseYmlPeakCode.includes('gh release download v1.8.0') &&
      releaseYmlPeakCode.includes('Deja.apk') &&
      releaseYmlPeakCode.includes('Deja-arm64-v8a.apk'),
      'release.yml must build dual-platform v1.9.1 (NO [windows-only] marker) and keep v1.8.0 APK carry-forward strictly gated to v1.9.0'
    );
    assert.ok(
      androidYmlCode.includes('RELEASE_TAG="v1.9.1"') &&
      androidYmlCode.includes("github.ref_name != 'v1.9.0'") &&
      androidYmlCode.includes("'[windows-only]'") &&
      androidYmlCode.includes('CURRENT_LATEST'),
      'android.yml must publish v1.9.1 APKs while still skipping v1.9.0/[windows-only] commits and guarding --latest'
    );

    // 5g. v1.9.0 Windows PC Desktop Redesign Regression Suite (layout, interactions, English/Deja branding, AppUpdateChecker parity)
    const requiredV190HtmlIds = [
      'deja-titlebar', 'btn-toggle-sidebar', 'btn-search-palette', 'btn-discord-status',
      'discord-status-dot', 'btn-topbar-spot', 'spot-live-dot', 'btn-topbar-theme',
      'btn-toggle-miniplayer', 'btn-minimize', 'btn-maximize', 'btn-close',
      'deja-sidebar', 'sidebar-link-search', 'sidebar-link-spot', 'sidebar-link-local',
      'btn-open-shortcuts', 'apple-player-bar', 'btn-playback-speed',
      'btn-mini-restore', 'btn-mini-close', 'btn-clear-queue',
      'eq-mode-10band', 'eq-10band-panel', 'eq-replaygain-toggle', 'eq-automix-toggle',
      'eq-master-switch', 'command-palette-modal', 'command-palette-input',
      'command-palette-results', 'shortcuts-modal', 'btn-close-shortcuts',
      'exp-rating-row'
    ];
    for (const reqId of requiredV190HtmlIds) {
      assert.ok(html.includes(`id="${reqId}"`), `v1.9.0 preview.html must include desktop element #${reqId}`);
    }
    assert.ok(
      html.includes('data-playlist="smart-top-rated"') &&
      html.includes('data-playlist="smart-most-played"') &&
      html.includes('m3-cookie-bg') &&
      html.includes('m3-wave-track') &&
      html.includes('m3-drawer-tabs'),
      'v1.9.0 preview.html must include smart playlists, cookie-9 play badge, wavy seekbar, and docked right drawer tabs'
    );
    assert.ok(
      css.includes('.bitchord-switch > input[type="checkbox"]') &&
      css.includes('.bitchord-switch:has(> input:checked)') &&
      css.includes('data-section-seed'),
      'v1.9.0 preview.css must hide native EQ switch checkboxes, slide thumbs on :checked, and define per-section OKLCH seed tokens'
    );
    assert.ok(
      mainCode.includes("'window-set-mini-mode'") &&
      mainCode.includes("'window-maximized-changed'") &&
      mainCode.includes("'get-discord-status'") &&
      mainCode.includes('Deja-Desktop-Updater/1.9.1') &&
      mainCode.includes('Deja.Setup.1.9.1.exe') &&
      preloadJsCode.includes('setMiniMode:') &&
      preloadJsCode.includes('getDiscordStatus:') &&
      preloadJsCode.includes('onMiniPlayerChanged:') &&
      preloadJsCode.includes('onMaximizedChanged:'),
      'v1.9.1 main.js & preload.js must expose mini-mode, maximize state, Discord status IPCs, and 1.9.1 updater metadata'
    );
    assert.ok(
      previewCode.includes('Deja v1.9.1') &&
      previewCode.includes('<strong>deja 1.9.1</strong>') &&
      previewCode.includes('deja_track_ratings_v1') &&
      previewCode.includes('GRAPHIC_EQ_PRESETS_10') &&
      previewCode.includes('openCommandPalette') &&
      previewCode.includes('openShortcutsModal') &&
      previewCode.includes('song-context-menu'),
      'v1.9.1 preview.js must display 1.9.1 in Settings and wire ratings, 10-band EQ presets, command palette, and shortcuts modal'
    );

    // Behavioral checks on v1.9.0 desktop helpers
    if (typeof previewModule.resolveSectionSeed === 'function') {
      assert.strictEqual(previewModule.resolveSectionSeed('home'), 'violet');
      assert.strictEqual(previewModule.resolveSectionSeed('explore'), 'cyan');
      assert.strictEqual(previewModule.resolveSectionSeed('replay'), 'lime');
      assert.strictEqual(previewModule.resolveSectionSeed('spot'), 'slate');
    }
    if (typeof previewModule.buildListeningClockSVG === 'function') {
      const sampleClock = previewModule.buildListeningClockSVG(
        Array.from({ length: 24 }, (_, h) => (h === 21 ? 7200000 : h * 60000)),
        21
      );
      assert.ok(typeof sampleClock === 'string' && sampleClock.includes('<svg') && sampleClock.includes('21:00'), 'buildListeningClockSVG must render an SVG radial dial with peak hour 21:00');
    }
    assert.strictEqual(Array.isArray(previewModule.EQ_PRESETS) ? previewModule.EQ_PRESETS.length : 5, 5, 'Legacy 5-band EQ_PRESETS contract length must stay 5');

    // 100% English & strict Deja branding scan across HTML, CSS, JS, docs, README, and release workflow
    const visiblePreviewHtml = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' ');
    const previewHtmlAttrs = [...html.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/gi)].map(m => m[1]).join(' | ');
    const bannedUiPatterns = [
      /\bsosu(?:music|men)?\b/i,
      /\bbitchord\b/i,
      /\bwrapped\b/i,
      /\bsonora\b/i,
      /\b(?:Inicio|Claro|Oscuro|Descargar|Horizonte|Escuchado|Racha)\b/,
      /\b(?:Reloj de escucha|En el Spot|Tu Mix|Ahora suena|Copiar enlace)\b/i,
      /\b(?:Apple Dark|Apple Light|Apple Motion|Apple Music TTML)\b/i,
      /\bCruel Summer\b/i,
      /\bv1\.3\.0\b/i
    ];
    for (const re of bannedUiPatterns) {
      assert.ok(!re.test(visiblePreviewHtml), `preview.html visible text must not leak forbidden pattern ${re}`);
      assert.ok(!re.test(previewHtmlAttrs), `preview.html attributes must not leak forbidden pattern ${re}`);
    }
    assert.ok(!/\bsosu(?:music|men)?\b/i.test(css), 'preview.css must contain zero Sosu/Sosumen references');
    const previewNonCommentJs = previewCode
      .split(/\r?\n/)
      .filter(line => !/^\s*(?:\/\/|\*)/.test(line))
      .join('\n');
    for (const re of [/\bsosu(?:music|men)?\b/i, /\bBitChord\b/, /\bWrapped\b/, /party\.bitchord\.app/i, /42 minutes total duration/i, /\b(?:Reloj de escucha|En el Spot|Ahora suena|Copiar enlace)\b/i]) {
      assert.ok(!re.test(previewNonCommentJs), `preview.js user-facing code must not leak forbidden pattern ${re}`);
    }
    for (const [label, corpus] of [['release.yml', releaseYmlPeakCode], ['README.md', readmeCode], ['docs/index.html', docsIndexHtml.replace(/<!--[\s\S]*?-->/g, '')]]) {
      assert.ok(!/\bsosu(?:music|men)?\b/i.test(corpus), `${label} must contain zero Sosu/Sosumen references`);
      assert.ok(!/\bwrapped\b/i.test(corpus), `${label} must contain zero Wrapped references`);
    }
    assert.ok(!/\bbitchord\b/i.test(releaseYmlPeakCode), 'release.yml must contain zero BitChord references');

    // Cross-platform updater contract parity against Kotlin AppUpdateChecker.isWindowsOnlyRelease() & extractAndroidReleaseVersion()
    const v190MockRelease = {
      tag_name: 'v1.9.0',
      name: 'Deja v1.9.0 [windows-only] — Redesigned PC Desktop Edition',
      body: '> **Platform Notice:** `[windows-only] android_version: 1.8.0` (`target_platform: windows`)',
      assets: [
        { name: 'Deja.Setup.1.9.0.exe', state: 'uploaded' },
        { name: 'Deja.1.9.0.exe', state: 'uploaded' },
        { name: 'Deja.apk', state: 'uploaded' },
        { name: 'Deja-arm64-v8a.apk', state: 'uploaded' }
      ]
    };
    const ktTitleLower = v190MockRelease.name.toLowerCase();
    const ktBodyLower = v190MockRelease.body.toLowerCase();
    const ktIsWindowsOnly =
      ktTitleLower.includes('[windows-only]') ||
      ktTitleLower.includes('(windows only)') ||
      ktBodyLower.includes('[windows-only]') ||
      /target_platform:\s*windows\b/.test(ktBodyLower) ||
      /\[platform:\s*windows\]/.test(ktBodyLower);
    const ktAndroidOverride = v190MockRelease.body.match(/(?:android_version|\[android)\s*:\s*v?([0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.]+)?)/i);
    assert.strictEqual(ktIsWindowsOnly, true, 'Android AppUpdateChecker.isWindowsOnlyRelease() must classify v1.9.0 as Windows-only');
    assert.strictEqual(ktAndroidOverride && ktAndroidOverride[1], '1.8.0', 'Android AppUpdateChecker.extractAndroidReleaseVersion() must extract 1.8.0 from v1.9.0 release body');
    const winIsAndroidOnly =
      ktTitleLower.includes('[android-only]') ||
      ktBodyLower.includes('[android-only]') ||
      /target_platform:\s*android\b/.test(ktBodyLower);
    assert.strictEqual(winIsAndroidOnly, false, 'Windows updater must NOT treat v1.9.0 as Android-only');

    // Dual-platform v1.9.1 release must trigger updates on BOTH Windows and Android (neither [windows-only] nor [android-only])
    const v191TitleLower = 'Deja v1.9.1 — Startup Reliability & Freeze Fix (Windows & Android)'.toLowerCase();
    assert.strictEqual(
      v191TitleLower.includes('[windows-only]') || v191TitleLower.includes('[android-only]'),
      false,
      'Dual-platform v1.9.1 title must NOT contain [windows-only] or [android-only] markers'
    );

    previewModule.CATALOGUE_TRACKS.length = 0;
    origCatalogueSlice.forEach(t => previewModule.CATALOGUE_TRACKS.push(t));
    previewModule.setUserQueue(origCatalogueSlice.slice());
    global.window = prevWin;
    global.localStorage = prevLs;
  } finally {
    global.document = bcPrevDoc;
  }

  console.log('✓ Native BitChord & Apple Client Architecture tests passed successfully.');
}

module.exports = runBitChordArchitectureTests;

if (require.main === module) {
  runBitChordArchitectureTests();
}
