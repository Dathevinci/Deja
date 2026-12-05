/**
 * Deja "That's peak · 2026" Cross-Platform Recap Engine, Storage, Thermal FieldArt & Poster Renderer.
 * Pure, deterministic contract shared byte-for-byte with Deja Android (RecapRepository / RecapPersonaEngine).
 * Safe under strict browser CSP and direct Node.js require() for unit tests.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.DejaPeakRecap = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  const RECAP_YEAR = 2026;
  const RECAP_SLIDE_COUNT = 8;
  const DEFAULT_TRACK_MS = 210000;
  const MIN_VALID_DURATION_MS = 15000;
  const SUBSTANTIAL_HISTORY_MIN = 15;
  const MAX_PLAUSIBLE_RECAP_MINUTES = 525600;
  const LISTENING_STORAGE_KEY = 'deja_listening_stats_v1';
  const INSTALL_SEED_KEY = 'deja_peak_install_seed_v1';
  const RECAP_SEEN_KEY = 'peak_2026_v180_seen';
  const RECAP_CACHE_KEY = 'deja_peak_2026_cache_v1';
  const MAX_STEP_MS = 8000;
  const MIN_PLAY_COUNT_MS = 20000;
  const TAU = Math.PI * 2;

  const PEAK_GROUND = '#1C1C1C';
  const PEAK_SURFACE = '#232323';

  const PEAK_RAMP_STOPS = [0.0, 0.1, 0.24, 0.38, 0.48, 0.58, 0.72, 0.88, 1.0];

  const PEAK_TIER_COLORS = {
    tier1: '#ABFAF2',
    tier2: '#4FC9C3',
    lilac: '#968EF1',
    lime: '#C9F56C'
  };

  const PEAK_THEMES = {
    lilac: {
      id: 'lilac',
      index: 0,
      key: '#968EF1',
      glow: '#422E8E',
      glowRest: '#2E2454',
      glowHero: '0 0 40px rgba(90,75,230,0.45)',
      ramp: ['#1C1C1C', '#2B234B', '#5138C7', '#6A82DF', '#6BA584', '#568320', '#6F9B41', '#BDEFE8', '#E3C976']
    },
    coral: {
      id: 'coral',
      index: 1,
      key: '#EB7D81',
      glow: '#8F3842',
      glowRest: '#382124',
      glowHero: '0 0 32px rgba(235,90,100,0.35)',
      ramp: ['#1C1C1C', '#4F262A', '#A03936', '#B76038', '#849B3D', '#3AD457', '#2EAF9B', '#4891EE', '#A9FFFA']
    },
    lime: {
      id: 'lime',
      index: 2,
      key: '#C9F56C',
      glow: '#526527',
      glowRest: '#303621',
      glowHero: '0 0 26px rgba(180,245,42,0.28)',
      ramp: ['#1C1C1C', '#2C4423', '#4E792A', '#856A3D', '#C34D5F', '#A85597', '#7E69F0', '#A1BCF8', '#B5E4FB']
    }
  };

  const THEME_ORDER_BY_INDEX = [
    ['lilac', 'coral', 'lime'],
    ['coral', 'lime', 'lilac'],
    ['lime', 'lilac', 'coral']
  ];

  const SLIDE_DURATIONS_MS = [3500, 6800, 5000, 6000, 5500, 7000, 5500, 0];

  const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const UPBEAT_GENRES = [
    'hip-hop', 'hip hop', 'rap', 'trap', 'drill', 'phonk', 'electronic',
    'edm', 'house', 'techno', 'drum & bass', 'dubstep', 'reggaeton',
    'afrobeats', 'latin', 'hyperpop', 'dance', 'punjabi', 'bhangra'
  ];

  const MELLOW_GENRES = [
    'indie', 'alternative', 'shoegaze', 'dream pop', 'ambient', 'lo-fi',
    'folk', 'acoustic', 'singer-songwriter', 'jazz', 'soul', 'r&b',
    'downtempo', 'chillout', 'classical', 'post-rock', 'psychedelic'
  ];

  // =========================================================================
  // Synchronous FIPS 180-4 SHA-256 (UTF-8) — matches JVM MessageDigest SHA-256
  // =========================================================================
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function utf8Encode(str) {
    const s = String(str || '');
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(s);
    }
    const bytes = [];
    for (let i = 0; i < s.length; i++) {
      let cp = s.charCodeAt(i);
      if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < s.length) {
        const lo = s.charCodeAt(i + 1);
        if (lo >= 0xdc00 && lo <= 0xdfff) {
          cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
          i++;
        }
      }
      if (cp < 0x80) {
        bytes.push(cp);
      } else if (cp < 0x800) {
        bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      } else if (cp < 0x10000) {
        bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        bytes.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      }
    }
    return new Uint8Array(bytes);
  }

  function sha256Bytes(input) {
    const msg = input instanceof Uint8Array ? input : utf8Encode(input);
    const msgLen = msg.length;
    const bitLenHi = Math.floor(msgLen / 0x20000000);
    const bitLenLo = (msgLen << 3) >>> 0;
    const paddedLen = Math.ceil((msgLen + 9) / 64) * 64;
    const buf = new Uint8Array(paddedLen);
    buf.set(msg);
    buf[msgLen] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(paddedLen - 8, bitLenHi, false);
    view.setUint32(paddedLen - 4, bitLenLo, false);

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, h0, false);
    outView.setUint32(4, h1, false);
    outView.setUint32(8, h2, false);
    outView.setUint32(12, h3, false);
    outView.setUint32(16, h4, false);
    outView.setUint32(20, h5, false);
    outView.setUint32(24, h6, false);
    outView.setUint32(28, h7, false);
    return out;
  }

  function bytesToHex(bytes, count) {
    let out = '';
    const len = Math.min(bytes.length, count == null ? bytes.length : count);
    for (let i = 0; i < len; i++) {
      out += bytes[i].toString(16).padStart(2, '0');
    }
    return out;
  }

  // =========================================================================
  // Canonical Identity & Deterministic Theme Selection
  // =========================================================================
  function firstNonBlank() {
    for (let i = 0; i < arguments.length; i++) {
      const v = arguments[i];
      if (typeof v === 'string' && v.trim().length > 0) {
        return v.trim();
      }
    }
    return '';
  }

  function getOrCreateInstallSeedUuid() {
    try {
      if (typeof localStorage !== 'undefined') {
        const existing = localStorage.getItem(INSTALL_SEED_KEY);
        if (existing && existing.trim()) return existing.trim();
        const generated = 'deja-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(INSTALL_SEED_KEY, generated);
        return generated;
      }
    } catch {}
    return 'deja-desktop-default';
  }

  function computeCanonicalSeed(account, topArtistName, topSongTitle, installSeedUuid, year) {
    const recapYear = Number(year) || RECAP_YEAR;
    const acc = account && typeof account === 'object' ? account : {};
    const identityRaw = firstNonBlank(acc.email, acc.handle, acc.name, acc.channelTitle) || installSeedUuid || 'deja-desktop-default';
    const canonicalIdentity = identityRaw.trim().toLowerCase();
    const normArtist = String(topArtistName || '').trim().toLowerCase();
    const normSong = String(topSongTitle || '').trim().toLowerCase();
    const canonicalSeed = `${recapYear}|${canonicalIdentity}|${normArtist}|${normSong}`;
    const digest = sha256Bytes(canonicalSeed);
    const seedHex = bytesToHex(digest, 8);
    const u32 = (((digest[0] & 0xff) << 24) | ((digest[1] & 0xff) << 16) | ((digest[2] & 0xff) << 8) | (digest[3] & 0xff)) >>> 0;
    const u32b = (((digest[4] & 0xff) << 24) | ((digest[5] & 0xff) << 16) | ((digest[6] & 0xff) << 8) | (digest[7] & 0xff)) >>> 0;
    const themeIndex = u32 % 3;
    const chapterOrder = THEME_ORDER_BY_INDEX[themeIndex].slice();
    const [T0, T1, T2] = chapterOrder;
    const slideThemes = [T0, T0, T1, T1, T2, T2, T1, T0];
    const fieldVariant = Math.floor(u32 / 3) % 2;
    const fieldPhaseSec = (u32b % 5400) / 1000.0;

    return {
      canonicalIdentity,
      canonicalSeed,
      seedHex,
      u32,
      u32b,
      themeIndex,
      signatureTheme: T0,
      theme: PEAK_THEMES[T0],
      chapterOrder,
      slideThemes,
      fieldVariant,
      fieldPhaseSec
    };
  }

  // =========================================================================
  // Normalization, Time Math & Persona Engine (Matches RecapPersonaEngine.kt)
  // =========================================================================
  function primaryArtist(credit) {
    const raw = String(credit || '').trim();
    if (!raw) return 'Unknown artist';
    const parts = raw.split(/\s*,\s*|\s+&\s+|\s+x\s+|\s+feat\.?\s+|\s+ft\.?\s+|\s+featuring\s+/i);
    for (const p of parts) {
      const cleaned = p.trim();
      if (cleaned) return cleaned;
    }
    return raw;
  }

  function makeTitleArtistKey(title, artist) {
    const t = String(title || '').trim().toLowerCase();
    const a = primaryArtist(artist).toLowerCase();
    return `${t}|${a}`;
  }

  function msToDisplayMinutes(ms) {
    const val = Number(ms) || 0;
    if (val <= 0) return 0;
    return Math.max(1, Math.floor((val + 30000) / 60000));
  }

  function formatHourLabel(hour) {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    if (hour >= 1 && hour <= 11) return `${hour} AM`;
    return `${hour - 12} PM`;
  }

  function formatCommaNumber(value) {
    const n = Math.max(0, Math.round(Number(value) || 0));
    return n.toLocaleString('en-US');
  }

  function resolveTimeVibe(hourOfDayMs) {
    if (!Array.isArray(hourOfDayMs) || hourOfDayMs.length === 0) {
      return {
        title: 'Around the clock',
        detail: 'Your plays spread evenly across the day.',
        hourLabel: 'Anytime',
        peakHour: null
      };
    }
    const limit = Math.min(hourOfDayMs.length, 24);
    let peakHour = -1;
    let peakMs = 0;
    for (let h = 0; h < limit; h++) {
      const ms = Number(hourOfDayMs[h]) || 0;
      if (ms > peakMs) {
        peakMs = ms;
        peakHour = h;
      }
    }
    if (peakHour < 0 || peakMs <= 0) {
      return {
        title: 'Around the clock',
        detail: 'Your plays spread evenly across the day.',
        hourLabel: 'Anytime',
        peakHour: null
      };
    }
    const hourLabel = formatHourLabel(peakHour);
    if (peakHour >= 0 && peakHour <= 4) {
      return { title: 'After midnight', detail: `Most of your listening peaked around ${hourLabel}.`, hourLabel, peakHour };
    }
    if (peakHour >= 5 && peakHour <= 8) {
      return { title: 'Early morning', detail: `Your day started with music around ${hourLabel}.`, hourLabel, peakHour };
    }
    if (peakHour >= 9 && peakHour <= 12) {
      return { title: 'Late morning', detail: `Your busiest listening window hit around ${hourLabel}.`, hourLabel, peakHour };
    }
    if (peakHour >= 13 && peakHour <= 16) {
      return { title: 'Afternoon', detail: `Midday sessions peaked around ${hourLabel}.`, hourLabel, peakHour };
    }
    if (peakHour >= 17 && peakHour <= 20) {
      return { title: 'Evening', detail: `You listened most as the day wound down around ${hourLabel}.`, hourLabel, peakHour };
    }
    return { title: 'Late night', detail: `Your listening hit its stride around ${hourLabel}.`, hourLabel, peakHour };
  }

  function resolvePeakPersona(params) {
    const p = params || {};
    const totalMinutes = Number(p.totalMinutes) || 0;
    const distinctArtists = Number(p.distinctArtists) || 0;
    const distinctSongs = Number(p.distinctSongs) || 0;
    const topArtistSharePercent = (p.topArtistSharePercent === null || p.topArtistSharePercent === undefined)
      ? null
      : Number(p.topArtistSharePercent);
    const resolvedPeakHour = (p.peakHour === null || p.peakHour === undefined) ? -1 : Number(p.peakHour);
    const topGenres = Array.isArray(p.topGenres) ? p.topGenres : [];
    const isStarter = Boolean(p.isStarter);
    const distinctAlbums = Number(p.distinctAlbums) || 0;
    const year = Number(p.year) || RECAP_YEAR;

    if (isStarter) {
      return {
        id: 'fresh_start',
        title: 'Fresh start',
        summary: `Play a few tracks on Deja or sign in to YouTube Music to build your ${year} story.`
      };
    }

    const normalizedGenres = topGenres.map(g => String(g || '').toLowerCase());
    const minutesPerSong = distinctSongs > 0 ? totalMinutes / distinctSongs : 0;

    // 1. Late-night listener
    if (((resolvedPeakHour >= 0 && resolvedPeakHour <= 4) || resolvedPeakHour === 23) && totalMinutes >= 45) {
      return {
        id: 'late_night_listener',
        title: 'Late-night listener',
        summary: 'Your best sessions happened long after everyone else called it a night.'
      };
    }

    // 2. High loyalty to one favorite artist
    if (topArtistSharePercent !== null && topArtistSharePercent >= 26) {
      return {
        id: 'front_row_fan',
        title: 'Front-row fan',
        summary: 'You stayed loyal to one artist at the top of your rotation all year.'
      };
    }

    // 3. Broad explorer across many artists
    if (distinctArtists >= 24 && (topArtistSharePercent === null || topArtistSharePercent < 15)) {
      return {
        id: 'wide_horizon',
        title: 'Wide horizon',
        summary: 'You jumped between dozens of artists without ever staying in one lane.'
      };
    }

    // 4. Repeat-heavy track listener
    if (distinctSongs >= 1 && distinctSongs <= 45 && (minutesPerSong >= 9 || (totalMinutes >= 120 && distinctSongs <= 20))) {
      return {
        id: 'on_repeat',
        title: 'On repeat',
        summary: 'When a track clicked, you ran it back until it defined your year.'
      };
    }

    // 5. Full-album listener
    if (distinctAlbums >= 1 && distinctAlbums <= 18 && distinctSongs >= distinctAlbums * 4 && totalMinutes >= 90) {
      return {
        id: 'album_devotee',
        title: 'Album devotee',
        summary: 'You kept coming back to full records instead of skipping around singles.'
      };
    }

    // 6. Early-morning starter
    if (resolvedPeakHour >= 5 && resolvedPeakHour <= 8 && totalMinutes >= 30) {
      return {
        id: 'early_riser',
        title: 'Early riser',
        summary: 'Your headphones were on before the rest of the day even started.'
      };
    }

    // 7. Evening regular
    if (resolvedPeakHour >= 17 && resolvedPeakHour <= 20 && totalMinutes >= 45) {
      return {
        id: 'evening_regular',
        title: 'Evening regular',
        summary: 'Most of your listening landed as the afternoon turned into night.'
      };
    }

    // 8. High-tempo genre lean
    if (normalizedGenres.some(genre => UPBEAT_GENRES.some(k => genre.includes(k)))) {
      return {
        id: 'always_moving',
        title: 'Always moving',
        summary: `High-energy tracks and heavy rhythm carried your queue through ${year}.`
      };
    }

    // 9. Mellow / indie / acoustic genre lean
    if (normalizedGenres.some(genre => MELLOW_GENRES.some(k => genre.includes(k)))) {
      return {
        id: 'headphone_listener',
        title: 'Headphone listener',
        summary: 'You leaned toward warm records and tracks built for quiet focus.'
      };
    }

    // 10. High-volume year-round listener
    if (totalMinutes >= 1500) {
      return {
        id: 'always_playing',
        title: 'Always playing',
        summary: 'Music stayed on in the background and the foreground all year long.'
      };
    }

    // 11. Clean balanced fallback
    return {
      id: 'daylight_soundtrack',
      title: 'Daylight soundtrack',
      summary: `A steady mix of trusted favorites and new finds across ${year}.`
    };
  }

  // =========================================================================
  // Portable StoredBucket Listening Stats (Exact Match to Android ListeningStats.kt)
  // =========================================================================
  function createEmptyBucket(monthStr) {
    return {
      version: 1,
      month: monthStr,
      tracks: [],
      artists: [],
      albums: [],
      hours: new Array(24).fill(0),
      days: {}
    };
  }

  function sanitizeBucket(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.month !== 'string' || !/^\d{4}-\d{2}$/.test(raw.month.trim())) {
      return null;
    }
    const bucket = createEmptyBucket(raw.month.trim());
    if (Array.isArray(raw.tracks)) {
      for (const t of raw.tracks) {
        if (!t || typeof t !== 'object') continue;
        const id = String(t.id || t.videoId || '').trim();
        const title = String(t.title || '').trim();
        if (!id && !title) continue;
        bucket.tracks.push({
          id: id || makeTitleArtistKey(title, t.artist || ''),
          title: title || 'Unknown track',
          artist: String(t.artist || 'Unknown artist').trim(),
          album: t.album ? String(t.album).trim() : null,
          albumId: t.albumId ? String(t.albumId).trim() : null,
          artistId: t.artistId ? String(t.artistId).trim() : null,
          art: t.art ? String(t.art).trim() : (t.cover ? String(t.cover).trim() : ''),
          durationMs: Math.max(0, Math.round(Number(t.durationMs) || (Number(t.duration) > 0 ? Number(t.duration) * 1000 : 0))),
          ms: Math.max(0, Math.round(Number(t.ms) || 0)),
          plays: Math.max(0, Math.round(Number(t.plays) || 0)),
          last: Math.max(0, Math.round(Number(t.last) || 0)),
          genre: t.genre ? String(t.genre).trim() : ''
        });
      }
    }
    if (Array.isArray(raw.artists)) {
      for (const a of raw.artists) {
        if (!a || typeof a !== 'object' || !a.name) continue;
        const name = String(a.name).trim();
        bucket.artists.push({
          name,
          sub: a.sub ? String(a.sub).trim() : null,
          art: a.art ? String(a.art).trim() : '',
          id: a.id ? String(a.id).trim() : null,
          ms: Math.max(0, Math.round(Number(a.ms) || 0)),
          plays: Math.max(0, Math.round(Number(a.plays) || 0)),
          key: String(a.key || name.toLowerCase()).trim().toLowerCase()
        });
      }
    }
    if (Array.isArray(raw.albums)) {
      for (const al of raw.albums) {
        if (!al || typeof al !== 'object' || !al.name) continue;
        const name = String(al.name).trim();
        bucket.albums.push({
          name,
          sub: al.sub ? String(al.sub).trim() : null,
          art: al.art ? String(al.art).trim() : '',
          id: al.id ? String(al.id).trim() : null,
          ms: Math.max(0, Math.round(Number(al.ms) || 0)),
          plays: Math.max(0, Math.round(Number(al.plays) || 0)),
          key: String(al.key || name.toLowerCase()).trim().toLowerCase()
        });
      }
    }
    if (Array.isArray(raw.hours)) {
      for (let h = 0; h < 24; h++) {
        bucket.hours[h] = Math.max(0, Math.round(Number(raw.hours[h]) || 0));
      }
    }
    if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
      for (const [k, v] of Object.entries(raw.days)) {
        const dayNum = parseInt(k, 10);
        if (dayNum >= 1 && dayNum <= 31) {
          bucket.days[String(dayNum)] = Math.max(0, Math.round(Number(v) || 0));
        }
      }
    }
    return bucket;
  }

  function loadLocalListeningBuckets() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(LISTENING_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.listening) ? parsed.listening : []);
      return list.map(sanitizeBucket).filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveLocalListeningBuckets(buckets) {
    try {
      if (typeof localStorage === 'undefined') return;
      const clean = (Array.isArray(buckets) ? buckets : []).map(sanitizeBucket).filter(Boolean);
      localStorage.setItem(LISTENING_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
  }

  /**
   * Idempotent merge-by-max across two StoredBucket arrays (Windows <-> Android Backup JSON).
   * Double-importing the same backup never doubles listening counts or milliseconds.
   */
  function mergeListeningBuckets(existingList, incomingList) {
    const byMonth = new Map();

    const absorb = (rawList) => {
      if (!Array.isArray(rawList)) return;
      for (const raw of rawList) {
        const b = sanitizeBucket(raw);
        if (!b) continue;
        if (!byMonth.has(b.month)) {
          byMonth.set(b.month, createEmptyBucket(b.month));
        }
        const target = byMonth.get(b.month);

        const trackMap = new Map(target.tracks.map(t => [t.id, t]));
        for (const t of b.tracks) {
          const prev = trackMap.get(t.id);
          if (!prev) {
            const copy = { ...t };
            target.tracks.push(copy);
            trackMap.set(copy.id, copy);
          } else {
            prev.ms = Math.max(prev.ms, t.ms);
            prev.plays = Math.max(prev.plays, t.plays);
            prev.last = Math.max(prev.last, t.last);
            if (!prev.art && t.art) prev.art = t.art;
            if (!prev.album && t.album) prev.album = t.album;
            if (!prev.albumId && t.albumId) prev.albumId = t.albumId;
            if (!prev.artistId && t.artistId) prev.artistId = t.artistId;
            if (!prev.durationMs && t.durationMs) prev.durationMs = t.durationMs;
            if (!prev.genre && t.genre) prev.genre = t.genre;
          }
        }

        const artistMap = new Map(target.artists.map(a => [a.key, a]));
        for (const a of b.artists) {
          const prev = artistMap.get(a.key);
          if (!prev) {
            const copy = { ...a };
            target.artists.push(copy);
            artistMap.set(copy.key, copy);
          } else {
            prev.ms = Math.max(prev.ms, a.ms);
            prev.plays = Math.max(prev.plays, a.plays);
            if (!prev.art && a.art) prev.art = a.art;
            if (!prev.id && a.id) prev.id = a.id;
          }
        }

        const albumMap = new Map(target.albums.map(al => [al.key, al]));
        for (const al of b.albums) {
          const prev = albumMap.get(al.key);
          if (!prev) {
            const copy = { ...al };
            target.albums.push(copy);
            albumMap.set(copy.key, copy);
          } else {
            prev.ms = Math.max(prev.ms, al.ms);
            prev.plays = Math.max(prev.plays, al.plays);
            if (!prev.art && al.art) prev.art = al.art;
            if (!prev.id && al.id) prev.id = al.id;
          }
        }

        for (let h = 0; h < 24; h++) {
          target.hours[h] = Math.max(target.hours[h], b.hours[h]);
        }
        for (const [dKey, dVal] of Object.entries(b.days)) {
          target.days[dKey] = Math.max(target.days[dKey] || 0, dVal);
        }
      }
    };

    absorb(existingList);
    absorb(incomingList);

    return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month));
  }

  /**
   * Records genuine wall-clock playback ms (note: converts track.duration seconds -> * 1000 ms).
   */
  function recordListeningSample(buckets, track, deltaMs, opts) {
    if (!track || typeof track !== 'object') return buckets;
    const o = opts || {};
    const countPlay = Boolean(o.countPlay);
    const unclamped = Boolean(o.unclamped);
    const step = unclamped
      ? Math.max(0, Math.round(Number(deltaMs) || 0))
      : Math.max(0, Math.min(MAX_STEP_MS, Math.round(Number(deltaMs) || 0)));
    if (step <= 0 && !countPlay) return buckets;

    const now = o.nowMs ? new Date(o.nowMs) : new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const hour = now.getHours();
    const dayKey = String(now.getDate());
    const list = Array.isArray(buckets) ? buckets : [];

    let bucket = list.find(b => b && b.month === month);
    if (!bucket) {
      bucket = createEmptyBucket(month);
      list.push(bucket);
    }

    const rawId = String(track.videoId || track.id || '').trim();
    const cleanId = rawId.startsWith('yt-') && track.videoId ? String(track.videoId).trim() : (rawId || makeTitleArtistKey(track.title, track.artist));
    const title = String(track.title || 'Unknown track').trim();
    const artist = String(track.artist || 'Unknown artist').trim();
    const albumRaw = track.album && track.album !== 'YouTube Music' && track.album !== 'Single' ? String(track.album).trim() : null;
    const art = String(track.cover || track.art || '').trim();
    const durMs = Number(track.durationMs) > 0
      ? Math.round(Number(track.durationMs))
      : (Number(track.duration) > 0 && !track._durationUnverified ? Math.round(Number(track.duration) * 1000) : 0);

    let tr = bucket.tracks.find(t => t.id === cleanId);
    if (!tr) {
      tr = {
        id: cleanId,
        title,
        artist,
        album: albumRaw,
        albumId: track.albumId || null,
        artistId: track.artistId || null,
        art,
        durationMs: durMs,
        ms: 0,
        plays: 0,
        last: now.getTime(),
        genre: track.genre ? String(track.genre).trim() : ''
      };
      bucket.tracks.push(tr);
    }
    tr.ms += step;
    if (countPlay) tr.plays += 1;
    tr.last = now.getTime();
    if (art && !tr.art) tr.art = art;
    if (durMs > MIN_VALID_DURATION_MS) tr.durationMs = durMs;
    if (albumRaw && !tr.album) tr.album = albumRaw;
    if (track.genre && !tr.genre) tr.genre = String(track.genre).trim();

    const pArtist = primaryArtist(artist);
    const aKey = pArtist.toLowerCase();
    let ar = bucket.artists.find(a => a.key === aKey);
    if (!ar) {
      ar = { name: pArtist, sub: null, art, id: track.artistId || null, ms: 0, plays: 0, key: aKey };
      bucket.artists.push(ar);
    }
    ar.ms += step;
    if (countPlay) ar.plays += 1;
    if (art && !ar.art) ar.art = art;

    if (albumRaw) {
      const alKey = `${albumRaw.toLowerCase()}|${aKey}`;
      let al = bucket.albums.find(x => x.key === alKey);
      if (!al) {
        al = { name: albumRaw, sub: pArtist, art, id: track.albumId || null, ms: 0, plays: 0, key: alKey };
        bucket.albums.push(al);
      }
      al.ms += step;
      if (countPlay) al.plays += 1;
      if (art && !al.art) al.art = art;
    }

    bucket.hours[hour] = (bucket.hours[hour] || 0) + step;
    bucket.days[dayKey] = (bucket.days[dayKey] || 0) + step;
    return list;
  }

  function exportListeningBucketsForBackup(buckets) {
    return (Array.isArray(buckets) ? buckets : [])
      .map(sanitizeBucket)
      .filter(Boolean)
      .map(b => ({
        version: 1,
        month: b.month,
        tracks: b.tracks.map(t => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album || null,
          albumId: t.albumId || null,
          artistId: t.artistId || null,
          art: t.art || '',
          ms: t.ms,
          plays: t.plays,
          last: t.last
        })),
        artists: b.artists.map(a => ({
          name: a.name,
          sub: a.sub || null,
          art: a.art || '',
          id: a.id || null,
          ms: a.ms,
          plays: a.plays,
          key: a.key
        })),
        albums: b.albums.map(al => ({
          name: al.name,
          sub: al.sub || null,
          art: al.art || '',
          id: al.id || null,
          ms: al.ms,
          plays: al.plays,
          key: al.key
        })),
        hours: b.hours.slice(0, 24),
        days: { ...b.days }
      }));
  }

  function computeLongestStreakDays(activeIsoDates) {
    if (!activeIsoDates || activeIsoDates.size === 0) return 0;
    const sorted = Array.from(activeIsoDates).sort();
    let best = 1;
    let cur = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = Date.parse(`${sorted[i - 1]}T00:00:00Z`);
      const next = Date.parse(`${sorted[i]}T00:00:00Z`);
      if (Number.isFinite(prev) && Number.isFinite(next) && Math.round((next - prev) / 86400000) === 1) {
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 1;
      }
    }
    return best;
  }

  function aggregateBucketSubset(buckets) {
    let totalMs = 0;
    let totalPlays = 0;
    const hourOfDayMs = new Array(24).fill(0);
    const monthTotalsMs = new Array(12).fill(0);
    const activeDates = new Set();
    const tracksById = new Map();

    for (const raw of buckets) {
      const b = sanitizeBucket(raw);
      if (!b) continue;
      const monthIdx = parseInt(b.month.slice(5, 7), 10) - 1;
      let bucketMs = 0;

      for (const t of b.tracks) {
        bucketMs += t.ms;
        totalMs += t.ms;
        totalPlays += t.plays;
        const prev = tracksById.get(t.id);
        if (!prev) {
          tracksById.set(t.id, { ...t });
        } else {
          prev.ms += t.ms;
          prev.plays += t.plays;
          prev.last = Math.max(prev.last, t.last);
          if (!prev.art && t.art) prev.art = t.art;
          if (!prev.album && t.album) prev.album = t.album;
          if (!prev.durationMs && t.durationMs) prev.durationMs = t.durationMs;
          if (!prev.genre && t.genre) prev.genre = t.genre;
        }
      }

      if (monthIdx >= 0 && monthIdx < 12) {
        monthTotalsMs[monthIdx] += bucketMs;
      }

      for (let h = 0; h < 24; h++) {
        hourOfDayMs[h] += b.hours[h] || 0;
      }

      for (const [dKey, dMs] of Object.entries(b.days)) {
        if ((Number(dMs) || 0) >= 60000) {
          activeDates.add(`${b.month}-${String(dKey).padStart(2, '0')}`);
        }
      }
    }

    let peakMonthIndex = -1;
    let peakMonthMs = 0;
    for (let m = 0; m < 12; m++) {
      if (monthTotalsMs[m] > peakMonthMs) {
        peakMonthMs = monthTotalsMs[m];
        peakMonthIndex = m;
      }
    }

    return {
      totalMs,
      totalPlays,
      tracks: Array.from(tracksById.values()),
      hourOfDayMs,
      monthTotalsMs,
      peakMonthIndex: peakMonthIndex >= 0 ? peakMonthIndex : null,
      peakMonthLabel: peakMonthIndex >= 0 ? MONTH_LABELS[peakMonthIndex] : null,
      longestStreakDays: computeLongestStreakDays(activeDates),
      activeDaysCount: activeDates.size
    };
  }

  function summarizeLocalBuckets(buckets, year) {
    const clean = (Array.isArray(buckets) ? buckets : []).map(sanitizeBucket).filter(Boolean);
    const prefix = `${Number(year) || RECAP_YEAR}-`;
    const thisYearBuckets = clean.filter(b => b.month.startsWith(prefix));
    const thisYear = aggregateBucketSubset(thisYearBuckets);
    const allTime = aggregateBucketSubset(clean);

    // Contract Bug #7 rule: prefer 2026 unless <5 min AND allTime >= 10 min AND allTime > 3x thisYear
    const useAllTime = thisYear.totalMs < 300000 && allTime.totalMs >= 600000 && allTime.totalMs > thisYear.totalMs * 3;
    return {
      chosen: useAllTime ? allTime : thisYear,
      thisYear,
      allTime,
      usedAllTimeFallback: useAllTime
    };
  }

  // =========================================================================
  // CountUp 4-Stage Adaptive Tier Plan (Contract Section 3B)
  // =========================================================================
  function buildMinutesCountUpPlan(totalMinutes) {
    const target = Math.max(0, Math.round(Number(totalMinutes) || 0));
    if (target >= 10000) {
      return {
        finalColor: PEAK_TIER_COLORS.lime,
        finalLabel: 'Outstanding',
        stages: [
          { at: 0, from: 0, to: 500, dur: 1690 },
          { at: 2690, from: 500, to: 2000, dur: 700 },
          { at: 3390, from: 2000, to: 10000, dur: 680 },
          { at: 4070, from: 10000, to: target, dur: 2000 }
        ],
        tiers: [
          { at: 0, label: 'Solid', color: PEAK_TIER_COLORS.tier1 },
          { at: 1690, label: 'Well done', color: PEAK_TIER_COLORS.tier2 },
          { at: 2690, label: 'Superb', color: PEAK_TIER_COLORS.lilac },
          { at: 3390, label: 'Outstanding', color: PEAK_TIER_COLORS.lime }
        ]
      };
    }
    if (target >= 2000) {
      const high = target >= 5000;
      return {
        finalColor: high ? PEAK_TIER_COLORS.lime : PEAK_TIER_COLORS.lilac,
        finalLabel: high ? 'Outstanding' : 'Superb',
        stages: [
          { at: 0, from: 0, to: 500, dur: 1200 },
          { at: 1700, from: 500, to: 2000, dur: 850 },
          { at: 2550, from: 2000, to: target, dur: 1750 }
        ],
        tiers: [
          { at: 0, label: 'Solid', color: PEAK_TIER_COLORS.tier1 },
          { at: 1200, label: 'Well done', color: PEAK_TIER_COLORS.tier2 },
          { at: 1700, label: 'Superb', color: PEAK_TIER_COLORS.lilac },
          ...(high ? [{ at: 3100, label: 'Outstanding', color: PEAK_TIER_COLORS.lime }] : [])
        ]
      };
    }
    if (target >= 500) {
      return {
        finalColor: PEAK_TIER_COLORS.lilac,
        finalLabel: 'Superb',
        stages: [
          { at: 0, from: 0, to: 500, dur: 1300 },
          { at: 1750, from: 500, to: target, dur: 1650 }
        ],
        tiers: [
          { at: 0, label: 'Solid', color: PEAK_TIER_COLORS.tier1 },
          { at: 1300, label: 'Well done', color: PEAK_TIER_COLORS.tier2 },
          { at: 1750, label: 'Superb', color: PEAK_TIER_COLORS.lilac }
        ]
      };
    }
    const warm = target >= 180;
    return {
      finalColor: warm ? PEAK_TIER_COLORS.tier2 : PEAK_TIER_COLORS.tier1,
      finalLabel: warm ? 'Well done' : 'Solid',
      stages: [
        { at: 0, from: 0, to: target, dur: 1950 }
      ],
      tiers: warm
        ? [
            { at: 0, label: 'Solid', color: PEAK_TIER_COLORS.tier1 },
            { at: 1050, label: 'Well done', color: PEAK_TIER_COLORS.tier2 }
          ]
        : [
            { at: 0, label: 'Solid', color: PEAK_TIER_COLORS.tier1 }
          ]
    };
  }

  // =========================================================================
  // Deterministic Hybrid Recap Merge (Matches Android RecapRepository.kt)
  // =========================================================================
  function resolveTrackDurationMs(item) {
    if (!item || typeof item !== 'object') return 0;
    const ms = Number(item.durationMs);
    if (Number.isFinite(ms) && ms > MIN_VALID_DURATION_MS && !item._durationUnverified) {
      return Math.round(ms);
    }
    const sec = Number(item.duration);
    if (Number.isFinite(sec) && sec * 1000 > MIN_VALID_DURATION_MS && !item._durationUnverified) {
      return Math.round(sec * 1000);
    }
    return 0;
  }

  function cleanAlbumName(raw) {
    const s = String(raw || '').trim();
    if (!s || /^youtube music$/i.test(s) || /^single$/i.test(s) || /^unknown/i.test(s)) return '';
    return s;
  }

  function buildYearRecapSnapshot(input) {
    const opts = input || {};
    const year = Number(opts.year) || RECAP_YEAR;
    const remote = opts.remoteData && typeof opts.remoteData === 'object' ? opts.remoteData : {};
    const account = (remote.account && remote.account.isLoggedIn)
      ? { ...(opts.account || {}), ...remote.account }
      : (opts.account || { isLoggedIn: Boolean(remote.isLoggedIn) });
    const isSignedIn = Boolean(account?.isLoggedIn || remote.isLoggedIn);

    const localMeta = summarizeLocalBuckets(opts.localBuckets || [], year);
    const local = localMeta.chosen;

    const historyOccurrences = Array.isArray(remote.historyOccurrences) && remote.historyOccurrences.length > 0
      ? remote.historyOccurrences
      : (Array.isArray(opts.fallbackHistorySongs) ? opts.fallbackHistorySongs : []);
    const recapSongs = Array.isArray(remote.recapSongs) ? remote.recapSongs : [];
    const likedSongs = Array.isArray(remote.likedSongs) && remote.likedSongs.length > 0
      ? remote.likedSongs
      : (Array.isArray(opts.fallbackLikedSongs) ? opts.fallbackLikedSongs : []);
    const homeSupplementSongs = Array.isArray(remote.homeSupplementSongs) ? remote.homeSupplementSongs : [];
    const recapArtistsMeta = Array.isArray(remote.recapArtists) ? remote.recapArtists : [];
    const recapGenresRaw = Array.isArray(remote.recapGenres) ? remote.recapGenres : [];

    const hasSubstantialHistory = historyOccurrences.length >= SUBSTANTIAL_HISTORY_MIN;

    const aggregates = [];
    const byVideoId = new Map();
    const byTaKey = new Map();

    const getOrCreateAgg = (song) => {
      const rawVid = String(song.videoId || (song.id && !String(song.id).includes('|') && !String(song.id).startsWith('local-') && !String(song.id).startsWith('item-') ? String(song.id).replace(/^yt-/, '') : '') || '').trim();
      const title = String(song.title || '').trim() || 'Unknown track';
      const artist = String(song.artist || '').trim() || 'Unknown artist';
      const taKey = makeTitleArtistKey(title, artist);

      let agg = (rawVid && byVideoId.get(rawVid)) || byTaKey.get(taKey) || null;
      if (!agg) {
        agg = {
          videoId: rawVid || taKey,
          hasRealVideoId: Boolean(rawVid && rawVid.length >= 8 && !rawVid.includes('|')),
          taKey,
          title,
          artist,
          primaryArtist: primaryArtist(artist),
          album: cleanAlbumName(song.album),
          cover: String(song.cover || song.art || '').trim(),
          durationMs: resolveTrackDurationMs(song),
          genre: String(song.genre || '').trim(),
          localMs: 0,
          localPlays: 0,
          ytHistoryPlays: 0,
          fromYouTubeRecap: false,
          ytRecapWeight: 0,
          isLiked: false
        };
        aggregates.push(agg);
        if (rawVid) byVideoId.set(rawVid, agg);
        if (taKey) byTaKey.set(taKey, agg);
      } else {
        if (rawVid && !agg.hasRealVideoId) {
          agg.videoId = rawVid;
          agg.hasRealVideoId = rawVid.length >= 8 && !rawVid.includes('|');
          byVideoId.set(rawVid, agg);
        }
        if (!agg.cover && (song.cover || song.art)) agg.cover = String(song.cover || song.art).trim();
        if (!agg.album) agg.album = cleanAlbumName(song.album);
        if (!agg.genre && song.genre) agg.genre = String(song.genre).trim();
        const dur = resolveTrackDurationMs(song);
        if (dur > MIN_VALID_DURATION_MS && agg.durationMs <= MIN_VALID_DURATION_MS) {
          agg.durationMs = dur;
        }
      }
      return agg;
    };

    // 1. Local Deja listening buckets
    for (const t of local.tracks) {
      if (!t || ((t.ms || 0) <= 0 && (t.plays || 0) <= 0)) continue;
      const agg = getOrCreateAgg(t);
      agg.localMs += Math.max(0, Math.round(Number(t.ms) || 0));
      agg.localPlays += Math.max(0, Math.round(Number(t.plays) || 0));
    }

    // 2. YouTube Music deep history occurrences (preserving duplicates!)
    for (const row of historyOccurrences) {
      if (!row || (!row.videoId && !row.title)) continue;
      const agg = getOrCreateAgg(row);
      agg.ytHistoryPlays += 1;
    }

    // 3. Official YouTube Music FEmusic_recap songs & playlists
    recapSongs.forEach((s, idx) => {
      if (!s || (!s.videoId && !s.title)) return;
      const agg = getOrCreateAgg(s);
      agg.fromYouTubeRecap = true;
      const w = Number(s.weight) > 0 ? Math.round(Number(s.weight)) : Math.max(1, 20 - idx);
      agg.ytRecapWeight = Math.max(agg.ytRecapWeight, w);
    });

    // 4. Liked Music VLLM / FEmusic_liked_videos (NEVER suppressed when hasLocal is true!)
    for (const s of likedSongs) {
      if (!s || (!s.videoId && !s.title)) continue;
      const agg = getOrCreateAgg(s);
      agg.isLiked = true;
    }

    // 5. Conditional Home recap / listen-again shelves
    for (const s of homeSupplementSongs) {
      if (!s || (!s.videoId && !s.title)) continue;
      const agg = getOrCreateAgg(s);
      if (s.fromRecapShelf) {
        agg.fromYouTubeRecap = true;
        agg.ytRecapWeight = Math.max(agg.ytRecapWeight, 5);
      } else if (!hasSubstantialHistory && agg.ytHistoryPlays === 0) {
        agg.ytHistoryPlays += 1;
      }
    }

    // Score every song using exact contract integer math
    let sumExtraYtMs = 0;
    let sumExtraYtPlays = 0;
    let totalEffectivePlays = 0;
    const scoredSongs = [];

    for (const agg of aggregates) {
      const avgTrackMs = agg.durationMs > MIN_VALID_DURATION_MS ? agg.durationMs : DEFAULT_TRACK_MS;
      const ytPlaysFloor =
        agg.ytHistoryPlays > 0
          ? agg.ytHistoryPlays
          : (agg.fromYouTubeRecap ? 1 : (agg.isLiked && !hasSubstantialHistory ? 1 : 0));

      const ytMsFloor = ytPlaysFloor * avgTrackMs;
      const effectivePlays = Math.max(agg.localPlays, ytPlaysFloor);
      let effectiveMs = 0;
      let extraYtMs = 0;
      let extraYtPlays = 0;

      if (agg.localPlays === 0) {
        effectiveMs = Math.max(agg.localMs, ytMsFloor);
        extraYtMs = Math.max(0, effectiveMs - agg.localMs);
        extraYtPlays = effectivePlays;
      } else {
        extraYtPlays = Math.max(0, effectivePlays - agg.localPlays);
        const addedMs = extraYtPlays * avgTrackMs;
        effectiveMs = Math.max(agg.localMs + addedMs, ytMsFloor);
        extraYtMs = Math.max(0, effectiveMs - agg.localMs);
      }

      if (effectivePlays <= 0 && effectiveMs <= 0 && !agg.fromYouTubeRecap && !agg.isLiked) {
        continue;
      }

      const rankScore =
        Math.floor(effectiveMs / 1000) +
        effectivePlays * 180 +
        (agg.fromYouTubeRecap ? 900 + agg.ytRecapWeight * 25 : 0) +
        (agg.isLiked ? 45 : 0);

      sumExtraYtMs += extraYtMs;
      sumExtraYtPlays += extraYtPlays;
      totalEffectivePlays += effectivePlays;

      scoredSongs.push({
        id: agg.hasRealVideoId ? `yt-${agg.videoId}` : agg.videoId,
        videoId: agg.hasRealVideoId ? agg.videoId : '',
        sortKeyId: String(agg.videoId || ''),
        title: agg.title,
        artist: agg.artist,
        primaryArtist: agg.primaryArtist,
        album: agg.album,
        cover: agg.cover,
        duration: Math.round(avgTrackMs / 1000),
        durationMs: avgTrackMs,
        genre: agg.genre,
        localMs: agg.localMs,
        localPlays: agg.localPlays,
        ytHistoryPlays: agg.ytHistoryPlays,
        fromYouTubeRecap: agg.fromYouTubeRecap,
        ytRecapWeight: agg.ytRecapWeight,
        isLiked: agg.isLiked,
        effectivePlays,
        effectiveMs,
        minutes: msToDisplayMinutes(effectiveMs),
        extraYtMs,
        extraYtPlays,
        rankScore
      });
    }

    // Exact song tie-breakers: rankScore DESC, effectiveMs DESC, effectivePlays DESC, videoId ASC
    scoredSongs.sort((a, b) => {
      if (b.rankScore !== a.rankScore) return b.rankScore - a.rankScore;
      if (b.effectiveMs !== a.effectiveMs) return b.effectiveMs - a.effectiveMs;
      if (b.effectivePlays !== a.effectivePlays) return b.effectivePlays - a.effectivePlays;
      return a.sortKeyId.localeCompare(b.sortKeyId);
    });

    // Aggregate Artists
    const artistMap = new Map();
    const artistCoverOverride = new Map();
    for (const ra of recapArtistsMeta) {
      if (ra && ra.name && ra.cover) {
        artistCoverOverride.set(String(ra.name).trim().toLowerCase(), String(ra.cover).trim());
      }
    }

    for (const s of scoredSongs) {
      const name = s.primaryArtist || 'Unknown artist';
      const key = name.toLowerCase();
      if (!artistMap.has(key)) {
        artistMap.set(key, {
          name,
          nameLower: key,
          cover: artistCoverOverride.get(key) || s.cover || '',
          ms: 0,
          plays: 0,
          recapBonus: 0,
          songCount: 0,
          topSong: s
        });
      }
      const a = artistMap.get(key);
      a.ms += s.effectiveMs;
      a.plays += s.effectivePlays;
      a.songCount += 1;
      if (s.fromYouTubeRecap) a.recapBonus += 900 + s.ytRecapWeight * 25;
      if (!a.cover && s.cover) a.cover = s.cover;
      if (s.rankScore > (a.topSong?.rankScore || -1)) a.topSong = s;
    }

    const totalArtistWeight = Array.from(artistMap.values()).reduce((sum, a) => sum + Math.max(a.ms, a.plays * DEFAULT_TRACK_MS), 0);
    const scoredArtists = Array.from(artistMap.values()).map(a => {
      const weight = Math.max(a.ms, a.plays * DEFAULT_TRACK_MS);
      const share = totalArtistWeight > 0
        ? Math.max(1, Math.min(100, Math.floor((weight * 100 / totalArtistWeight) + 0.5)))
        : null;
      return {
        name: a.name,
        nameLower: a.nameLower,
        cover: a.cover,
        ms: a.ms,
        minutes: msToDisplayMinutes(a.ms),
        plays: a.plays,
        songCount: a.songCount,
        recapBonus: a.recapBonus,
        fanSharePercent: share,
        topSongTitle: a.topSong?.title || '',
        topSongCover: a.topSong?.cover || a.cover || '',
        artistScore: Math.floor(a.ms / 1000) + a.plays * 180 + a.recapBonus
      };
    });

    // Exact artist tie-breakers: artistScore DESC, ms DESC, plays DESC, nameLower ASC
    scoredArtists.sort((a, b) => {
      if (b.artistScore !== a.artistScore) return b.artistScore - a.artistScore;
      if (b.ms !== a.ms) return b.ms - a.ms;
      if (b.plays !== a.plays) return b.plays - a.plays;
      return a.nameLower.localeCompare(b.nameLower);
    });

    // Aggregate Albums
    const albumMap = new Map();
    for (const s of scoredSongs) {
      if (!s.album) continue;
      const key = s.album.toLowerCase();
      if (!albumMap.has(key)) {
        albumMap.set(key, {
          title: s.album,
          titleLower: key,
          artist: s.primaryArtist,
          cover: s.cover || '',
          ms: 0,
          plays: 0,
          recapBonus: 0,
          songCount: 0
        });
      }
      const al = albumMap.get(key);
      al.ms += s.effectiveMs;
      al.plays += s.effectivePlays;
      al.songCount += 1;
      if (s.fromYouTubeRecap) al.recapBonus += 900 + s.ytRecapWeight * 25;
      if (!al.cover && s.cover) al.cover = s.cover;
    }

    const scoredAlbums = Array.from(albumMap.values()).map(al => ({
      ...al,
      minutes: msToDisplayMinutes(al.ms),
      albumScore: Math.floor(al.ms / 1000) + al.plays * 180 + al.recapBonus
    }));

    // Exact album tie-breakers: albumScore DESC, ms DESC, plays DESC, titleLower ASC
    scoredAlbums.sort((a, b) => {
      if (b.albumScore !== a.albumScore) return b.albumScore - a.albumScore;
      if (b.ms !== a.ms) return b.ms - a.ms;
      if (b.plays !== a.plays) return b.plays - a.plays;
      return a.titleLower.localeCompare(b.titleLower);
    });

    // Genres from recap + track tags (only genuine genres — never fabricate fake ones when empty!)
    const genreCounts = new Map();
    for (const g of recapGenresRaw) {
      const cleaned = String(g || '').trim();
      if (!cleaned) continue;
      genreCounts.set(cleaned, (genreCounts.get(cleaned) || 0) + 10);
    }
    for (const s of scoredSongs) {
      const cleaned = String(s.genre || '').trim();
      if (!cleaned || /^youtube music$/i.test(cleaned)) continue;
      genreCounts.set(cleaned, (genreCounts.get(cleaned) || 0) + Math.max(1, s.effectivePlays));
    }
    const topGenres = Array.from(genreCounts.entries())
      .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
      .map(entry => entry[0])
      .slice(0, 5);

    // Headline Total Minutes (official FEmusic_recap wins when strictly higher!)
    const totalPlays = Math.max(local.totalPlays + sumExtraYtPlays, totalEffectivePlays);
    const mergedMs = local.totalMs + sumExtraYtMs;
    const mergedMinutes = mergedMs > 0
      ? msToDisplayMinutes(mergedMs)
      : (totalPlays > 0 ? Math.max(1, totalPlays * 3) : 0);

    const rawOfficial = remote.officialRecapMinutes;
    const officialMins = (
      rawOfficial !== null &&
      rawOfficial !== undefined &&
      Number.isFinite(Number(rawOfficial)) &&
      Number(rawOfficial) >= 1 &&
      Number(rawOfficial) <= MAX_PLAUSIBLE_RECAP_MINUTES
    ) ? Math.round(Number(rawOfficial)) : null;

    const totalMinutes = (officialMins !== null && officialMins > mergedMinutes) ? officialMins : mergedMinutes;
    const totalHours = Math.floor(totalMinutes / 60);
    const usedOfficialRecapMinutes = officialMins !== null && officialMins >= mergedMinutes && officialMins > 0;
    const estimatedFromHistory = !usedOfficialRecapMinutes && sumExtraYtMs > 0;

    const hasRemoteSignal = Boolean(
      officialMins !== null ||
      historyOccurrences.length > 0 ||
      recapSongs.length > 0 ||
      likedSongs.length > 0 ||
      homeSupplementSongs.length > 0
    );
    const hasLocalSignal = local.totalMs > 0 || local.totalPlays > 0;
    const isStarter = scoredSongs.length === 0 && totalMinutes <= 0;

    let sourceKind = 'STARTER_PREVIEW';
    let sourceLabel = 'Play music on Deja or sign in to sync';
    if (isStarter) {
      sourceKind = 'STARTER_PREVIEW';
    } else if (usedOfficialRecapMinutes && hasLocalSignal) {
      sourceKind = 'YOUTUBE_RECAP';
      sourceLabel = 'YouTube Music Recap + Deja';
    } else if (usedOfficialRecapMinutes) {
      sourceKind = 'YOUTUBE_RECAP';
      sourceLabel = 'YouTube Music Recap';
    } else if (hasRemoteSignal && hasLocalSignal) {
      sourceKind = 'HYBRID';
      sourceLabel = localMeta.usedAllTimeFallback ? 'YouTube Music + all-time Deja stats' : 'YouTube Music + Deja';
    } else if (hasRemoteSignal) {
      sourceKind = 'YOUTUBE_HISTORY';
      sourceLabel = historyOccurrences.length > 0
        ? `Based on ${formatCommaNumber(historyOccurrences.length)} YouTube Music plays`
        : 'Based on your YouTube Music library';
    } else {
      sourceKind = 'LOCAL_DEJA';
      sourceLabel = localMeta.usedAllTimeFallback ? 'All-time Deja listening stats' : 'Deja listening stats';
    }

    const needsRemoteRetry = isSignedIn && !hasRemoteSignal;

    const topSong = scoredSongs[0] || null;
    const topArtist = scoredArtists[0] || null;
    const topAlbum = scoredAlbums[0] || null;
    const timeVibe = resolveTimeVibe(local.hourOfDayMs);

    const persona = resolvePeakPersona({
      totalMinutes,
      distinctArtists: scoredArtists.length,
      distinctSongs: scoredSongs.length,
      topArtistSharePercent: topArtist?.fanSharePercent ?? null,
      peakHour: timeVibe.peakHour,
      topGenres,
      isStarter,
      distinctAlbums: scoredAlbums.length,
      year
    });

    const installSeed = opts.installSeedUuid || getOrCreateInstallSeedUuid();
    const seed = computeCanonicalSeed(account, topArtist?.name || '', topSong?.title || '', installSeed, year);

    // 5 crisp distinct covers for Persona Portal Collage
    const collageCovers = [];
    const seenCovers = new Set();
    const pushCover = (url) => {
      const u = String(url || '').trim();
      if (!u || seenCovers.has(u) || collageCovers.length >= 5) return;
      seenCovers.add(u);
      collageCovers.push(u);
    };
    scoredAlbums.forEach(a => pushCover(a.cover));
    scoredSongs.forEach(s => pushCover(s.cover));
    scoredArtists.forEach(a => pushCover(a.cover));

    const listenerName = firstNonBlank(account?.name, account?.channelTitle, account?.handle) || 'listener';
    const mixPlaylistSongs = scoredSongs
      .filter(s => s.videoId)
      .slice(0, 25)
      .map(s => ({
        id: s.id,
        videoId: s.videoId,
        title: s.title,
        artist: s.artist,
        album: s.album || `${year} Mix`,
        duration: s.duration || 210,
        cover: s.cover || '../../assets/icon.png'
      }));

    return {
      year,
      generatedAt: Date.now(),
      isSignedIn,
      isStarter,
      listenerName,
      canonicalIdentity: seed.canonicalIdentity,
      canonicalSeed: seed.canonicalSeed,
      seedHex: seed.seedHex,
      u32: seed.u32,
      u32b: seed.u32b,
      themeIndex: seed.themeIndex,
      signatureTheme: seed.signatureTheme,
      theme: seed.theme,
      chapterOrder: seed.chapterOrder,
      slideThemes: seed.slideThemes,
      fieldVariant: seed.fieldVariant,
      fieldPhaseSec: seed.fieldPhaseSec,
      totalMinutes,
      totalHours,
      mergedMinutes,
      mergedMs,
      localMs: local.totalMs,
      extraYtMs: sumExtraYtMs,
      officialRecapMinutes: officialMins,
      usedOfficialRecapMinutes,
      estimatedFromHistory,
      usedAllTimeFallback: localMeta.usedAllTimeFallback,
      totalPlays,
      distinctSongs: scoredSongs.length,
      distinctArtists: scoredArtists.length,
      distinctAlbums: scoredAlbums.length,
      likedCount: likedSongs.length,
      historyOccurrencesCount: historyOccurrences.length,
      historyPagesFetched: Number(remote.historyPagesFetched) || 0,
      sourceKind,
      sourceLabel,
      needsRemoteRetry,
      topSong,
      topArtist,
      topAlbum,
      topSongs: scoredSongs.slice(0, 5),
      topArtists: scoredArtists.slice(0, 5),
      topAlbums: scoredAlbums.slice(0, 5),
      allRankedSongs: scoredSongs.slice(0, 25),
      topGenres,
      collageCovers,
      timeVibe,
      persona,
      monthTotalsMs: local.monthTotalsMs,
      hasMonthlyData: local.monthTotalsMs.some(v => v > 0),
      peakMonthLabel: local.peakMonthLabel,
      longestStreakDays: local.longestStreakDays,
      activeDaysCount: local.activeDaysCount,
      countUpPlan: buildMinutesCountUpPlan(totalMinutes),
      mixPlaylistSongs
    };
  }

  // =========================================================================
  // Exact Thermal False-Colour FieldArt (Matches Design Study 402×874 Frame)
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function smooth(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#1C1C1C').replace('#', '');
    const num = parseInt(clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  const lutCache = new Map();
  function buildThermalLut(themeId) {
    const key = PEAK_THEMES[themeId] ? themeId : 'lilac';
    if (lutCache.has(key)) return lutCache.get(key);
    const cols = PEAK_THEMES[key].ramp.map(hexToRgb);
    const lut = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) {
      const p = i / 255;
      let k = 0;
      while (k < PEAK_RAMP_STOPS.length - 2 && p > PEAK_RAMP_STOPS[k + 1]) k++;
      const f = clamp((p - PEAK_RAMP_STOPS[k]) / (PEAK_RAMP_STOPS[k + 1] - PEAK_RAMP_STOPS[k]), 0, 1);
      const a = cols[k];
      const b = cols[k + 1];
      lut[i * 3] = Math.round(a[0] + (b[0] - a[0]) * f);
      lut[i * 3 + 1] = Math.round(a[1] + (b[1] - a[1]) * f);
      lut[i * 3 + 2] = Math.round(a[2] + (b[2] - a[2]) * f);
    }
    lutCache.set(key, lut);
    return lut;
  }

  const BLOB_SHAPES = [
    { x: 20, y: 185, rx: 300, ry: 135, rot: -0.44, amp: 1.05 },
    { x: 205, y: 70, rx: 300, ry: 115, rot: -0.38, amp: 0.9 },
    { x: 385, y: -10, rx: 260, ry: 110, rot: -0.3, amp: 0.8 },
    { x: 10, y: 665, rx: 300, ry: 120, rot: 0.42, amp: 0.85 },
    { x: 185, y: 775, rx: 340, ry: 135, rot: 0.46, amp: 1.1 },
    { x: 360, y: 868, rx: 300, ry: 130, rot: 0.3, amp: 1.0 },
    { x: -10, y: 890, rx: 220, ry: 160, rot: 0, amp: 0.4 }
  ].map((s, i) => ({ s, c: Math.cos(s.rot), n: Math.sin(s.rot), ph: i * 1.9 }));

  const RING_SHAPES = [
    { x: 40, y: -650, r: 850, w: 105, fill: false, ripple: 0.1, amp: 1.0 },
    { x: 480, y: 990, r: 400, w: 70, fill: true, ripple: 0.16, amp: 1.0 },
    { x: -40, y: 900, r: 120, w: 90, fill: true, ripple: 0, amp: 0.2 },
    { x: 200, y: -120, r: 110, w: 90, fill: true, ripple: 0, amp: 0.2 }
  ];

  const FIELD_EVALUATORS = {
    arcs(X, Y, t) {
      const x = X / 402 - 0.5;
      const y = Y / 874 - 0.5;
      const d = Math.abs(y);
      const v = d + 0.67 * x * x;
      if (v < 0.18) return 0;
      const half = 1.2 * v - 0.13;
      const lobe = 1 - smooth(half * 0.55, half * 1.1, Math.abs(x));
      const heat = smooth(0.18, 0.50, v);
      const wave = 0.5 + 0.5 * Math.cos(TAU * (v / 0.078 - t / 5.4));
      const haze = smooth(0.43, 0.52, d) * 0.3;
      return clamp(Math.max(lobe * heat * (0.1 + 0.9 * wave * (0.3 + 0.62 * heat)), haze * (0.6 + 0.4 * wave)), 0, 1);
    },
    rings(X, Y, t) {
      let v = 0;
      const pitch = 72;
      const speed = 24;
      for (let i = 0; i < RING_SHAPES.length; i++) {
        const s = RING_SHAPES[i];
        const dx = X - s.x;
        const dy = Y - s.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const u = (d - s.r) / s.w;
        let a;
        if (s.fill) {
          a = 0.86 * (1 - smooth(-1, 0, u)) + 0.14 * (1 - smooth(-2.2, -1, u));
        } else {
          const au = u < 0 ? -u : u;
          if (au > 1) continue;
          a = 0.86 * (1 - smooth(0.5, 1, au)) + 0.14 * Math.exp(-u * u * 14);
        }
        if (s.ripple) {
          a *= 1 - s.ripple + s.ripple * (0.5 + 0.5 * Math.cos(TAU * ((d - speed * t) / pitch)));
        }
        a *= s.amp;
        if (a > v) v = a;
      }
      return clamp(v, 0, 1);
    },
    blobs(X, Y, t) {
      let v = 0;
      const w = TAU * t / 9.2;
      const wx = 20 * Math.sin(Y / 64 + w * 0.5);
      const wy = 16 * Math.sin(X / 52 - w * 0.4);
      const px = X + wx;
      const py = Y + wy;
      for (let i = 0; i < BLOB_SHAPES.length; i++) {
        const p = BLOB_SHAPES[i];
        const s = p.s;
        const ox = 7 * Math.sin(w + p.ph);
        const oy = 5 * Math.cos(w * 0.8 + p.ph);
        const dx = px - s.x - ox * p.c + oy * p.n;
        const dy = py - s.y - ox * p.n - oy * p.c;
        const u = (dx * p.c + dy * p.n) / s.rx;
        const q = (-dx * p.n + dy * p.c) / s.ry;
        const e = u * u + q * q;
        if (e < 1) {
          const a = s.amp * (1 - Math.sqrt(e));
          v += a * a * a;
        }
      }
      v = Math.pow(v, 1 / 3);
      if (v > 1) v = 1;
      return v * v * (3 - 2 * v);
    },
    fan(X, Y, t) {
      const h = (Y - (690 - 0.17 * X)) / 175;
      if (h <= 0) return 0;
      const hc = h > 1 ? 1 : h;
      const u = X + 0.5 * (874 - Y);
      const stripe = 0.5 + 0.5 * Math.cos(TAU * (u / 112 - t / 5.4));
      const v = Math.pow(hc, 0.8) * (0.16 + 0.84 * stripe) - (1 - stripe) * 0.25 * (1 - hc);
      return clamp(v, 0, 1);
    },
    portal(X, Y, t) {
      const r = 157.6;
      const cx = 203.9;
      const cy = 444.35;
      const hh = 146.05;
      const qx = Math.abs(X - cx);
      const qy = Math.max(Math.abs(Y - cy) - hh, 0);
      const d = Math.sqrt(qx * qx + qy * qy) - r;
      if (d < 0) return 0;
      const wave = 0.5 + 0.5 * Math.cos(TAU * (Y / 874 * 0.9 - t / 4.4));
      return clamp(smooth(0, 10, d) * (1 - smooth(18, 150, d)) * (0.5 + 0.34 * wave + 0.16 * Math.cos(d / 22)), 0, 1);
    },
    banner(X, Y, t) {
      // Wide horizontal variant of rings for Home/Library entry banner strip
      const x = X / 402;
      const y = Y / 874;
      const d1 = Math.sqrt((x - 0.92) * (x - 0.92) * 2.2 + (y - 0.18) * (y - 0.18));
      const d2 = Math.sqrt((x - 0.08) * (x - 0.08) * 1.8 + (y - 0.96) * (y - 0.96));
      const w1 = 0.5 + 0.5 * Math.cos(TAU * (d1 * 4.5 - t / 5.4));
      const w2 = 0.5 + 0.5 * Math.cos(TAU * (d2 * 4.2 - t / 5.4));
      const a1 = (1 - smooth(0.08, 0.72, d1)) * (0.45 + 0.55 * w1);
      const a2 = (1 - smooth(0.05, 0.58, d2)) * (0.35 + 0.65 * w2) * 0.72;
      return clamp(Math.max(a1, a2), 0, 1);
    }
  };

  function renderFieldArtFrame(canvas, kind, themeId, timeSec, resWidth) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = resWidth || 92;
    const h = kind === 'banner' ? Math.max(24, Math.round(w * 0.32)) : Math.round(w * 874 / 402);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const lut = buildThermalLut(themeId);
    const fn = FIELD_EVALUATORS[kind] || FIELD_EVALUATORS.arcs;
    const sx = 402 / w;
    const sy = 874 / h;
    const t = Number(timeSec) || 0;
    let i = 0;
    for (let y = 0; y < h; y++) {
      const Y = (y + 0.5) * sy;
      for (let x = 0; x < w; x++) {
        const s = fn((x + 0.5) * sx, Y, t);
        const k = (s <= 0 ? 0 : (s >= 1 ? 255 : (s * 255) | 0)) * 3;
        d[i++] = lut[k];
        d[i++] = lut[k + 1];
        d[i++] = lut[k + 2];
        d[i++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let cachedGrainUrl = null;
  function getGrainDataUrl() {
    if (cachedGrainUrl) return cachedGrainUrl;
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return '';
    try {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      if (!g) return '';
      const im = g.createImageData(128, 128);
      // Deterministic lightweight noise
      let seed = 133742;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < im.data.length; i += 4) {
        const v = Math.round(128 + (rand() + rand() + rand() - 1.5) * 15);
        im.data[i] = v;
        im.data[i + 1] = v;
        im.data[i + 2] = v;
        im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      cachedGrainUrl = c.toDataURL('image/png');
      return cachedGrainUrl;
    } catch {
      return '';
    }
  }

  // =========================================================================
  // 1080 × 1920 PNG Share Poster Renderer (1:1 Parity with Android Canvas)
  // =========================================================================
  function loadPosterImage(url, timeoutMs) {
    return new Promise((resolve) => {
      if (!url || typeof Image === 'undefined') { resolve(null); return; }
      let done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        resolve(val);
      };
      const timer = setTimeout(() => finish(null), timeoutMs || 3500);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { clearTimeout(timer); finish(img); };
      img.onerror = () => { clearTimeout(timer); finish(null); };
      img.src = url;
    });
  }

  function truncateCanvasText(ctx, text, maxWidth) {
    const str = String(text || '');
    if (ctx.measureText(str).width <= maxWidth) return str;
    let lo = 0;
    let hi = str.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(str.slice(0, mid) + '…').width <= maxWidth) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return str.slice(0, Math.max(1, lo)) + '…';
  }

  async function renderPeakPosterCanvas(snapshot, opts) {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    const W = 1080;
    const H = 1920;
    const canvas = (opts && opts.canvas) || document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const themeId = snapshot?.signatureTheme || 'lilac';
    const theme = PEAK_THEMES[themeId] || PEAK_THEMES.lilac;
    const key = theme.key;

    // 1. Flat #1C1C1C ground
    ctx.fillStyle = PEAK_GROUND;
    ctx.fillRect(0, 0, W, H);

    // 2. Signature T0 FieldArt("rings") blurred softly at top & bottom-right corner
    const artCanvas = document.createElement('canvas');
    renderFieldArtFrame(artCanvas, 'rings', themeId, snapshot?.fieldPhaseSec || 0, 108);
    ctx.save();
    try { ctx.filter = 'blur(22px)'; } catch {}
    ctx.drawImage(artCanvas, -44, -76, W + 88, H + 152);
    ctx.restore();

    // 3. Subtle monochrome film grain over FieldArt ONLY (never over the hero photo!)
    try {
      const grainTile = document.createElement('canvas');
      grainTile.width = 128;
      grainTile.height = 128;
      const gc = grainTile.getContext('2d');
      const gim = gc.createImageData(128, 128);
      let gs = 90125;
      const grand = () => {
        gs = (gs * 1664525 + 1013904223) >>> 0;
        return gs / 4294967296;
      };
      for (let i = 0; i < gim.data.length; i += 4) {
        const v = Math.round(128 + (grand() + grand() + grand() - 1.5) * 14);
        gim.data[i] = v;
        gim.data[i + 1] = v;
        gim.data[i + 2] = v;
        gim.data[i + 3] = 255;
      }
      gc.putImageData(gim, 0, 0);
      const pattern = ctx.createPattern(grainTile, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    } catch {}

    // 4. Sharp 630×630 square hero cover at (225, 162) — 0px radius!
    const heroUrl = snapshot?.topArtist?.cover || snapshot?.topSong?.cover || '';
    const heroImg = await loadPosterImage(heroUrl, 3000);
    const photoX = 225;
    const photoY = 162;
    const photoSize = 630;
    if (heroImg && heroImg.naturalWidth > 0 && heroImg.naturalHeight > 0) {
      const iw = heroImg.naturalWidth;
      const ih = heroImg.naturalHeight;
      const side = Math.min(iw, ih);
      const sx = (iw - side) / 2;
      const sy = (ih - side) / 2;
      ctx.drawImage(heroImg, sx, sy, side, side, photoX, photoY, photoSize, photoSize);
    } else {
      const g = ctx.createLinearGradient(photoX, photoY, photoX + photoSize, photoY + photoSize);
      g.addColorStop(0, theme.ramp[2]);
      g.addColorStop(0.55, theme.ramp[1]);
      g.addColorStop(1, PEAK_SURFACE);
      ctx.fillStyle = g;
      ctx.fillRect(photoX, photoY, photoSize, photoSize);
      ctx.fillStyle = key;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 180px Archivo, "Arial Black", "Segoe UI Black", sans-serif';
      const initial = (snapshot?.topArtist?.name || snapshot?.topSong?.title || 'D').charAt(0).toUpperCase();
      ctx.fillText(initial, photoX + photoSize / 2, photoY + photoSize / 2 + 8);
    }

    // 5. Two ranked columns at y = 965 (x = 81, x = 566, width = 450)
    ctx.fillStyle = key;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const bodyFont = 'Figtree, "Segoe UI Variable", "Segoe UI", system-ui, sans-serif';
    const displayFont = 'Archivo, "Arial Black", "Segoe UI Black", system-ui, sans-serif';

    const leftX = 81;
    const rightX = 566;
    const colW = 442;
    const colsY = 965;

    ctx.font = `400 46px ${bodyFont}`;
    ctx.fillText('Top Artists', leftX, colsY);
    ctx.fillText('Top Songs', rightX, colsY);

    ctx.font = `700 46px ${bodyFont}`;
    const topArtists = (snapshot?.topArtists || []).slice(0, 5);
    const topSongs = (snapshot?.topSongs || []).slice(0, 5);
    for (let i = 0; i < 5; i++) {
      const ry = colsY + 72 + i * 58;
      if (topArtists[i]) {
        ctx.fillText(truncateCanvasText(ctx, `${i + 1} ${topArtists[i].name}`, colW), leftX, ry);
      }
      if (topSongs[i]) {
        ctx.fillText(truncateCanvasText(ctx, `${i + 1} ${topSongs[i].title}`, colW), rightX, ry);
      }
    }

    // 6. Two headline totals at y = 1472
    const statsY = 1472;
    ctx.font = `400 46px ${bodyFont}`;
    ctx.fillText('Minutes Listened', leftX, statsY);
    const topGenre = snapshot?.topGenres && snapshot.topGenres[0];
    ctx.fillText(topGenre ? 'Top Genre' : 'Total Hours', rightX, statsY);

    const minText = formatCommaNumber(snapshot?.totalMinutes || 0);
    const rightText = topGenre || `${formatCommaNumber(snapshot?.totalHours || 0)} hrs`;

    const drawAutoFitStat = (text, x, y, maxW, startPx) => {
      let px = startPx;
      while (px > 44) {
        ctx.font = `800 ${px}px ${bodyFont}`;
        if (ctx.measureText(text).width <= maxW) break;
        px -= 4;
      }
      ctx.fillText(truncateCanvasText(ctx, text, maxW), x, y);
    };
    drawAutoFitStat(minText, leftX, statsY + 68, colW, 81);
    drawAutoFitStat(rightText, rightX, statsY + 68, colW, 78);

    // 7. Footer at y = 1810 (x = 81..999)
    const footCy = 1810;
    ctx.save();
    ctx.fillStyle = key;
    ctx.beginPath();
    ctx.arc(leftX + 33, footCy, 33, 0, TAU);
    ctx.fill();
    // Minimal Deja wave glyph cutout inside circle
    ctx.fillStyle = PEAK_GROUND;
    const bars = [
      { dx: -14, h: 16 },
      { dx: -4, h: 30 },
      { dx: 6, h: 24 },
      { dx: 15, h: 13 }
    ];
    for (const b of bars) {
      ctx.fillRect(leftX + 33 + b.dx - 2.6, footCy - b.h / 2, 5.2, b.h);
    }
    ctx.restore();

    const who = snapshot?.listenerName && snapshot.listenerName !== 'listener' ? snapshot.listenerName : '';
    if (who) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.font = `500 30px ${bodyFont}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateCanvasText(ctx, who, 410), leftX + 86, footCy);
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = key;
    ctx.font = `900 34px ${displayFont}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`THAT'S PEAK ${snapshot?.year || RECAP_YEAR}`, 999, footCy);
    ctx.restore();

    return canvas;
  }

  return {
    RECAP_YEAR,
    RECAP_SLIDE_COUNT,
    DEFAULT_TRACK_MS,
    MIN_VALID_DURATION_MS,
    SUBSTANTIAL_HISTORY_MIN,
    MAX_PLAUSIBLE_RECAP_MINUTES,
    LISTENING_STORAGE_KEY,
    INSTALL_SEED_KEY,
    RECAP_SEEN_KEY,
    RECAP_CACHE_KEY,
    MAX_STEP_MS,
    MIN_PLAY_COUNT_MS,
    PEAK_GROUND,
    PEAK_SURFACE,
    PEAK_RAMP_STOPS,
    PEAK_TIER_COLORS,
    PEAK_THEMES,
    SLIDE_DURATIONS_MS,
    MONTH_LABELS,
    sha256Bytes,
    bytesToHex,
    firstNonBlank,
    getOrCreateInstallSeedUuid,
    computeCanonicalSeed,
    primaryArtist,
    makeTitleArtistKey,
    msToDisplayMinutes,
    formatHourLabel,
    formatCommaNumber,
    resolveTimeVibe,
    resolvePeakPersona,
    createEmptyBucket,
    sanitizeBucket,
    loadLocalListeningBuckets,
    saveLocalListeningBuckets,
    mergeListeningBuckets,
    recordListeningSample,
    exportListeningBucketsForBackup,
    summarizeLocalBuckets,
    buildMinutesCountUpPlan,
    buildYearRecapSnapshot,
    buildThermalLut,
    FIELD_EVALUATORS,
    renderFieldArtFrame,
    getGrainDataUrl,
    renderPeakPosterCanvas
  };
});
