const { contextBridge, ipcRenderer, webFrame } = require('electron');
const fs = require('fs');
const path = require('path');
const { initDejaApplePlayer, initSonoraApplePlayer } = require('./apple-player');

// Define Deja safe API bridge
const dejaAPI = {
  windowAction: (action) => ipcRenderer.invoke('window-action', action),
  setMiniMode: (enabled) => ipcRenderer.invoke('window-set-mini-mode', Boolean(enabled)),
  sendTrackChanged: (track) => ipcRenderer.send('track-changed', track),
  getConfig: (key) => ipcRenderer.invoke('get-config', key),
  setConfig: (keyOrPayload, val) => ipcRenderer.invoke(
    'set-config',
    typeof keyOrPayload === 'string' ? { [keyOrPayload]: val } : keyOrPayload
  ),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  openGoogleLogin: (targetMethod) => ipcRenderer.invoke('open-google-login', targetMethod),
  toggleWebMode: () => ipcRenderer.invoke('toggle-web-mode'),
  searchYouTube: (query, filter) => ipcRenderer.invoke('yt-search', typeof query === 'object' ? query : { query, filter }),
  getSearchSuggestions: (input) => ipcRenderer.invoke('yt-search-suggestions', input),
  getHomeFeed: () => ipcRenderer.invoke('yt-home-feed'),
  getExploreFeed: () => ipcRenderer.invoke('yt-explore-feed'),
  getChartsFeed: () => ipcRenderer.invoke('yt-charts-feed'),
  getNewReleasesFeed: () => ipcRenderer.invoke('yt-new-releases-feed'),
  getLibrarySongs: () => ipcRenderer.invoke('yt-library-songs'),
  getLibraryPlaylists: () => ipcRenderer.invoke('yt-library-playlists'),
  getLibraryAlbums: () => ipcRenderer.invoke('yt-library-albums'),
  getLibraryArtists: () => ipcRenderer.invoke('yt-library-artists'),
  getUserLibrary: () => ipcRenderer.invoke('yt-user-library'),
  getBrowsePlaylist: (browseId) => ipcRenderer.invoke('yt-browse-playlist', browseId),
  getArtist: (browseId) => ipcRenderer.invoke('yt-browse-artist', browseId),
  getHistory: () => ipcRenderer.invoke('yt-history'),
  getYearRecap: (opts) => ipcRenderer.invoke('yt-get-year-recap', opts),
  getMoodsAndGenres: () => ipcRenderer.invoke('yt-moods-genres'),
  trackPlayback: (data) => ipcRenderer.invoke('yt-track-playback', data),
  getNextQueue: (videoId) => ipcRenderer.invoke('yt-next-queue', videoId),
  resolveAudioStream: (videoId, opts) => ipcRenderer.invoke('yt-resolve-stream', videoId, opts),
  resolveVideoStream: (payload) => ipcRenderer.invoke('yt-resolve-video', payload),
  downloadTrack: (trackInfo) => ipcRenderer.invoke('download-track', trackInfo),
  getDownloads: () => ipcRenderer.invoke('get-downloads'),
  openDownloadsFolder: (filePath) => ipcRenderer.invoke('open-downloads-folder', filePath),
  deleteDownload: (videoId) => ipcRenderer.invoke('delete-download', videoId),
  getLyrics: (query) => ipcRenderer.invoke('yt-get-lyrics', query),
  getAccountInfo: () => ipcRenderer.invoke('yt-account-info'),
  selectChannel: (data) => ipcRenderer.invoke('yt-select-channel', data),
  readClipboard: () => ipcRenderer.invoke('read-clipboard'),
  importSessionCookies: (cookies) => ipcRenderer.invoke('import-session-cookies', cookies),
  startCookieSyncServer: () => ipcRenderer.invoke('start-cookie-sync-server'),
  logoutGoogle: () => ipcRenderer.invoke('logout-google'),
  rateSong: (videoId, status) => ipcRenderer.invoke('yt-rate', { videoId, status }),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  installUpdate: (url) => ipcRenderer.invoke('install-update', url),
  cancelUpdateDownload: () => ipcRenderer.invoke('cancel-update-download'),
  selectLocalMusicFolder: (opts) => ipcRenderer.invoke('select-local-music-folder', opts),
  scanLocalMusic: (opts) => ipcRenderer.invoke('scan-local-music', opts),
  clearAppCache: (opts) => ipcRenderer.invoke('clear-app-cache', opts),
  clearAudioCache: (opts) => ipcRenderer.invoke('clear-app-cache', opts),
  setFrameRate: (hz) => ipcRenderer.invoke('set-frame-rate', hz),
  updateDiscordSettings: (opts) => ipcRenderer.invoke('update-discord-settings', opts),
  getDiscordStatus: () => ipcRenderer.invoke('get-discord-status'),
  probeAddonSource: (url) => ipcRenderer.invoke('probe-addon-source', url),
  onUpdateAvailable: (callback) => {
    ipcRenderer.on('update-available', (event, data) => callback(data));
  },
  onUpdateDownloadProgress: (callback) => {
    ipcRenderer.on('update-download-progress', (event, data) => callback(data));
  },
  onDownloadProgress: (callback) => {
    ipcRenderer.on('download-progress', (event, data) => callback(data));
  },
  onAuthChanged: (callback) => {
    ipcRenderer.on('auth-changed', (event, data) => callback(data));
    ipcRenderer.on('auth-state-changed', (event, data) => callback(data));
  },
  onPlayerAction: (callback) => {
    ipcRenderer.on('player-action', (event, data) => callback(data));
  },
  onMiniPlayerChanged: (callback) => {
    ipcRenderer.on('miniplayer-state-changed', (event, isMini) => callback(isMini));
  },
  onMaximizedChanged: (callback) => {
    ipcRenderer.on('window-maximized-changed', (event, isMax) => callback(isMax));
  }
};
const sonoraAPI = dejaAPI;

