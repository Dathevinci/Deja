const { Tray, Menu, nativeImage, app } = require('electron');
const path = require('path');

class TrayManager {
  constructor(mainWindow, iconPath) {
    this.mainWindow = mainWindow;
    this.iconPath = iconPath;
    this.tray = null;
    this.ready = false;
    this.currentTrack = {
      title: 'Deja',
      artist: 'No track playing',
      isPlaying: false
    };
  }

  isReady() {
    return Boolean(this.ready && this.tray && !this.tray.isDestroyed());
  }

  init() {
    this.destroy();
    try {
      const fs = require('fs');
      let icon = null;
      if (this.iconPath && fs.existsSync(this.iconPath)) {
        icon = nativeImage.createFromPath(this.iconPath);
      }
      if (!icon || icon.isEmpty()) {
        const pngFallback = path.join(__dirname, '../../assets/icon.png');
        if (fs.existsSync(pngFallback)) {
          icon = nativeImage.createFromPath(pngFallback);
        }
      }
      if (!icon || icon.isEmpty()) {
        console.warn('[Tray] No valid tray icon asset available; skipping tray initialization.');
        this.tray = null;
        this.ready = false;
        return false;
      }

      this.tray = new Tray(icon);
      if (!this.tray || this.tray.isDestroyed()) {
        this.tray = null;
        this.ready = false;
        return false;
      }

      this.tray.setToolTip('Deja - YouTube Music');

      this.tray.on('double-click', () => {
        this.toggleWindow();
      });

      this.updateMenu();
      this.ready = Boolean(this.tray && !this.tray.isDestroyed());
      return this.ready;
    } catch (err) {
      console.warn('[Tray] Failed to initialize system tray:', err.message);
      if (this.tray && !this.tray.isDestroyed()) {
        try { this.tray.destroy(); } catch {}
      }
      this.tray = null;
      this.ready = false;
      return false;
    }
  }

  toggleWindow() {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) return;
    if (this.mainWindow.isVisible()) {
      if (this.mainWindow.isFocused()) {
        this.mainWindow.hide();
      } else {
        this.mainWindow.focus();
      }
    } else {
      this.mainWindow.show();
      this.mainWindow.focus();
    }
  }

  updateTrack(trackInfo) {
    if (!trackInfo) return;
    this.currentTrack = Object.assign(this.currentTrack, trackInfo);

    if (this.tray && !this.tray.isDestroyed()) {
      let tooltip;
      if (this.currentTrack.isAd) {
        tooltip = 'Advertisement (Google / Free Tier)';
      } else {
        tooltip = this.currentTrack.isPlaying
          ? `${this.currentTrack.title} — ${this.currentTrack.artist}`
          : `[Paused] ${this.currentTrack.title} — ${this.currentTrack.artist}`;
      }
      this.tray.setToolTip(tooltip.slice(0, 127));
      this.updateMenu();
    }
  }

  updateMenu() {
    if (!this.tray || this.tray.isDestroyed()) return;

    const dispatch = (action) => {
      if (this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.webContents.send('player-action', { action });
      }
    };

    const isPlaying = this.currentTrack.isPlaying;
    let trackLabel;
    if (this.currentTrack.isAd) {
      trackLabel = 'Advertisement (Google / Free Tier)';
    } else {
      trackLabel = (this.currentTrack.title !== 'Deja' && this.currentTrack.title !== 'Deja Music')
        ? `${this.currentTrack.title} • ${this.currentTrack.artist}`
        : 'Deja YouTube Music';
    }

    const contextMenu = Menu.buildFromTemplate([
      {
        label: trackLabel,
        enabled: false,
        icon: undefined
      },
      { type: 'separator' },
      {
        label: isPlaying ? 'Pause' : 'Play',
        click: () => dispatch('togglePlay')
      },
      {
        label: 'Next Track',
        click: () => dispatch('nextTrack')
      },
      {
        label: 'Previous Track',
        click: () => dispatch('prevTrack')
      },
      { type: 'separator' },
      {
        label: 'Live Lyrics',
        click: () => dispatch('toggleLyrics')
      },
      {
        label: 'Mini Player',
        click: () => dispatch('toggleMiniPlayer')
      },
      { type: 'separator' },
      {
        label: this.mainWindow && this.mainWindow.isVisible() ? 'Hide Window' : 'Show Deja',
        click: () => this.toggleWindow()
      },
      {
        label: 'Settings...',
        click: () => dispatch('openSettings')
      },
      { type: 'separator' },
      {
        label: 'Quit Deja',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);

    this.tray.setContextMenu(contextMenu);
  }

  destroy() {
    if (this.tray && !this.tray.isDestroyed()) {
      try {
        this.tray.destroy();
      } catch {}
    }
    this.tray = null;
    this.ready = false;
  }
}

module.exports = TrayManager;