// Make available in the preload execution context
window.dejaAPI = dejaAPI;
window.sonoraAPI = sonoraAPI;

// Expose safe Deja and Sonora APIs to the webpage main world context
try {
  contextBridge.exposeInMainWorld('dejaAPI', dejaAPI);
  contextBridge.exposeInMainWorld('sonoraAPI', sonoraAPI);
} catch (e) {
  // If context isolation is disabled or in testing environment
  window.dejaAPI = dejaAPI;
  window.sonoraAPI = sonoraAPI;
}

const LYRICS_STYLES = `
  .deja-lyrics-drawer,
  .sonora-lyrics-drawer {
    position: fixed;
    top: 42px;
    right: 0;
    bottom: 80px;
    width: 480px;
    background: rgba(18, 18, 20, 0.92);
    backdrop-filter: blur(32px) saturate(200%);
    -webkit-backdrop-filter: blur(32px) saturate(200%);
    border-left: 1px solid rgba(255, 255, 255, 0.1);
    z-index: 9999;
    display: flex;
    flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    overflow: hidden;
  }
  .deja-lyrics-drawer.visible,
  .sonora-lyrics-drawer.visible {
    transform: translateX(0);
  }
  .deja-lyrics-aura,
  .sonora-lyrics-aura {
    position: absolute;
    inset: -10%;
    background-size: cover;
    background-position: center;
    filter: blur(30px) brightness(0.45) saturate(200%);
    opacity: 0.65;
    z-index: 0;
    transition: background-image 1.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes dejaAuraPulse {
    0% { transform: scale(1) rotate(0deg); }
    50% { transform: scale(1.15) rotate(4deg); }
    100% { transform: scale(1.05) rotate(-3deg); }
  }
  @keyframes sonoraAuraPulse {
    0% { transform: scale(1) rotate(0deg); }
    50% { transform: scale(1.15) rotate(4deg); }
    100% { transform: scale(1.05) rotate(-3deg); }
  }
  .deja-lyrics-header,
  .sonora-lyrics-header {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .deja-lyrics-meta,
  .sonora-lyrics-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-width: 48%;
  }
  .deja-lyrics-offset-bar {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 3px 8px;
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    user-select: none;
    font-size: 11px;
    font-weight: 600;
  }
  .deja-offset-label {
    color: rgba(255, 255, 255, 0.5);
    font-size: 11px;
    font-weight: 500;
    margin-right: 2px;
  }
  .deja-offset-controls {
    display: inline-flex;
    align-items: center;
    background: rgba(0, 0, 0, 0.25);
    border-radius: 999px;
    padding: 2px 4px;
    gap: 4px;
  }
  .deja-offset-btn {
    background: transparent;
    border: none;
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s ease, transform 0.1s ease;
  }
  .deja-offset-btn:hover {
    background: rgba(255, 255, 255, 0.18);
  }
  .deja-offset-btn:active {
    transform: scale(0.92);
  }
  .deja-offset-badge {
    min-width: 34px;
    text-align: center;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "SF Pro Text", monospace;
    font-size: 11px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.85);
    cursor: pointer;
    padding: 0 2px;
    transition: color 0.15s ease;
  }
  .deja-offset-badge:hover {
    color: #FFFFFF;
    text-decoration: underline;
  }
  .deja-offset-quick {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
    font-size: 10px;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 999px;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .deja-offset-quick:hover {
    background: rgba(255, 255, 255, 0.15);
    color: #FFFFFF;
  }
  .deja-lyrics-title,
  .sonora-lyrics-title {
    font-size: 18px;
    font-weight: 700;
    color: #FFFFFF;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin: 0;
  }
  .deja-lyrics-artist,
  .sonora-lyrics-artist {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.65);
    margin: 0;
  }
  .deja-lyrics-close,
  .sonora-lyrics-close {
    background: rgba(255, 255, 255, 0.1);
    border: none;
    color: #FFFFFF;
    font-size: 20px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s ease;
  }
  .deja-lyrics-close:hover,
  .sonora-lyrics-close:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  .deja-lyrics-body,
  .sonora-lyrics-body {
    position: relative;
    z-index: 1;
    flex: 1;
    overflow-y: auto;
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .deja-lyric-line,
  .sonora-lyric-line {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.45;
    color: rgba(255, 255, 255, 0.35);
    transition: color 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
    cursor: pointer;
    filter: blur(0.4px);
    padding: 8px 12px;
    border-radius: 12px;
  }
  .deja-lyric-line:hover,
  .sonora-lyric-line:hover {
    color: rgba(255, 255, 255, 0.75);
    background: rgba(255, 255, 255, 0.05);
  }
  .deja-lyric-line.active,
  .sonora-lyric-line.active {
    color: #FFFFFF;
    font-size: 28px;
    font-weight: 700;
    transform: scale(1.02);
    filter: none;
    text-shadow: 0 4px 20px rgba(255, 255, 255, 0.4);
    background: transparent;
  }
`;

function isYouTubeMusicInjectionTarget() {
  try {
    const loc = typeof window !== 'undefined' ? window.location : null;
    if (!loc) return false;
    const protocol = String(loc.protocol || '').toLowerCase();
    const host = String(loc.hostname || '').toLowerCase();
    // Never inject web YouTube Music CSS or MutationObservers on local file:// views (preview.html)
    if (protocol === 'file:') return false;
    if (protocol === 'https:') {
      return host === 'music.youtube.com' || host === 'youtube.com' || host.endsWith('.youtube.com');
    }
    // Allow local loopback test harness (tests/csp-runtime.test.js)
    if (protocol === 'http:' && (host === '127.0.0.1' || host === 'localhost')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const shouldInjectAppleWebShell = isYouTubeMusicInjectionTarget();

// Inject styles immediately via webFrame ONLY on YouTube Music web origins (never on file:// preview.html)
if (shouldInjectAppleWebShell) {
  try {
    const themeCssPath = path.join(__dirname, 'apple-theme.css');
    if (fs.existsSync(themeCssPath)) {
      const cssContent = fs.readFileSync(themeCssPath, 'utf8');
      if (webFrame && webFrame.insertCSS) {
        webFrame.insertCSS(cssContent);
      }
    }

    if (webFrame && webFrame.insertCSS) {
      webFrame.insertCSS(LYRICS_STYLES);
    }
  } catch (e) {
    console.warn('[Preload] webFrame.insertCSS notice:', e.message);
  }
}

// DOM-ready initialization (ONLY for YouTube Music web origins)
function onDOMReady() {
  if (!isYouTubeMusicInjectionTarget()) return;
  try {
    // Initialize Deja Apple UI & Player observer directly in preload context
    // This executes safely without being blocked by website Content-Security-Policy (CSP)
    const initPlayer = initDejaApplePlayer || initSonoraApplePlayer || require('./apple-player');
    initPlayer(dejaAPI);
  } catch (err) {
    console.error('[Preload] Failed to initialize Deja Apple controller:', err);
  }
}

if (shouldInjectAppleWebShell) {
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', onDOMReady);
  } else {
    onDOMReady();
  }
}
