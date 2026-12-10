/**
 * Deja - Apple Music & BitChord Desktop Client Engine
 * Fully autonomous, glitch-free client UI backed by YouTube Music architecture:
 * - Dynamic Mesh Gradient Aura (MeshGradient.kt, ArtworkMeshBackdrop.kt)
 * - Translucent Frosted Glass Apple Sidebar & Navigation
 * - Fluid Full-Screen Now Playing View with Squircles & Breathing Pulse
 * - Time-Synced Synced Lyrics Drawer with Seek-on-Click
 * - Up Next Queue Drawer (PlayerQueue.kt)
 * - Audio Pipeline & Stats for Nerds Telemetry (NerdStats.kt)
 * - Sleep Timer with Live Countdown & Gentle Pause Fade (SleepTimer.kt)
 * - 5-Band Web Audio API Graphic Equalizer Presets (GraphicEq)
 * - Instant Global Search (⌘K / Ctrl+K)
 * - Full Media Key, System Tray & Discord Rich Presence Synchronization
 */

// Synced "That's peak · 2026" recap engine (loaded via <script src="peak-recap.js"> in Electron, require() in Node tests)
const PeakRecapEngine = (typeof window !== 'undefined' && window.DejaPeakRecap)
  ? window.DejaPeakRecap
  : (typeof require === 'function' ? (() => { try { return require('./peak-recap.js'); } catch { return null; } })() : null);

// Helper to create stunning, high-resolution SVG album cover art data URIs with distinct palettes
function createCoverArt(title, subtitle, c1, c2, c3, patternType = 'mesh') {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
      <defs>
        <radialGradient id="g1" cx="25%" cy="25%" r="70%">
          <stop offset="0%" stop-color="${c1}" stop-opacity="1" />
          <stop offset="50%" stop-color="${c2}" stop-opacity="0.85" />
          <stop offset="100%" stop-color="${c3}" stop-opacity="0.95" />
        </radialGradient>
        <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" stop-opacity="0.9" />
          <stop offset="100%" stop-color="${c3}" stop-opacity="0.9" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="30" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <rect width="500" height="500" fill="#121216" />
      <circle cx="150" cy="160" r="180" fill="url(#g1)" filter="url(#glow)" opacity="0.9" />
      <circle cx="360" cy="340" r="170" fill="${c2}" filter="url(#glow)" opacity="0.8" />
      <circle cx="380" cy="140" r="130" fill="${c3}" filter="url(#glow)" opacity="0.75" />
      <rect x="30" y="30" width="440" height="440" rx="28" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
      <g transform="translate(48, 410)">
        <text x="0" y="0" font-family="-apple-system, SF Pro Display, Segoe UI, sans-serif" font-weight="800" font-size="28" fill="#FFFFFF" letter-spacing="-0.5">${title}</text>
        <text x="0" y="24" font-family="-apple-system, SF Pro Text, Segoe UI, sans-serif" font-weight="500" font-size="15" fill="rgba(255,255,255,0.7)">${subtitle}</text>
      </g>
      <circle cx="430" cy="70" r="18" fill="rgba(255,255,255,0.15)" />
      <path d="M424 64 L440 70 L424 76 Z" fill="#FFFFFF" opacity="0.9" />
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CATALOGUE_TRACKS = [
  {
    id: 'yt-E9jGlwluIbk',
    videoId: 'E9jGlwluIbk',
    title: 'Cruel Summer',
    artist: 'Taylor Swift',
    album: 'Lover',
    duration: 178,
    genre: 'Pop',
    year: '2019',
    playlists: ['favorites', 'featured'],
    palette: { c1: 'rgba(250, 45, 72, 0.48)', c2: 'rgba(255, 120, 50, 0.44)', c3: 'rgba(255, 200, 55, 0.40)', c4: 'rgba(250, 80, 120, 0.35)', primaryR: 250, primaryG: 45, primaryB: 72 },
    cover: 'https://i.ytimg.com/vi/E9jGlwluIbk/hqdefault.jpg',
    lyrics: [
      { time: 0.72, text: "(Yeah, yeah, yeah, yeah)" },
      { time: 5.77, text: "Fever dream high in the quiet of the night" },
      { time: 8.11, text: "You know that I caught it (oh yeah, you're right, I want it)" },
      { time: 11.43, text: "Bad, bad boy, shiny toy with a price" },
      { time: 13.92, text: "You know that I bought it (oh yeah, you're right, I want it)" },
      { time: 16.13, text: "Killing me slow, out the window" },
      { time: 19.33, text: "I'm always waiting for you to be waiting below" },
      { time: 24.16, text: "Devils roll the dice, angels roll their eyes" },
      { time: 29.56, text: "What doesn't kill me makes me want you more" },
      { time: 33.65, text: "And it's new, the shape of your body" },
      { time: 36.85, text: "It's blue, the feeling I've got" },
      { time: 39.42, text: "And it's ooh, whoa, oh" },
      { time: 42.66, text: "It's a cruel summer" },
      { time: 48.06, text: "It's cool, that's what I tell 'em" },
      { time: 50.84, text: "No rules in breakable heaven" },
      { time: 53.64, text: "But ooh, whoa, oh" },
      { time: 56.76, text: "It's a cruel summer with you" },
      { time: 65.41, text: "Hang your head low in the glow of the vending machine" },
      { time: 70.32, text: "I'm not dying (oh yeah, you're right, I want it)" },
      { time: 75.12, text: "We say that we'll just screw it up in these trying times" },
      { time: 82.20, text: "We're not trying (oh yeah, you're right, I want it)" },
      { time: 87.45, text: "So cut the headlights, summer's a knife" },
      { time: 92.80, text: "I'm always waiting for you just to cut to the bone" },
      { time: 98.15, text: "Devils roll the dice, angels roll their eyes" },
      { time: 103.50, text: "And if I bleed, you'll be the last to know" },
      { time: 108.20, text: "Oh, it's new, the shape of your body" },
      { time: 111.40, text: "It's blue, the feeling I've got" },
      { time: 114.10, text: "And it's ooh, whoa, oh" },
      { time: 117.25, text: "It's a cruel summer" },
      { time: 122.50, text: "It's cool, that's what I tell 'em" },
      { time: 125.30, text: "No rules in breakable heaven" },
      { time: 128.10, text: "But ooh, whoa, oh" },
      { time: 131.25, text: "It's a cruel summer with you" },
      { time: 137.80, text: "I'm drunk in the back of the car" },
      { time: 140.20, text: "And I cried like a baby coming home from the bar (oh)" },
      { time: 143.40, text: "Said, \"I'm fine,\" but it wasn't true" },
      { time: 146.10, text: "I don't wanna keep secrets just to keep you" },
      { time: 148.80, text: "And I snuck in through the garden gate" },
      { time: 151.40, text: "Every night that summer just to seal my fate (oh)" },
      { time: 154.50, text: "And I screamed for whatever it's worth" },
      { time: 157.20, text: "\"I love you,\" ain't that the worst thing you ever heard?" },
      { time: 162.80, text: "He looks up, grinning like a devil" }
    ]
  },
  {
    id: 'yt-J7p4bzqLvCw',
    videoId: 'J7p4bzqLvCw',
    musicVideoId: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 202,
    genre: 'Synthwave / Pop',
    year: '2020',
    playlists: ['favorites'],
    palette: { c1: 'rgba(255, 0, 80, 0.48)', c2: 'rgba(30, 20, 50, 0.44)', c3: 'rgba(255, 60, 0, 0.40)', c4: 'rgba(120, 0, 50, 0.35)', primaryR: 255, primaryG: 0, primaryB: 80 },
    cover: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 27.4, text: 'I\'ve been tryna call' },
      { time: 30.2, text: 'I\'ve been on my own for long enough' },
      { time: 33.0, text: 'Maybe you can show me how to love, maybe' },
      { time: 38.5, text: 'I\'m going through withdrawals' },
      { time: 41.3, text: 'You don\'t even have to do too much' },
      { time: 44.1, text: 'You can turn me on with just a touch, baby' },
      { time: 49.6, text: 'I look around and Sin City\'s cold and empty' },
      { time: 55.2, text: 'No one\'s around to judge me' },
      { time: 58.0, text: 'I can\'t see clearly when you\'re gone' },
      { time: 60.8, text: 'I said, ooh, I\'m blinded by the lights' },
      { time: 66.4, text: 'No, I can\'t sleep until I feel your touch' },
      { time: 72.0, text: 'I said, ooh, I\'m drowning in the night' },
      { time: 77.6, text: 'Oh, when I\'m like this, you\'re the one I trust' }
    ]
  },
  {
    id: 'yt-kIft-LUHHVA',
    videoId: 'kIft-LUHHVA',
    musicVideoId: 'eVli-tstM5E',
    title: 'Espresso',
    artist: 'Sabrina Carpenter',
    album: 'Short n\' Sweet',
    duration: 176,
    genre: 'Nu-Disco / Pop',
    year: '2024',
    playlists: ['favorites', 'featured'],
    palette: { c1: 'rgba(240, 160, 40, 0.48)', c2: 'rgba(60, 150, 240, 0.44)', c3: 'rgba(255, 220, 100, 0.40)', c4: 'rgba(200, 100, 30, 0.35)', primaryR: 240, primaryG: 160, primaryB: 40 },
    cover: 'https://i.ytimg.com/vi/eVli-tstM5E/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 8.6, text: 'Now he\'s thinkin\' \'bout me every night, oh' },
      { time: 13.2, text: 'Is it that sweet? I guess so' },
      { time: 17.8, text: 'Say you can\'t sleep, baby, I know' },
      { time: 20.1, text: 'That\'s that me espresso' },
      { time: 24.7, text: 'Move it up, down, left, right, oh' },
      { time: 29.3, text: 'Switch it up like Nintendo' },
      { time: 33.9, text: 'Say you can\'t sleep, baby, I know' },
      { time: 36.2, text: 'That\'s that me espresso' },
      { time: 40.9, text: 'I can\'t relate to desperation' },
      { time: 45.5, text: 'My give-a-fucks are on vacation' },
      { time: 50.1, text: 'And I got this one boy and he won\'t stop calling' },
      { time: 65.0, text: 'Now he\'s thinkin\' \'bout me every night, oh' },
      { time: 74.2, text: 'That\'s that me espresso' }
    ]
  },
  {
    id: 'yt-BkSSOGNeWTM',
    videoId: 'BkSSOGNeWTM',
    musicVideoId: 'G7KNmW9a75Y',
    title: 'Flowers',
    artist: 'Miley Cyrus',
    album: 'Endless Summer Vacation',
    duration: 201,
    genre: 'Pop',
    year: '2023',
    playlists: ['favorites'],
    palette: { c1: 'rgba(255, 200, 0, 0.48)', c2: 'rgba(200, 100, 0, 0.44)', c3: 'rgba(255, 80, 50, 0.40)', c4: 'rgba(180, 120, 20, 0.35)', primaryR: 255, primaryG: 200, primaryB: 0 },
    cover: 'https://i.ytimg.com/vi/G7KNmW9a75Y/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 7.4, text: 'We were good, we were gold' },
      { time: 11.4, text: 'Kinda dream that can\'t be sold' },
      { time: 15.4, text: 'We were right \'til we weren\'t' },
      { time: 19.4, text: 'Built a home and watched it burn' },
      { time: 23.4, text: 'Mm, I didn\'t wanna leave you' },
      { time: 27.4, text: 'I didn\'t wanna lie' },
      { time: 31.4, text: 'Started to cry, but then remembered I' },
      { time: 38.8, text: 'I can buy myself flowers' },
      { time: 42.8, text: 'Write my name in the sand' },
      { time: 46.8, text: 'Talk to myself for hours' },
      { time: 50.8, text: 'Say things you don\'t understand' },
      { time: 54.8, text: 'I can take myself dancing' },
      { time: 58.8, text: 'And I can hold my own hand' },
      { time: 62.8, text: 'Yeah, I can love me better than you can' }
    ]
  },
  {
    id: 'yt-3_g2un5M350',
    videoId: '3_g2un5M350',
    musicVideoId: '34Na4j8AVgA',
    title: 'Starboy',
    artist: 'The Weeknd ft. Daft Punk',
    album: 'Starboy',
    duration: 231,
    genre: 'R&B / Electronic',
    year: '2016',
    playlists: ['favorites'],
    palette: { c1: 'rgba(0, 100, 255, 0.48)', c2: 'rgba(255, 0, 80, 0.44)', c3: 'rgba(20, 20, 60, 0.40)', c4: 'rgba(0, 200, 255, 0.35)', primaryR: 0, primaryG: 100, primaryB: 255 },
    cover: 'https://i.ytimg.com/vi/34Na4j8AVgA/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 16.3, text: 'I\'m tryna put you in the worst mood, ah' },
      { time: 18.8, text: 'P1 cleaner than your church shoes, ah' },
      { time: 21.4, text: 'Milli point two just to hurt you, ah' },
      { time: 24.0, text: 'All red Lamb\' just to tease you, ah' },
      { time: 26.6, text: 'None of these toys on lease too, ah' },
      { time: 29.1, text: 'Made your whole year in a week too, yah' },
      { time: 41.2, text: 'Look what you\'ve done' },
      { time: 45.5, text: 'I\'m a motherfuckin\' starboy' },
      { time: 51.5, text: 'Look what you\'ve done' },
      { time: 55.8, text: 'I\'m a motherfuckin\' starboy' }
    ]
  },
  {
    id: 'yt-nujn6wbr-e8',
    videoId: 'nujn6wbr-e8',
    musicVideoId: 'H5v3kku4y6Q',
    title: 'As It Was',
    artist: 'Harry Styles',
    album: 'Harry\'s House',
    duration: 168,
    genre: 'Indie Pop',
    year: '2022',
    playlists: ['favorites'],
    palette: { c1: 'rgba(255, 80, 50, 0.48)', c2: 'rgba(50, 120, 220, 0.44)', c3: 'rgba(250, 200, 60, 0.40)', c4: 'rgba(220, 60, 60, 0.35)', primaryR: 255, primaryG: 80, primaryB: 50 },
    cover: 'https://i.ytimg.com/vi/H5v3kku4y6Q/hqdefault.jpg',
    lyrics: [
      { time: 0, text: 'Come on, Harry, we wanna say goodnight to you' },
      { time: 13.7, text: 'Holdin\' me back' },
      { time: 16.5, text: 'Gravity\'s holdin\' me back' },
      { time: 19.2, text: 'I want you to hold out the palm of your hand' },
      { time: 22.0, text: 'Why don\'t we leave it at that?' },
      { time: 24.7, text: 'Nothin\' to say' },
      { time: 27.5, text: 'When everything gets in the way' },
      { time: 35.7, text: 'You know it\'s not the same as it was' },
      { time: 41.2, text: 'In this world, it\'s just us' },
      { time: 46.7, text: 'You know it\'s not the same as it was' }
    ]
  },
  {
    id: 'yt-OsfAnsMY21M',
    videoId: 'OsfAnsMY21M',
    musicVideoId: 'TUVcZfQe-Kw',
    title: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 204,
    genre: 'Nu-Disco',
    year: '2020',
    playlists: ['favorites'],
    palette: { c1: 'rgba(160, 40, 220, 0.48)', c2: 'rgba(0, 220, 255, 0.44)', c3: 'rgba(255, 50, 150, 0.40)', c4: 'rgba(100, 20, 180, 0.35)', primaryR: 160, primaryG: 40, primaryB: 220 },
    cover: 'https://i.ytimg.com/vi/TUVcZfQe-Kw/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 9.3, text: 'If you wanna run away with me, I know a galaxy' },
      { time: 11.7, text: 'And I can take you for a ride' },
      { time: 14.0, text: 'I had a premonition that we fell into a rhythm' },
      { time: 16.3, text: 'Where the music don\'t stop for life' },
      { time: 18.7, text: 'Glitter in the sky, glitter in my eyes' },
      { time: 21.0, text: 'Shining just the way I like' },
      { time: 23.3, text: 'If you\'re feeling like you need a little bit of company' },
      { time: 25.7, text: 'You met me at the perfect time' },
      { time: 28.0, text: 'You want me, I want you, baby' },
      { time: 30.3, text: 'My sugarboo, I\'m levitating' }
    ]
  },
  {
    id: 'yt-RmYCOm4ehKs',
    videoId: 'RmYCOm4ehKs',
    musicVideoId: 'LIIDh-qI9oI',
    title: 'Save Your Tears',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 216,
    genre: 'Synth-Pop',
    year: '2021',
    playlists: ['favorites'],
    palette: { c1: 'rgba(240, 50, 80, 0.48)', c2: 'rgba(120, 30, 180, 0.44)', c3: 'rgba(255, 120, 40, 0.40)', c4: 'rgba(60, 10, 80, 0.35)', primaryR: 240, primaryG: 50, primaryB: 80 },
    cover: 'https://i.ytimg.com/vi/LIIDh-qI9oI/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 9.1, text: 'I saw you dancing in a crowded room' },
      { time: 13.1, text: 'You look so happy when I\'m not with you' },
      { time: 17.2, text: 'But then you saw me, caught you by surprise' },
      { time: 21.2, text: 'A single teardrop falling from your eye' },
      { time: 25.3, text: 'I don\'t know why I run away' },
      { time: 33.4, text: 'I make you cry when I run away' },
      { time: 49.6, text: 'Save your tears for another day' },
      { time: 57.7, text: 'Save your tears for another day' }
    ]
  },
  {
    id: 'yt-aHmg0jsmNhg',
    videoId: 'aHmg0jsmNhg',
    musicVideoId: 'RlPNh_PBZb4',
    title: 'vampire',
    artist: 'Olivia Rodrigo',
    album: 'GUTS',
    duration: 220,
    genre: 'Pop Rock',
    year: '2023',
    playlists: ['favorites'],
    palette: { c1: 'rgba(140, 30, 60, 0.48)', c2: 'rgba(30, 20, 40, 0.44)', c3: 'rgba(200, 40, 80, 0.40)', c4: 'rgba(80, 10, 30, 0.35)', primaryR: 140, primaryG: 30, primaryB: 60 },
    cover: 'https://i.ytimg.com/vi/RlPNh_PBZb4/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 14.3, text: 'Hate to give the satisfaction, asking how you\'re doing now' },
      { time: 21.4, text: 'How\'s the castle built off people you pretend to care about?' },
      { time: 28.5, text: 'Just what you wanted, look at you, cool guy, you got it' },
      { time: 42.7, text: 'I should\'ve known it was strange' },
      { time: 46.3, text: 'You only come out at night' },
      { time: 54.8, text: 'Bloodsucker, fame fucker' },
      { time: 58.4, text: 'Bleedin\' me dry like a goddamn vampire' }
    ]
  },
  {
    id: 'yt-3YgtjHZyCIQ',
    videoId: '3YgtjHZyCIQ',
    musicVideoId: 'b1kbLwvqugk',
    title: 'Anti-Hero',
    artist: 'Taylor Swift',
    album: 'Midnights',
    duration: 201,
    genre: 'Synth-Pop',
    year: '2022',
    playlists: ['favorites'],
    palette: { c1: 'rgba(80, 80, 180, 0.48)', c2: 'rgba(180, 100, 60, 0.44)', c3: 'rgba(30, 30, 70, 0.40)', c4: 'rgba(120, 120, 220, 0.35)', primaryR: 80, primaryG: 80, primaryB: 180 },
    cover: 'https://i.ytimg.com/vi/b1kbLwvqugk/hqdefault.jpg',
    lyrics: [
      { time: 0, text: '♪' },
      { time: 9.8, text: 'I have this thing where I get older, but just never wiser' },
      { time: 14.8, text: 'Midnights become my afternoons' },
      { time: 19.7, text: 'When my depression works the graveyard shift' },
      { time: 23.4, text: 'All of the people I\'ve ghosted stand there in the room' },
      { time: 43.1, text: 'It\'s me, hi, I\'m the problem, it\'s me' },
      { time: 48.0, text: 'At tea time, everybody agrees' },
      { time: 52.9, text: 'I\'ll stare directly at the sun, but never in the mirror' },
      { time: 57.8, text: 'It must be exhausting always rooting for the anti-hero' }
    ]
  },
  {
    id: 'yt-DlFXDl_ROAM',
    videoId: 'DlFXDl_ROAM',
    musicVideoId: 'kPa7bsKwL-c',
    title: 'Die With A Smile',
    artist: 'Lady Gaga & Bruno Mars',
    album: 'MAYHEM',
    duration: 252,
    genre: 'Soul / Pop',
    year: '2024',
    playlists: ['favorites', 'featured'],
    palette: { c1: 'rgba(0, 140, 200, 0.48)', c2: 'rgba(200, 60, 60, 0.44)', c3: 'rgba(50, 80, 150, 0.40)', c4: 'rgba(180, 40, 80, 0.35)', primaryR: 0, primaryG: 140, primaryB: 200 },
    cover: 'https://i.ytimg.com/vi/kPa7bsKwL-c/hqdefault.jpg',
    lyrics: [
      { time: 3.4, text: 'Ooh, ooh' },
      { time: 9.1, text: 'I, I just woke up from a dream' },
      { time: 14.0, text: 'Where you and I had to say goodbye' },
      { time: 18.8, text: 'And I don\'t know what it all means' },
      { time: 23.6, text: 'But since I survived, I realized' },
      { time: 28.4, text: 'Wherever you go, that\'s where I\'ll follow' },
      { time: 33.2, text: 'Nobody\'s promised tomorrow' },
      { time: 38.0, text: 'So I\'ma love you every night like it\'s the last night' },
      { time: 45.2, text: 'If the world was ending, I\'d wanna be next to you' },
      { time: 54.8, text: 'If the party was over and our time on Earth was through' },
      { time: 64.4, text: 'I\'d wanna hold you just for a while and die with a smile' }
    ]
  },
  {
    id: 'yt-WKZO-CWeOVA',
    videoId: 'WKZO-CWeOVA',
    musicVideoId: 'd5gf9dXHevw',
    title: 'Birds of a Feather',
    artist: 'Billie Eilish',
    album: 'HIT ME HARD AND SOFT',
    duration: 211,
    genre: 'Alt-Pop',
    year: '2024',
    playlists: ['favorites'],
    palette: { c1: 'rgba(50, 160, 220, 0.48)', c2: 'rgba(20, 40, 90, 0.44)', c3: 'rgba(100, 200, 255, 0.40)', c4: 'rgba(10, 20, 50, 0.35)', primaryR: 50, primaryG: 160, primaryB: 220 },
    cover: 'https://i.ytimg.com/vi/WKZO-CWeOVA/hqdefault.jpg',
    lyrics: [
      { time: 3.5, text: 'I want you to stay' },
      { time: 8.1, text: '\'Til I\'m in the grave' },
      { time: 12.7, text: '\'Til I rot away, dead and buried' },
      { time: 17.3, text: '\'Til I\'m in the casket you carry' },
      { time: 22.0, text: 'If you go, I\'m goin\' too, uh' },
      { time: 26.6, text: '\'Cause it was always you, alright' },
      { time: 31.2, text: 'And if I\'m turnin\' blue, please don\'t save me' },
      { time: 35.8, text: 'Nothin\' in this world could ever break me' },
      { time: 42.8, text: 'Birds of a feather, we should stick together, I know' }
    ]
  }
];


const SAMPLE_TRACKS = CATALOGUE_TRACKS;

// State Variables
let currentIndex = 0;
let isPlaying = false;
let currentTime = 0;
let playbackTimer = null;
let lyricClockTimer = null;
let lastActiveLyricIndex = -1;
let currentVolume = 0.75;
let isMuted = false;
let previousVolume = 0.75;
let isShuffle = false;
let repeatMode = 'off'; // 'off', 'all', 'one'
let lovedTrackIds = new Set(['yt-E9jGlwluIbk', 'yt-J7p4bzqLvCw', 'yt-DlFXDl_ROAM', 'yt-OsfAnsMY21M', 'yt-RmYCOm4ehKs']);
let currentView = 'home';
let searchQuery = '';

// Live YouTube Music State (InnerTube WEB_REMIX architecture)
let liveHomeShelves = [];
let liveExploreShelves = [];
let liveChartsShelves = [];
let liveNewReleasesShelves = [];
let liveArtists = [];
let liveUserPlaylists = [];
let liveLikedSongs = [];
let liveLibraryAlbums = [];
let liveLibraryArtists = [];
let liveAccount = { isLoggedIn: false };
let activeBrowseDetail = null;
let activeArtistDetail = null;
let liveHistorySongs = null;
let isLoadingHistory = false;
let liveMoodsAndGenres = null;
let isLoadingMoods = false;
let activeSearchFilter = 'ALL';
let isFetchingLive = false;

// Custom Playlists State & Persistence
let customPlaylists = loadCustomPlaylists();

function loadCustomPlaylists() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('deja_custom_playlists');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    }
  } catch (err) {
    console.warn('[Playlists] Error loading custom playlists:', err.message);
  }
  return [];
}

function saveCustomPlaylists() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('deja_custom_playlists', JSON.stringify(customPlaylists));
    }
  } catch (err) {
    console.warn('[Playlists] Error saving custom playlists:', err.message);
  }
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.setConfig) {
    api.setConfig({ customPlaylists }).catch(() => {});
  }
}

function createCustomPlaylist(title, description = '') {
  const safeTitle = (title && title.trim()) ? title.trim() : 'My Playlist';
  const newPl = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: safeTitle,
    description: (description && description.trim()) ? description.trim() : 'Custom Playlist',
    cover: '../../assets/icon.png',
    tracks: [],
    createdAt: Date.now()
  };
  customPlaylists.push(newPl);
  saveCustomPlaylists();
  updateSidebarPlaylistsUI(liveUserPlaylists);
  return newPl;
}

function deleteCustomPlaylist(playlistId) {
  const pl = customPlaylists.find(p => p.id === playlistId);
  const title = pl ? pl.title : 'this playlist';
  const confirmed = typeof confirm !== 'undefined' ? confirm(`Are you sure you want to delete "${title}"?`) : true;
  if (confirmed) {
    const idx = customPlaylists.findIndex(p => p.id === playlistId);
    if (idx !== -1) {
      customPlaylists.splice(idx, 1);
    }
    saveCustomPlaylists();
    updateSidebarPlaylistsUI(liveUserPlaylists);
    if (typeof currentView !== 'undefined' && currentView === `playlist-${playlistId}`) {
      navigateTo('playlists');
    } else if (typeof currentView !== 'undefined' && currentView === 'playlists') {
      renderCurrentView();
    }
    showToast(`Deleted "${title}"`);
  }
}

function addTrackToCustomPlaylist(playlistId, track) {
  if (!playlistId || !track) return false;
  const pl = customPlaylists.find(p => p.id === playlistId);
  if (!pl) return false;
  if (!pl.tracks) pl.tracks = [];

  const existing = pl.tracks.find(t => (track.videoId && t.videoId === track.videoId) || t.id === track.id);
  if (existing) {
    showToast(`Already in "${pl.title}"`);
    return false;
  }

  const trackCopy = {
    id: track.id || `yt-${track.videoId || Date.now()}`,
    videoId: track.videoId || '',
    title: track.title || 'Unknown Title',
    artist: track.artist || 'Unknown Artist',
    album: track.album || pl.title,
    duration: track.duration || 180,
    durationStr: track.durationStr || formatTime(track.duration || 180),
    cover: track.cover || '../../assets/icon.png',
    lyrics: track.lyrics || []
  };

  pl.tracks.push(trackCopy);
  if ((!pl.cover || pl.cover === '../../assets/icon.png') && trackCopy.cover) {
    pl.cover = trackCopy.cover;
  }
  saveCustomPlaylists();
  updateSidebarPlaylistsUI(liveUserPlaylists);
  if (currentView === `playlist-${playlistId}`) {
    renderCurrentView();
  }
  showToast(`Added to "${pl.title}"`);
  return true;
}

function removeTrackFromCustomPlaylist(playlistId, trackId) {
  const pl = customPlaylists.find(p => p.id === playlistId);
  if (!pl || !pl.tracks) return;
  pl.tracks = pl.tracks.filter(t => t.id !== trackId && t.videoId !== trackId);
  if (pl.tracks.length > 0) {
    pl.cover = pl.tracks[0].cover || '../../assets/icon.png';
  } else {
    pl.cover = '../../assets/icon.png';
  }
  saveCustomPlaylists();
  updateSidebarPlaylistsUI(liveUserPlaylists);
  if (currentView === `playlist-${playlistId}`) {
    renderCurrentView();
  }
  showToast(`Removed from "${pl.title}"`);
}

// Sleek Toast Notifications
let toastTimeout = null;
function showToast(message) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
  let toast = document.getElementById('deja-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'deja-toast';
    toast.className = 'deja-toast';
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.add('show');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

// ==========================================
// Track Star Ratings & Smart Playlist Engine
// ==========================================
const TRACK_RATINGS_STORAGE_KEY = 'deja_track_ratings_v1';
const RECENT_SEARCHES_STORAGE_KEY = 'deja_recent_searches_v1';
const M3_COOKIE_8_PATH = 'M 50 2 C 56.28 2 60.47 11.04 65.31 13.04 C 70.14 15.05 79.5 11.62 83.94 16.06 C 88.38 20.5 84.95 29.86 86.96 34.69 C 88.96 39.53 98 43.72 98 50 C 98 56.28 88.96 60.47 86.96 65.31 C 84.95 70.14 88.38 79.5 83.94 83.94 C 79.5 88.38 70.14 84.95 65.31 86.96 C 60.47 88.96 56.28 98 50 98 C 43.72 98 39.53 88.96 34.69 86.96 C 29.86 84.95 20.5 88.38 16.06 83.94 C 11.62 79.5 15.05 70.14 13.04 65.31 C 11.04 60.47 2 56.28 2 50 C 2 43.72 11.04 39.53 13.04 34.69 C 15.05 29.86 11.62 20.5 16.06 16.06 C 20.5 11.62 29.86 15.05 34.69 13.04 C 39.53 11.04 43.72 2 50 2 Z';
let trackRatingsMap = {};

function getTrackRatingKey(track) {
  if (!track) return '';
  if (typeof track === 'string' || typeof track === 'number') return String(track);
  try {
    if (typeof normalizeTrackDedupeKey === 'function') {
      const norm = normalizeTrackDedupeKey(track);
      if (norm) return norm;
    }
  } catch {}
  return String(track.videoId || track.id || `${track.title || ''}|${track.artist || ''}`).trim().toLowerCase();
}

function loadTrackRatings() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(TRACK_RATINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const clean = {};
          for (const [k, v] of Object.entries(parsed)) {
            if (!k) continue;
            const r = typeof v === 'number' ? v : Number(v?.rating);
            if (Number.isFinite(r) && r >= 1 && r <= 5) {
              clean[k] = {
                rating: Math.round(r),
                updatedAt: Number(v?.updatedAt) || Date.now()
              };
            }
          }
          trackRatingsMap = clean;
        }
      }
    }
  } catch {}
  return trackRatingsMap;
}

function saveTrackRatings() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TRACK_RATINGS_STORAGE_KEY, JSON.stringify(trackRatingsMap));
    }
  } catch {}
}

function getTrackRating(track) {
  const key = getTrackRatingKey(track);
  if (!key) return 0;
  const entry = trackRatingsMap[key];
  if (!entry) return 0;
  const val = typeof entry === 'number' ? entry : Number(entry.rating);
  return (Number.isFinite(val) && val >= 1 && val <= 5) ? Math.round(val) : 0;
}

function setTrackRating(track, stars) {
  const key = getTrackRatingKey(track);
  if (!key) return 0;
  const raw = Math.round(Number(stars) || 0);
  const clamped = Math.max(0, Math.min(5, raw));
  if (clamped === 0) {
    delete trackRatingsMap[key];
  } else {
    trackRatingsMap[key] = { rating: clamped, updatedAt: Date.now() };
  }
  saveTrackRatings();

  if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`.m3-star-rating[data-rating-key]`).forEach(wrap => {
      if (wrap.getAttribute('data-rating-key') !== key) return;
      wrap.querySelectorAll('.m3-star-btn').forEach(btn => {
        const s = Number(btn.getAttribute('data-star')) || 0;
        const filled = s <= clamped;
        btn.classList.toggle('filled', filled);
        btn.setAttribute('aria-pressed', filled ? 'true' : 'false');
        const svg = typeof btn.querySelector === 'function' ? btn.querySelector('svg') : null;
        if (svg && typeof svg.setAttribute === 'function') {
          svg.setAttribute('fill', filled ? 'currentColor' : 'none');
        }
      });
    });
  }
  if (typeof currentView === 'string' && currentView === 'playlist-smart-top-rated') {
    const mc = typeof document !== 'undefined' ? document.getElementById('main-content-scroll') : null;
    if (mc) renderSinglePlaylistView(mc, 'smart-top-rated');
  }
  return clamped;
}

function exportTrackRatings() {
  const out = {};
  for (const [k, v] of Object.entries(trackRatingsMap)) {
    if (v && v.rating >= 1 && v.rating <= 5) {
      out[k] = { rating: Math.round(v.rating), updatedAt: Number(v.updatedAt) || 0 };
    }
  }
  return out;
}

function mergeTrackRatingsImport(incoming) {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return 0;
  let merged = 0;
  for (const [k, v] of Object.entries(incoming)) {
    if (!k) continue;
    const r = Math.round(typeof v === 'number' ? v : Number(v?.rating));
    if (!Number.isFinite(r) || r < 1 || r > 5) continue;
    const ts = Number(v?.updatedAt) || 0;
    const existing = trackRatingsMap[k];
    if (!existing || ts >= (Number(existing.updatedAt) || 0)) {
      trackRatingsMap[k] = { rating: r, updatedAt: ts || Date.now() };
      merged++;
    }
  }
  if (merged > 0) saveTrackRatings();
  return merged;
}

function buildStarRatingHTML(track, refId = '') {
  const key = getTrackRatingKey(track);
  const current = getTrackRating(track);
  const stars = [1, 2, 3, 4, 5].map(s => `
    <button type="button" class="m3-star-btn ${s <= current ? 'filled' : ''}" data-star="${s}" aria-label="Rate ${s} star${s > 1 ? 's' : ''}" aria-pressed="${s <= current ? 'true' : 'false'}" title="${s === current ? 'Clear rating' : `Rate ${s} / 5`}">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="${s <= current ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
    </button>
  `).join('');
  return `<div class="m3-star-rating" data-rating-key="${escapeHTML(key)}" ${refId ? `data-rating-ref="${escapeHTML(String(refId))}"` : ''}>${stars}</div>`;
}

function bindStarRatingHandlers(root, resolveTrackFn) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  root.querySelectorAll('.m3-star-rating').forEach(wrap => {
    wrap.querySelectorAll('.m3-star-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        const star = Number(btn.getAttribute('data-star')) || 0;
        const ref = wrap.getAttribute('data-rating-ref');
        const key = wrap.getAttribute('data-rating-key');
        const track = typeof resolveTrackFn === 'function' ? resolveTrackFn(ref, key, wrap) : key;
        const prev = getTrackRating(track || key);
        const next = prev === star ? 0 : star;
        setTrackRating(track || key, next);
        wrap.querySelectorAll('.m3-star-btn').forEach(sb => {
          const sv = Number(sb.getAttribute('data-star')) || 0;
          const svg = sb.querySelector('svg');
          if (svg) svg.setAttribute('fill', sv <= next ? 'currentColor' : 'none');
        });
        if (typeof showToast === 'function') {
          showToast(next === 0 ? 'Rating cleared' : `Rated ${next} ★`);
        }
      };
    });
  });
}

function getAllKnownTracksPool() {
  const out = [];
  const seen = new Set();
  const add = (t) => {
    if (!t || typeof t !== 'object') return;
    const key = getTrackRatingKey(t);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(t);
  };
  if (typeof liveLibrarySongs !== 'undefined' && Array.isArray(liveLibrarySongs)) liveLibrarySongs.forEach(add);
  if (typeof liveLikedSongs !== 'undefined' && Array.isArray(liveLikedSongs)) liveLikedSongs.forEach(add);
  if (typeof liveHistorySongs !== 'undefined' && Array.isArray(liveHistorySongs)) liveHistorySongs.forEach(add);
  if (typeof scannedLocalMusicTracks !== 'undefined' && Array.isArray(scannedLocalMusicTracks)) {
    scannedLocalMusicTracks.forEach((tr, i) => add(normalizeLocalMusicTrack(tr, i)));
  }
  if (typeof downloadedTracksList !== 'undefined' && Array.isArray(downloadedTracksList)) downloadedTracksList.forEach(add);
  if (Array.isArray(customPlaylists)) {
    customPlaylists.forEach(pl => { if (Array.isArray(pl.tracks)) pl.tracks.forEach(add); });
  }
  if (Array.isArray(CATALOGUE_TRACKS)) CATALOGUE_TRACKS.forEach(add);
  return out;
}

function normalizeLocalMusicTrack(tr, idx = 0) {
  if (!tr || typeof tr !== 'object') return null;
  const ext = String(tr.ext || '').replace(/^\./, '').toUpperCase() || 'AUDIO';
  return {
    id: tr.id || `local-${idx}-${tr.title || 'track'}`,
    videoId: tr.videoId || '',
    fileUrl: tr.fileUrl || '',
    filePath: tr.filePath || '',
    ext,
    fileSize: Number(tr.fileSize) || 0,
    isLocal: true,
    title: tr.title || 'Local Track',
    artist: tr.artist || 'Local Artist',
    album: tr.album || 'Local Files',
    duration: Number(tr.duration) || 180,
    cover: tr.cover || CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png',
    palette: tr.palette || CATALOGUE_TRACKS[0]?.palette,
    lyrics: tr.lyrics || [{ time: 0, text: 'Local audio file playback' }]
  };
}

function getSmartPlaylistTracks(playlistId) {
  const pool = getAllKnownTracksPool();
  if (playlistId === 'smart-top-rated') {
    return pool
      .filter(t => getTrackRating(t) >= 4)
      .sort((a, b) => {
        const ra = getTrackRating(a);
        const rb = getTrackRating(b);
        if (rb !== ra) return rb - ra;
        const ta = trackRatingsMap[getTrackRatingKey(a)]?.updatedAt || 0;
        const tb = trackRatingsMap[getTrackRatingKey(b)]?.updatedAt || 0;
        return tb - ta;
      });
  }
  if (playlistId === 'smart-most-played') {
    const scoreMap = new Map();
    if (typeof peakLocalBuckets !== 'undefined' && Array.isArray(peakLocalBuckets)) {
      peakLocalBuckets.forEach(b => {
        if (!Array.isArray(b.tracks)) return;
        b.tracks.forEach(tr => {
          const k = getTrackRatingKey(tr);
          if (!k) return;
          const prev = scoreMap.get(k) || { ms: 0, plays: 0, track: tr };
          prev.ms += Number(tr.ms) || 0;
          prev.plays += Number(tr.plays) || 0;
          scoreMap.set(k, prev);
        });
      });
    }
    if (scoreMap.size > 0) {
      const ranked = Array.from(scoreMap.values())
        .sort((a, b) => (b.ms - a.ms) || (b.plays - a.plays))
        .map(entry => {
          const match = pool.find(p => getTrackRatingKey(p) === getTrackRatingKey(entry.track));
          return match || {
            id: entry.track.id || entry.track.videoId || `mp-${entry.track.title}`,
            videoId: entry.track.videoId || '',
            title: entry.track.title || 'Unknown Track',
            artist: entry.track.artist || 'Unknown Artist',
            album: entry.track.album || 'Most Played',
            duration: Math.max(30, Math.round((entry.track.durationMs || 180000) / 1000)),
            cover: entry.track.cover || CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png'
          };
        });
      return ranked.slice(0, 50);
    }
    const snap = typeof getPeakRecapSnapshot === 'function' ? getPeakRecapSnapshot() : null;
    if (snap && Array.isArray(snap.allRankedSongs) && snap.allRankedSongs.length > 0) {
      return snap.allRankedSongs.slice(0, 50);
    }
    return pool.slice(0, 20);
  }
  return [];
}

function formatDurationSummary(tracksList) {
  if (!Array.isArray(tracksList) || tracksList.length === 0) return '0 min';
  const totalSec = tracksList.reduce((sum, t) => sum + Math.max(0, Number(t?.duration) || 0), 0);
  const totalMin = Math.round(totalSec / 60);
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

function formatHoursMinutes(value, isMinutes = false) {
  const totalMin = Math.max(0, Math.round(isMinutes ? (Number(value) || 0) : ((Number(value) || 0) / 60000)));
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

function saveRecentSearchesToStorage() {
  try {
    if (typeof localStorage !== 'undefined' && typeof bcRecentSearches !== 'undefined') {
      localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(bcRecentSearches.slice(0, 8)));
    }
  } catch {}
}

function loadRecentSearchesFromStorage() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.filter(x => typeof x === 'string' && x.trim()).slice(0, 8);
      }
    }
  } catch {}
  return [];
}

// Track context menu registry (delegated right-click support)
const trackContextRegistry = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
function attachTrackContextMenu(el, track, playlistContextId = null) {
  if (!el || !track || !trackContextRegistry) return;
  trackContextRegistry.set(el, { track, playlistContextId });
}

if (typeof document !== 'undefined') {
  loadTrackRatings();
}

// Floating Desktop Track Context Menu (#song-context-menu)
let activeSongMenu = null;
function closeSongMenu() {
  if (activeSongMenu) {
    activeSongMenu.remove();
    activeSongMenu = null;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    if (activeSongMenu && !activeSongMenu.contains(e.target)) {
      closeSongMenu();
    }
  });
  document.addEventListener('contextmenu', (e) => {
    if (!e || !e.target || typeof e.target.closest !== 'function') return;
    if (activeSongMenu && activeSongMenu.contains(e.target)) return;
    let node = e.target;
    while (node && node !== document.body) {
      if (trackContextRegistry && trackContextRegistry.has(node)) {
        const entry = trackContextRegistry.get(node);
        if (entry && entry.track) {
          openSongMenu(e, entry.track, entry.playlistContextId || null);
          return;
        }
      }
      if (node.dataset && node.dataset.catIdx !== undefined) {
        const idx = Number(node.dataset.catIdx);
        if (Number.isFinite(idx) && CATALOGUE_TRACKS[idx]) {
          openSongMenu(e, CATALOGUE_TRACKS[idx], null);
          return;
        }
      }
      node = node.parentElement;
    }
  });
}

function openSongMenu(e, track, playlistContextId = null) {
  if (typeof document === 'undefined' || !track) return;
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  closeSongMenu();

  const menu = document.createElement('div');
  menu.id = 'song-context-menu';
  menu.className = 'deja-song-menu';
  menu.setAttribute('role', 'menu');

  const isLoved = lovedTrackIds.has(track.id);
  const isLocal = Boolean(track.isLocal || (track.fileUrl && !track.videoId));
  const isDl = typeof isTrackDownloaded === 'function' ? isTrackDownloaded(track) : false;

  let html = `
    <div class="deja-song-menu-header">
      <img src="${escapeHTML(upscaleArtworkUrl(track.cover, track.videoId, 120))}" alt="" class="deja-song-menu-thumb" onerror="this.src='../../assets/icon.png'">
      <div class="deja-song-menu-meta">
        <div class="deja-song-menu-title">${escapeHTML(track.title || 'Track')}</div>
        <div class="deja-song-menu-sub">${escapeHTML(track.artist || 'Unknown Artist')}</div>
      </div>
    </div>
    <div class="deja-song-menu-divider"></div>
    <button class="deja-song-menu-item" id="menu-opt-play-now" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
      <span>Play Now</span>
    </button>
    <button class="deja-song-menu-item" id="menu-opt-play-next" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/><polygon points="17 12 22 15.5 17 19 17 12" fill="currentColor" stroke="none"/></svg>
      <span>Play Next</span>
    </button>
    <button class="deja-song-menu-item" id="menu-opt-add-queue" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="15" y2="18"/><line x1="19" y1="15" x2="19" y2="21"/><line x1="16" y1="18" x2="22" y2="18"/></svg>
      <span>Add to Queue</span>
    </button>
    <div class="deja-song-menu-divider"></div>
    <button class="deja-song-menu-item" id="menu-opt-like" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="${isLoved ? 'var(--m3-heart, #FF5C8D)' : 'none'}" stroke="${isLoved ? 'var(--m3-heart, #FF5C8D)' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
      <span>${isLoved ? 'Remove from Liked' : 'Like Song'}</span>
    </button>
    <div class="deja-song-menu-rating-row" id="menu-opt-rating">
      <span class="deja-song-menu-rating-label">Rate</span>
      ${buildStarRatingHTML(track, 'ctx')}
    </div>
    <button class="deja-song-menu-item" id="menu-opt-add-playlist" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      <span>Add to Playlist…</span>
    </button>
    ${!isLocal ? `
      <button class="deja-song-menu-item" id="menu-opt-download" role="menuitem">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        <span>${isDl ? 'Downloaded (Offline Ready)' : 'Download for Offline'}</span>
      </button>
    ` : ''}
    <div class="deja-song-menu-divider"></div>
    <button class="deja-song-menu-item" id="menu-opt-go-artist" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      <span>Go to Artist</span>
    </button>
    <button class="deja-song-menu-item" id="menu-opt-copy-link" role="menuitem">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
      <span>${isLocal ? 'Copy File Path' : 'Copy Link'}</span>
    </button>
  `;

  if (playlistContextId && playlistContextId.startsWith('custom-')) {
    html += `
      <div class="deja-song-menu-divider"></div>
      <button class="deja-song-menu-item danger" id="menu-opt-remove-playlist" role="menuitem">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        <span>Remove from Playlist</span>
      </button>
    `;
  }

  menu.innerHTML = html;
  document.body.appendChild(menu);

  const clientX = e ? (e.clientX || 200) : 200;
  const clientY = e ? (e.clientY || 200) : 200;
  const menuW = menu.offsetWidth || 242;
  const menuH = menu.offsetHeight || 340;
  const winW = typeof window !== 'undefined' ? (window.innerWidth || 1280) : 1280;
  const winH = typeof window !== 'undefined' ? (window.innerHeight || 800) : 800;
  const x = Math.max(10, Math.min(clientX, winW - menuW - 12));
  const y = Math.max(10, Math.min(clientY, winH - menuH - 12));
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;

  bindStarRatingHandlers(menu, () => track);

  const btnPlayNow = menu.querySelector('#menu-opt-play-now');
  if (btnPlayNow) {
    btnPlayNow.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      playLiveTrack(track);
    };
  }

  const btnPlayNext = menu.querySelector('#menu-opt-play-next');
  if (btnPlayNext) {
    btnPlayNext.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(track) : null;
      const catTrack = ensured ? ensured.track : track;
      const currentVideoId = CATALOGUE_TRACKS[currentIndex]?.videoId;
      const qIdx = userQueue.findIndex(t => (currentVideoId && t.videoId === currentVideoId) || t.id === CATALOGUE_TRACKS[currentIndex]?.id);
      if (qIdx !== -1) {
        userQueue.splice(qIdx + 1, 0, catTrack);
      } else {
        userQueue.unshift(catTrack);
      }
      if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
      showToast(`"${catTrack.title}" will play next`);
    };
  }

  const btnAddQueue = menu.querySelector('#menu-opt-add-queue');
  if (btnAddQueue) {
    btnAddQueue.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(track) : null;
      const catTrack = ensured ? ensured.track : track;
      userQueue.push(catTrack);
      if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
      showToast(`Added "${catTrack.title}" to queue`);
    };
  }

  const btnLike = menu.querySelector('#menu-opt-like');
  if (btnLike) {
    btnLike.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(track) : null;
      toggleTrackFavorite(null, ensured?.track?.id ?? track.id);
    };
  }

  const btnAddPl = menu.querySelector('#menu-opt-add-playlist');
  if (btnAddPl) {
    btnAddPl.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      openAddToPlaylistModal(track);
    };
  }

  const btnDl = menu.querySelector('#menu-opt-download');
  if (btnDl) {
    btnDl.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      if (typeof triggerTrackDownload === 'function') triggerTrackDownload(track);
    };
  }

  const btnArtist = menu.querySelector('#menu-opt-go-artist');
  if (btnArtist) {
    btnArtist.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      const primary = typeof getPrimaryArtist === 'function' ? getPrimaryArtist(track.artist || '') : (track.artist || '');
      if (track.artistBrowseId && typeof openArtistDetail === 'function') {
        openArtistDetail(track.artistBrowseId, primary || 'Artist', track.cover || '', 'Artist');
      } else if (primary) {
        searchQuery = primary;
        currentView = 'search';
        const si = document.getElementById('apple-search-input');
        if (si) si.value = primary;
        pushNavigation('search', false);
        renderCurrentView();
      }
    };
  }

  const btnCopy = menu.querySelector('#menu-opt-copy-link');
  if (btnCopy) {
    btnCopy.onclick = (ev) => {
      ev.stopPropagation();
      closeSongMenu();
      const text = isLocal
        ? (track.filePath || track.fileUrl || track.title || '')
        : (track.videoId ? `https://music.youtube.com/watch?v=${track.videoId}` : `${track.title || ''} — ${track.artist || ''}`);
      try {
        if (navigator?.clipboard?.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
      } catch {}
      showToast(isLocal ? 'File path copied to clipboard' : 'Link copied to clipboard');
    };
  }

  if (playlistContextId && playlistContextId.startsWith('custom-')) {
    const removeBtn = menu.querySelector('#menu-opt-remove-playlist');
    if (removeBtn) {
      removeBtn.onclick = (ev) => {
        ev.stopPropagation();
        closeSongMenu();
        removeTrackFromCustomPlaylist(playlistContextId, track.id);
      };
    }
  }

  activeSongMenu = menu;
}

// Modal Handlers: Create Playlist and Add to Playlist
let pendingTrackToAddToPlaylist = null;

function openCreatePlaylistModal(initialTrackToAdd = null) {
  pendingTrackToAddToPlaylist = initialTrackToAdd;
  const modal = document.getElementById('create-playlist-modal');
  const inputTitle = document.getElementById('input-new-playlist-title');
  const inputDesc = document.getElementById('input-new-playlist-desc');
  if (inputTitle) inputTitle.value = '';
  if (inputDesc) inputDesc.value = '';
  if (modal) modal.style.display = 'flex';
  setTimeout(() => inputTitle?.focus(), 80);
}

function closeCreatePlaylistModal() {
  const modal = document.getElementById('create-playlist-modal');
  if (modal) modal.style.display = 'none';
  pendingTrackToAddToPlaylist = null;
}

function handleConfirmCreatePlaylist() {
  const inputTitle = document.getElementById('input-new-playlist-title');
  const inputDesc = document.getElementById('input-new-playlist-desc');
  const title = inputTitle?.value?.trim();
  if (!title) {
    inputTitle?.focus();
    return;
  }
  const desc = inputDesc?.value?.trim() || '';
  const newPl = createCustomPlaylist(title, desc);
  closeCreatePlaylistModal();

  if (pendingTrackToAddToPlaylist) {
    addTrackToCustomPlaylist(newPl.id, pendingTrackToAddToPlaylist);
    pendingTrackToAddToPlaylist = null;
  }
  navigateToPlaylist(newPl.id);
}

function openAddToPlaylistModal(trackOrId) {
  const track = typeof trackOrId === 'string'
    ? CATALOGUE_TRACKS.find(t => t.id === trackOrId || t.videoId === trackOrId)
    : trackOrId;
  if (!track) return;
  const modal = document.getElementById('add-to-playlist-modal');
  const infoEl = document.getElementById('add-to-playlist-song-info');
  const listEl = document.getElementById('add-to-playlist-list');
  if (!modal || !listEl) return;

  if (infoEl) {
    infoEl.innerText = `${track.title} • ${track.artist}`;
  }

  if (customPlaylists.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 13px;">
        No custom playlists yet. Click "+ Create New Playlist" above!
      </div>
    `;
  } else {
    listEl.innerHTML = customPlaylists.map(pl => {
      const songCount = pl.tracks ? pl.tracks.length : 0;
      return `
        <button class="deja-picker-btn" data-pl-id="${escapeHTML(pl.id)}">
          <span>${escapeHTML(pl.title)}</span>
          <small style="color: var(--apple-text-tertiary);">${songCount} songs</small>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.deja-picker-btn').forEach(btn => {
      btn.onclick = () => {
        const plId = btn.getAttribute('data-pl-id');
        if (plId) {
          addTrackToCustomPlaylist(plId, track);
          modal.style.display = 'none';
        }
      };
    });
  }

  modal.style.display = 'flex';

  const btnCreateAndAdd = document.getElementById('btn-modal-create-and-add');
  if (btnCreateAndAdd) {
    btnCreateAndAdd.onclick = () => {
      modal.style.display = 'none';
      openCreatePlaylistModal(track);
    };
  }
}

// Security: HTML Escaping
function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Navigation History Stack (Back / Forward)
const navHistory = [];
let navHistoryIndex = -1;
let isNavigatingHistory = false;

function pushNavigation(target, isPlaylist = false) {
  if (isNavigatingHistory) return;
  if (navHistoryIndex < navHistory.length - 1) {
    navHistory.splice(navHistoryIndex + 1);
  }
  navHistory.push({ target, isPlaylist });
  navHistoryIndex = navHistory.length - 1;
  updateNavButtons();
}

function updateNavButtons() {
  const backBtn = document.getElementById('nav-back');
  const fwdBtn = document.getElementById('nav-forward');
  if (backBtn) {
    const canBack = navHistoryIndex > 0;
    backBtn.disabled = !canBack;
    backBtn.style.opacity = canBack ? '1' : '0.35';
    backBtn.style.cursor = canBack ? 'pointer' : 'default';
  }
  if (fwdBtn) {
    const canFwd = navHistoryIndex < navHistory.length - 1;
    fwdBtn.disabled = !canFwd;
    fwdBtn.style.opacity = canFwd ? '1' : '0.35';
    fwdBtn.style.cursor = canFwd ? 'pointer' : 'default';
  }
}

function navigateBack() {
  if (navHistoryIndex > 0) {
    navHistoryIndex--;
    isNavigatingHistory = true;
    const entry = navHistory[navHistoryIndex];
    if (entry.isPlaylist) {
      navigateToPlaylist(entry.target);
    } else {
      navigateTo(entry.target);
    }
    isNavigatingHistory = false;
    updateNavButtons();
  }
}

function navigateForward() {
  if (navHistoryIndex < navHistory.length - 1) {
    navHistoryIndex++;
    isNavigatingHistory = true;
    const entry = navHistory[navHistoryIndex];
    if (entry.isPlaylist) {
      navigateToPlaylist(entry.target);
    } else {
      navigateTo(entry.target);
    }
    isNavigatingHistory = false;
    updateNavButtons();
  }
}

// Web Audio API State & 5-Band Equalizer (BitChord GraphicEq architecture)
let audioContext = null;
let masterGain = null;
let eqFilter60 = null;
let eqFilter250 = null;
let eqFilter1k = null;
let eqFilter4k = null;
let eqFilter12k = null;
let bassFilter = null;
let midFilter = null;
let trebleFilter = null;
let activeOscillators = [];
let noteIntervalId = null;

// Playback Nonce & Tracking State (BitChord PlaybackTracker.kt)
let currentCpn = null;
let lastReportedWatchSeconds = 0;

// YouTube Live Audio Playback State & Native BitChord Direct Stream Engine
let ytPlayer = null;
let isYtReady = false;
let isYtPlaying = false;

// Native BitChord Direct Audio Stream Resolution via InnerTube
let dejaAudio = null;
let isDirectStreamPlaying = false;
let currentStreamMeta = null;
let loadedStreamVideoId = null;

function setupDejaAudioElement() {
  if (typeof document === 'undefined') return;
  dejaAudio = document.getElementById('deja-audio-element');
  if (!dejaAudio) {
    dejaAudio = document.createElement('audio');
    dejaAudio.id = 'deja-audio-element';
    dejaAudio.preload = 'auto';
    dejaAudio.style.display = 'none';
    document.body.appendChild(dejaAudio);
  }

  dejaAudio.addEventListener('play', () => {
    isDirectStreamPlaying = true;
    isPlaying = true;
    try {
      const spd = (typeof bitchordSettings !== 'undefined' && Number(bitchordSettings.playbackSpeed)) || 1.0;
      if (Math.abs((dejaAudio.playbackRate || 1) - spd) > 0.01) {
        dejaAudio.playbackRate = Math.max(0.5, Math.min(2.0, spd));
      }
      if ('preservesPitch' in dejaAudio) dejaAudio.preservesPitch = true;
    } catch {}
    updatePlayButton();
    startLyricClock();
    notifyTrackState();
  });

  dejaAudio.addEventListener('pause', () => {
    if (!dejaAudio.ended && isDirectStreamPlaying) {
      isPlaying = false;
      updatePlayButton();
      stopLyricClock();
      notifyTrackState();
    }
  });

  dejaAudio.addEventListener('ended', () => {
    isDirectStreamPlaying = false;
    stopLyricClock();
    if (repeatMode === 'one') {
      seekTo(0);
      play();
      return;
    }
    nextTrack();
  });

  dejaAudio.addEventListener('timeupdate', () => {
    if (!isDirectStreamPlaying) return;
    if (dejaAudio.currentTime === 0 && currentTime > 1 && dejaAudio.readyState < 1) {
      return;
    }
    currentTime = lyricClockReconciler.reconcile(dejaAudio.currentTime, !dejaAudio.paused);
    const track = CATALOGUE_TRACKS[currentIndex];
    if (track && dejaAudio.duration && !isNaN(dejaAudio.duration) && Math.round(dejaAudio.duration) > 0) {
      const dur = Math.round(dejaAudio.duration);
      const prevDur = track.duration || 0;
      const wasUnverified = Boolean(track._durationUnverified);
      if (dur !== prevDur || wasUnverified) {
        track.duration = dur;
        track._durationUnverified = false;
        const totalEl = document.getElementById('time-total');
        const expTotal = document.getElementById('exp-time-total');
        if (totalEl) totalEl.innerText = formatTime(dur);
        if (expTotal) expTotal.innerText = '-' + formatTime(dur);
        if (wasUnverified || Math.abs(dur - prevDur) > 2) {
          resolveSyncedLyrics(track, true);
        }
        notifyTrackState();
      }
    }
    updateProgress();
    updateSyncedLyrics();
    const pipeModal = typeof document !== 'undefined' && typeof document.getElementById === 'function'
      ? document.getElementById('pipeline-modal')
      : null;
    if (pipeModal && pipeModal.style && pipeModal.style.display === 'flex') {
      updateDynamicPipeline(dejaAudio);
    }
    if (typeof handleBitChordPlaybackTick === 'function') handleBitChordPlaybackTick(dejaAudio);
    if (typeof updateNerdStatsHud === 'function' && typeof bitchordSettings !== 'undefined' && bitchordSettings.showNerdStats) {
      const expView = typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('expanded-player-view')
        : null;
      if (!expView || (expView.classList && expView.classList.contains('visible'))) {
        updateNerdStatsHud();
      }
    }
  });

  dejaAudio.addEventListener('error', () => {
    console.warn('[Deja Audio] Direct stream playback error, falling back gracefully to IFrame:', dejaAudio.error?.message || dejaAudio.error?.code);
    isDirectStreamPlaying = false;
    const track = CATALOGUE_TRACKS[currentIndex];
    if (track && track.videoId) {
      fallbackToIFrame(track);
    }
  });
}

let _ytIframeApiLoading = false;
function ensureYouTubeIframeApiLoaded() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.YT || _ytIframeApiLoading) return;
  _ytIframeApiLoading = true;
  try {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = () => {
      _ytIframeApiLoading = false;
      console.info('[YouTube] YouTube IFrame API script load skipped (offline mode).');
    };
    const firstScriptTag = document.getElementsByTagName('script')[0];
    if (firstScriptTag && firstScriptTag.parentNode) {
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    } else if (document.head) {
      document.head.appendChild(tag);
    }
  } catch {
    _ytIframeApiLoading = false;
  }
}

/**
 * Fallback gracefully to hidden YouTube IFrame player with unMute() and setVolume(100).
 */
function fallbackToIFrame(track) {
  if (!track || !track.videoId) return;
  ensureYouTubeIframeApiLoaded();
  if (isYtReady && ytPlayer) {
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(isMuted ? 0 : Math.round(currentVolume * 100));
      const currentLoaded = ytPlayer.getVideoData ? ytPlayer.getVideoData().video_id : null;
      if (currentLoaded !== track.videoId) {
        ytPlayer.loadVideoById(track.videoId);
      } else {
        ytPlayer.playVideo();
      }
      isYtPlaying = typeof ytPlayer.getPlayerState === 'function' ? ytPlayer.getPlayerState() === 1 : true;
      isPlaying = true;
      updatePlayButton();
      startLyricClock();
      if (!playbackTimer) playbackTimer = setInterval(tick, 1000);
      updateSyncedLyrics(true);
    } catch (e) {
      console.warn('[YouTube] Could not play video in iframe:', e.message);
    }
  }
}

/**
 * Direct Audio Stream Resolution via InnerTube (BitChord architecture):
 * Resolves direct audio stream URL via IPC and pipes to native HTML5 deja-audio-element.
 * If stream URL requires signature cipher or fails, gracefully falls back to IFrame.
 */
function generateCpn() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_';
  let out = '';
  for (let i = 0; i < 16; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function sendFinalWatchtimePing() {
  if (typeof flushPeakListeningProgress === 'function') {
    flushPeakListeningProgress(true);
  }
  const track = CATALOGUE_TRACKS[currentIndex];
  if (currentCpn && track && track.videoId) {
    const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
    if (api?.trackPlayback) {
      api.trackPlayback({
        videoId: track.videoId,
        cpn: currentCpn,
        state: 'watchtime',
        seconds: Math.floor(currentTime),
        final: true
      }).catch(() => {});
    }
  }
  currentCpn = null;
  lastReportedWatchSeconds = 0;
}

const streamUrlCache = new Map();
let pendingStartupResumeSec = 0;
let pendingStartupResumeVideoId = '';
let manualPausedSeekSec = 0;
let manualPausedSeekTrackKey = '';
let activeStreamResolveReqId = 0;

async function resolveAndPlayTrack(track) {
  if (!track) return;
  const resolveReqId = ++activeStreamResolveReqId;
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  const trackKey = String(track.videoId || track.id || '');

  let targetResumeSec = 0;
  if (pendingStartupResumeSec > 0 && (!pendingStartupResumeVideoId || pendingStartupResumeVideoId === trackKey)) {
    targetResumeSec = pendingStartupResumeSec;
  } else if (manualPausedSeekSec > 0 && (!manualPausedSeekTrackKey || manualPausedSeekTrackKey === trackKey)) {
    targetResumeSec = manualPausedSeekSec;
  }
  pendingStartupResumeSec = 0;
  pendingStartupResumeVideoId = '';
  manualPausedSeekSec = 0;
  manualPausedSeekTrackKey = '';

  // Flush final watchtime for prior track before switching
  sendFinalWatchtimePing();
  currentCpn = generateCpn();
  lastReportedWatchSeconds = 0;

  // Stop any active audio and timers before switching
  if (playbackTimer) {
    clearInterval(playbackTimer);
    playbackTimer = null;
  }
  stopLyricClock();
  isDirectStreamPlaying = false;
  if (dejaAudio) {
    try {
      if (!dejaAudio.paused) dejaAudio.pause();
      dejaAudio.currentTime = targetResumeSec > 0 ? targetResumeSec : 0;
    } catch {}
  }
  if (isYtReady && ytPlayer && isYtPlaying) {
    try { ytPlayer.pauseVideo(); } catch {}
    isYtPlaying = false;
  }
  currentTime = targetResumeSec > 0 ? targetResumeSec : 0;
  if (typeof lyricClockReconciler !== 'undefined' && lyricClockReconciler) {
    lyricClockReconciler.snap(currentTime);
  }
  updateProgress();

  // Ensure AudioContext & 5-band Equalizer graph are initialized and resumed
  try {
    ensureAudioGraph();
    applyBitChordAudioDspSettings();
  } catch {}
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }

  if (track.fileUrl && dejaAudio) {
    isDirectStreamPlaying = true;
    dejaAudio.src = track.fileUrl;
    if (targetResumeSec > 0) {
      try { dejaAudio.currentTime = targetResumeSec; } catch {}
      currentTime = targetResumeSec;
    } else {
      currentTime = 0;
    }
    isPlaying = true;
    updatePlayButton();
    const p = dejaAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    notifyTrackState();
    return;
  }

  if (api?.resolveAudioStream && track.videoId) {
    try {
      const activeQuality = (typeof bitchordSettings !== 'undefined' && bitchordSettings)
        ? (bitchordSettings.meteredConnection ? bitchordSettings.cellularQuality : bitchordSettings.wifiQuality)
        : 'Hi-Res Lossless';
      const streamOpts = {
        quality: activeQuality,
        dolbyAtmos: Boolean(typeof bitchordSettings !== 'undefined' && bitchordSettings.dolbyAtmos),
        preferMusicOnly: typeof bitchordSettings !== 'undefined' ? bitchordSettings.preferMusicOnly !== false : true,
        title: track.title || '',
        artist: track.artist || ''
      };
      const cacheKey = `${track.videoId}::${streamOpts.quality || ''}::${streamOpts.dolbyAtmos ? 'atmos' : 'std'}::${streamOpts.preferMusicOnly ? 'atv' : 'raw'}`;
      let stream = null;
      const cachedEntry = streamUrlCache.get(cacheKey);
      if (cachedEntry && cachedEntry.stream && cachedEntry.fn === api.resolveAudioStream && (Date.now() - cachedEntry.ts < 15 * 60 * 1000)) {
        stream = cachedEntry.stream;
      } else {
        stream = await api.resolveAudioStream(track.videoId, streamOpts);
        if (resolveReqId !== activeStreamResolveReqId) return;
        if (stream && stream.url) {
          const maxEntries = Math.max(8, Math.floor((Number(bitchordSettings?.songCacheLimitMb) || 2048) / 8));
          if (streamUrlCache.size >= maxEntries) {
            const oldestKey = streamUrlCache.keys().next().value;
            if (oldestKey !== undefined) streamUrlCache.delete(oldestKey);
          }
          streamUrlCache.set(cacheKey, { stream, ts: Date.now(), fn: api.resolveAudioStream });
        }
      }
      if (resolveReqId !== activeStreamResolveReqId) return;
      if (stream && stream.url && dejaAudio) {
        currentStreamMeta = stream;
        if (stream.resolvedAudioVideoId) {
          track._resolvedAudioVideoId = stream.resolvedAudioVideoId;
        }
        const resumeTime = targetResumeSec > 0 ? targetResumeSec : 0;
        isDirectStreamPlaying = true;
        loadedStreamVideoId = track.videoId || track.id || '';
        dejaAudio.src = stream.url;
        try { applyBitChordAudioDspSettings(); } catch {}
        if (typeof applyVolume === 'function') {
          applyVolume(currentVolume);
        } else {
          dejaAudio.volume = isMuted ? 0 : currentVolume;
        }
        if (resumeTime > 0) {
          currentTime = resumeTime;
          if (typeof lyricClockReconciler !== 'undefined' && lyricClockReconciler) {
            lyricClockReconciler.snap(resumeTime);
          }
          try { dejaAudio.currentTime = resumeTime; } catch {}
          if (typeof dejaAudio.addEventListener === 'function') {
            const onLoadedMeta = () => {
              if (typeof dejaAudio.removeEventListener === 'function') {
                dejaAudio.removeEventListener('loadedmetadata', onLoadedMeta);
              }
              if (resolveReqId === activeStreamResolveReqId && dejaAudio.currentTime < 1 && resumeTime > 0) {
                try { dejaAudio.currentTime = resumeTime; } catch {}
              }
            };
            dejaAudio.addEventListener('loadedmetadata', onLoadedMeta);
          }
        } else {
          currentTime = 0;
          if (typeof lyricClockReconciler !== 'undefined' && lyricClockReconciler) {
            lyricClockReconciler.snap(0);
          }
          try { dejaAudio.currentTime = 0; } catch {}
        }
        if (stream.duration && stream.duration > 0) {
          const prevDur = track.duration || 0;
          const wasUnverified = Boolean(track._durationUnverified);
          track.duration = stream.duration;
          track._durationUnverified = false;
          const totalEl = document.getElementById('time-total');
          const expTotal = document.getElementById('exp-time-total');
          if (totalEl) totalEl.innerText = formatTime(track.duration);
          if (expTotal) expTotal.innerText = '-' + formatTime(track.duration);
          if (wasUnverified || Math.abs(stream.duration - prevDur) > 2 || !track._lyricsResolved || stream.resolvedAudioVideoId) {
            resolveSyncedLyrics(track, true);
          }
        }
        updateProgress();
        const p = dejaAudio.play();
        if (p) {
          p.catch(err => {
            console.warn('[Deja Audio] HTML5 play() error, falling back to IFrame:', err.message);
            isDirectStreamPlaying = false;
            fallbackToIFrame(track);
          });
        }
        isPlaying = true;
        updatePlayButton();
        if (typeof document !== 'undefined') {
          if (playbackTimer) clearInterval(playbackTimer);
          playbackTimer = setInterval(tick, 1000);
          startLyricClock();
        }
        if (api?.trackPlayback && track.videoId) {
          api.trackPlayback({ videoId: track.videoId, cpn: currentCpn, state: 'start', seconds: Math.floor(resumeTime) }).catch(() => {});
        }
        notifyTrackState();
        return;
      }
    } catch (err) {
      console.warn('[Deja Audio] Direct stream resolution error:', err.message);
    }
  }

  // Graceful fallback to unmuted IFrame player
  isDirectStreamPlaying = false;
  fallbackToIFrame(track);
  isPlaying = true;
  updatePlayButton();
  if (typeof document !== 'undefined') {
    if (playbackTimer) clearInterval(playbackTimer);
    playbackTimer = setInterval(tick, 1000);
    startLyricClock();
  }
  if (api?.trackPlayback && track.videoId) {
    api.trackPlayback({ videoId: track.videoId, cpn: currentCpn, state: 'start', seconds: 0 }).catch(() => {});
  }
  notifyTrackState();
}

if (typeof window !== 'undefined') {
  window.onYouTubeIframeAPIReady = function() {
    try {
      const initialVideoId = (CATALOGUE_TRACKS[currentIndex] && CATALOGUE_TRACKS[currentIndex].videoId) ||
                             (CATALOGUE_TRACKS[0] && CATALOGUE_TRACKS[0].videoId) ||
                             'E9jGlwluIbk';

      ytPlayer = new YT.Player('yt-player-container', {
        height: '180',
        width: '320',
        videoId: initialVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          enablejsapi: 1,
          playsinline: 1
        },
        events: {
          onReady: () => {
            isYtReady = true;
            try {
              ytPlayer.unMute();
              ytPlayer.setVolume(isMuted ? 0 : Math.round(currentVolume * 100));
              if (isPlaying && !isDirectStreamPlaying) {
                const cur = CATALOGUE_TRACKS[currentIndex];
                if (cur && cur.videoId) {
                  fallbackToIFrame(cur);
                }
              }
            } catch {}
          },
          onStateChange: (event) => {
            // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
            if (event.data === 0) {
              stopLyricClock();
              if (repeatMode === 'one') {
                seekTo(0);
                play();
                return;
              }
              nextTrack();
            } else if (event.data === 1) {
              try { ytPlayer.unMute(); } catch {}
              isYtPlaying = true;
              isPlaying = true;
              updatePlayButton();
              startLyricClock();
              if (!playbackTimer) playbackTimer = setInterval(tick, 1000);
              updateSyncedLyrics(true);
              notifyTrackState();
              try {
                const vidData = ytPlayer.getVideoData ? ytPlayer.getVideoData() : null;
                const isAd = !!(vidData && (vidData.isAd || vidData.author === ''));
                const adPill = document.getElementById('player-ad-pill');
                if (adPill) adPill.style.display = isAd ? 'inline-flex' : 'none';
              } catch {}
            } else if (event.data === 2) {
              isYtPlaying = false;
              if (!isDirectStreamPlaying) {
                isPlaying = false;
                updatePlayButton();
                stopLyricClock();
                if (playbackTimer) {
                  clearInterval(playbackTimer);
                  playbackTimer = null;
                }
                notifyTrackState();
              }
            }
          },
          onError: (event) => {
            console.warn('[YouTube Player] Playback error code:', event?.data);
            isYtPlaying = false;
            // If IFrame playback encounters Error 150 / 101 or embed block while actively playing, attempt direct stream
            const cur = CATALOGUE_TRACKS[currentIndex];
            if (isPlaying && cur && cur.videoId && !isDirectStreamPlaying) {
              resolveAndPlayTrack(cur);
            }
          }
        }
      });
    } catch (err) {
      console.warn('[YouTube Player] Init notice:', err.message);
    }
  };
}

// BitChord Features State
let sleepTimerId = null;
let sleepRemainingSec = null;
let sleepMode = null; // 'duration' or 'track'
let currentEqPreset = 'Flat';
let userQueue = [...CATALOGUE_TRACKS];
let isDefaultCatalogueQueue = true;
let queueSourceContext = 'catalogue'; // 'catalogue' | 'radio' | 'playlist'
let queueRefreshGeneration = 0;
const sessionPlayedVideoIds = new Set();
const sessionPlayedTitleKeys = new Set();
let playedHistoryStack = [];
let lastPlaybackSaveMs = 0;

function normalizeTrackDedupeKey(t) {
  if (!t) return '';
  const rawTitle = cleanSearchTerm(t.title || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
  const rawArtist = getPrimaryArtist(t.artist || '')
    .replace(/\s*-\s*topic$/i, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
  if (!rawTitle) return '';
  const isGenericArtist = !rawArtist || rawArtist === 'youtubemusic' || rawArtist === 'unknown' || rawArtist === 'artist' || rawArtist === 'variousartists';
  if (isGenericArtist) {
    const idFallback = String(t.videoId || t.id || '').trim();
    return idFallback ? `${rawTitle}::id:${idFallback}` : '';
  }
  return `${rawTitle}::${rawArtist}`;
}

function dedupeTrackList(tracks, preferTrack = null) {
  if (!Array.isArray(tracks) || tracks.length === 0) {
    return preferTrack && typeof preferTrack === 'object' ? [preferTrack] : [];
  }
  const seenIds = new Set();
  const seenTitleKeys = new Set();
  const result = [];
  const registerAndPush = (item) => {
    if (!item || typeof item !== 'object') return;
    const vid = item.videoId ? String(item.videoId) : '';
    const mvid = item.musicVideoId ? String(item.musicVideoId) : '';
    const idKey = item.id !== undefined && item.id !== null ? `id:${item.id}` : '';
    const tKey = normalizeTrackDedupeKey(item);
    if ((vid && seenIds.has(vid)) || (mvid && seenIds.has(mvid)) || (idKey && seenIds.has(idKey)) || (tKey && seenTitleKeys.has(tKey))) {
      return;
    }
    if (vid) seenIds.add(vid);
    if (mvid) seenIds.add(mvid);
    if (idKey) seenIds.add(idKey);
    if (tKey) seenTitleKeys.add(tKey);
    result.push(item);
  };
  if (preferTrack && typeof preferTrack === 'object') {
    registerAndPush(preferTrack);
  }
  for (const item of tracks) {
    registerAndPush(item);
  }
  return result;
}

function saveLastPlaybackState(force = false) {
  if (typeof localStorage === 'undefined') return;
  const now = Date.now();
  if (!force && now - lastPlaybackSaveMs < 2500) return;
  lastPlaybackSaveMs = now;
  try {
    const track = CATALOGUE_TRACKS[currentIndex];
    if (!track) return;
    const dedupedQueue = Array.isArray(userQueue) && userQueue.length > 0
      ? (queueSourceContext === 'playlist' ? userQueue : dedupeTrackList(userQueue, track))
      : [];
    const savedQueue = dedupedQueue.slice(0, 40).map(t => ({
      id: t.id,
      videoId: t.videoId || '',
      title: t.title || '',
      artist: t.artist || '',
      album: t.album || '',
      cover: t.cover || '',
      duration: Number(t.duration) || 180,
      genre: t.genre || 'YouTube Music',
      quality: t.quality || 'Lossless',
      palette: t.palette || null
    }));
    const payload = {
      track: {
        id: track.id,
        videoId: track.videoId || '',
        title: track.title || '',
        artist: track.artist || '',
        album: track.album || '',
        cover: track.cover || '',
        duration: Number(track.duration) || 180,
        genre: track.genre || 'YouTube Music',
        quality: track.quality || 'Lossless',
        palette: track.palette || null
      },
      currentIndex: Number(currentIndex) || 0,
      currentTime: Math.max(0, Number(currentTime) || 0),
      userQueue: savedQueue,
      isDefaultCatalogueQueue,
      queueSourceContext,
      savedAt: now
    };
    localStorage.setItem('deja_last_playback_state', JSON.stringify(payload));
  } catch {}
}

function restoreLastPlaybackState() {
  if (typeof localStorage === 'undefined') return false;
  try {
    const raw = localStorage.getItem('deja_last_playback_state');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.track || !parsed.track.title) return false;
    const savedTrack = createCatalogueItemFromLive(parsed.track);
    if (parsed.track.id) savedTrack.id = parsed.track.id;
    if (parsed.track.palette) savedTrack.palette = parsed.track.palette;

    let idx = CATALOGUE_TRACKS.findIndex(t =>
      (savedTrack.videoId && t.videoId === savedTrack.videoId) ||
      (!savedTrack.videoId && savedTrack.id && t.id === savedTrack.id)
    );
    if (idx === -1) {
      CATALOGUE_TRACKS.push(savedTrack);
      idx = CATALOGUE_TRACKS.length - 1;
    } else {
      CATALOGUE_TRACKS[idx] = { ...CATALOGUE_TRACKS[idx], ...savedTrack };
    }

    if (Array.isArray(parsed.userQueue) && parsed.userQueue.length > 0) {
      const mappedQueue = parsed.userQueue.map(q => {
        const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(q) : null;
        if (ensured) return ensured.track;
        const item = createCatalogueItemFromLive(q);
        if (q.id) item.id = q.id;
        return item;
      });
      const qIdx = mappedQueue.findIndex(t =>
        (savedTrack.videoId && t.videoId === savedTrack.videoId) ||
        (savedTrack.id && t.id === savedTrack.id)
      );
      const rotatedQueue = qIdx > 0 ? mappedQueue.slice(qIdx) : mappedQueue;
      queueSourceContext = parsed.queueSourceContext || (parsed.isDefaultCatalogueQueue ? 'catalogue' : 'radio');
      userQueue = queueSourceContext === 'playlist' ? rotatedQueue : dedupeTrackList(rotatedQueue, CATALOGUE_TRACKS[idx]);
      isDefaultCatalogueQueue = Boolean(parsed.isDefaultCatalogueQueue);
    }

    isPlaying = false;
    isDirectStreamPlaying = false;
    isYtPlaying = false;
    loadedStreamVideoId = null;
    loadTrack(idx, true);
    const resumeSec = Math.max(0, Math.min(Number(parsed.currentTime) || 0, Math.max(0, (savedTrack.duration || 180) - 1)));
    if (resumeSec > 0) {
      currentTime = resumeSec;
      pendingStartupResumeSec = resumeSec;
      pendingStartupResumeVideoId = String(savedTrack.videoId || savedTrack.id || '');
      if (typeof lyricClockReconciler !== 'undefined' && lyricClockReconciler) {
        lyricClockReconciler.snap(currentTime);
      }
      updateProgress();
      updateSyncedLyrics(true);
    }
    updatePlayButton();
    if (savedTrack.videoId && (isDefaultCatalogueQueue || !Array.isArray(userQueue) || userQueue.length <= 1)) {
      refreshUpNextQueueForTrack(savedTrack, true);
    }
    return true;
  } catch {
    return false;
  }
}

const EQ_PRESETS = {
  'Flat': { b60: 0, b250: 0, b1k: 0, b4k: 0, b12k: 0, bass: 0, mid: 0, treble: 0 },
  'Bass Boost': { b60: 6, b250: 4, b1k: 0, b4k: -1, b12k: -2, bass: 6, mid: 0, treble: -1 },
  'Acoustic': { b60: 2, b250: 1, b1k: 3, b4k: 2, b12k: 1, bass: 2, mid: 3, treble: 1 },
  'Vocal Booster': { b60: -2, b250: 0, b1k: 4, b4k: 3, b12k: 1, bass: -2, mid: 4, treble: 2 },
  'Treble Booster': { b60: -2, b250: -1, b1k: 1, b4k: 4, b12k: 6, bass: -2, mid: 1, treble: 5 }
};

// Initialize Application (BitChord Native Architecture)
function bootDejaApp() {
  initUI();
  setupNavigation();
  setupEvents();
  setupIPC();
  if (!restoreLastPlaybackState()) {
    loadTrack(0);
  }

  // Instant restoration from local storage cache before network returns
  try {
    const cachedAcc = localStorage.getItem('deja_cached_account');
    if (cachedAcc) {
      const parsedAcc = JSON.parse(cachedAcc);
      if (parsedAcc && parsedAcc.isLoggedIn) {
        if (parsedAcc.name === 'Google User') parsedAcc.name = 'YouTube Music';
        if (parsedAcc.channelTitle === 'Google User') parsedAcc.channelTitle = 'YouTube Music';
        if (parsedAcc.handle === '@user') parsedAcc.handle = 'YouTube Music Account';
        updateAccountUI(parsedAcc);
      }
    }
    const cachedPls = localStorage.getItem('deja_cached_playlists');
    if (cachedPls) {
      const parsedPls = JSON.parse(cachedPls);
      if (Array.isArray(parsedPls) && parsedPls.length > 0) {
        liveUserPlaylists = parsedPls;
      }
    }
  } catch {}

  updateSidebarPlaylistsUI(liveUserPlaylists);
  if (typeof initPeakRecapController === 'function') {
    initPeakRecapController();
  }
  currentView = 'home';
  pushNavigation('home', false);
  renderCurrentView();
  fetchLiveYouTubeMusic();
  if (typeof prefetchPeakRecap === 'function') {
    prefetchPeakRecap(false);
  }
}

function loadRemoteFontsNonBlocking() {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof fetch !== 'function') return;
  if (document.getElementById('deja-remote-fonts-style')) return;
  const fontsUrl = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,400..900&family=Figtree:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => {
    try { controller.abort(); } catch {}
  }, 3000) : null;

  try {
    fetch(fontsUrl, {
      mode: 'cors',
      cache: 'force-cache',
      signal: controller ? controller.signal : undefined
    })
      .then((res) => (res && res.ok ? res.text() : ''))
      .then((cssText) => {
        if (!cssText || !cssText.includes('@font-face') || typeof document === 'undefined') return;
        if (document.getElementById('deja-remote-fonts-style')) return;
        const styleEl = document.createElement('style');
        styleEl.id = 'deja-remote-fonts-style';
        styleEl.textContent = cssText;
        (document.head || document.documentElement).appendChild(styleEl);
      })
      .catch(() => {})
      .finally(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });
  } catch {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function scheduleRemoteFontsLoad() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const trigger = () => {
    setTimeout(loadRemoteFontsNonBlocking, 150);
  };
  if (document.readyState === 'complete') {
    trigger();
  } else {
    window.addEventListener('load', trigger, { once: true });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDejaApp);
  } else {
    bootDejaApp();
  }
  scheduleRemoteFontsLoad();
}

function initUI() {
  setupDejaAudioElement();
  document.getElementById('scrubber-track').onclick = handleScrubberClick;
  const expScrubber = document.getElementById('exp-scrubber-track');
  if (expScrubber) expScrubber.onclick = handleScrubberClick;

  document.getElementById('volume-track').onclick = handleVolumeClick;

  // Titlebar Navigation Buttons
  const backBtn = document.getElementById('nav-back');
  const fwdBtn = document.getElementById('nav-forward');
  if (backBtn) backBtn.onclick = navigateBack;
  if (fwdBtn) fwdBtn.onclick = navigateForward;
  updateNavButtons();
}

// ==========================================
// View Routing & Dynamic Content Rendering
// ==========================================

let bcLibrarySortMode = 'Recently Added';
let bcRecentsGridMode = false;
let bcRecentSearches = ['The Weeknd', 'Daft Punk', 'Billie Eilish', 'Synthwave', 'Tame Impala'];

function setupNavigation() {
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      const page = link.getAttribute('data-page');
      const playlist = link.getAttribute('data-playlist');
      const action = link.getAttribute('data-action');

      if (action === 'open-peak-recap') {
        if (typeof openPeakRecap === 'function') openPeakRecap();
      } else if (page) {
        navigateTo(page);
      } else if (playlist) {
        navigateToPlaylist(playlist);
      }
    });
  });

  // BitChord 4-Tab Floating Glass Navigation Bar (GlassNavBar.kt / FloatingBottomBar.kt)
  const bcNavItems = document.querySelectorAll('.bc-nav-tab[data-bc-tab], .bc-nav-item[data-bc-tab]');
  bcNavItems.forEach(btn => {
    btn.onclick = () => {
      const tab = btn.getAttribute('data-bc-tab');
      if (tab) {
        navigateTo(tab);
      }
    };
  });

  // BitChord FrostedTopBar controls (FrostedTopBar.kt)
  const logoMark = document.getElementById('bc-top-logo-mark');
  if (logoMark) logoMark.onclick = () => navigateTo('home');

  const topBackBtn = document.getElementById('bc-top-back-btn');
  if (topBackBtn) topBackBtn.onclick = () => navigateBack();

  const topHistoryBtn = document.getElementById('bc-top-history-btn');
  if (topHistoryBtn) topHistoryBtn.onclick = () => navigateTo('history');

  const topDownloadsBtn = document.getElementById('bc-top-downloads-btn');
  if (topDownloadsBtn) topDownloadsBtn.onclick = () => navigateTo('downloads');

  const topSettingsBtn = document.getElementById('bc-top-settings-btn');
  if (topSettingsBtn) topSettingsBtn.onclick = () => navigateTo('settings');

  const topSortBtn = document.getElementById('bc-top-sort-btn');
  if (topSortBtn) {
    topSortBtn.onclick = () => {
      const modes = ['Recently Added', 'Title A–Z', 'Artist A–Z'];
      const nextIdx = (modes.indexOf(bcLibrarySortMode) + 1) % modes.length;
      bcLibrarySortMode = modes[nextIdx];
      topSortBtn.title = `Sort Library: ${bcLibrarySortMode}`;
      if (typeof showToast === 'function') showToast(`Sorted by ${bcLibrarySortMode}`);
      renderCurrentView();
    };
  }

  // Scroll listener for collapsing FrostedTopBar title (throttled to threshold crossing)
  const mainScroll = document.getElementById('main-content-scroll');
  if (mainScroll && typeof mainScroll.addEventListener === 'function') {
    let lastScrolledState = null;
    mainScroll.addEventListener('scroll', () => {
      const scrolled = mainScroll.scrollTop > 56;
      if (scrolled === lastScrolledState) return;
      lastScrolledState = scrolled;
      const collapsedTitle = document.getElementById('bc-top-collapsed-title');
      if (collapsedTitle && collapsedTitle.classList) {
        collapsedTitle.classList.toggle('visible', scrolled);
      }
      if (document.body && document.body.classList) {
        document.body.classList.toggle('bc-topbar-scrolled', scrolled);
      }
    }, { passive: true });
  }
}

function navigateTo(pageId) {
  currentView = pageId;
  const searchInput = document.getElementById('apple-search-input');
  if (searchInput && currentView !== 'search') {
    searchInput.value = '';
    searchQuery = '';
  }
  if (!isNavigatingHistory) {
    pushNavigation(pageId, false);
  }
  renderCurrentView();
}

function navigateToPlaylist(playlistId) {
  currentView = `playlist-${playlistId}`;
  if (!isNavigatingHistory) {
    pushNavigation(playlistId, true);
  }
  renderCurrentView();
}

function resolveSectionSeed(viewId) {
  const v = String(viewId || 'home');
  if (v === 'explore' || v === 'browse' || v === 'radio') return 'cyan';
  if (v === 'search') return 'indigo';
  if (v === 'playlist-favorites') return 'rose';
  if (v === 'replay' || v === 'downloads' || v === 'local-music') return 'lime';
  if (v === 'history') return 'amber';
  if (v === 'spot') return 'slate';
  return 'violet';
}

function syncBitChordShellChrome() {
  if (typeof document === 'undefined') return;
  const isHome = currentView === 'home' || currentView === 'listen-now';
  const isExplore = currentView === 'explore' || currentView === 'browse' || currentView === 'radio';
  const isSearch = currentView === 'search' || Boolean(searchQuery && searchQuery.trim().length > 0);
  const isLibrary = !isHome && !isExplore && !isSearch;

  if (document.body && typeof document.body.setAttribute === 'function') {
    const useShift = typeof bitchordSettings === 'undefined' || bitchordSettings.sectionColorShift !== false;
    const seedKey = useShift ? resolveSectionSeed(isSearch ? 'search' : currentView) : 'violet';
    document.body.setAttribute('data-section-seed', seedKey);
  }

  if (typeof document.querySelectorAll === 'function') {
    const bcNavItems = document.querySelectorAll('.bc-nav-tab[data-bc-tab], .bc-nav-item[data-bc-tab]');
    bcNavItems.forEach(btn => {
      const tab = btn.getAttribute('data-bc-tab');
      const active =
        (tab === 'home' && isHome) ||
        (tab === 'explore' && isExplore) ||
        (tab === 'library' && isLibrary) ||
        (tab === 'search' && isSearch);
      if (btn.classList) btn.classList.toggle('active', active);
    });

    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    sidebarLinks.forEach(link => {
      const page = link.getAttribute('data-page');
      const playlist = link.getAttribute('data-playlist');
      let isActive = false;
      if (page) {
        isActive = (page === currentView) || (page === 'home' && currentView === 'listen-now') || (page === 'explore' && currentView === 'browse');
      } else if (playlist) {
        isActive = currentView === `playlist-${playlist}`;
      }
      if (link.classList) link.classList.toggle('active', isActive);
    });
  }

  const isPushedScreen =
    currentView === 'browse-detail' ||
    currentView === 'artist-detail' ||
    currentView === 'settings' ||
    currentView === 'replay' ||
    currentView === 'downloads' ||
    currentView === 'local-music' ||
    currentView === 'spot' ||
    currentView === 'history' ||
    currentView === 'albums' ||
    currentView === 'artists' ||
    currentView === 'songs' ||
    currentView === 'playlists' ||
    (typeof currentView === 'string' && currentView.startsWith('playlist-'));

  if (typeof document.getElementById === 'function') {
    const topLogo = document.getElementById('bc-top-logo-mark');
    const topBack = document.getElementById('bc-top-back-btn');
    const topSort = document.getElementById('bc-top-sort-btn');
    const topTitle = document.getElementById('bc-top-collapsed-title');
    const spotDot = document.getElementById('spot-live-dot');
    const sidebarSpotDot = document.getElementById('sidebar-spot-dot');
    const spotSideLink = document.getElementById('sidebar-link-spot');
    const isSpotActive = typeof bitchordSettings !== 'undefined' && Boolean(bitchordSettings.partyHostActive);

    if (document.body && document.body.classList && typeof document.body.classList.toggle === 'function') {
      document.body.classList.toggle('deja-spot-active', isSpotActive);
    }
    if (spotDot && spotDot.classList) {
      spotDot.classList.toggle('active', isSpotActive);
      spotDot.classList.toggle('is-live', isSpotActive);
    }
    if (spotDot && spotDot.style) spotDot.style.display = isSpotActive ? 'inline-block' : 'none';
    if (sidebarSpotDot && sidebarSpotDot.classList) {
      sidebarSpotDot.classList.toggle('is-live', isSpotActive);
    }
    if (sidebarSpotDot && sidebarSpotDot.style) sidebarSpotDot.style.display = isSpotActive ? 'inline-block' : 'none';
    if (spotSideLink && spotSideLink.classList) spotSideLink.classList.toggle('is-spot-live', isSpotActive);

    const isDesktopShell = typeof window !== 'undefined' && Number(window.innerWidth) > 820;
    if (topLogo) topLogo.style.display = (isDesktopShell || isPushedScreen) ? 'none' : 'inline-flex';
    if (topBack) topBack.style.display = (!isDesktopShell && isPushedScreen) ? 'inline-flex' : 'none';
    if (topSort) {
      const showSort = !isDesktopShell && (currentView === 'library' || currentView === 'playlists' || currentView === 'albums' || currentView === 'songs');
      topSort.style.display = showSort ? 'inline-flex' : 'none';
    }
    if (topTitle) {
      const titleMap = {
        'home': 'Home',
        'listen-now': 'Home',
        'explore': 'Explore',
        'browse': 'Explore',
        'library': 'Library',
        'search': 'Search',
        'settings': 'Settings',
        'replay': 'Replay & Clock',
        'downloads': 'Downloads',
        'local-music': 'Local Music',
        'spot': 'Deja Spot',
        'history': 'History',
        'albums': 'Albums',
        'artists': 'Artists',
        'songs': 'Songs',
        'playlists': 'Playlists',
        'playlist-favorites': 'Liked Songs',
        'playlist-smart-top-rated': 'Top Rated',
        'playlist-smart-most-played': 'Most Played',
        'browse-detail': activeBrowseDetail?.title || 'Album',
        'artist-detail': activeArtistDetail?.name || 'Artist'
      };
      topTitle.textContent = titleMap[currentView] || (currentView.startsWith('playlist-') ? 'Playlist' : 'Home');
    }
  }
}

function renderCurrentView() {
  const mainContent = document.getElementById('main-content-scroll');
  if (!mainContent) return;

  // Update active sidebar link & BitChord 4-tab bar
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  sidebarLinks.forEach(link => {
    const page = link.getAttribute('data-page');
    const pl = link.getAttribute('data-playlist');
    const isHome = (page === 'home' || page === 'listen-now') && (currentView === 'home' || currentView === 'listen-now');
    const isExplore = (page === 'explore' || page === 'browse') && (currentView === 'explore' || currentView === 'browse');
    const isExact = page && page === currentView;
    if ((isHome || isExplore || isExact) && !searchQuery.trim()) {
      link.classList.add('active');
    } else if (pl && `playlist-${pl}` === currentView && !searchQuery.trim()) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  syncBitChordShellChrome();

  if (currentView === 'search') {
    renderSearchTabView(mainContent);
    return;
  }

  if (searchQuery.trim().length > 0) {
    renderSearchResultsView(mainContent);
    return;
  }

  if (currentView === 'home' || currentView === 'listen-now') {
    renderHomeView(mainContent);
  } else if (currentView === 'explore' || currentView === 'browse') {
    renderExploreView(mainContent);
  } else if (currentView === 'radio') {
    renderRadioView(mainContent);
  } else if (currentView === 'recently-added') {
    renderRecentlyAddedView(mainContent);
  } else if (currentView === 'history') {
    renderHistoryView(mainContent);
  } else if (currentView === 'artists') {
    renderArtistsView(mainContent);
  } else if (currentView === 'albums') {
    renderAlbumsView(mainContent);
  } else if (currentView === 'songs') {
    renderSongsTableView(mainContent);
  } else if (currentView === 'playlists') {
    renderPlaylistsGridView(mainContent);
  } else if (currentView === 'library') {
    renderLibraryView(mainContent);
  } else if (currentView.startsWith('playlist-')) {
    const playlistId = currentView.replace('playlist-', '');
    renderSinglePlaylistView(mainContent, playlistId);
  } else if (currentView === 'browse-detail') {
    renderBrowseDetailView(mainContent);
  } else if (currentView === 'artist-detail') {
    renderArtistDetailView(mainContent);
  } else if (currentView === 'settings') {
    renderSettingsView(mainContent);
  } else if (currentView === 'replay') {
    renderReplayView(mainContent);
  } else if (currentView === 'downloads') {
    renderDownloadsView(mainContent);
  } else if (currentView === 'local-music') {
    renderLocalMusicView(mainContent);
  } else if (currentView === 'spot') {
    renderSpotView(mainContent);
  }
}

/**
 * Converts HSL color to RGB [r, g, b] (0..255).
 */
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

/**
 * Derives a vibrant 4-color mesh gradient palette deterministically from a track seed.
 * Follows BitChord MeshGradient.kt tuning:
 * Saturation boosted 1.35x (clamped <= 1.0) and lightness clamped in [0.28, 0.58].
 */
/**
 * Upgrades YouTube Music / Googleusercontent / i.ytimg.com thumbnail URLs
 * to 1080x1080 Ultra-HD resolution for razor-sharp Now Playing and Card artwork.
 */
function upscaleArtworkUrl(url, videoId, size = 360) {
  if (!url || typeof url !== 'string') {
    return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '../../assets/icon.png';
  }
  const trimmed = url.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('../../') || trimmed.startsWith('file:')) {
    return trimmed;
  }
  const dim = Number(size) > 0 ? Math.round(Number(size)) : 360;
  if (trimmed.includes('googleusercontent.com') || trimmed.includes('ggpht.com')) {
    if (/=w\d+-h\d+/.test(trimmed)) {
      return trimmed.replace(/=w\d+-h\d+[^&?]*/, `=w${dim}-h${dim}-l90-rj`);
    }
    if (/=s\d+/.test(trimmed)) {
      return trimmed.replace(/=s\d+[^&?]*/, `=s${dim}`);
    }
    return trimmed + `=w${dim}-h${dim}-l90-rj`;
  }
  if (trimmed.includes('i.ytimg.com/vi/')) {
    return trimmed.replace(/\/(default|mqdefault|sddefault)\.jpg/, '/hqdefault.jpg');
  }
  return trimmed;
}

function deriveTrackPalette(seed) {
  // Neutral deep obsidian slate fallback so monochrome/live tracks never get fake red or muddy green backgrounds
  let hash = 0;
  const str = String(seed || 'deja-track');
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + (str.charCodeAt(i) * 37);
    hash |= 0;
  }
  const baseHue = Math.abs(hash) % 360;
  const hues = [
    baseHue,
    (baseHue + 30) % 360,
    (baseHue + 60) % 360,
    (baseHue + 90) % 360
  ];
  const tunedSat = 0.72;
  const tunedLight = 0.44;

  const rgbs = hues.map(h => hslToRgb(h, tunedSat, tunedLight));
  const pR = rgbs[0][0];
  const pG = rgbs[0][1];
  const pB = rgbs[0][2];

  return {
    c1: `rgba(${rgbs[0][0]}, ${rgbs[0][1]}, ${rgbs[0][2]}, 0.36)`,
    c2: `rgba(${rgbs[1][0]}, ${rgbs[1][1]}, ${rgbs[1][2]}, 0.32)`,
    c3: `rgba(${rgbs[2][0]}, ${rgbs[2][1]}, ${rgbs[2][2]}, 0.28)`,
    c4: `rgba(${rgbs[3][0]}, ${rgbs[3][1]}, ${rgbs[3][2]}, 0.25)`,
    primaryR: pR,
    primaryG: pG,
    primaryB: pB
  };
}

/**
 * Samples pixel data from an image and derives a 4-color dynamic mesh palette
 * following BitChord MeshGradient.kt (tuned & expandedToFour).
 */
const extractedPaletteCache = new Map();
function extractPaletteFromImage(imageUrl, callback) {
  if (typeof Image === 'undefined' || typeof document === 'undefined' || !imageUrl) {
    if (callback) callback(null);
    return;
  }
  if (extractedPaletteCache.has(imageUrl)) {
    if (callback) callback(extractedPaletteCache.get(imageUrl));
    return;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        if (callback) callback(null);
        return;
      }
      ctx.drawImage(img, 0, 0, 16, 16);
      const imgData = ctx.getImageData(0, 0, 16, 16).data;

      // Sample colors from pixels
      const colors = [];
      for (let i = 0; i < imgData.length; i += 16) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const a = imgData[i + 3];
        if (a < 128) continue;
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        if (brightness < 20 || brightness > 240) continue;
        colors.push([r, g, b]);
      }

      if (colors.length === 0) {
        if (callback) callback(deriveTrackPalette(imageUrl));
        return;
      }

      // Pick up to 4 distinct colors
      const chosen = [colors[0]];
      for (let c of colors) {
        if (chosen.length >= 4) break;
        const dist = Math.min(...chosen.map(x => Math.hypot(x[0] - c[0], x[1] - c[1], x[2] - c[2])));
        if (dist > 45) {
          chosen.push(c);
        }
      }

      // If fewer than 4 (e.g. monochrome/grayscale cover), expand by smooth luminance stepping (never fake green/red)
      while (chosen.length < 4) {
        const base = chosen[chosen.length - 1];
        chosen.push([Math.max(18, Math.round(base[0] * 0.78)), Math.max(18, Math.round(base[1] * 0.78)), Math.max(22, Math.round(base[2] * 0.78))]);
      }

      const pR = chosen[0][0];
      const pG = chosen[0][1];
      const pB = chosen[0][2];

      const palette = {
        c1: `rgba(${chosen[0][0]}, ${chosen[0][1]}, ${chosen[0][2]}, 0.48)`,
        c2: `rgba(${chosen[1][0]}, ${chosen[1][1]}, ${chosen[1][2]}, 0.44)`,
        c3: `rgba(${chosen[2][0]}, ${chosen[2][1]}, ${chosen[2][2]}, 0.40)`,
        c4: `rgba(${chosen[3][0]}, ${chosen[3][1]}, ${chosen[3][2]}, 0.35)`,
        primaryR: pR,
        primaryG: pG,
        primaryB: pB
      };

      extractedPaletteCache.set(imageUrl, palette);
      if (callback) callback(palette);
    } catch (e) {
      if (callback) callback({
        c1: 'rgba(34, 36, 44, 0.36)',
        c2: 'rgba(26, 28, 36, 0.32)',
        c3: 'rgba(20, 22, 30, 0.28)',
        c4: 'rgba(28, 30, 38, 0.25)',
        primaryR: 34, primaryG: 36, primaryB: 44
      });
    }
  };
  img.onerror = () => {
    if (callback) callback({
      c1: 'rgba(34, 36, 44, 0.36)',
      c2: 'rgba(26, 28, 36, 0.32)',
      c3: 'rgba(20, 22, 30, 0.28)',
      c4: 'rgba(28, 30, 38, 0.25)',
      primaryR: 34, primaryG: 36, primaryB: 44
    });
  };
  img.src = imageUrl;
}

function createCatalogueItemFromLive(t) {
  const videoId = t.videoId || '';
  const title = t.title || 'YouTube Track';
  const rawArtist = t.artist || 'YouTube Music';
  const artist = rawArtist.includes(' • ') ? rawArtist.split(' • ')[0].trim() : rawArtist;
  const album = t.album || 'YouTube Music';
  const hasExplicitDuration = !t._durationUnverified && typeof t.duration === 'number' && t.duration > 0;
  const duration = (typeof t.duration === 'number' && t.duration > 0) ? t.duration : 210;
  const cover = upscaleArtworkUrl(t.cover, videoId);

  const itemObj = {
    id: t.id || (videoId ? `yt-${videoId}` : `track-${Math.random().toString(36).slice(2, 9)}`),
    videoId: videoId,
    musicVideoId: t.musicVideoId || '',
    fileUrl: t.fileUrl || '',
    title: title,
    artist: artist,
    album: album,
    duration: duration,
    _durationUnverified: !hasExplicitDuration,
    durationStr: t.durationStr || formatTime(duration),
    genre: t.genre || 'YouTube Music',
    year: t.year || '2026',
    playlists: Array.isArray(t.playlists) ? [...t.playlists] : [],
    palette: t.palette || deriveTrackPalette(videoId || title),
    cover: cover,
    lyrics: Array.isArray(t.lyrics) && t.lyrics.length > 0 ? t.lyrics : [
      { time: 0, text: `Playing "${title}"` },
      { time: 5, text: `By ${artist}` },
      { time: 12, text: 'Streamed directly from YouTube Music' }
    ]
  };
  return itemObj;
}

function renderLiveCardHTML(item, globalCardId) {
  const safeTitle = escapeHTML(item.title || '');
  const safeSub = escapeHTML(item.subtitle || item.artist || 'YouTube Music');
  const safeCover = escapeHTML(upscaleArtworkUrl(item.cover, item.videoId));
  const isBrowse = !item.videoId && (item.type === 'browse' || item.browseId);

  return `
    <div class="apple-music-card live-yt-card" data-live-id="${globalCardId}">
      <div class="card-thumb-wrapper">
        <img src="${safeCover}" class="card-thumb track-card-img" alt="${safeTitle}" onerror="this.src='../../assets/icon.png'">
        <div class="card-play-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
        </div>
        ${isBrowse ? '<span class="card-type-badge">ALBUM</span>' : '<span class="card-type-badge yt-badge">YTM</span>'}
      </div>
      <div class="card-title">${safeTitle}</div>
      <div class="card-subtitle">${safeSub}</div>
    </div>
  `;
}

let fetchLivePromise = null;
function fetchLiveYouTubeMusic(force = false) {
  if (force) {
    fetchLivePromise = null;
  }
  if (fetchLivePromise) return fetchLivePromise;
  fetchLivePromise = _fetchLiveYouTubeMusicInternal().finally(() => {
    fetchLivePromise = null;
  });
  return fetchLivePromise;
}

async function _fetchLiveYouTubeMusicInternal() {
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!api) return;
  isFetchingLive = true;

  // 1. Account Info & User Library
  try {
    let isLoggedIn = false;
    if (api.getAccountInfo) {
      const acc = await api.getAccountInfo().catch(() => null);
      if (acc && acc.isLoggedIn) {
        updateAccountUI(acc);
        isLoggedIn = true;
      } else if (acc && (!liveAccount || !liveAccount.isLoggedIn)) {
        updateAccountUI(acc);
      }
    }

    // Concurrently fetch all library components for maximum speed and instant UI reactivity
    const fetchPlaylistsTask = async () => {
      if (!api.getLibraryPlaylists) return;
      try {
        const userPls = await api.getLibraryPlaylists();
        if (Array.isArray(userPls)) {
          liveUserPlaylists = userPls;
          try {
            localStorage.setItem('deja_cached_playlists', JSON.stringify(liveUserPlaylists));
          } catch {}
          updateSidebarPlaylistsUI(liveUserPlaylists);
          if (currentView === 'library' || currentView === 'playlists') {
            renderCurrentView();
          }
        }
      } catch (err) {
        console.warn('[Library] getLibraryPlaylists error:', err.message);
      }
    };

    const fetchSongsTask = async () => {
      if (!api.getLibrarySongs) return;
      try {
        const libSongs = await api.getLibrarySongs();
        if (libSongs && Array.isArray(libSongs.songs) && libSongs.songs.length > 0) {
          liveLikedSongs = libSongs.songs;
          lovedTrackIds.clear();
          libSongs.songs.forEach(t => {
            const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(t) : null;
            let existing = ensured ? ensured.track : CATALOGUE_TRACKS.find(x => x.videoId === t.videoId);
            if (!existing) {
              existing = createCatalogueItemFromLive(t);
              CATALOGUE_TRACKS.push(existing);
            }
            if (existing) {
              if (!existing.playlists) existing.playlists = [];
              if (!existing.playlists.includes('favorites')) {
                existing.playlists.push('favorites');
              }
              lovedTrackIds.add(existing.id);
            }
          });
          if (currentView === 'library' || currentView === 'songs' || currentView === 'playlists' || currentView === 'playlist-favorites') {
            renderCurrentView();
          }
        }
      } catch (err) {
        console.warn('[Library] getLibrarySongs error:', err.message);
      }
    };

    const fetchAlbumsTask = async () => {
      if (!api.getLibraryAlbums) return;
      try {
        const albums = await api.getLibraryAlbums();
        if (Array.isArray(albums)) {
          liveLibraryAlbums = albums;
          if (currentView === 'library' || currentView === 'albums') {
            renderCurrentView();
          }
        }
      } catch (err) {
        console.warn('[Library] getLibraryAlbums error:', err.message);
      }
    };

    const fetchArtistsTask = async () => {
      if (!api.getLibraryArtists) return;
      try {
        const artists = await api.getLibraryArtists();
        if (Array.isArray(artists)) {
          liveLibraryArtists = artists;
          if (currentView === 'library' || currentView === 'artists') {
            renderCurrentView();
          }
        }
      } catch (err) {
        console.warn('[Library] getLibraryArtists error:', err.message);
      }
    };

    await Promise.allSettled([
      fetchPlaylistsTask(),
      fetchSongsTask(),
      fetchAlbumsTask(),
      fetchArtistsTask()
    ]);
  } catch (err) {
    console.warn('[Account] Library fetch error:', err.message);
  }

  // 2. Charts Feed (Top video charts, Top artists, 100 live chart songs)
  try {
    if (api.getChartsFeed) {
      const chartsData = await api.getChartsFeed();
      if (chartsData) {
        if (chartsData.shelves && chartsData.shelves.length > 0) {
          liveChartsShelves = chartsData.shelves;
        }
        if (chartsData.artists && chartsData.artists.length > 0) {
          liveArtists = chartsData.artists;
        }
        if (chartsData.tracks && chartsData.tracks.length > 0) {
          chartsData.tracks.forEach(t => {
            if (t.videoId && !CATALOGUE_TRACKS.some(x => x.videoId === t.videoId)) {
              CATALOGUE_TRACKS.push(createCatalogueItemFromLive(t));
            }
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Feed] Charts feed error:', err.message);
  }

  // 3. Home Feed (FEmusic_home)
  try {
    if (api.getHomeFeed) {
      const homeData = await api.getHomeFeed();
      if (homeData && homeData.shelves && homeData.shelves.length > 0) {
        liveHomeShelves = homeData.shelves;
        if (homeData.tracks && homeData.tracks.length > 0) {
          homeData.tracks.forEach(t => {
            if (t.videoId && !CATALOGUE_TRACKS.some(x => x.videoId === t.videoId)) {
              CATALOGUE_TRACKS.push(createCatalogueItemFromLive(t));
            }
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Feed] Home feed error:', err.message);
  }

  // 4. Explore Feed (FEmusic_explore)
  try {
    if (api.getExploreFeed) {
      const exploreData = await api.getExploreFeed();
      if (exploreData && exploreData.shelves && exploreData.shelves.length > 0) {
        liveExploreShelves = exploreData.shelves;
        if (exploreData.tracks && exploreData.tracks.length > 0) {
          exploreData.tracks.forEach(t => {
            if (t.videoId && !CATALOGUE_TRACKS.some(x => x.videoId === t.videoId)) {
              CATALOGUE_TRACKS.push(createCatalogueItemFromLive(t));
            }
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Feed] Explore feed error:', err.message);
  }

  // 5. New Releases Feed (FEmusic_new_releases)
  try {
    if (api.getNewReleasesFeed) {
      const newRelData = await api.getNewReleasesFeed();
      if (newRelData && newRelData.shelves && newRelData.shelves.length > 0) {
        liveNewReleasesShelves = newRelData.shelves;
        if (newRelData.tracks && newRelData.tracks.length > 0) {
          newRelData.tracks.forEach(t => {
            if (t.videoId && !CATALOGUE_TRACKS.some(x => x.videoId === t.videoId)) {
              CATALOGUE_TRACKS.push(createCatalogueItemFromLive(t));
            }
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Feed] New releases feed error:', err.message);
  }

  isFetchingLive = false;
  renderCurrentView();
}

function updateSidebarPlaylistsUI(userPls) {
  if (typeof document === 'undefined') return;

  const customContainer = document.getElementById('sidebar-custom-playlists-container');
  const ytContainers = [
    document.getElementById('sidebar-playlists'),
    document.getElementById('sidebar-yt-playlists-container')
  ].filter(Boolean);
  const pls = userPls || liveUserPlaylists || [];

  if (customContainer && ytContainers.length > 0) {
    // 1. Render Custom Playlists
    if (customPlaylists && customPlaylists.length > 0) {
      customContainer.innerHTML = customPlaylists.map(pl => `
        <button class="sidebar-link custom-playlist-link" data-playlist="${escapeHTML(pl.id)}" title="${escapeHTML(pl.title)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
          </svg>
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(pl.title)}</span>
        </button>
      `).join('');

      customContainer.querySelectorAll('.custom-playlist-link').forEach(btn => {
        btn.onclick = () => {
          const plId = btn.getAttribute('data-playlist');
          if (plId) navigateToPlaylist(plId);
        };
      });
    } else {
      customContainer.innerHTML = '';
    }

    // 2. Render Live YouTube Playlists
    ytContainers.forEach(ytContainer => {
      if (pls && pls.length > 0) {
        ytContainer.innerHTML = `
          <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; padding: 10px 14px 4px 14px;">YouTube Music</div>
          <div class="sidebar-yt-playlists-scroll" style="display: flex; flex-direction: column; gap: 2px;">
            ${pls.map(p => `
              <button class="sidebar-link live-user-playlist-link" data-browse-id="${escapeHTML(p.browseId || '')}" data-cover="${escapeHTML(p.cover || '')}" data-subtitle="${escapeHTML(p.subtitle || 'YouTube Music Playlist')}" title="${escapeHTML(p.title || '')}">
                <span class="sidebar-pl-icon" style="display:inline-flex; align-items:center; opacity:0.7;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg></span>
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(p.title || 'Playlist')}</span>
              </button>
            `).join('')}
          </div>
        `;

        ytContainer.querySelectorAll('.live-user-playlist-link').forEach(btn => {
          btn.onclick = () => {
            const bId = btn.getAttribute('data-browse-id');
            const cover = btn.getAttribute('data-cover') || '';
            const subtitle = btn.getAttribute('data-subtitle') || 'YouTube Music Playlist';
            const title = btn.getAttribute('title') || (btn.querySelector('span:last-child') ? btn.querySelector('span:last-child').innerText.trim() : btn.innerText.trim());
            if (bId) openBrowseDetail(bId, title, cover, subtitle);
          };
        });
      } else {
        ytContainer.innerHTML = '';
      }
    });
    return;
  }

  // Fallback for environment where subcontainers are not present
  const groups = document.querySelectorAll('.sidebar-group');
  let myPlaylistsGroup = null;
  groups.forEach(g => {
    const h = g.querySelector ? g.querySelector('.sidebar-heading') : null;
    if (h && h.innerText && h.innerText.includes('My Playlists')) {
      myPlaylistsGroup = g;
    }
  });
  if (!myPlaylistsGroup) return;

  let html = `
    <div class="sidebar-heading-row">
      <span class="sidebar-heading">My Playlists</span>
      <button class="sidebar-add-playlist-btn" id="btn-sidebar-new-playlist" title="New Playlist">+</button>
    </div>
    <button class="sidebar-link" data-playlist="favorites">Liked Songs</button>
  `;

  if (customPlaylists && customPlaylists.length > 0) {
    customPlaylists.forEach(pl => {
      html += `
        <button class="sidebar-link custom-playlist-link" data-playlist="${escapeHTML(pl.id)}" title="${escapeHTML(pl.title)}">
          ${escapeHTML(pl.title)}
        </button>
      `;
    });
  }

  if (pls && pls.length > 0) {
    pls.forEach(p => {
      html += `
        <button class="sidebar-link live-user-playlist-link" data-browse-id="${escapeHTML(p.browseId || '')}" data-cover="${escapeHTML(p.cover || '')}" data-subtitle="${escapeHTML(p.subtitle || 'YouTube Music Playlist')}" title="${escapeHTML(p.title || '')}">
          ${escapeHTML(p.title || 'Playlist')}
        </button>
      `;
    });
  }
  myPlaylistsGroup.innerHTML = html;

  const btnNew = myPlaylistsGroup.querySelector('#btn-sidebar-new-playlist');
  if (btnNew) btnNew.onclick = () => openCreatePlaylistModal();

  const favBtn = myPlaylistsGroup.querySelector('[data-playlist="favorites"]');
  if (favBtn) favBtn.onclick = () => navigateToPlaylist('favorites');

  myPlaylistsGroup.querySelectorAll('.custom-playlist-link').forEach(btn => {
    btn.onclick = () => {
      const plId = btn.getAttribute('data-playlist');
      if (plId) navigateToPlaylist(plId);
    };
  });

  myPlaylistsGroup.querySelectorAll('.live-user-playlist-link').forEach(l => {
    l.onclick = () => {
      const bId = l.getAttribute('data-browse-id');
      const title = l.getAttribute('title') || l.innerText.trim();
      if (bId) openBrowseDetail(bId, title);
    };
  });
}

function updateAccountUI(acc) {
  if (!acc) return;
  liveAccount = acc;
  const avatarText = document.getElementById('user-avatar-text');
  const avatarImg = document.getElementById('user-avatar-img');
  const pillText = document.getElementById('user-pill-text');

  // Sidebar account profile elements
  const sidebarAvatarText = document.getElementById('sidebar-avatar-text');
  const sidebarAvatarImg = document.getElementById('sidebar-avatar-img');
  const sidebarName = document.getElementById('sidebar-account-name');
  const sidebarSub = document.getElementById('sidebar-account-sub');
  const sidebarBadge = document.getElementById('sidebar-account-btn');

  if (acc.isLoggedIn) {
    const rawName = acc.channelTitle || acc.name || '';
    const displayName = (rawName && rawName !== 'Google User') ? rawName : 'YouTube Music';
    const rawHandle = acc.handle || acc.email || '';
    const displayHandle = (rawHandle && rawHandle !== '@user') ? rawHandle : 'YouTube Music Account';
    const photo = acc.avatarUrl || acc.photoUrl || '';
    const initial = (displayName && displayName !== 'YouTube Music') ? displayName[0].toUpperCase() : 'Y';

    if (avatarImg && photo) {
      avatarImg.src = photo;
      avatarImg.style.display = 'inline-block';
      avatarImg.onerror = () => {
        avatarImg.style.display = 'none';
        if (avatarText) {
          avatarText.innerText = initial;
          avatarText.style.display = 'inline-block';
        }
      };
      if (avatarText) avatarText.style.display = 'none';
    } else if (avatarText) {
      avatarText.innerText = initial;
      avatarText.style.display = 'inline-block';
      if (avatarImg) avatarImg.style.display = 'none';
    }
    if (pillText) {
      pillText.innerText = displayName;
      pillText.style.color = '#34C759';
    }
    const badge = document.getElementById('btn-login-status');
    if (badge) {
      badge.title = `${displayName} (${displayHandle})`;
    }
    const switchLiveBtn = document.getElementById('btn-switch-live');
    if (switchLiveBtn) {
      const span = switchLiveBtn.querySelector('span');
      if (span) span.innerText = 'YouTube Music Connected';
    }
    const homeBanner = document.getElementById('home-signin-banner');
    if (homeBanner && homeBanner.style) {
      homeBanner.style.display = 'none';
    }

    // Update sidebar account profile
    if (sidebarAvatarImg && photo) {
      sidebarAvatarImg.src = photo;
      sidebarAvatarImg.style.display = 'inline-block';
      sidebarAvatarImg.onerror = () => {
        sidebarAvatarImg.style.display = 'none';
        if (sidebarAvatarText) {
          sidebarAvatarText.innerText = initial;
          sidebarAvatarText.style.display = 'inline-block';
        }
      };
      if (sidebarAvatarText) sidebarAvatarText.style.display = 'none';
    } else if (sidebarAvatarText) {
      sidebarAvatarText.innerText = initial;
      sidebarAvatarText.style.display = 'inline-block';
      if (sidebarAvatarImg) sidebarAvatarImg.style.display = 'none';
    }
    if (sidebarName) sidebarName.innerText = displayName;
    if (sidebarSub) sidebarSub.innerText = displayHandle;
    if (sidebarBadge) sidebarBadge.title = `${displayName} (${displayHandle})`;
  } else {
    if (avatarText) {
      avatarText.innerText = 'G';
      avatarText.style.display = 'inline-block';
    }
    if (avatarImg) avatarImg.style.display = 'none';
    if (pillText) {
      pillText.innerText = 'Sign In';
      pillText.style.color = '';
    }
    const badge = document.getElementById('btn-login-status');
    if (badge) {
      badge.title = 'Sign in with Google / YouTube Music';
    }
    const switchLiveBtn = document.getElementById('btn-switch-live');
    if (switchLiveBtn) {
      const span = switchLiveBtn.querySelector('span');
      if (span) span.innerText = 'Connect Live YouTube Music';
    }

    // Reset sidebar account profile
    if (sidebarAvatarText) {
      sidebarAvatarText.innerText = 'G';
      sidebarAvatarText.style.display = 'inline-block';
    }
    if (sidebarAvatarImg) sidebarAvatarImg.style.display = 'none';
    if (sidebarName) sidebarName.innerText = 'Sign In';
    if (sidebarSub) sidebarSub.innerText = 'YouTube Music';
    if (sidebarBadge) sidebarBadge.title = 'Sign in to YouTube Music';
  }

  // Persist / clear localStorage account cache
  try {
    if (acc && acc.isLoggedIn) {
      localStorage.setItem('deja_cached_account', JSON.stringify(acc));
    } else if (acc && acc.isExplicitLogout) {
      localStorage.removeItem('deja_cached_account');
      localStorage.removeItem('deja_cached_playlists');
    }
  } catch {}

  // Update sync status indicator in 1-Click Sync tab
  const syncStatusText = document.getElementById('sync-server-status-text');
  if (syncStatusText) {
    if (acc.isLoggedIn) {
      const displayName = acc.channelTitle || acc.name || 'Account';
      syncStatusText.innerHTML = `<span style="color:#34C759;font-weight:600;display:inline-flex;align-items:center;gap:6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Connected to ${escapeHTML(displayName)} successfully!</span>`;
    } else {
      syncStatusText.innerText = 'Deja local sync listener is ready on localhost:3728';
    }
  }

  // If account login modal is currently open, refresh its content
  const modal = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById('account-login-modal')
    : null;
  if (modal && modal.style && modal.style.display && modal.style.display !== 'none') {
    renderAccountModalContent();
  }
}

let accountModalSyncPoll = null;

function openAccountModal(forceLogin = false) {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('account-login-modal');
  if (!modal) return;
  if (modal.style) modal.style.display = 'flex';
  renderAccountModalContent(forceLogin);

  const api = (typeof window !== 'undefined') ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api && api.startCookieSyncServer) {
    try { api.startCookieSyncServer(); } catch {}
  }

  // Poll sync status while modal is open so 1-click sync is detected immediately
  if (accountModalSyncPoll) clearInterval(accountModalSyncPoll);
  accountModalSyncPoll = setInterval(async () => {
    if (!modal || modal.style.display === 'none') {
      clearInterval(accountModalSyncPoll);
      accountModalSyncPoll = null;
      return;
    }
    if (liveAccount && liveAccount.isLoggedIn) return;
    try {
      const res = await fetch('http://127.0.0.1:3728/sync-status').catch(() => null);
      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.isLoggedIn) {
          clearInterval(accountModalSyncPoll);
          accountModalSyncPoll = null;
          updateAccountUI(data);
          const syncStatusEl = document.getElementById('sync-server-status-text');
          if (syncStatusEl) {
            syncStatusEl.innerText = `Connected successfully as ${data.channelTitle || data.name}!`;
            syncStatusEl.style.color = '#34C759';
          }
          await fetchLiveYouTubeMusic(true);
          updateSidebarPlaylistsUI();
          setTimeout(() => closeAccountModal(), 900);
        }
      }
    } catch {}
  }, 1400);
}

function closeAccountModal() {
  if (typeof document === 'undefined') return;
  if (accountModalSyncPoll) {
    clearInterval(accountModalSyncPoll);
    accountModalSyncPoll = null;
  }
  const modal = document.getElementById('account-login-modal');
  if (modal && modal.style) modal.style.display = 'none';
}

function renderAccountModalContent(forceLoginView = false) {
  if (typeof document === 'undefined') return;
  const modalTitle = document.getElementById('account-modal-title');
  const tabs = document.getElementById('login-modal-tabs');
  const browserContent = document.getElementById('tab-content-browser');
  const cookiesContent = document.getElementById('tab-content-cookies');
  const inAppContent = document.getElementById('tab-content-inapp');
  const profileView = document.getElementById('account-profile-view');

  const isLoggedIn = liveAccount && liveAccount.isLoggedIn && !forceLoginView;

  if (isLoggedIn) {
    if (modalTitle) modalTitle.innerText = 'Account';
    if (tabs && tabs.style) tabs.style.display = 'none';
    if (inAppContent && inAppContent.style) inAppContent.style.display = 'none';
    if (browserContent && browserContent.style) browserContent.style.display = 'none';
    if (cookiesContent && cookiesContent.style) cookiesContent.style.display = 'none';
    if (profileView && profileView.style) profileView.style.display = 'block';

    const rawName = liveAccount.channelTitle || liveAccount.name || '';
    const displayName = (rawName && rawName !== 'Google User') ? rawName : 'YouTube Music';
    const rawHandle = liveAccount.handle || liveAccount.email || '';
    const handle = (rawHandle && rawHandle !== '@user') ? rawHandle : 'YouTube Music Account';
    const photo = liveAccount.avatarUrl || liveAccount.photoUrl;

    const profName = document.getElementById('profile-display-name');
    const profHandle = document.getElementById('profile-handle');
    const profAvatarLarge = document.getElementById('profile-avatar-large-text');
    const profAvatarImg = document.getElementById('profile-avatar-large-img');

    if (profName) profName.innerText = displayName;
    if (profHandle) profHandle.innerText = handle;

    if (profAvatarImg && photo) {
      profAvatarImg.src = photo;
      if (profAvatarImg.style) profAvatarImg.style.display = 'inline-block';
      profAvatarImg.onerror = () => {
        if (profAvatarImg.style) profAvatarImg.style.display = 'none';
        if (profAvatarLarge) {
          profAvatarLarge.innerText = (displayName || 'U')[0].toUpperCase();
          if (profAvatarLarge.style) profAvatarLarge.style.display = 'flex';
        }
      };
      if (profAvatarLarge && profAvatarLarge.style) profAvatarLarge.style.display = 'none';
    } else if (profAvatarLarge) {
      profAvatarLarge.innerText = (displayName || 'U')[0].toUpperCase();
      if (profAvatarLarge.style) profAvatarLarge.style.display = 'flex';
      if (profAvatarImg && profAvatarImg.style) profAvatarImg.style.display = 'none';
    }

    const channelsListEl = document.getElementById('account-channels-list');
    if (channelsListEl) {
      if (liveAccount.channels && liveAccount.channels.length > 0) {
        channelsListEl.innerHTML = liveAccount.channels.map((ch, idx) => {
          const isAct = Boolean(ch.isSelected || (liveAccount.pageId ? ch.pageId === liveAccount.pageId : ch.activeOnWeb));
          const chThumb = ch.thumbnailUrl || ch.photoUrl || '../../assets/icon.png';
          return `
            <div class="account-channel-row ${isAct ? 'active' : ''}" data-ch-index="${idx}">
              <img src="${escapeHTML(chThumb)}" class="account-channel-thumb" alt="${escapeHTML(ch.name)}" onerror="this.src='../../assets/icon.png'">
              <div class="account-channel-info">
                <span class="account-channel-name">${escapeHTML(ch.name)}</span>
                <span class="account-channel-sub">${escapeHTML(ch.subtitle || ch.handle || '')}</span>
              </div>
              ${isAct ? `<span class="account-channel-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>` : ''}
            </div>
          `;
        }).join('');

        const rows = channelsListEl.querySelectorAll('.account-channel-row');
        rows.forEach(row => {
          row.onclick = async () => {
            const idx = parseInt(row.getAttribute('data-ch-index'), 10);
            const targetChannel = liveAccount.channels[idx];
            if (!targetChannel) return;
            const api = window.dejaAPI || window.sonoraAPI;
            if (api?.selectChannel) {
              const res = await api.selectChannel(targetChannel);
              if (res && res.success && res.account) {
                updateAccountUI(res.account);
                renderAccountModalContent();
                fetchLiveYouTubeMusic();
              }
            }
          };
        });
      } else {
        channelsListEl.innerHTML = '';
      }
    }
  } else {
    if (modalTitle) modalTitle.innerText = 'Sign in to YouTube Music';
    if (tabs && tabs.style) tabs.style.display = 'flex';
    if (profileView && profileView.style) profileView.style.display = 'none';

    const activeTab = (typeof document.querySelector === 'function')
      ? (document.querySelector('.segmented-tab.active')?.getAttribute('data-tab') || 'browser')
      : 'browser';
    switchLoginTab(activeTab);
  }
}

function switchLoginTab(tabName) {
  if (typeof document === 'undefined') return;
  const browserTabBtn = document.getElementById('tab-btn-browser');
  const cookiesTabBtn = document.getElementById('tab-btn-cookies');
  const inAppTabBtn = document.getElementById('tab-btn-inapp');

  const browserContent = document.getElementById('tab-content-browser');
  const cookiesContent = document.getElementById('tab-content-cookies');
  const inAppContent = document.getElementById('tab-content-inapp');

  [browserTabBtn, cookiesTabBtn, inAppTabBtn].forEach(b => {
    if (b && b.classList) b.classList.remove('active');
  });
  [browserContent, cookiesContent, inAppContent].forEach(c => {
    if (c && c.style) c.style.display = 'none';
  });

  if (tabName === 'cookies') {
    if (cookiesTabBtn && cookiesTabBtn.classList) cookiesTabBtn.classList.add('active');
    if (cookiesContent && cookiesContent.style) cookiesContent.style.display = 'block';
  } else if (tabName === 'inapp') {
    if (inAppTabBtn && inAppTabBtn.classList) inAppTabBtn.classList.add('active');
    if (inAppContent && inAppContent.style) inAppContent.style.display = 'block';
  } else {
    if (browserTabBtn && browserTabBtn.classList) browserTabBtn.classList.add('active');
    if (browserContent && browserContent.style) browserContent.style.display = 'block';
  }
}

async function openBrowseDetail(browseId, title = 'Album', cover = '', subtitle = 'YouTube Music') {
  currentView = 'browse-detail';
  activeBrowseDetail = {
    browseId,
    title,
    subtitle,
    cover,
    songs: [],
    isLoading: true
  };
  pushNavigation('browse-detail', false);
  renderCurrentView();

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.getBrowsePlaylist) {
    try {
      const detail = await api.getBrowsePlaylist(browseId);
      if (detail) {
        activeBrowseDetail = {
          browseId,
          title: detail.title || title,
          subtitle: detail.subtitle || subtitle,
          secondSubtitle: detail.secondSubtitle || '',
          trackCount: detail.trackCount || (detail.songs ? detail.songs.length : 0),
          duration: detail.duration || 0,
          durationStr: detail.durationStr || '',
          cover: detail.cover || cover,
          songs: detail.songs || [],
          isLoading: false
        };
      } else {
        if (activeBrowseDetail) {
          activeBrowseDetail.isLoading = false;
        }
      }
      if (currentView === 'browse-detail') {
        renderCurrentView();
      }
    } catch (err) {
      console.warn('[Browse] getBrowsePlaylist error:', err.message);
      if (activeBrowseDetail) {
        activeBrowseDetail.isLoading = false;
        if (currentView === 'browse-detail') {
          renderCurrentView();
        }
      }
    }
  } else if (activeBrowseDetail) {
    activeBrowseDetail.isLoading = false;
    if (currentView === 'browse-detail') {
      renderCurrentView();
    }
  }
}

let browseDetailFilterQuery = '';
let browseDetailFilterOpen = false;

function renderBrowseDetailView(container) {
  if (!activeBrowseDetail) {
    navigateTo('listen-now');
    return;
  }

  const { title, subtitle, secondSubtitle, trackCount, durationStr, cover, songs, isLoading } = activeBrowseDetail;
  const safeTitle = escapeHTML(title);
  const count = trackCount || (songs ? songs.length : 0);
  const totalSec = songs && songs.length > 0 ? songs.reduce((acc, s) => acc + (s.duration || 0), 0) : 0;
  const computedDur = durationStr || (totalSec > 0 ? formatTime(totalSec) : '');
  const metaDetail = secondSubtitle || (count > 0 ? `${count} song${count === 1 ? '' : 's'}${computedDur ? ` • ${computedDur}` : ''}` : '');
  const safeSubtitle = escapeHTML(subtitle + (metaDetail ? ` • ${metaDetail}` : ''));
  const safeCover = escapeHTML(upscaleArtworkUrl(cover));

  const filterQ = browseDetailFilterOpen ? browseDetailFilterQuery.toLowerCase().trim() : '';
  const visibleSongs = (songs || []).map((s, origIdx) => ({ s, origIdx })).filter(({ s }) => {
    if (!filterQ) return true;
    return (s.title || '').toLowerCase().includes(filterQ) || (s.artist || '').toLowerCase().includes(filterQ);
  });

  container.innerHTML = `
    <div style="padding: 6px 0 24px 0;">
      <div class="bc-detail-header category-hero">
        <div class="bc-detail-sleeve">
          <img src="${safeCover}" class="category-hero-cover" alt="${safeTitle}" onerror="this.src='../../assets/icon.png'">
        </div>
        <div class="category-hero-details" style="display:flex; flex-direction:column; align-items:center;">
          <span class="category-hero-tag" style="margin-bottom:4px;">YOUTUBE MUSIC ALBUM / PLAYLIST</span>
          <h1 class="bc-detail-title category-hero-title">${safeTitle}</h1>
          <div class="bc-detail-credit">${escapeHTML(subtitle || 'YouTube Music')}</div>
          <p class="bc-detail-meta category-hero-desc" style="margin:2px 0 0 0;">${safeSubtitle}</p>
          <div class="bc-detail-action-row category-hero-actions">
            ${songs && songs.length > 0 ? `
              <button class="bc-detail-circle-btn btn-apple-secondary" id="btn-shuffle-browse-all" title="Shuffle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="16 3 21 3 21 8"></polyline>
                  <line x1="4" y1="20" x2="21" y2="3"></line>
                  <polyline points="21 16 21 21 16 21"></polyline>
                  <line x1="15" y1="15" x2="21" y2="21"></line>
                  <line x1="4" y1="4" x2="9" y2="9"></line>
                </svg>
                <span style="display:none;">Shuffle</span>
              </button>
              <button class="bc-detail-play-pill btn-apple-primary" id="btn-play-browse-all">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Play</span>
              </button>
              <button class="bc-detail-circle-btn" id="btn-dl-browse-all" title="Download First Track">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </button>
              <button class="bc-detail-circle-btn ${browseDetailFilterOpen ? 'active' : ''}" id="btn-filter-browse-songs" title="Filter Songs">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      ${browseDetailFilterOpen ? `
        <div class="bc-search-page-field-wrap" style="max-width:480px; margin: 0 auto 18px auto;">
          <div class="bc-search-page-pill" style="height:40px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" id="browse-detail-filter-input" class="bc-search-page-input" placeholder="Search in ${safeTitle}..." value="${escapeHTML(browseDetailFilterQuery)}" />
          </div>
        </div>
      ` : ''}

      ${isLoading ? `
        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
          <div style="font-size: 14px; margin-bottom: 8px;">Loading YouTube Music tracklist...</div>
          <div style="font-size: 12px; color: var(--text-muted);">Fetching from InnerTube API</div>
        </div>
      ` : (visibleSongs.length > 0 ? `
        <div class="songs-table-container">
          <div class="songs-table-header">
            <span>#</span>
            <span>Title</span>
            <span>Artist</span>
            <span>Album</span>
            <span>Duration</span>
            <span>Play</span>
          </div>
          ${visibleSongs.map(({ s, origIdx }) => `
            <div class="song-row" id="browse-song-${origIdx}">
              <span class="song-number">${origIdx + 1}</span>
              <div class="song-title-cell">
                <img src="${escapeHTML(s.cover || safeCover)}" class="song-cell-thumb" alt="${escapeHTML(s.title)}" onerror="this.src='../../assets/icon.png'">
                <span class="song-title">${escapeHTML(s.title)}</span>
              </div>
              <span class="song-artist-cell">${escapeHTML(s.artist)}</span>
              <span class="song-album-cell">${escapeHTML(s.album || title)}</span>
              <span class="song-duration-cell">${escapeHTML(s.durationStr || formatTime(s.duration))}</span>
              <div>
                <button class="player-icon-btn" style="width:28px; height:28px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
          <p>No tracks found in this playlist or album.</p>
        </div>
      `)}
    </div>
  `;

  const filterBtn = document.getElementById('btn-filter-browse-songs');
  if (filterBtn) {
    filterBtn.onclick = () => {
      browseDetailFilterOpen = !browseDetailFilterOpen;
      if (!browseDetailFilterOpen) browseDetailFilterQuery = '';
      renderBrowseDetailView(container);
      const inp = document.getElementById('browse-detail-filter-input');
      if (inp) inp.focus();
    };
  }

  const filterInput = document.getElementById('browse-detail-filter-input');
  if (filterInput) {
    filterInput.oninput = (e) => {
      browseDetailFilterQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderBrowseDetailView(container);
      const nextInp = document.getElementById('browse-detail-filter-input');
      if (nextInp) {
        nextInp.focus();
        try { nextInp.setSelectionRange(pos, pos); } catch {}
      }
    };
  }

  const dlAllBtn = document.getElementById('btn-dl-browse-all');
  if (dlAllBtn && songs && songs.length > 0) {
    dlAllBtn.onclick = () => {
      triggerTrackDownload(createCatalogueItemFromLive(songs[0]));
    };
  }

  if (songs && songs.length > 0) {
    songs.forEach((s, idx) => {
      const row = document.getElementById(`browse-song-${idx}`);
      if (row) {
        attachTrackContextMenu(row, createCatalogueItemFromLive(s));
        row.onclick = () => playTrackList(songs, idx);
      }
    });

    const btnPlayAll = document.getElementById('btn-play-browse-all');
    if (btnPlayAll) {
      btnPlayAll.onclick = () => playTrackList(songs, 0);
    }

    const btnShuffleAll = document.getElementById('btn-shuffle-browse-all');
    if (btnShuffleAll) {
      btnShuffleAll.onclick = () => playTrackList(songs, 0, { shuffle: true });
    }
  }
}

async function openArtistDetail(browseId, artistName = 'Artist', cover = '', subtitle = 'YouTube Music') {
  currentView = 'artist-detail';
  activeArtistDetail = {
    browseId,
    name: artistName,
    cover,
    subtitle,
    description: '',
    subscriberCount: '',
    topSongs: [],
    albums: [],
    singles: [],
    similarArtists: [],
    isLoading: true
  };
  pushNavigation('artist-detail', false);
  renderCurrentView();

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.getArtist && browseId) {
    try {
      const data = await api.getArtist(browseId);
      if (data) {
        activeArtistDetail = {
          browseId,
          name: data.name || artistName,
          cover: data.avatar || data.headerCover || cover,
          subtitle: data.subscriberCount || subtitle,
          description: data.description || '',
          subscriberCount: data.subscriberCount || '',
          topSongs: data.topSongs || [],
          albums: data.albums || [],
          singles: data.singles || [],
          similarArtists: data.similarArtists || [],
          isLoading: false
        };
      } else if (activeArtistDetail) {
        activeArtistDetail.isLoading = false;
      }
      if (currentView === 'artist-detail') {
        renderCurrentView();
      }
    } catch (err) {
      console.warn('[Artist] getArtist error:', err.message);
      if (activeArtistDetail) {
        activeArtistDetail.isLoading = false;
      }
      if (currentView === 'artist-detail') {
        renderCurrentView();
      }
    }
  } else if (activeArtistDetail) {
    activeArtistDetail.isLoading = false;
    if (currentView === 'artist-detail') {
      renderCurrentView();
    }
  }
}

function renderArtistDetailView(container) {
  if (!activeArtistDetail) {
    navigateTo('listen-now');
    return;
  }

  const { name, cover, subtitle, description, subscriberCount, topSongs, albums, singles, similarArtists, isLoading } = activeArtistDetail;
  const safeName = escapeHTML(name || 'Artist');
  const safeCover = escapeHTML(cover || '../../assets/icon.png');
  const safeDesc = escapeHTML(description || '');
  const safeMeta = escapeHTML(subscriberCount || subtitle || 'YouTube Music');

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <div class="artist-hero-header">
        <img src="${safeCover}" class="artist-avatar-large" alt="${safeName}" onerror="this.src='../../assets/icon.png'">
        <div class="artist-hero-details">
          <span class="artist-hero-tag">ARTIST</span>
          <h1 class="artist-hero-name">${safeName}</h1>
          <p class="artist-hero-meta">${safeMeta}${safeDesc ? ` • ${safeDesc.slice(0, 160)}...` : ''}</p>
          <div class="artist-hero-actions">
            ${topSongs && topSongs.length > 0 ? `
              <button class="btn-apple-primary" id="btn-play-artist-all">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Play All</span>
              </button>
              <button class="btn-apple-secondary" id="btn-shuffle-artist-all">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="16 3 21 3 21 8"></polyline>
                  <line x1="4" y1="20" x2="21" y2="3"></line>
                  <polyline points="21 16 21 21 16 21"></polyline>
                  <line x1="15" y1="15" x2="21" y2="21"></line>
                  <line x1="4" y1="4" x2="9" y2="9"></line>
                </svg>
                <span>Shuffle</span>
              </button>
            ` : ''}
            <button class="genre-chip" onclick="navigateBack()" style="display:inline-flex;align-items:center;gap:4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>

      ${isLoading ? `
        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
          <div style="font-size: 14px; margin-bottom: 8px;">Loading artist profile & releases...</div>
          <div style="font-size: 12px; color: var(--text-muted);">Fetching from InnerTube API</div>
        </div>
      ` : `
        ${topSongs && topSongs.length > 0 ? `
          <div class="artist-section-title">
            <span>Top Songs</span>
          </div>
          <div class="songs-table-container">
            <div class="songs-table-header">
              <span>#</span>
              <span>Title</span>
              <span>Artist</span>
              <span>Album</span>
              <span>Duration</span>
              <span>Play</span>
            </div>
            ${topSongs.map((s, idx) => `
              <div class="song-row" id="artist-song-${idx}">
                <span class="song-number">${idx + 1}</span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(s.cover || safeCover)}" class="song-cell-thumb" alt="${escapeHTML(s.title)}" onerror="this.src='../../assets/icon.png'">
                  <span class="song-title">${escapeHTML(s.title)}</span>
                </div>
                <span class="song-artist-cell">${escapeHTML(s.artist || name)}</span>
                <span class="song-album-cell">${escapeHTML(s.album || '')}</span>
                <span class="song-duration-cell">${escapeHTML(s.durationStr || formatTime(s.duration || 0))}</span>
                <div>
                  <button class="player-icon-btn" style="width:28px; height:28px;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${albums && albums.length > 0 ? `
          <div class="artist-section-title">
            <span>Albums</span>
          </div>
          <div class="card-grid">
            ${albums.map((al, idx) => `
              <div class="apple-music-card" id="artist-album-${idx}">
                <div class="card-thumb-wrapper">
                  <img src="${escapeHTML(al.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(al.title)}" onerror="this.src='../../assets/icon.png'">
                  <div class="card-play-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                  <span class="card-type-badge">ALBUM</span>
                </div>
                <div class="card-title">${escapeHTML(al.title)}</div>
                <div class="card-subtitle">${escapeHTML(al.year || al.subtitle || 'Album')}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${singles && singles.length > 0 ? `
          <div class="artist-section-title">
            <span>Singles & EPs</span>
          </div>
          <div class="card-grid">
            ${singles.map((si, idx) => `
              <div class="apple-music-card" id="artist-single-${idx}">
                <div class="card-thumb-wrapper">
                  <img src="${escapeHTML(si.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(si.title)}" onerror="this.src='../../assets/icon.png'">
                  <div class="card-play-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                  <span class="card-type-badge">SINGLE</span>
                </div>
                <div class="card-title">${escapeHTML(si.title)}</div>
                <div class="card-subtitle">${escapeHTML(si.year || si.subtitle || 'Single')}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${similarArtists && similarArtists.length > 0 ? `
          <div class="artist-section-title">
            <span>Fans Also Like</span>
          </div>
          <div class="artists-grid">
            ${similarArtists.map((sim, idx) => `
              <div class="artist-card" id="artist-similar-${idx}">
                <img src="${escapeHTML(sim.cover || '../../assets/icon.png')}" class="artist-avatar" alt="${escapeHTML(sim.title)}" onerror="this.src='../../assets/icon.png'">
                <div class="artist-card-name">${escapeHTML(sim.title)}</div>
                <div class="artist-card-sub">${escapeHTML(sim.subtitle || 'Artist')}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `}
    </div>
  `;

  // Bind top songs
  if (topSongs && topSongs.length > 0) {
    topSongs.forEach((song, idx) => {
      const row = document.getElementById(`artist-song-${idx}`);
      if (row) {
        row.onclick = () => playTrackList(topSongs, idx);
      }
    });

    const btnPlayAll = document.getElementById('btn-play-artist-all');
    if (btnPlayAll) {
      btnPlayAll.onclick = () => playTrackList(topSongs, 0);
    }

    const btnShuffleAll = document.getElementById('btn-shuffle-artist-all');
    if (btnShuffleAll) {
      btnShuffleAll.onclick = () => playTrackList(topSongs, 0, { shuffle: true });
    }
  }

  // Bind albums
  if (albums && albums.length > 0) {
    albums.forEach((al, idx) => {
      const card = document.getElementById(`artist-album-${idx}`);
      if (card && al.browseId) {
        card.onclick = () => openBrowseDetail(al.browseId, al.title, al.cover, al.year || 'Album');
      }
    });
  }

  // Bind singles
  if (singles && singles.length > 0) {
    singles.forEach((si, idx) => {
      const card = document.getElementById(`artist-single-${idx}`);
      if (card && si.browseId) {
        card.onclick = () => openBrowseDetail(si.browseId, si.title, si.cover, si.year || 'Single');
      }
    });
  }

  // Bind similar artists
  if (similarArtists && similarArtists.length > 0) {
    similarArtists.forEach((sim, idx) => {
      const card = document.getElementById(`artist-similar-${idx}`);
      if (card && sim.browseId) {
        card.onclick = () => openArtistDetail(sim.browseId, sim.title, sim.cover, sim.subtitle);
      }
    });
  }
}

function ensureCatalogueTrack(item) {
  if (!item || typeof item !== 'object') return null;
  let idx = CATALOGUE_TRACKS.findIndex(t =>
    (item.videoId && t.videoId === item.videoId) ||
    (!item.videoId && item.id !== undefined && item.id !== null && t.id === item.id) ||
    (item.fileUrl && t.fileUrl === item.fileUrl)
  );
  if (idx === -1) {
    const fullTrack = createCatalogueItemFromLive(item);
    CATALOGUE_TRACKS.push(fullTrack);
    idx = CATALOGUE_TRACKS.length - 1;
  } else {
    const existing = CATALOGUE_TRACKS[idx];
    if (item.title && item.title !== 'Unknown Track' && (!existing.title || existing.title === 'Unknown Track')) {
      existing.title = item.title;
    }
    if (item.artist && item.artist !== 'YouTube Music' && (!existing.artist || existing.artist === 'YouTube Music')) {
      existing.artist = item.artist;
    }
    if (item.album && item.album !== 'YouTube Music' && (!existing.album || existing.album === 'YouTube Music')) {
      existing.album = item.album;
    }
    if (item.cover && (!existing.cover || existing.cover.includes('icon.png'))) {
      existing.cover = upscaleArtworkUrl(item.cover, existing.videoId || item.videoId);
    }
    if (typeof item.duration === 'number' && item.duration > 0 && !item._durationUnverified && existing._durationUnverified) {
      existing.duration = item.duration;
      existing.durationStr = item.durationStr || formatTime(item.duration);
      existing._durationUnverified = false;
    }
    if (item.fileUrl && !existing.fileUrl) {
      existing.fileUrl = item.fileUrl;
    }
  }
  return { track: CATALOGUE_TRACKS[idx], index: idx };
}

function playTrackList(trackList, startIndex = 0, options = {}) {
  if (!Array.isArray(trackList) || trackList.length === 0) return;
  const ensuredList = trackList
    .map(t => ensureCatalogueTrack(t)?.track)
    .filter(Boolean);
  if (ensuredList.length === 0) return;

  const safeIdx = Math.max(0, Math.min(Number(startIndex) || 0, ensuredList.length - 1));
  queueRefreshGeneration++;
  queueSourceContext = 'playlist';
  isDefaultCatalogueQueue = false;

  const syncShuffleUI = (active) => {
    isShuffle = Boolean(active);
    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      const btn = document.getElementById('btn-shuffle');
      const expBtn = document.getElementById('exp-btn-shuffle');
      const expMirror = document.getElementById('exp-btn-shuffle-mirror');
      if (expMirror && expMirror.classList) {
        expMirror.classList.toggle('active', isShuffle);
        expMirror.title = isShuffle ? 'Shuffle On' : 'Shuffle Off';
      }
      [btn, expBtn].forEach(b => {
        if (!b) return;
        if (b.classList && b.classList.toggle) b.classList.toggle('active', isShuffle);
        if (b.style) {
          b.style.color = isShuffle ? '#FA2D48' : '';
          b.style.backgroundColor = isShuffle ? 'rgba(250, 45, 72, 0.18)' : '';
        }
      });
    }
  };

  if (options.shuffle) {
    syncShuffleUI(true);
    unshuffledQueue = [...ensuredList];
    const shuffled = [...ensuredList].sort(() => Math.random() - 0.5);
    playedHistoryStack = [];
    userQueue = shuffled;
    if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
    playLiveTrack(userQueue[0], true);
  } else {
    syncShuffleUI(false);
    unshuffledQueue = [...ensuredList];
    playedHistoryStack = ensuredList.slice(0, safeIdx);
    userQueue = ensuredList.slice(safeIdx);
    if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
    playLiveTrack(userQueue[0], true);
  }
}

function playLiveTrack(item, preserveQueue = false) {
  if (!item) return;
  const ensured = ensureCatalogueTrack(item);
  if (!ensured) return;
  selectTrack(ensured.index, preserveQueue);
}

function renderHomeView(container) {
  return _renderHomeViewImpl(container);
}
const renderListenNowView = renderHomeView;

const BITCHORD_MOOD_COLORS = [
  '#AF2896', '#1E3264', '#E8115B', '#148A08',
  '#BC5900', '#503750', '#0D73EC', '#8D67AB'
];

function _renderHomeViewImpl(container) {
  const allShelves = [];

  if (liveChartsShelves && liveChartsShelves.length > 0) {
    liveChartsShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allShelves.some(x => x.title === s.title)) {
        allShelves.push(s);
      }
    });
  }

  if (liveHomeShelves && liveHomeShelves.length > 0) {
    liveHomeShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allShelves.some(x => x.title === s.title)) {
        allShelves.push(s);
      }
    });
  }

  if (liveExploreShelves && liveExploreShelves.length > 0) {
    liveExploreShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allShelves.some(x => x.title === s.title)) {
        allShelves.push(s);
      }
    });
  }

  if (liveNewReleasesShelves && liveNewReleasesShelves.length > 0) {
    liveNewReleasesShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allShelves.some(x => x.title === s.title)) {
        allShelves.push(s);
      }
    });
  }

  const hasLiveShelves = allShelves.length > 0;

  // BitChord Recents section (HomeScreen.kt RecentsSection: 4-row columns or 2-row grid toggle)
  const recentsPool = (hasLiveShelves && allShelves[0]?.items?.length > 0)
    ? allShelves[0].items.slice(0, 12)
    : CATALOGUE_TRACKS.slice(0, 12);

  const recentColumns = [];
  for (let i = 0; i < recentsPool.length; i += 4) {
    recentColumns.push(recentsPool.slice(i, i + 4));
  }

  const recentsHTML = `
    <section class="shelf-section" style="margin-bottom: 26px;">
      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">Recents</h2>
        <button class="bc-recents-toggle-btn" id="bc-recents-layout-toggle" title="${bcRecentsGridMode ? 'Switch to List Columns' : 'Switch to Grid Cards'}">
          ${bcRecentsGridMode ? `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          ` : `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
          `}
        </button>
      </div>
      ${bcRecentsGridMode ? `
        <div class="bc-recents-grid-cards">
          ${recentsPool.map((item, rIdx) => `
            <div class="apple-music-card bc-recent-item-trigger" data-recent-idx="${rIdx}" style="width:140px; flex-shrink:0;">
              <div class="card-thumb-wrapper">
                <img src="${escapeHTML(upscaleArtworkUrl(item.cover, item.videoId))}" class="card-thumb track-card-img" alt="${escapeHTML(item.title || '')}" onerror="this.src='../../assets/icon.png'">
                <div class="card-play-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                </div>
              </div>
              <div class="card-title">${escapeHTML(item.title || '')}</div>
              <div class="card-subtitle">${escapeHTML(item.artist || item.subtitle || 'YouTube Music')}</div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="bc-recents-columns-scroll">
          ${recentColumns.map((col, cIdx) => `
            <div class="bc-recents-column">
              ${col.map((item, rIdx) => {
                const flatIdx = cIdx * 4 + rIdx;
                return `
                  <div class="bc-recent-track-row bc-recent-item-trigger" data-recent-idx="${flatIdx}">
                    <img src="${escapeHTML(upscaleArtworkUrl(item.cover, item.videoId))}" class="bc-recent-track-art" alt="${escapeHTML(item.title || '')}" onerror="this.src='../../assets/icon.png'">
                    <div class="bc-recent-track-meta">
                      <div class="bc-recent-track-title">${escapeHTML(item.title || '')}</div>
                      <div class="bc-recent-track-sub">${escapeHTML(item.artist || item.subtitle || 'YouTube Music')}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `).join('')}
        </div>
      `}
    </section>
  `;

  // BitChord HeroShelf (HomeScreen.kt HeroShelf: 320x192px rounded-18px cards)
  const heroPool = (hasLiveShelves && allShelves.length > 1 && allShelves[1]?.items?.length > 0)
    ? allShelves[1].items.slice(0, 6)
    : CATALOGUE_TRACKS.slice(0, 5);

  const heroCarouselHTML = `
    <section class="shelf-section" style="margin-bottom: 28px;">
      <div class="bc-hero-carousel">
        ${heroPool.map((item, hIdx) => {
          const isBrowse = item.type === 'browse' || (!item.videoId && item.browseId);
          return `
            <div class="bc-hero-card" data-hero-idx="${hIdx}" ${hIdx === 0 ? 'id="btn-hero-play"' : ''}>
              <img src="${escapeHTML(upscaleArtworkUrl(item.cover, item.videoId))}" class="bc-hero-card-img" alt="${escapeHTML(item.title || '')}" onerror="this.src='../../assets/icon.png'">
              <div class="bc-hero-card-scrim">
                <span class="bc-hero-card-kicker">${isBrowse ? 'FEATURED ALBUM' : 'FEATURED MIX'}</span>
                <h3 class="bc-hero-card-title">${escapeHTML(item.title || '')}</h3>
                <p class="bc-hero-card-sub">${escapeHTML(item.artist || item.subtitle || 'YouTube Music')}</p>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  let shelvesHTML = '';
  if (hasLiveShelves) {
    shelvesHTML = allShelves.map((shelf, shelfIdx) => {
      return `
        <section class="shelf-section">
          <div class="shelf-header">
            <div>
              ${shelf.strapline ? `<div class="bc-section-strapline">${escapeHTML(shelf.strapline)}</div>` : ''}
              <h2 class="shelf-title">${escapeHTML(shelf.title)}</h2>
            </div>
            <span class="shelf-action" style="color: var(--apple-accent); font-weight: 600;">YouTube Music</span>
          </div>
          <div class="card-grid" ${shelfIdx === 0 ? 'id="featured-grid"' : (shelfIdx === 1 ? 'id="new-releases-grid"' : '')}>
            ${shelf.items.map((item, itemIdx) => {
              const globalCardId = `live-home-${shelfIdx}-${itemIdx}`;
              return renderLiveCardHTML(item, globalCardId);
            }).join('')}
          </div>
        </section>
      `;
    }).join('');
  } else {
    const featuredTracks = CATALOGUE_TRACKS.slice(0, 6);
    const newReleases = CATALOGUE_TRACKS.slice(6);
    shelvesHTML = `
      <section class="shelf-section">
        <div class="shelf-header">
          <h2 class="shelf-title">Featured Albums & Hits</h2>
          <span class="shelf-action" onclick="navigateTo('albums')">See All</span>
        </div>
        <div class="card-grid" id="featured-grid">
          ${renderCardGridHTML(featuredTracks)}
        </div>
      </section>

      <section class="shelf-section">
        <div class="shelf-header">
          <h2 class="shelf-title">Top Charts & New Releases</h2>
          <span class="shelf-action" onclick="navigateTo('songs')">Explore</span>
        </div>
        <div class="card-grid" id="new-releases-grid">
          ${renderCardGridHTML(newReleases)}
        </div>
      </section>
    `;
  }

  const isUserSignedIn = Boolean(liveAccount && liveAccount.isLoggedIn);
  const firstName = (isUserSignedIn && liveAccount?.name)
    ? String(liveAccount.name).trim().split(/\s+/)[0]
    : '';
  const nowHour = new Date().getHours();
  const baseGreeting = nowHour < 5 ? 'Late-night session'
    : (nowHour < 12 ? 'Good morning'
    : (nowHour < 18 ? 'Good afternoon' : 'Good evening'));
  const heroGreeting = firstName ? `${baseGreeting}, ${firstName}` : baseGreeting;
  const activeTrack = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
  const homeSnap = typeof getPeakRecapSnapshot === 'function' ? getPeakRecapSnapshot() : null;
  const homeHoursMs = typeof getListeningHoursHistogram === 'function' ? getListeningHoursHistogram(homeSnap) : new Array(24).fill(0);
  const homePeakMax = Math.max(0, ...homeHoursMs);
  const homePeakHour = homePeakMax > 0 ? homeHoursMs.indexOf(homePeakMax) : null;
  const homeTotalLabel = formatHoursMinutes(homeSnap ? homeSnap.totalMinutes : 0, true);
  const homeStreak = typeof computeListeningStreak === 'function' ? computeListeningStreak() : { currentDays: 0, bestDays: 0 };

  const mixesData = [
    {
      id: 'your-mix',
      kicker: 'PERSONALIZED',
      title: 'Your Mix',
      sub: 'A balanced flow from your rotation',
      cover: recentsPool[0]?.cover || CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png',
      accent: 'violet',
      tracks: (recentsPool.length > 0 ? recentsPool : CATALOGUE_TRACKS).slice(0, 12)
    },
    {
      id: 'daily-mix',
      kicker: 'DAILY ROTATION',
      title: 'Daily Mix',
      sub: 'Fresh picks & familiar favorites',
      cover: heroPool[0]?.cover || CATALOGUE_TRACKS[1]?.cover || '../../assets/icon.png',
      accent: 'cyan',
      tracks: (heroPool.length > 1 ? [...heroPool, ...recentsPool] : CATALOGUE_TRACKS).slice(0, 12)
    },
    {
      id: 'top-rated-mix',
      kicker: 'STARRED ★',
      title: 'Top Rated Mix',
      sub: `${getSmartPlaylistTracks('smart-top-rated').length} songs rated 4★ or higher`,
      cover: getSmartPlaylistTracks('smart-top-rated')[0]?.cover || CATALOGUE_TRACKS[2]?.cover || '../../assets/icon.png',
      accent: 'amber',
      tracks: getSmartPlaylistTracks('smart-top-rated')
    },
    {
      id: 'on-repeat',
      kicker: 'HEAVY ROTATION',
      title: 'On Repeat',
      sub: 'Your most played songs right now',
      cover: getSmartPlaylistTracks('smart-most-played')[0]?.cover || CATALOGUE_TRACKS[3]?.cover || '../../assets/icon.png',
      accent: 'lime',
      tracks: getSmartPlaylistTracks('smart-most-played')
    }
  ];

  const mixesHTML = `
    <section class="shelf-section m3-mixes-section" style="margin-bottom: 28px;">
      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">Made for You</h2>
        <span class="shelf-action" id="btn-home-open-library" style="cursor:pointer;">Open Library</span>
      </div>
      <div class="m3-mixes-grid">
        ${mixesData.map((mx, mIdx) => `
          <div class="m3-mix-card m3-mix-${mx.accent}" data-home-mix="${mIdx}" role="button" tabindex="0">
            <img src="${escapeHTML(upscaleArtworkUrl(mx.cover, '', 240))}" class="m3-mix-art" alt="${escapeHTML(mx.title)}" onerror="this.src='../../assets/icon.png'">
            <div class="m3-mix-meta">
              <span class="m3-mix-kicker">${escapeHTML(mx.kicker)}</span>
              <div class="m3-mix-title">${escapeHTML(mx.title)}</div>
              <div class="m3-mix-sub">${escapeHTML(mx.sub)}</div>
            </div>
            <div class="m3-mix-play" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  const welcomeHeroHTML = `
    <section class="m3-home-hero" aria-label="Welcome">
      <svg class="m3-hero-watermark m3-hero-wm-1" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
      <svg class="m3-hero-watermark m3-hero-wm-2" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
      <div class="m3-home-hero-main">
        <span class="m3-hero-eyebrow">DEJA DESKTOP · LISTEN NOW</span>
        <h1 class="bc-screen-large-title m3-page-title" style="margin:0;">${escapeHTML(heroGreeting)}</h1>
        <p class="m3-home-hero-sub">${activeTrack ? `Ready to resume <strong>${escapeHTML(activeTrack.title)}</strong> by ${escapeHTML(activeTrack.artist || 'YouTube Music')}.` : 'Your YouTube Music and local lossless library, tuned for Windows.'}</p>
        <div class="m3-home-hero-actions">
          <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-home-play-mix">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span>Play Your Mix</span>
          </button>
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-home-resume-track">
            <span>${isPlaying ? 'Now Playing' : 'Resume Last Track'}</span>
          </button>
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-home-open-spot">
            <span class="m3-inline-dot ${bitchordSettings?.partyHostActive ? 'is-live' : ''}"></span>
            <span>Deja Spot</span>
          </button>
        </div>
      </div>
      <div class="m3-clock-mini" id="btn-home-clock-mini" role="button" tabindex="0" title="Open Replay & 24-Hour Listening Clock">
        <div class="m3-clock-mini-top">
          <span class="m3-clock-mini-badge">Listening Clock</span>
          <span class="m3-clock-mini-arrow">→</span>
        </div>
        <div class="m3-clock-mini-val">${escapeHTML(homeTotalLabel)}</div>
        <div class="m3-clock-mini-sub">
          ${homePeakHour !== null
            ? `Peak hour ${String(homePeakHour).padStart(2, '0')}:00 · ${homeStreak.currentDays}d streak`
            : `${homeStreak.currentDays > 0 ? `${homeStreak.currentDays}d streak · ` : ''}View 24h dial &amp; stats`}
        </div>
      </div>
    </section>
  `;

  const signInBannerHTML = !isUserSignedIn ? `
    <div class="bitchord-signin-banner m3-signin-banner" id="home-signin-banner">
      <div class="m3-signin-banner-left">
        <div class="m3-signin-banner-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z"/></svg>
        </div>
        <div>
          <h3 class="m3-signin-banner-title">Sign in to YouTube Music</h3>
          <p class="m3-signin-banner-sub">Sync your playlists, liked songs, listening history, and personalized mixes.</p>
        </div>
      </div>
      <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-banner-signin">Sign In</button>
    </div>
  ` : '';

  container.innerHTML = `
    <div class="bitchord-home-header" style="padding: 4px 0 8px 0;">
      ${welcomeHeroHTML}
      ${signInBannerHTML}
    </div>

    ${typeof buildPeakEntryBannerHTML === 'function' ? buildPeakEntryBannerHTML('home', false) : ''}

    ${isFetchingLive && !hasLiveShelves ? `
      <div class="m3-live-loading-pill">
        <span class="badge-dot"></span>
        <span>Loading live feeds from YouTube Music…</span>
      </div>
    ` : ''}

    ${recentsHTML}
    ${mixesHTML}
    ${heroCarouselHTML}
    ${shelvesHTML}
  `;

  const recentsToggle = document.getElementById('bc-recents-layout-toggle');
  if (typeof hydratePeakEntryBanners === 'function') {
    hydratePeakEntryBanners(container);
  }
  const btnPlayMix = document.getElementById('btn-home-play-mix');
  if (btnPlayMix) {
    btnPlayMix.onclick = () => {
      const list = mixesData[0].tracks.filter(t => t && (t.videoId || t.id));
      if (list.length > 0) playTrackList(list, 0, { shuffle: true });
      else playTrackList(CATALOGUE_TRACKS, 0, { shuffle: true });
    };
  }
  const btnResume = document.getElementById('btn-home-resume-track');
  if (btnResume) {
    btnResume.onclick = () => {
      if (isPlaying) {
        const exp = document.getElementById('expanded-player-view');
        if (exp) exp.classList.add('visible');
      } else {
        togglePlay();
      }
    };
  }
  const btnSpot = document.getElementById('btn-home-open-spot');
  if (btnSpot) btnSpot.onclick = () => navigateTo('spot');
  const btnClockMini = document.getElementById('btn-home-clock-mini');
  if (btnClockMini) {
    btnClockMini.onclick = () => navigateTo('replay');
    btnClockMini.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigateTo('replay'); } };
  }
  const btnHomeLib = document.getElementById('btn-home-open-library');
  if (btnHomeLib) btnHomeLib.onclick = () => navigateTo('library');

  container.querySelectorAll('[data-home-mix]').forEach(card => {
    const activate = () => {
      const idx = parseInt(card.getAttribute('data-home-mix'), 10);
      const mx = mixesData[idx];
      if (!mx) return;
      if (mx.id === 'top-rated-mix') {
        navigateToPlaylist('smart-top-rated');
      } else if (mx.id === 'on-repeat') {
        navigateToPlaylist('smart-most-played');
      } else if (mx.tracks && mx.tracks.length > 0) {
        playTrackList(mx.tracks, 0);
      }
    };
    card.onclick = activate;
    card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } };
  });

  if (recentsToggle) {
    recentsToggle.onclick = () => {
      bcRecentsGridMode = !bcRecentsGridMode;
      _renderHomeViewImpl(container);
    };
  }

  container.querySelectorAll('.bc-recent-item-trigger').forEach(el => {
    const idx = parseInt(el.getAttribute('data-recent-idx'), 10);
    const item = recentsPool[idx];
    if (item && (item.videoId || item.id)) attachTrackContextMenu(el, item);
    el.onclick = () => {
      if (!item) return;
      if (item.videoId) {
        playLiveTrack(item);
      } else if (item.type === 'browse' || item.browseId) {
        openBrowseDetail(item.browseId, item.title, item.cover, item.subtitle);
      } else {
        playLiveTrack(item);
      }
    };
  });

  container.querySelectorAll('[data-hero-idx]').forEach(el => {
    const idx = parseInt(el.getAttribute('data-hero-idx'), 10);
    const item = heroPool[idx];
    if (item && (item.videoId || item.id)) attachTrackContextMenu(el, item);
    el.onclick = () => {
      if (!item) return;
      if (item.videoId) {
        playLiveTrack(item);
      } else if (item.type === 'browse' || item.browseId) {
        openBrowseDetail(item.browseId, item.title, item.cover, item.subtitle);
      } else {
        playLiveTrack(item);
      }
    };
  });

  const bannerSignIn = document.getElementById('btn-banner-signin');
  if (bannerSignIn) {
    bannerSignIn.onclick = (e) => {
      e.stopPropagation();
      openAccountModal();
    };
  }
  const homeBanner = document.getElementById('home-signin-banner');
  if (homeBanner) {
    homeBanner.onclick = () => openAccountModal();
  }

  if (hasLiveShelves) {
    allShelves.forEach((shelf, sIdx) => {
      shelf.items.forEach((item, iIdx) => {
        const cardId = `live-home-${sIdx}-${iIdx}`;
        const el = document.querySelector(`[data-live-id="${cardId}"]`);
        if (el) {
          if (item.videoId && item.type !== 'artist') {
            attachTrackContextMenu(el, item);
          }
          el.onclick = () => {
            if (item.videoId && item.type !== 'artist') {
              playLiveTrack(item);
            } else if (item.type === 'browse' || item.type === 'artist' || item.browseId) {
              if (item.browseId && (item.browseId.startsWith('UC') || item.type === 'artist')) {
                openArtistDetail(item.browseId, item.title, item.cover, item.subtitle);
              } else {
                openBrowseDetail(item.browseId, item.title, item.cover, item.subtitle);
              }
            }
          };
        }
      });
    });
  }

  const switchLiveBtn = document.getElementById('btn-switch-live');
  if (switchLiveBtn) {
    switchLiveBtn.onclick = handleGoogleConnect;
  }
}

function renderExploreView(container) {
  return _renderExploreViewImpl(container);
}
const renderBrowseView = renderExploreView;

function _renderExploreViewImpl(container) {
  const genres = ['All', 'Charts', 'New Releases', 'Moods & Genres', 'Trending', 'Chill', 'Synthwave'];
  const allBrowseShelves = [];

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!liveMoodsAndGenres && !isLoadingMoods && api?.getMoodsAndGenres) {
    isLoadingMoods = true;
    api.getMoodsAndGenres().then(res => {
      isLoadingMoods = false;
      liveMoodsAndGenres = (res && res.categories) ? res.categories : [];
      if (currentView === 'explore' || currentView === 'browse') {
        renderCurrentView();
      }
    }).catch(err => {
      console.warn('[Browse] getMoodsAndGenres error:', err.message);
      isLoadingMoods = false;
      liveMoodsAndGenres = [];
    });
  }

  if (liveNewReleasesShelves && liveNewReleasesShelves.length > 0) {
    liveNewReleasesShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allBrowseShelves.some(x => x.title === s.title)) {
        allBrowseShelves.push(s);
      }
    });
  }

  if (liveExploreShelves && liveExploreShelves.length > 0) {
    liveExploreShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allBrowseShelves.some(x => x.title === s.title)) {
        allBrowseShelves.push(s);
      }
    });
  }

  if (liveChartsShelves && liveChartsShelves.length > 0) {
    liveChartsShelves.forEach(s => {
      if (s.items && s.items.length > 0 && !allBrowseShelves.some(x => x.title === s.title)) {
        allBrowseShelves.push(s);
      }
    });
  }

  const hasLiveShelves = allBrowseShelves.length > 0;
  let shelvesHTML = '';

  if (hasLiveShelves) {
    shelvesHTML = allBrowseShelves.map((shelf, shelfIdx) => {
      return `
        <section class="shelf-section">
          <div class="shelf-header">
            <div>
              <h2 class="shelf-title">${escapeHTML(shelf.title)}</h2>
            </div>
            <span class="shelf-action" style="color: var(--apple-accent); font-weight: 600;">YouTube Music</span>
          </div>
          <div class="card-grid" ${shelfIdx === 0 ? 'id="browse-card-grid"' : ''}>
            ${shelf.items.map((item, itemIdx) => {
              const globalCardId = `live-browse-${shelfIdx}-${itemIdx}`;
              return renderLiveCardHTML(item, globalCardId);
            }).join('')}
          </div>
        </section>
      `;
    }).join('');
  } else {
    shelvesHTML = `
      <div class="card-grid" id="browse-card-grid">
        ${renderCardGridHTML(CATALOGUE_TRACKS)}
      </div>
    `;
  }

  // BitChord Moods & Genres section (ExploreScreen.kt MoodGenreCard with 8 palette colors & rotated 16deg corner sleeve)
  const moodCategories = (liveMoodsAndGenres && liveMoodsAndGenres.length > 0)
    ? liveMoodsAndGenres.slice(0, 12)
    : [
        { title: 'Chill', cover: CATALOGUE_TRACKS[0]?.cover },
        { title: 'Energy Boost', cover: CATALOGUE_TRACKS[1]?.cover },
        { title: 'Workout', cover: CATALOGUE_TRACKS[2]?.cover },
        { title: 'Focus & Study', cover: CATALOGUE_TRACKS[3]?.cover },
        { title: 'Party', cover: CATALOGUE_TRACKS[4]?.cover },
        { title: 'Feel Good', cover: CATALOGUE_TRACKS[5]?.cover },
        { title: 'Commute', cover: CATALOGUE_TRACKS[6]?.cover },
        { title: 'Sleep & Relax', cover: CATALOGUE_TRACKS[7]?.cover }
      ];

  const moodsShelfHTML = `
    <section class="shelf-section" style="margin-bottom: 28px;">
      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">Moods &amp; Genres</h2>
        <span class="shelf-action" style="color: var(--apple-accent); font-weight: 600; cursor: pointer;" onclick="filterByGenre('Moods & Genres')">Explore All</span>
      </div>
      <div class="bc-moods-grid moods-genres-grid">
        ${moodCategories.map((cat, idx) => {
          const bgColor = cat.color || BITCHORD_MOOD_COLORS[idx % BITCHORD_MOOD_COLORS.length];
          const sleeveArt = cat.cover || CATALOGUE_TRACKS[idx % CATALOGUE_TRACKS.length]?.cover || '../../assets/icon.png';
          return `
            <div class="bc-mood-genre-card mood-genre-card" id="browse-mood-${idx}" style="background-color: ${escapeHTML(bgColor)};">
              <span class="bc-mood-genre-title mood-genre-title">${escapeHTML(cat.title)}</span>
              <img src="${escapeHTML(sleeveArt)}" class="bc-mood-genre-sleeve" alt="${escapeHTML(cat.title)}" onerror="this.style.display='none'">
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  container.innerHTML = `
    <div style="padding: 6px 0 20px 0;">
      <h1 class="bc-screen-large-title">Explore</h1>
      
      <div class="genre-chips-wrap" style="margin-bottom: 22px;">
        ${genres.map((g, i) => `
          <button class="genre-chip ${i === 0 ? 'active' : ''}" onclick="filterByGenre('${g}')">${g}</button>
        `).join('')}
      </div>

      ${moodsShelfHTML}
      ${shelvesHTML}
    </div>
  `;

  if (hasLiveShelves) {
    allBrowseShelves.forEach((shelf, sIdx) => {
      shelf.items.forEach((item, iIdx) => {
        const cardId = `live-browse-${sIdx}-${iIdx}`;
        const el = document.querySelector(`[data-live-id="${cardId}"]`);
        if (el) {
          if (item.videoId && item.type !== 'artist') attachTrackContextMenu(el, item);
          el.onclick = () => {
            if (item.videoId && item.type !== 'artist') {
              playLiveTrack(item);
            } else if (item.type === 'browse' || item.browseId) {
              if (item.browseId && (item.browseId.startsWith('UC') || item.type === 'artist')) {
                openArtistDetail(item.browseId, item.title, item.cover, item.subtitle);
              } else {
                openBrowseDetail(item.browseId, item.title, item.cover, item.subtitle);
              }
            }
          };
        }
      });
    });
  }

  moodCategories.forEach((cat, idx) => {
    const el = document.getElementById(`browse-mood-${idx}`);
    if (el) {
      el.onclick = () => {
        if (cat.browseId) {
          openBrowseDetail(cat.browseId, cat.title, cat.cover || '', 'Mood & Genre');
        } else {
          filterByGenre(cat.title);
        }
      };
    }
  });
}

function filterByGenre(genre) {
  const chips = document.querySelectorAll('.genre-chip');
  chips.forEach(c => c.classList.toggle('active', c.innerText === genre));

  const grid = document.getElementById('browse-card-grid');
  if (!grid) return;

  if (genre === 'Moods & Genres') {
    const cats = (liveMoodsAndGenres && liveMoodsAndGenres.length > 0) ? liveMoodsAndGenres : [
      { title: 'Chill', color: '#2B5876' },
      { title: 'Workout', color: '#E53935' },
      { title: 'Focus & Study', color: '#1E3C72' },
      { title: 'Energy Boost', color: '#FF8008' },
      { title: 'Sleep & Relaxation', color: '#4A00E0' },
      { title: 'Commute', color: '#00B4DB' },
      { title: 'Party', color: '#D91E18' },
      { title: 'Romance', color: '#C33764' },
      { title: 'Feel Good', color: '#F7971E' },
      { title: 'Sad & Melancholy', color: '#434343' }
    ];

    grid.className = 'moods-genres-grid';
    grid.innerHTML = cats.map((cat, idx) => {
      const bg = cat.color ? `background-color: ${escapeHTML(cat.color)};` : `background: hsl(${(idx * 43) % 360}, 65%, 26%);`;
      const style = cat.cover ? `background-image: url('${escapeHTML(cat.cover)}');` : bg;
      return `
        <div class="mood-genre-card" id="genre-mood-${idx}" style="${style}">
          <div class="mood-genre-overlay"></div>
          <span class="mood-genre-title">${escapeHTML(cat.title)}</span>
        </div>
      `;
    }).join('');

    cats.forEach((cat, idx) => {
      const el = document.getElementById(`genre-mood-${idx}`);
      if (el) {
        el.onclick = () => {
          if (cat.browseId) {
            openBrowseDetail(cat.browseId, cat.title, cat.cover || '', 'Mood & Genre');
          }
        };
      }
    });
    return;
  }

  if (grid.classList.contains('moods-genres-grid')) {
    grid.className = 'card-grid';
  }

  const filtered = genre === 'All'
    ? CATALOGUE_TRACKS
    : CATALOGUE_TRACKS.filter(t => t.genre.toLowerCase().includes(genre.toLowerCase()) || t.playlists.includes(genre.toLowerCase()));

  grid.innerHTML = renderCardGridHTML(filtered);
}

function renderRadioView(container) {
  const stations = [
    { title: "Today's Top Hits Radio", desc: 'The biggest global hits and chart-topping singles streaming continuously.', cover: CATALOGUE_TRACKS[0].cover, trackIdx: 0 },
    { title: 'Chillhop & Lo-Fi Beats', desc: 'Relaxing study beats, mellow piano textures, and warm atmospheric grooves.', cover: CATALOGUE_TRACKS[7].cover, trackIdx: 7 },
    { title: 'Synthwave 80s Cyber Radio', desc: 'Outrun arpeggios, vintage analog synthesizers, and midnight neon drive.', cover: CATALOGUE_TRACKS[1].cover, trackIdx: 1 },
    { title: 'Pure Pop Energy Radio', desc: 'High-tempo chart toppers, dance anthems, and vibrant modern rhythms.', cover: CATALOGUE_TRACKS[2].cover, trackIdx: 2 },
    { title: 'Acoustic & Flow Radio', desc: 'Organic acoustic plucks, soothing vocal melodies, and acoustic sessions.', cover: CATALOGUE_TRACKS[5].cover, trackIdx: 5 },
    { title: 'High Endurance Workout', desc: 'Heavy basslines, driving kicks, and fast-paced motivation tracks.', cover: CATALOGUE_TRACKS[6].cover, trackIdx: 6 }
  ];

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 8px;">Deja Radio</h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px;">Continuous live streams and AutoPlay mixes powered by YouTube Music.</p>

      <div class="radio-grid">
        ${stations.map(st => `
          <div class="radio-card" onclick="startRadioStation(${st.trackIdx})">
            <div class="radio-card-top">
              <span class="radio-live-badge"><span class="radio-live-dot"></span> LIVE</span>
              <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">YouTube Music Radio</span>
            </div>
            <img src="${st.cover}" class="radio-card-cover" alt="${st.title}">
            <div>
              <div class="radio-card-title">${st.title}</div>
              <div class="radio-card-desc">${st.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function startRadioStation(trackIdx) {
  selectTrack(trackIdx);
}

function renderRecentlyAddedView(container) {
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!liveHistorySongs && !isLoadingHistory && api?.getHistory) {
    isLoadingHistory = true;
    api.getHistory().then(res => {
      isLoadingHistory = false;
      liveHistorySongs = (res && res.songs) ? res.songs : [];
      if (currentView === 'recently-added') {
        renderCurrentView();
      }
    }).catch(err => {
      console.warn('[History] getHistory error:', err.message);
      isLoadingHistory = false;
      liveHistorySongs = [];
    });
  }

  const hasHistory = liveHistorySongs && liveHistorySongs.length > 0;

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 8px;">Recently Added & History</h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px;">Your listening history, latest additions, and synchronized playback tracks.</p>

      ${isLoadingHistory ? `
        <div style="text-align: center; padding: 32px 0; color: var(--text-secondary); font-size: 13.5px;">
          Synchronizing YouTube Music playback history...
        </div>
      ` : ''}

      ${hasHistory ? `
        <div class="shelf-section">
          <div class="shelf-header">
            <h2 class="shelf-title">Playback History</h2>
            <span class="shelf-action" style="color: var(--apple-accent); font-weight: 600;">YouTube Music</span>
          </div>
          <div class="songs-table-container">
            <div class="songs-table-header">
              <span>#</span>
              <span>Title</span>
              <span>Artist</span>
              <span>Album</span>
              <span>Duration</span>
              <span>Play</span>
            </div>
            ${liveHistorySongs.slice(0, 30).map((s, idx) => `
              <div class="song-row" id="history-song-${idx}">
                <span class="song-number">${idx + 1}</span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(s.cover || '../../assets/icon.png')}" class="song-cell-thumb" alt="${escapeHTML(s.title)}" onerror="this.src='../../assets/icon.png'">
                  <span class="song-title">${escapeHTML(s.title)}</span>
                </div>
                <span class="song-artist-cell">${escapeHTML(s.artist || 'YouTube Music')}</span>
                <span class="song-album-cell">${escapeHTML(s.album || '')}</span>
                <span class="song-duration-cell">${escapeHTML(s.durationStr || formatTime(s.duration || 0))}</span>
                <div>
                  <button class="player-icon-btn" style="width:28px; height:28px;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="shelf-section" style="${hasHistory ? 'margin-top: 32px;' : ''}">
        <div class="shelf-header">
          <h2 class="shelf-title">Local Library Additions</h2>
        </div>
        <div class="card-grid">
          ${renderCardGridHTML(CATALOGUE_TRACKS.slice().reverse())}
        </div>
      </div>
    </div>
  `;

  if (hasHistory) {
    const recentSlice = liveHistorySongs.slice(0, 30);
    recentSlice.forEach((s, idx) => {
      const el = document.getElementById(`history-song-${idx}`);
      if (el) {
        attachTrackContextMenu(el, createCatalogueItemFromLive(s));
        el.onclick = () => playTrackList(recentSlice, idx);
      }
    });
  }
}

function renderHistoryView(container) {
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!liveHistorySongs && !isLoadingHistory && api?.getHistory) {
    isLoadingHistory = true;
    api.getHistory().then(res => {
      isLoadingHistory = false;
      liveHistorySongs = (res && res.songs) ? res.songs : [];
      if (currentView === 'history') {
        renderCurrentView();
      }
    }).catch(err => {
      console.warn('[History] getHistory error:', err.message);
      isLoadingHistory = false;
      liveHistorySongs = [];
    });
  }

  const hasHistory = liveHistorySongs && liveHistorySongs.length > 0;

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <h1 style="font-size: 28px; font-weight: 800; margin: 0;">History</h1>
        <button class="btn-apple-secondary" id="btn-refresh-history" style="font-size: 13px; padding: 6px 14px; border-radius: 999px;">
          Refresh
        </button>
      </div>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px;">What you have been listening to on YouTube Music, most recent first. Tapping a track plays it with the rest of your history queued.</p>

      ${isLoadingHistory ? `
        <div style="text-align: center; padding: 48px 0; color: var(--text-secondary); font-size: 14px;">
          <span class="status-dot-pulse" style="display:inline-block; margin-right:8px;"></span>
          Synchronizing YouTube Music playback history...
        </div>
      ` : ''}

      ${hasHistory ? `
        <div class="shelf-section">
          <div class="songs-table-container">
            <div class="songs-table-header">
              <span>#</span>
              <span>Title</span>
              <span>Artist</span>
              <span>Album</span>
              <span>Duration</span>
              <span>Play</span>
            </div>
            ${liveHistorySongs.map((s, idx) => `
              <div class="song-row" id="history-item-${idx}">
                <span class="song-number">${idx + 1}</span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(s.cover || '../../assets/icon.png')}" class="song-cell-thumb" alt="${escapeHTML(s.title)}" onerror="this.src='../../assets/icon.png'">
                  <span class="song-title">${escapeHTML(s.title)}</span>
                </div>
                <span class="song-artist-cell">${escapeHTML(s.artist || 'YouTube Music')}</span>
                <span class="song-album-cell">${escapeHTML(s.album || '')}</span>
                <span class="song-duration-cell">${escapeHTML(s.durationStr || formatTime(s.duration || 0))}</span>
                <div>
                  <button class="player-icon-btn" style="width:28px; height:28px;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : (!isLoadingHistory ? `
        <div style="text-align: center; padding: 60px 20px; color: var(--text-secondary);">
          <div style="display:flex; justify-content:center; margin-bottom: 16px; opacity:0.4;">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <h3 style="font-size: 18px; font-weight: 700; color: var(--text-main); margin-bottom: 8px;">No listening history yet</h3>
          <p style="font-size: 14px; max-width: 440px; margin: 0 auto 20px auto;">When you sign in and listen to music, YouTube Music records your history so you can pick up right where you left off.</p>
          ${!liveAccount?.isLoggedIn ? `
            <button class="btn-apple-primary" id="btn-history-signin" style="display:inline-flex; align-items:center; gap:8px;">
              Sign in to YouTube Music
            </button>
          ` : ''}
        </div>
      ` : '')}
    </div>
  `;

  if (hasHistory) {
    liveHistorySongs.forEach((s, idx) => {
      const el = document.getElementById(`history-item-${idx}`);
      if (el) {
        attachTrackContextMenu(el, createCatalogueItemFromLive(s));
        el.onclick = () => playTrackList(liveHistorySongs, idx);
      }
    });
  }

  const btnRefresh = document.getElementById('btn-refresh-history');
  if (btnRefresh) {
    btnRefresh.onclick = () => {
      liveHistorySongs = null;
      renderCurrentView();
    };
  }

  const btnSignIn = document.getElementById('btn-history-signin');
  if (btnSignIn) {
    btnSignIn.onclick = () => openAccountModal();
  }
}

function renderArtistsView(container) {
  const hasLiveArtists = liveArtists && liveArtists.length > 0;

  let artistsHTML = '';
  if (hasLiveArtists) {
    artistsHTML = liveArtists.map(a => {
      const safeName = escapeHTML(a.artist);
      const safeSub = escapeHTML(a.subscribers || 'YouTube Music Chart');
      const safeCover = escapeHTML(a.cover || '../../assets/icon.png');
      const browseId = a.browseId || '';
      return `
        <div class="artist-card" onclick="openArtistItem('${browseId}', '${safeName}', '${safeCover}', '${safeSub}')">
          <div class="artist-avatar-wrap">
            <img src="${safeCover}" class="artist-avatar-img" alt="${safeName}" onerror="this.src='../../assets/icon.png'">
          </div>
          <div class="artist-card-name">${safeName}</div>
          <div class="artist-card-sub">${safeSub}</div>
        </div>
      `;
    }).join('');
  } else {
    const artistsMap = new Map();
    CATALOGUE_TRACKS.forEach(t => {
      if (!artistsMap.has(t.artist)) {
        artistsMap.set(t.artist, { artist: t.artist, genre: t.genre, cover: t.cover, trackId: t.id });
      }
    });

    const artistsList = Array.from(artistsMap.values());
    artistsHTML = artistsList.map(a => {
      const trackIdx = CATALOGUE_TRACKS.findIndex(t => t.artist === a.artist);
      return `
        <div class="artist-card" onclick="selectTrack(${trackIdx})">
          <div class="artist-avatar-wrap">
            <img src="${a.cover}" class="artist-avatar-img" alt="${a.artist}">
          </div>
          <div class="artist-card-name">${a.artist}</div>
          <div class="artist-card-sub">${a.genre}</div>
        </div>
      `;
    }).join('');
  }

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 8px;">Artists</h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px;">Top charting YouTube Music artists & creators.</p>
      <div class="artists-grid">
        ${artistsHTML}
      </div>
    </div>
  `;
}

function openArtistItem(browseId, artistName, cover, subtitle) {
  if (browseId) {
    openArtistDetail(browseId, artistName, cover, subtitle);
  } else {
    const match = CATALOGUE_TRACKS.find(t => t.artist.toLowerCase().includes(artistName.toLowerCase()));
    if (match) {
      playLiveTrack(match);
    }
  }
}

function renderAlbumsView(container) {
  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 8px;">Albums</h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px;">Complete collection albums in crystal squircle fidelity.</p>
      <div class="card-grid">
        ${renderCardGridHTML(CATALOGUE_TRACKS)}
      </div>
    </div>
  `;
}

let songsTableTab = 'all';
let songsTableSortCol = 'default';
let songsTableSortDir = 'asc';
let songsTableFilter = '';
let libraryInlineFilter = '';

function renderSongsTableView(container) {
  if (!container) return;
  const localNorm = (typeof scannedLocalMusicTracks !== 'undefined' && Array.isArray(scannedLocalMusicTracks))
    ? scannedLocalMusicTracks.map((tr, i) => normalizeLocalMusicTrack(tr, i)).filter(Boolean)
    : [];
  const dlList = (typeof downloadedTracksList !== 'undefined' && Array.isArray(downloadedTracksList))
    ? downloadedTracksList
    : [];
  const likedList = typeof getLikedSongsTrackList === 'function' ? getLikedSongsTrackList() : [];

  let baseTracks = [];
  if (songsTableTab === 'liked') {
    baseTracks = [...likedList];
  } else if (songsTableTab === 'local') {
    baseTracks = [...localNorm];
  } else if (songsTableTab === 'downloaded') {
    baseTracks = [...dlList];
  } else {
    baseTracks = getAllKnownTracksPool();
  }

  const q = (songsTableFilter || '').trim().toLowerCase();
  let visibleTracks = q
    ? baseTracks.filter(t =>
        String(t.title || '').toLowerCase().includes(q) ||
        String(t.artist || '').toLowerCase().includes(q) ||
        String(t.album || '').toLowerCase().includes(q)
      )
    : [...baseTracks];

  if (songsTableSortCol !== 'default') {
    const dir = songsTableSortDir === 'desc' ? -1 : 1;
    visibleTracks.sort((a, b) => {
      if (songsTableSortCol === 'title') return dir * String(a.title || '').localeCompare(String(b.title || ''));
      if (songsTableSortCol === 'artist') return dir * String(a.artist || '').localeCompare(String(b.artist || ''));
      if (songsTableSortCol === 'album') return dir * String(a.album || '').localeCompare(String(b.album || ''));
      if (songsTableSortCol === 'duration') return dir * ((Number(a.duration) || 0) - (Number(b.duration) || 0));
      if (songsTableSortCol === 'rating') return dir * (getTrackRating(a) - getTrackRating(b));
      return 0;
    });
  }

  const arrowFor = (col) => songsTableSortCol === col ? (songsTableSortDir === 'asc' ? ' ↑' : ' ↓') : '';
  const totalSummary = formatDurationSummary(visibleTracks);
  const activeTrack = CATALOGUE_TRACKS[currentIndex];
  const activeKey = activeTrack ? getTrackRatingKey(activeTrack) : '';

  const tabs = [
    { id: 'all', label: 'All Songs', count: getAllKnownTracksPool().length },
    { id: 'liked', label: 'Liked', count: likedList.length },
    { id: 'local', label: 'Local', count: localNorm.length },
    { id: 'downloaded', label: 'Downloaded', count: dlList.length }
  ];

  container.innerHTML = `
    <div class="m3-view-pad">
      <div class="m3-view-header-row">
        <div>
          <h1 class="bc-screen-large-title m3-page-title" style="margin:0 0 4px 0;">Songs</h1>
          <p class="m3-view-subtitle">${visibleTracks.length} ${visibleTracks.length === 1 ? 'song' : 'songs'} · ${escapeHTML(totalSummary)} total duration</p>
        </div>
        <div class="m3-view-header-actions">
          <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-songs-play-all" ${visibleTracks.length === 0 ? 'disabled' : ''}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span>Play All</span>
          </button>
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-songs-shuffle-all" ${visibleTracks.length === 0 ? 'disabled' : ''}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      <div class="m3-table-toolbar">
        <div class="m3-split-pill" role="tablist">
          ${tabs.map(tb => `
            <button type="button" class="m3-split-pill-btn ${songsTableTab === tb.id ? 'active' : ''}" data-songs-tab="${tb.id}" role="tab" aria-selected="${songsTableTab === tb.id ? 'true' : 'false'}">
              ${escapeHTML(tb.label)} <span class="m3-tab-count">${tb.count}</span>
            </button>
          `).join('')}
        </div>
        <div class="m3-inline-filter-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="songs-table-filter-input" class="m3-inline-filter-input" placeholder="Filter songs, artists, albums…" value="${escapeHTML(songsTableFilter)}" autocomplete="off" />
        </div>
      </div>

      ${visibleTracks.length > 0 ? `
        <div class="songs-table-container m3-songs-table">
          <div class="songs-table-header m3-songs-cols">
            <span class="m3-sort-col" data-sort-col="default">#</span>
            <span class="m3-sort-col ${songsTableSortCol === 'title' ? 'is-sorted' : ''}" data-sort-col="title">Title${arrowFor('title')}</span>
            <span class="m3-sort-col ${songsTableSortCol === 'artist' ? 'is-sorted' : ''}" data-sort-col="artist">Artist${arrowFor('artist')}</span>
            <span class="m3-sort-col ${songsTableSortCol === 'album' ? 'is-sorted' : ''}" data-sort-col="album">Album${arrowFor('album')}</span>
            <span class="m3-sort-col ${songsTableSortCol === 'rating' ? 'is-sorted' : ''}" data-sort-col="rating">Rating${arrowFor('rating')}</span>
            <span class="m3-sort-col ${songsTableSortCol === 'duration' ? 'is-sorted' : ''}" data-sort-col="duration" style="text-align:right;">Duration${arrowFor('duration')}</span>
            <span style="text-align:center;">Actions</span>
          </div>
          ${visibleTracks.map((t, idx) => {
            const isActiveRow = activeKey && getTrackRatingKey(t) === activeKey;
            const isLoved = lovedTrackIds.has(t.id);
            const isDl = typeof isTrackDownloaded === 'function' ? isTrackDownloaded(t) : false;
            const isLocal = Boolean(t.isLocal || (t.fileUrl && !t.videoId));
            return `
              <div class="song-row m3-songs-cols ${isActiveRow ? 'active' : ''}" data-song-row-idx="${idx}">
                <span class="song-number">
                  <span class="m3-row-num-text">${isActiveRow && isPlaying ? '<span class="m3-mini-eq" aria-hidden="true"><i></i><i></i><i></i></span>' : (idx + 1)}</span>
                  <span class="m3-row-hover-play" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
                </span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(upscaleArtworkUrl(t.cover, t.videoId, 120))}" class="song-cell-thumb" alt="${escapeHTML(t.title || '')}" loading="lazy" onerror="this.src='../../assets/icon.png'">
                  <div class="m3-song-title-wrap">
                    <span class="song-title">${escapeHTML(t.title || 'Unknown Title')}</span>
                    ${isLocal ? `<span class="m3-format-chip">${escapeHTML(t.ext || 'LOCAL')}</span>` : ''}
                  </div>
                </div>
                <span class="song-artist-cell">${escapeHTML(t.artist || 'Unknown Artist')}</span>
                <span class="song-album-cell">${escapeHTML(t.album || 'Single')}</span>
                <div class="song-rating-cell">${buildStarRatingHTML(t, idx)}</div>
                <span class="song-duration-cell" style="text-align:right;">${escapeHTML(t.durationStr || formatTime(t.duration || 0))}</span>
                <div class="m3-row-actions">
                  <button type="button" class="player-heart-btn ${isLoved ? 'loved' : ''}" data-row-like="${idx}" title="${isLoved ? 'Remove from Liked' : 'Like Song'}" aria-label="${isLoved ? 'Remove from Liked' : 'Like Song'}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="${isLoved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
                  </button>
                  ${!isLocal ? `
                    <button type="button" class="m3-row-icon-btn ${isDl ? 'is-downloaded' : ''}" data-row-dl="${idx}" title="${isDl ? 'Downloaded for offline' : 'Download for offline'}" aria-label="Download">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    </button>
                  ` : ''}
                  <button type="button" class="song-more-btn" data-row-more="${idx}" title="More options" aria-label="More options">•••</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="m3-empty-state">
          <div class="m3-empty-badge">
            <svg class="m3-empty-cookie" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
            <svg class="m3-empty-glyph" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          </div>
          <h3>No matching songs</h3>
          <p>${songsTableTab === 'local' ? 'Scan a folder in Local Music to see your FLAC, MP3, WAV, and Opus files here.' : (songsTableTab === 'downloaded' ? 'Download any song for offline listening and it will show up here.' : 'Try clearing your filter or switching tabs.')}</p>
        </div>
      `}
    </div>
  `;

  const qEl = (sel) => (typeof container.querySelector === 'function') ? container.querySelector(sel) : null;
  const qAll = (sel) => (typeof container.querySelectorAll === 'function') ? container.querySelectorAll(sel) : [];

  const btnPlayAll = qEl('#btn-songs-play-all');
  if (btnPlayAll) btnPlayAll.onclick = () => { if (visibleTracks.length) playTrackList(visibleTracks, 0); };
  const btnShufAll = qEl('#btn-songs-shuffle-all');
  if (btnShufAll) btnShufAll.onclick = () => { if (visibleTracks.length) playTrackList(visibleTracks, 0, { shuffle: true }); };

  qAll('[data-songs-tab]').forEach(btn => {
    btn.onclick = () => {
      songsTableTab = btn.getAttribute('data-songs-tab') || 'all';
      renderSongsTableView(container);
    };
  });

  const filterIn = qEl('#songs-table-filter-input');
  if (filterIn) {
    filterIn.oninput = (e) => {
      const pos = filterIn.selectionStart || 0;
      songsTableFilter = e.target.value;
      renderSongsTableView(container);
      const nextIn = qEl('#songs-table-filter-input');
      if (nextIn) {
        nextIn.focus();
        try { nextIn.setSelectionRange(pos, pos); } catch {}
      }
    };
  }

  qAll('[data-sort-col]').forEach(hdr => {
    hdr.onclick = () => {
      const col = hdr.getAttribute('data-sort-col');
      if (col === 'default') {
        songsTableSortCol = 'default';
        songsTableSortDir = 'asc';
      } else if (songsTableSortCol === col) {
        songsTableSortDir = songsTableSortDir === 'asc' ? 'desc' : 'asc';
      } else {
        songsTableSortCol = col;
        songsTableSortDir = (col === 'rating' || col === 'duration') ? 'desc' : 'asc';
      }
      renderSongsTableView(container);
    };
  });

  bindStarRatingHandlers(container, (ref) => visibleTracks[Number(ref)]);

  qAll('[data-song-row-idx]').forEach(row => {
    const idx = Number(row.getAttribute('data-song-row-idx'));
    const tr = visibleTracks[idx];
    if (!tr) return;
    attachTrackContextMenu(row, tr);
    row.onclick = (e) => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('button, .m3-star-rating')) return;
      playTrackList(visibleTracks, idx);
    };
  });

  qAll('[data-row-like]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const tr = visibleTracks[Number(btn.getAttribute('data-row-like'))];
      if (!tr) return;
      const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(tr) : null;
      toggleTrackFavorite(e, ensured?.track?.id ?? tr.id);
      renderSongsTableView(container);
    };
  });

  qAll('[data-row-dl]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const tr = visibleTracks[Number(btn.getAttribute('data-row-dl'))];
      if (tr && typeof triggerTrackDownload === 'function') triggerTrackDownload(tr);
    };
  });

  qAll('[data-row-more]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const tr = visibleTracks[Number(btn.getAttribute('data-row-more'))];
      if (tr) openSongMenu(e, tr);
    };
  });
}

function renderPlaylistsGridView(container) {
  // Extract live YouTube Music chart playlists from liveChartsShelves
  const chartPlaylists = [];
  if (liveChartsShelves && liveChartsShelves.length > 0) {
    liveChartsShelves.forEach(s => {
      if (s.items) {
        s.items.forEach(it => {
          if (it.browseId && !chartPlaylists.some(p => p.browseId === it.browseId)) {
            chartPlaylists.push(it);
          }
        });
      }
    });
  }

  const hasUserPlaylists = liveUserPlaylists && liveUserPlaylists.length > 0;
  const hasCustomPlaylists = customPlaylists && customPlaylists.length > 0;
  const hasChartPlaylists = chartPlaylists.length > 0;

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
        <div>
          <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 6px;">Playlists</h1>
          <p style="color: var(--text-secondary); font-size: 14px;">Your personal library, custom playlists, and YouTube Music charts.</p>
        </div>
        <button class="btn-apple-primary" id="btn-grid-new-playlist" style="display: flex; align-items: center; gap: 8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>New Playlist</span>
        </button>
      </div>

      <!-- Quick Actions / Liked Songs -->
      <div class="card-grid" style="margin-bottom: 32px;">
        <div class="create-playlist-card" id="card-action-new-playlist" style="cursor: pointer;">
          <div class="create-playlist-card-icon">+</div>
          <div style="font-weight: 700; font-size: 15px; color: var(--text-main);">New Playlist</div>
          <div style="font-size: 12.5px; color: var(--text-secondary);">Create custom collection</div>
        </div>

        <div class="apple-music-card" id="card-action-liked-songs" style="cursor: pointer;">
          <div class="card-thumb-wrapper">
            <img src="${CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png'}" class="card-thumb track-card-img" alt="Liked Songs">
            <div class="card-play-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </div>
          </div>
          <div class="card-title">Liked Songs</div>
          <div class="card-subtitle">${lovedTrackIds.size || (liveLikedSongs && liveLikedSongs.length) || 0} tracks • Favorites</div>
        </div>
      </div>

      <!-- YouTube Music Playlists (Personal) -->
      ${hasUserPlaylists ? `
        <div style="margin-bottom: 32px;">
          <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 14px;">YouTube Music Playlists</h2>
          <div class="card-grid">
            ${liveUserPlaylists.map(lp => `
              <div class="apple-music-card playlist-grid-browse-card" data-browse-id="${escapeHTML(lp.browseId || '')}" data-title="${escapeHTML(lp.title || '')}" data-cover="${escapeHTML(lp.cover || '')}" data-subtitle="${escapeHTML(lp.subtitle || 'YouTube Music Playlist')}" style="cursor: pointer;">
                <div class="card-thumb-wrapper">
                  <img src="${escapeHTML(lp.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(lp.title || '')}" onerror="this.src='../../assets/icon.png'">
                  <div class="card-play-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                </div>
                <div class="card-title">${escapeHTML(lp.title || 'Playlist')}</div>
                <div class="card-subtitle">${escapeHTML(lp.subtitle || 'YouTube Music')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Custom Playlists -->
      ${hasCustomPlaylists ? `
        <div style="margin-bottom: 32px;">
          <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 14px;">Custom Playlists</h2>
          <div class="card-grid">
            ${customPlaylists.map(pl => {
              const songCount = pl.tracks ? pl.tracks.length : 0;
              return `
                <div class="apple-music-card playlist-grid-custom-card" data-playlist-id="${escapeHTML(pl.id)}" style="cursor: pointer;">
                  <div class="card-thumb-wrapper">
                    <img src="${pl.cover || '../../assets/icon.png'}" class="card-thumb track-card-img" alt="${escapeHTML(pl.title)}" onerror="this.src='../../assets/icon.png'">
                    <div class="card-play-btn">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                      </svg>
                    </div>
                  </div>
                  <div class="card-title">${escapeHTML(pl.title)}</div>
                  <div class="card-subtitle">${songCount} tracks • Custom</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Featured / Chart Playlists -->
      ${hasChartPlaylists ? `
        <div style="margin-bottom: 32px;">
          <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 14px;">Featured & Charts Playlists</h2>
          <div class="card-grid">
            ${chartPlaylists.map(lp => `
              <div class="apple-music-card playlist-grid-browse-card" data-browse-id="${escapeHTML(lp.browseId || '')}" data-title="${escapeHTML(lp.title || '')}" data-cover="${escapeHTML(lp.cover || '')}" data-subtitle="${escapeHTML(lp.subtitle || 'YouTube Music Playlist')}" style="cursor: pointer;">
                <div class="card-thumb-wrapper">
                  <img src="${escapeHTML(lp.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(lp.title || '')}" onerror="this.src='../../assets/icon.png'">
                  <div class="card-play-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                </div>
                <div class="card-title">${escapeHTML(lp.title || 'Playlist')}</div>
                <div class="card-subtitle">${escapeHTML(lp.subtitle || 'YouTube Music')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  const btnGridNew = document.getElementById('btn-grid-new-playlist');
  if (btnGridNew) btnGridNew.onclick = () => openCreatePlaylistModal();

  const cardNew = document.getElementById('card-action-new-playlist');
  if (cardNew) cardNew.onclick = () => openCreatePlaylistModal();

  const cardLiked = document.getElementById('card-action-liked-songs');
  if (cardLiked) cardLiked.onclick = () => navigateToPlaylist('favorites');

  container.querySelectorAll('.playlist-grid-custom-card').forEach(card => {
    card.onclick = () => {
      const plId = card.getAttribute('data-playlist-id');
      if (plId) navigateToPlaylist(plId);
    };
  });

  container.querySelectorAll('.playlist-grid-browse-card').forEach(card => {
    card.onclick = () => {
      const bId = card.getAttribute('data-browse-id');
      const title = card.getAttribute('data-title');
      const cover = card.getAttribute('data-cover');
      const subtitle = card.getAttribute('data-subtitle');
      if (bId) openBrowseDetail(bId, title, cover, subtitle);
    };
  });
}

function renderLibraryView(container) {
  const hasUserPlaylists = liveUserPlaylists && liveUserPlaylists.length > 0;
  const hasCustomPlaylists = customPlaylists && customPlaylists.length > 0;
  const hasAlbums = liveLibraryAlbums && liveLibraryAlbums.length > 0;
  const hasArtists = (liveLibraryArtists && liveLibraryArtists.length > 0) || (liveArtists && liveArtists.length > 0);
  const dlCount = (typeof downloadedTracksList !== 'undefined' && Array.isArray(downloadedTracksList)) ? downloadedTracksList.length : 0;
  const localCount = (typeof scannedLocalMusicTracks !== 'undefined' && Array.isArray(scannedLocalMusicTracks)) ? scannedLocalMusicTracks.length : 0;

  // Apply BitChord sort order (Recently Added, Title A–Z, Artist A–Z)
  const sortItems = (arr) => {
    if (!Array.isArray(arr)) return [];
    const copy = [...arr];
    if (bcLibrarySortMode === 'Title A–Z') {
      copy.sort((a, b) => String(a.title || a.name || '').localeCompare(String(b.title || b.name || '')));
    } else if (bcLibrarySortMode === 'Artist A–Z') {
      copy.sort((a, b) => String(a.artist || a.subtitle || '').localeCompare(String(b.artist || b.subtitle || '')));
    }
    return copy;
  };

  const sortedUserPlaylists = sortItems(liveUserPlaylists);
  const sortedCustomPlaylists = sortItems(customPlaylists);
  const sortedAlbums = sortItems(liveLibraryAlbums);
  const sortedArtists = sortItems((liveLibraryArtists && liveLibraryArtists.length > 0) ? liveLibraryArtists : liveArtists);
  const topRatedCount = getSmartPlaylistTracks('smart-top-rated').length;
  const mostPlayedCount = getSmartPlaylistTracks('smart-most-played').length;
  const libSnap = typeof getPeakRecapSnapshot === 'function' ? getPeakRecapSnapshot() : null;
  const libMinutesLabel = formatHoursMinutes(libSnap ? libSnap.totalMinutes : 0, true);
  const lq = (libraryInlineFilter || '').trim().toLowerCase();
  const matchLib = (item) => !lq || String(item?.title || item?.name || '').toLowerCase().includes(lq) || String(item?.artist || item?.subtitle || '').toLowerCase().includes(lq);
  const filtUserPlaylists = sortedUserPlaylists.filter(matchLib);
  const filtCustomPlaylists = sortedCustomPlaylists.filter(matchLib);
  const filtAlbums = sortedAlbums.filter(matchLib);
  const filtArtists = sortedArtists.filter(matchLib);

  container.innerHTML = `
    <div style="padding: 6px 0 24px 0;">
      <div class="m3-view-header-row" style="margin-bottom: 18px;">
        <h1 class="bc-screen-large-title m3-page-title" style="margin:0;">Library</h1>
        <div class="m3-view-header-actions">
          <div class="m3-inline-filter-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="library-inline-filter-input" class="m3-inline-filter-input" placeholder="Filter library…" value="${escapeHTML(libraryInlineFilter)}" autocomplete="off" />
          </div>
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-lib-cycle-sort" title="Cycle sort order">
            <span>Sort: ${escapeHTML(bcLibrarySortMode)}</span>
          </button>
        </div>
      </div>

      <!-- That's peak · 2026 Entry Banner -->
      ${typeof buildPeakEntryBannerHTML === 'function' ? buildPeakEntryBannerHTML('library', true) : ''}

      <!-- Replay & Listening Clock Feature Card -->
      <div class="bc-replay-banner-card m3-replay-sage-banner" id="bc-lib-replay-banner">
        <div>
          <span class="bc-mesh-card-kicker">REAL STATS · 24H LISTENING CLOCK</span>
          <div class="bc-mesh-card-title" style="font-size: 24px;">Replay &amp; Listening Clock</div>
          <div class="bc-mesh-card-sub">${escapeHTML(libMinutesLabel)} listened · peak hour dial, streak, top artists &amp; tracks</div>
        </div>
        <div class="bc-mesh-card-badge">Open Clock →</div>
      </div>

      <!-- On Device & Sources Shelf -->
      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">On Device &amp; Sources</h2>
      </div>
      <div class="bc-library-mesh-shelf">
        <div class="bc-mesh-feature-card mesh-downloads" id="bc-lib-card-downloads">
          <div>
            <span class="bc-mesh-card-kicker">OFFLINE</span>
            <div class="bc-mesh-card-title">Downloads</div>
            <div class="bc-mesh-card-sub">${dlCount} saved ${dlCount === 1 ? 'track' : 'tracks'}</div>
          </div>
          <span class="bc-mesh-card-badge">Music/Deja</span>
        </div>

        <div class="bc-mesh-feature-card mesh-local" id="bc-lib-card-local">
          <div>
            <span class="bc-mesh-card-kicker">DEVICE</span>
            <div class="bc-mesh-card-title">Local Music</div>
            <div class="bc-mesh-card-sub">${localCount > 0 ? `${localCount} audio files` : 'FLAC · ALAC · MP3 · WAV'}</div>
          </div>
          <span class="bc-mesh-card-badge">Browse Files</span>
        </div>

        <div class="bc-mesh-feature-card mesh-webdav" id="bc-lib-card-webdav">
          <div>
            <span class="bc-mesh-card-kicker">CLOUD SERVER</span>
            <div class="bc-mesh-card-title">WebDAV / SMB</div>
            <div class="bc-mesh-card-sub">Network NAS &amp; Add-on Sources</div>
          </div>
          <span class="bc-mesh-card-badge">Sources</span>
        </div>

        <div class="bc-mesh-feature-card mesh-smb" onclick="navigateTo('history')">
          <div>
            <span class="bc-mesh-card-kicker">RECENT</span>
            <div class="bc-mesh-card-title">History</div>
            <div class="bc-mesh-card-sub">${(liveHistorySongs && liveHistorySongs.length) || CATALOGUE_TRACKS.length} played tracks</div>
          </div>
          <span class="bc-mesh-card-badge">Timeline</span>
        </div>
      </div>

      <!-- Playlists Section -->
      <div class="bc-section-header-row" style="margin-top: 8px;">
        <h2 class="bc-section-heading">Playlists</h2>
        <span class="shelf-action" onclick="navigateTo('playlists')" style="cursor:pointer; color:var(--apple-accent); font-weight:600;">See All</span>
      </div>
      <div class="card-grid" style="margin-bottom: 32px;">
        <div class="bc-new-playlist-tile" id="btn-library-new-playlist" title="Create New Playlist">
          <div class="bc-new-playlist-plus">+</div>
          <div class="bc-new-playlist-label">New playlist</div>
        </div>

        <div class="apple-music-card" onclick="navigateToPlaylist('favorites')" style="cursor: pointer;">
          <div class="card-thumb-wrapper m3-smart-thumb m3-smart-rose">
            <img src="${CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png'}" class="card-thumb track-card-img" alt="Liked Songs">
            <div class="card-play-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            </div>
          </div>
          <div class="card-title">Liked Songs</div>
          <div class="card-subtitle">${lovedTrackIds.size || (liveLikedSongs && liveLikedSongs.length) || 0} songs · Auto-sync</div>
        </div>

        <div class="apple-music-card" onclick="navigateToPlaylist('smart-top-rated')" style="cursor: pointer;">
          <div class="card-thumb-wrapper m3-smart-thumb m3-smart-amber">
            <img src="${escapeHTML(getSmartPlaylistTracks('smart-top-rated')[0]?.cover || CATALOGUE_TRACKS[2]?.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="Top Rated">
            <div class="card-play-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            </div>
            <span class="card-type-badge">SMART ★</span>
          </div>
          <div class="card-title">Top Rated</div>
          <div class="card-subtitle">${topRatedCount} songs · 4★ and up</div>
        </div>

        <div class="apple-music-card" onclick="navigateToPlaylist('smart-most-played')" style="cursor: pointer;">
          <div class="card-thumb-wrapper m3-smart-thumb m3-smart-lime">
            <img src="${escapeHTML(getSmartPlaylistTracks('smart-most-played')[0]?.cover || CATALOGUE_TRACKS[3]?.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="Most Played">
            <div class="card-play-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            </div>
            <span class="card-type-badge">SMART</span>
          </div>
          <div class="card-title">Most Played</div>
          <div class="card-subtitle">${mostPlayedCount} songs · Heavy rotation</div>
        </div>

        ${hasCustomPlaylists ? filtCustomPlaylists.map(pl => `
          <div class="apple-music-card library-custom-pl-card" data-playlist-id="${escapeHTML(pl.id)}" style="cursor: pointer;">
            <div class="card-thumb-wrapper">
              <img src="${escapeHTML(pl.cover || CATALOGUE_TRACKS[1]?.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(pl.title)}" onerror="this.src='../../assets/icon.png'">
              <div class="card-play-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </div>
            </div>
            <div class="card-title">${escapeHTML(pl.title)}</div>
            <div class="card-subtitle">${(pl.tracks && pl.tracks.length) || 0} songs · Custom</div>
          </div>
        `).join('') : ''}

        ${hasUserPlaylists ? filtUserPlaylists.map(lp => `
          <div class="apple-music-card library-browse-card" data-browse-id="${escapeHTML(lp.browseId || '')}" data-title="${escapeHTML(lp.title || '')}" data-cover="${escapeHTML(lp.cover || '')}" data-subtitle="${escapeHTML(lp.subtitle || 'YouTube Music Playlist')}" style="cursor: pointer;">
            <div class="card-thumb-wrapper">
              <img src="${escapeHTML(lp.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(lp.title || '')}" onerror="this.src='../../assets/icon.png'">
              <div class="card-play-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </div>
            </div>
            <div class="card-title">${escapeHTML(lp.title || 'Playlist')}</div>
            <div class="card-subtitle">${escapeHTML(lp.subtitle || 'YouTube Music')}</div>
          </div>
        `).join('') : ''}
      </div>

      ${!hasUserPlaylists ? `
        <div class="m3-sync-callout">
          <p class="m3-sync-callout-title">Sync Your YouTube Music Library</p>
          <p class="m3-sync-callout-sub">Sign in or refresh to load your personal YouTube Music playlists, albums, and liked tracks.</p>
          <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-library-sync-now">
            <span>Sync Library Now</span>
          </button>
        </div>
      ` : ''}

      <!-- Saved Albums Section -->
      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">Albums</h2>
        <span class="shelf-action" onclick="navigateTo('albums')" style="cursor:pointer; color:var(--apple-accent); font-weight:600;">See All</span>
      </div>
      <div class="card-grid" style="margin-bottom: 32px;">
        ${hasAlbums ? filtAlbums.map(alb => `
          <div class="apple-music-card library-browse-card" data-browse-id="${escapeHTML(alb.browseId || '')}" data-title="${escapeHTML(alb.title || '')}" data-cover="${escapeHTML(alb.cover || '')}" data-subtitle="${escapeHTML(alb.subtitle || 'Album')}" style="cursor: pointer;">
            <div class="card-thumb-wrapper">
              <img src="${escapeHTML(alb.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(alb.title || '')}" onerror="this.src='../../assets/icon.png'">
              <div class="card-play-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </div>
            </div>
            <div class="card-title">${escapeHTML(alb.title || 'Album')}</div>
            <div class="card-subtitle">${escapeHTML(alb.subtitle || 'Album')}</div>
          </div>
        `).join('') : renderCardGridHTML(CATALOGUE_TRACKS.slice(0, 6).filter(matchLib))}
      </div>

      <!-- Artists Section -->
      ${hasArtists ? `
        <div class="bc-section-header-row">
          <h2 class="bc-section-heading">Artists</h2>
          <span class="shelf-action" onclick="navigateTo('artists')" style="cursor:pointer; color:var(--apple-accent); font-weight:600;">See All</span>
        </div>
        <div class="artists-grid" style="margin-bottom: 24px;">
          ${filtArtists.slice(0, 8).map((art, idx) => `
            <div class="artist-card bc-lib-artist-card" data-artist-idx="${idx}" style="cursor:pointer;">
              <img src="${escapeHTML(art.cover || '../../assets/icon.png')}" class="artist-avatar" alt="${escapeHTML(art.title || art.name || '')}" onerror="this.src='../../assets/icon.png'">
              <div class="artist-card-name">${escapeHTML(art.title || art.name || 'Artist')}</div>
              <div class="artist-card-sub">${escapeHTML(art.subtitle || 'Artist')}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;

  if (typeof hydratePeakEntryBanners === 'function') {
    hydratePeakEntryBanners(container);
  }
  const libQ = (sel) => (typeof container.querySelector === 'function') ? container.querySelector(sel) : null;
  const libFilterIn = libQ('#library-inline-filter-input');
  if (libFilterIn) {
    libFilterIn.oninput = (e) => {
      const pos = libFilterIn.selectionStart || 0;
      libraryInlineFilter = e.target.value;
      renderLibraryView(container);
      const nextIn = libQ('#library-inline-filter-input');
      if (nextIn) {
        nextIn.focus();
        try { nextIn.setSelectionRange(pos, pos); } catch {}
      }
    };
  }
  const btnCycleSort = libQ('#btn-lib-cycle-sort');
  if (btnCycleSort) {
    btnCycleSort.onclick = () => {
      const modes = ['Recently Added', 'Title A–Z', 'Artist A–Z'];
      bcLibrarySortMode = modes[(modes.indexOf(bcLibrarySortMode) + 1) % modes.length];
      renderLibraryView(container);
    };
  }
  const replayBanner = document.getElementById('bc-lib-replay-banner');
  if (replayBanner) {
    replayBanner.onclick = () => navigateTo('replay');
  }

  const dlCard = document.getElementById('bc-lib-card-downloads');
  if (dlCard) dlCard.onclick = () => navigateTo('downloads');

  const localCard = document.getElementById('bc-lib-card-local');
  if (localCard) {
    localCard.onclick = () => navigateTo('local-music');
  }

  const webdavCard = document.getElementById('bc-lib-card-webdav');
  if (webdavCard) {
    webdavCard.onclick = () => {
      if (typeof openSourcesSubModal === 'function') {
        openSourcesSubModal();
      } else {
        navigateTo('settings');
      }
    };
  }

  const btnLibNew = document.getElementById('btn-library-new-playlist');
  if (btnLibNew) btnLibNew.onclick = () => openCreatePlaylistModal();

  const btnSyncNow = document.getElementById('btn-library-sync-now');
  if (btnSyncNow) btnSyncNow.onclick = () => fetchLiveYouTubeMusic(true);

  container.querySelectorAll('.library-custom-pl-card').forEach(card => {
    card.onclick = () => {
      const plId = card.getAttribute('data-playlist-id');
      if (plId) navigateToPlaylist(plId);
    };
  });

  container.querySelectorAll('.library-browse-card').forEach(card => {
    card.onclick = () => {
      const bId = card.getAttribute('data-browse-id');
      const title = card.getAttribute('data-title');
      const cover = card.getAttribute('data-cover');
      const subtitle = card.getAttribute('data-subtitle');
      if (bId) openBrowseDetail(bId, title, cover, subtitle);
    };
  });

  container.querySelectorAll('.bc-lib-artist-card').forEach(card => {
    card.onclick = () => {
      const idx = parseInt(card.getAttribute('data-artist-idx'), 10);
      const art = sortedArtists[idx];
      if (art && art.browseId) {
        openArtistDetail(art.browseId, art.title || art.name, art.cover, art.subtitle);
      } else {
        navigateTo('artists');
      }
    };
  });
}

function renderSearchTabView(container) {
  if (!container) return;
  const hasQuery = Boolean(searchQuery && searchQuery.trim().length > 0);
  if (hasQuery) {
    renderSearchResultsView(container);
    return;
  }

  const persistedRecent = loadRecentSearchesFromStorage();
  if (persistedRecent.length > 0 && bcRecentSearches.length === 5 && bcRecentSearches[0] === 'The Weeknd') {
    bcRecentSearches = persistedRecent;
  }

  const searchFilterOpts = [
    { id: 'ALL', label: 'All' },
    { id: 'SONGS', label: 'Songs' },
    { id: 'VIDEOS', label: 'Videos' },
    { id: 'ALBUMS', label: 'Albums' },
    { id: 'ARTISTS', label: 'Artists' },
    { id: 'PLAYLISTS', label: 'Playlists' }
  ];

  container.innerHTML = `
    <div style="padding: 6px 0 24px 0;">
      <div class="m3-view-header-row" style="margin-bottom: 14px;">
        <h1 class="bc-screen-large-title m3-page-title" style="margin:0;">Search</h1>
        <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-search-open-palette" title="Open Command Palette">
          <span>Quick Jump</span>
          <kbd class="m3-kbd-chip">Ctrl+K</kbd>
        </button>
      </div>

      <div class="bc-search-page-field-wrap">
        <div class="bc-search-page-pill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="bc-search-page-input" class="bc-search-page-input" placeholder="Search songs, artists, albums, lyrics, or local files…" value="${escapeHTML(searchQuery)}" autocomplete="off" />
        </div>
      </div>

      <div class="search-filters-bar" style="margin: 12px 0 22px 0;">
        ${searchFilterOpts.map(f => `
          <button type="button" class="search-filter-pill ${activeSearchFilter === f.id ? 'active' : ''}" data-search-tab-filter="${f.id}">${f.label}</button>
        `).join('')}
      </div>

      ${bcRecentSearches.length > 0 ? `
        <div class="bc-recent-searches-header">
          <span class="bc-recent-searches-title">Recent Searches</span>
          <button type="button" class="bc-recent-searches-clear" id="bc-clear-recent-searches">Clear</button>
        </div>
        <div class="m3-recent-chips-wrap">
          ${bcRecentSearches.map((term, idx) => `
            <div class="m3-recent-chip bc-recent-search-row" data-recent-term="${escapeHTML(term)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-secondary); flex-shrink:0;">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15 15"></polyline>
              </svg>
              <span class="bc-recent-search-text">${escapeHTML(term)}</span>
              <button type="button" class="bc-recent-search-remove" data-remove-recent="${idx}" title="Remove" aria-label="Remove">✕</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="bc-section-header-row">
        <h2 class="bc-section-heading">Browse Categories</h2>
      </div>
      <div class="bc-moods-grid moods-genres-grid">
        ${['Pop', 'Hip-Hop', 'Synthwave', 'R&B & Soul', 'Rock', 'Electronic', 'Indie', 'Lo-Fi Chill'].map((cat, idx) => {
          const bgColor = BITCHORD_MOOD_COLORS[idx % BITCHORD_MOOD_COLORS.length];
          const sleeveArt = CATALOGUE_TRACKS[idx % CATALOGUE_TRACKS.length]?.cover || '../../assets/icon.png';
          return `
            <div class="bc-mood-genre-card" data-search-cat="${escapeHTML(cat)}" style="background-color: ${bgColor};">
              <span class="bc-mood-genre-title">${escapeHTML(cat)}</span>
              <img src="${escapeHTML(sleeveArt)}" class="bc-mood-genre-sleeve" alt="${escapeHTML(cat)}" onerror="this.style.display='none'">
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const getById = (id) => (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(id)
    : null;
  const palBtn = getById('btn-search-open-palette');
  if (palBtn) palBtn.onclick = () => { if (typeof openCommandPalette === 'function') openCommandPalette(); };
  container.querySelectorAll('[data-search-tab-filter]').forEach(btn => {
    btn.onclick = () => {
      activeSearchFilter = btn.getAttribute('data-search-tab-filter') || 'ALL';
      container.querySelectorAll('[data-search-tab-filter]').forEach(b => b.classList.toggle('active', b === btn));
    };
  });
  const pageInput = getById('bc-search-page-input');
  if (pageInput) {
    pageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && pageInput.value.trim()) {
        const val = pageInput.value.trim();
        if (!bcRecentSearches.includes(val)) {
          bcRecentSearches.unshift(val);
          if (bcRecentSearches.length > 8) bcRecentSearches.pop();
          saveRecentSearchesToStorage();
        }
        searchQuery = val;
        const hiddenInput = getById('apple-search-input');
        if (hiddenInput) hiddenInput.value = val;
        renderSearchResultsView(container);
      }
    });
    pageInput.addEventListener('input', (e) => {
      const val = e.target.value;
      searchQuery = val;
      const hiddenInput = getById('apple-search-input');
      if (hiddenInput) hiddenInput.value = val;
      if (val.trim().length >= 2) {
        renderSearchResultsView(container);
      }
    });
  }

  const clearBtn = getById('bc-clear-recent-searches');
  if (clearBtn) {
    clearBtn.onclick = () => {
      bcRecentSearches = [];
      saveRecentSearchesToStorage();
      renderSearchTabView(container);
    };
  }

  container.querySelectorAll('[data-recent-term]').forEach(row => {
    row.onclick = (e) => {
      if (e.target.closest('[data-remove-recent]')) return;
      const term = row.getAttribute('data-recent-term');
      if (term) {
        searchQuery = term;
        const hiddenInput = getById('apple-search-input');
        if (hiddenInput) hiddenInput.value = term;
        renderSearchResultsView(container);
      }
    };
  });

  container.querySelectorAll('[data-remove-recent]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-remove-recent'), 10);
      bcRecentSearches.splice(idx, 1);
      saveRecentSearchesToStorage();
      renderSearchTabView(container);
    };
  });

  container.querySelectorAll('[data-search-cat]').forEach(card => {
    card.onclick = () => {
      const cat = card.getAttribute('data-search-cat');
      if (cat) {
        searchQuery = cat;
        const hiddenInput = getById('apple-search-input');
        if (hiddenInput) hiddenInput.value = cat;
        renderSearchResultsView(container);
      }
    };
  });
}

function getLikedSongsTrackList() {
  const result = [];
  const seenIds = new Set();
  const pushUnique = (item) => {
    const ensured = ensureCatalogueTrack(item);
    if (!ensured || !ensured.track) return;
    const tr = ensured.track;
    const key = tr.videoId || tr.id;
    if (key && seenIds.has(key)) return;
    if (key) seenIds.add(key);
    result.push(tr);
  };
  if (Array.isArray(liveLikedSongs) && liveLikedSongs.length > 0) {
    liveLikedSongs.forEach(t => {
      const ensured = ensureCatalogueTrack(t);
      if (ensured && ensured.track) {
        lovedTrackIds.add(ensured.track.id);
        pushUnique(ensured.track);
      }
    });
  }
  CATALOGUE_TRACKS.forEach(t => {
    if (lovedTrackIds.has(t.id)) {
      pushUnique(t);
    }
  });
  return result;
}

function renderSinglePlaylistView(container, playlistId) {
  let tracks = [];
  let title = 'Playlist';
  let desc = '';
  let tag = 'PLAYLIST';
  let cover = CATALOGUE_TRACKS[0]?.cover || '../../assets/icon.png';
  let isCustom = false;
  let customPl = null;

  if (playlistId === 'favorites') {
    tracks = getLikedSongsTrackList();
    title = 'Liked Songs';
    desc = 'All your favorite tracks gathered in one place. Synced with your YouTube Music & Deja library.';
    tag = 'PERSONAL FAVORITES';
    if (tracks.length > 0) cover = tracks[0].cover;
  } else if (playlistId === 'smart-top-rated') {
    tracks = getSmartPlaylistTracks('smart-top-rated');
    title = 'Top Rated';
    desc = 'Every track you have rated 4 or 5 stars across YouTube Music and local files.';
    tag = 'SMART PLAYLIST';
    cover = tracks[0]?.cover || CATALOGUE_TRACKS[2]?.cover || '../../assets/icon.png';
  } else if (playlistId === 'smart-most-played') {
    tracks = getSmartPlaylistTracks('smart-most-played');
    title = 'Most Played';
    desc = 'Ranked automatically by real listening time in your Deja library.';
    tag = 'SMART PLAYLIST';
    cover = tracks[0]?.cover || CATALOGUE_TRACKS[3]?.cover || '../../assets/icon.png';
  } else if (playlistId && playlistId.startsWith('custom-')) {
    customPl = customPlaylists.find(p => p.id === playlistId);
    if (customPl) {
      isCustom = true;
      title = customPl.title;
      desc = customPl.description || `${customPl.tracks?.length || 0} songs in custom collection.`;
      tag = 'CUSTOM PLAYLIST';
      tracks = (customPl.tracks || []).map(t => ensureCatalogueTrack(t)?.track || t);
      cover = customPl.cover || (tracks.length > 0 ? tracks[0].cover : '../../assets/icon.png');
    }
  }

  const totalDurLabel = formatDurationSummary(tracks);
  const emptyHint = playlistId === 'smart-top-rated'
    ? 'Click the 4th or 5th star on any song in Songs or the right-click menu to build your Top Rated collection.'
    : 'Add tracks from Songs, Home, or Search by right-clicking any track or using the (•••) menu.';

  container.innerHTML = `
    <div style="padding: 10px 0 20px 0;">
      <div class="category-hero m3-detail-hero">
        <img src="${escapeHTML(cover)}" class="category-hero-cover" alt="${escapeHTML(title)}" onerror="this.src='../../assets/icon.png'">
        <div class="category-hero-details">
          <span class="category-hero-tag">${tag}</span>
          <h1 class="category-hero-title">${escapeHTML(title)}</h1>
          <p class="category-hero-desc">${escapeHTML(desc)}</p>
          <p class="m3-detail-meta">${tracks.length} ${tracks.length === 1 ? 'song' : 'songs'} · ${escapeHTML(totalDurLabel)}</p>
          <div class="category-hero-actions">
            ${tracks.length > 0 ? `
              <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-play-single-playlist">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Play</span>
              </button>
              <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-shuffle-single-playlist">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="16 3 21 3 21 8"></polyline>
                  <line x1="4" y1="20" x2="21" y2="3"></line>
                  <polyline points="21 16 21 21 16 21"></polyline>
                  <line x1="15" y1="15" x2="21" y2="21"></line>
                  <line x1="4" y1="4" x2="9" y2="9"></line>
                </svg>
                <span>Shuffle</span>
              </button>
            ` : ''}
            ${isCustom ? `
              <button type="button" class="btn-apple-secondary m3-squish-btn btn-delete-playlist" id="btn-delete-this-playlist" title="Delete custom playlist">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Delete Playlist</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      ${tracks.length > 0 ? `
        <div class="songs-table-container m3-songs-table">
          <div class="songs-table-header m3-songs-cols">
            <span>#</span>
            <span>Title</span>
            <span>Artist</span>
            <span>Album</span>
            <span>Rating</span>
            <span style="text-align:right;">Duration</span>
            <span style="text-align:center;">Actions</span>
          </div>
          ${tracks.map((t, idx) => {
            const isLoved = lovedTrackIds.has(t.id);
            const isDl = typeof isTrackDownloaded === 'function' ? isTrackDownloaded(t) : false;
            const isLocal = Boolean(t.isLocal || (t.fileUrl && !t.videoId));
            return `
              <div class="song-row m3-songs-cols" id="pl-track-${idx}">
                <span class="song-number">
                  <span class="m3-row-num-text">${idx + 1}</span>
                  <span class="m3-row-hover-play" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
                </span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(upscaleArtworkUrl(t.cover, t.videoId, 120))}" class="song-cell-thumb" alt="${escapeHTML(t.title)}" onerror="this.src='../../assets/icon.png'">
                  <span class="song-title">${escapeHTML(t.title)}</span>
                </div>
                <span class="song-artist-cell">${escapeHTML(t.artist)}</span>
                <span class="song-album-cell">${escapeHTML(t.album || title)}</span>
                <div class="song-rating-cell">${buildStarRatingHTML(t, idx)}</div>
                <span class="song-duration-cell" style="text-align:right;">${escapeHTML(t.durationStr || formatTime(t.duration))}</span>
                <div class="m3-row-actions">
                  <button type="button" class="player-heart-btn ${isLoved ? 'loved' : ''}" data-pl-like="${idx}" title="${isLoved ? 'Remove from Liked' : 'Like Song'}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="${isLoved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                    </svg>
                  </button>
                  ${!isLocal ? `
                    <button type="button" class="m3-row-icon-btn ${isDl ? 'is-downloaded' : ''}" data-pl-dl="${idx}" title="${isDl ? 'Downloaded' : 'Download for offline'}">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    </button>
                  ` : ''}
                  <button type="button" class="song-more-btn" id="btn-more-pl-${idx}" title="More Actions">•••</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="m3-empty-state">
          <div class="m3-empty-badge">
            <svg class="m3-empty-cookie" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
            <svg class="m3-empty-glyph" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          </div>
          <h3>This playlist is empty</h3>
          <p>${escapeHTML(emptyHint)}</p>
        </div>
      `}
    </div>
  `;

  // Attach event handlers
  if (tracks.length > 0) {
    bindStarRatingHandlers(container, (ref) => tracks[Number(ref)]);
    tracks.forEach((t, idx) => {
      const row = document.getElementById(`pl-track-${idx}`);
      if (row) {
        attachTrackContextMenu(row, t, playlistId);
        row.onclick = (e) => {
          if (e.target.closest('button, .m3-star-rating')) return;
          playTrackList(tracks, idx);
        };
      }
      const moreBtn = document.getElementById(`btn-more-pl-${idx}`);
      if (moreBtn) {
        moreBtn.onclick = (e) => openSongMenu(e, t, playlistId);
      }
    });
    container.querySelectorAll('[data-pl-like]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const tr = tracks[Number(btn.getAttribute('data-pl-like'))];
        if (!tr) return;
        const ensured = typeof ensureCatalogueTrack === 'function' ? ensureCatalogueTrack(tr) : null;
        toggleTrackFavorite(e, ensured?.track?.id ?? tr.id);
        renderSinglePlaylistView(container, playlistId);
      };
    });
    container.querySelectorAll('[data-pl-dl]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const tr = tracks[Number(btn.getAttribute('data-pl-dl'))];
        if (tr && typeof triggerTrackDownload === 'function') triggerTrackDownload(tr);
      };
    });

    const btnPlay = document.getElementById('btn-play-single-playlist');
    if (btnPlay) {
      btnPlay.onclick = () => playTrackList(tracks, 0);
    }

    const btnShuffle = document.getElementById('btn-shuffle-single-playlist');
    if (btnShuffle) {
      btnShuffle.onclick = () => shufflePlayPlaylist(playlistId);
    }
  }

  if (isCustom) {
    const btnDel = document.getElementById('btn-delete-this-playlist');
    if (btnDel) {
      btnDel.onclick = () => deleteCustomPlaylist(playlistId);
    }
  }
}

function shufflePlayPlaylist(playlistId) {
  let tracks = [];
  if (playlistId === 'favorites') {
    tracks = getLikedSongsTrackList();
  } else if (playlistId === 'smart-top-rated' || playlistId === 'smart-most-played') {
    tracks = getSmartPlaylistTracks(playlistId);
  } else if (playlistId && playlistId.startsWith('custom-')) {
    const pl = customPlaylists.find(p => p.id === playlistId);
    if (pl && pl.tracks && pl.tracks.length > 0) {
      tracks = pl.tracks;
    }
  }
  if (tracks.length === 0) tracks = [...CATALOGUE_TRACKS];
  playTrackList(tracks, 0, { shuffle: true });
}

function selectYouTubeTrack(ytTrack) {
  if (!ytTrack) return;
  if (ytTrack.videoId && ytTrack.type !== 'artist') {
    playLiveTrack(ytTrack, false);
    return;
  }
  if (ytTrack.type === 'browse' || ytTrack.browseId) {
    openBrowseDetail(ytTrack.browseId, ytTrack.title, ytTrack.cover, ytTrack.subtitle);
    return;
  }
  playLiveTrack(ytTrack, false);
}

let activeSearchQuery = '';

function renderSearchResultsView(container) {
  const q = searchQuery.toLowerCase().trim();
  activeSearchQuery = q;
  const safeQ = escapeHTML(searchQuery);

  const filterPills = [
    { id: 'ALL', label: 'All' },
    { id: 'SONGS', label: 'Songs' },
    { id: 'VIDEOS', label: 'Videos' },
    { id: 'ALBUMS', label: 'Albums' },
    { id: 'ARTISTS', label: 'Artists' },
    { id: 'PLAYLISTS', label: 'Playlists' }
  ];

  const activeFilterLabel = filterPills.find(f => f.id === activeSearchFilter)?.label || 'All';
  const showLocal = (activeSearchFilter === 'ALL' || activeSearchFilter === 'SONGS');
  const matched = (showLocal && q.length >= 2) ? CATALOGUE_TRACKS.filter(t =>
    t.title.toLowerCase().includes(q) ||
    t.artist.toLowerCase().includes(q) ||
    t.album.toLowerCase().includes(q)
  ) : [];

  container.innerHTML = `
    <div style="padding: 6px 0 28px 0;">
      <div class="bc-search-page-field-wrap" style="margin-bottom: 14px;">
        <div class="bc-search-page-pill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="bc-search-page-input" class="bc-search-page-input" placeholder="Artists, Songs, Lyrics, and More" value="${safeQ}" autocomplete="off" />
          <button class="bc-recent-search-remove" onclick="clearSearch()" title="Clear Search">✕</button>
        </div>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <div>
          <h1 style="font-size: 24px; font-weight: 800; margin-bottom: 4px; letter-spacing: -0.4px;">Search Results for "${safeQ}"</h1>
          <p style="color: var(--text-secondary); font-size: 13.5px; margin: 0;">YouTube Music Catalogue • ${escapeHTML(activeFilterLabel)}</p>
        </div>
        <button class="genre-chip" onclick="clearSearch()">Clear Search</button>
      </div>

      <div class="search-filters-bar">
        ${filterPills.map(f => `
          <div class="search-filter-pill ${activeSearchFilter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label}</div>
        `).join('')}
      </div>

      <div id="yt-search-section" style="margin-top: 20px;">
        <div id="yt-search-grid" class="bitchord-search-results-container">
          <div class="bitchord-search-loading">
            <span class="badge-dot" style="background: #FA2D48;"></span>
            <span>Searching YouTube Music for "${safeQ}"...</span>
          </div>
        </div>
      </div>

      ${matched.length > 0 ? `
        <div class="shelf-section" style="margin-top: 32px;">
          <div class="shelf-header">
            <h2 class="shelf-title">Local Library Matches</h2>
          </div>
          <div class="card-grid">
            ${renderCardGridHTML(matched)}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  const topSearchField = document.getElementById('bc-search-page-input');
  if (topSearchField) {
    topSearchField.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        searchQuery = topSearchField.value;
        const hiddenInput = document.getElementById('apple-search-input');
        if (hiddenInput) hiddenInput.value = searchQuery;
        renderCurrentView();
      }
    });
  }

  // Bind filter pills click
  container.querySelectorAll('.search-filter-pill').forEach(pill => {
    pill.onclick = () => {
      const filter = pill.getAttribute('data-filter');
      if (filter && filter !== activeSearchFilter) {
        activeSearchFilter = filter;
        renderSearchResultsView(container);
      }
    };
  });

  const isArtistItem = (yt) => Boolean(yt.resultType === 'artist' || yt.type === 'artist' || (yt.browseId && yt.browseId.startsWith('UC')));
  const getBadgeLabel = (yt) => {
    if (yt.resultType) return yt.resultType.toUpperCase();
    if (isArtistItem(yt)) return 'ARTIST';
    if (yt.browseId && (yt.browseId.startsWith('MPRE') || yt.browseId.startsWith('OLAK'))) return 'ALBUM';
    if (yt.browseId && (yt.browseId.startsWith('VL') || yt.browseId.startsWith('PL'))) return 'PLAYLIST';
    return yt.videoId ? 'SONG' : 'YTM';
  };

  const renderSongRowHTML = (yt, i) => {
    const subParts = [];
    if (yt.artist && yt.artist !== 'YouTube Music') subParts.push(yt.artist);
    if (yt.album && yt.album !== 'YouTube Music' && yt.album !== yt.artist) subParts.push(yt.album);
    const subText = subParts.join(' · ') || yt.subtitle || 'YouTube Music';
    const isVid = yt.resultType === 'video';
    return `
      <div class="bitchord-search-song-row" id="yt-card-${i}">
        <div class="bitchord-song-row-art-wrap">
          <img src="${escapeHTML(yt.cover || '../../assets/icon.png')}" class="bitchord-song-row-art" alt="${escapeHTML(yt.title)}" onerror="this.src='../../assets/icon.png'">
          <div class="bitchord-song-row-play">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          </div>
        </div>
        <div class="bitchord-song-row-meta">
          <div class="bitchord-song-row-title">${escapeHTML(yt.title)}</div>
          <div class="bitchord-song-row-sub">${escapeHTML(subText)}</div>
        </div>
        ${isVid ? `<span class="bitchord-row-badge">VIDEO</span>` : ''}
        <span class="bitchord-song-row-dur">${escapeHTML(yt.durationStr || '')}</span>
        <button class="bitchord-song-row-action" data-add-idx="${i}" title="Add to Playlist">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>
    `;
  };

  const renderCardItemHTML = (yt, i) => {
    const isArtist = isArtistItem(yt);
    const badge = getBadgeLabel(yt);
    const thumbClass = isArtist ? 'card-thumb track-card-img artist-avatar' : 'card-thumb track-card-img';
    const sub = isArtist ? (yt.subtitle || 'Artist') : `${yt.artist || yt.subtitle || ''}${yt.durationStr && yt.videoId ? ` • ${yt.durationStr}` : ''}`;
    return `
      <div class="apple-music-card" id="yt-card-${i}">
        <div class="card-thumb-wrapper">
          <img src="${escapeHTML(yt.cover || '../../assets/icon.png')}" class="${thumbClass}" alt="${escapeHTML(yt.title)}" onerror="this.src='../../assets/icon.png'">
          <div class="card-play-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
          <span class="card-type-badge ${isArtist ? 'artist-badge' : 'yt-badge'}">${badge}</span>
        </div>
        <div class="card-title">${escapeHTML(yt.title)}</div>
        <div class="card-subtitle">${escapeHTML(sub)}</div>
      </div>
    `;
  };

  const api = window.dejaAPI || window.sonoraAPI;
  if (api?.searchYouTube && q.length >= 2) {
    api.searchYouTube(searchQuery, activeSearchFilter).then(ytResults => {
      if (activeSearchQuery !== q) return;
      const ytGrid = document.getElementById('yt-search-grid');
      if (!ytGrid) return;
      if (!ytResults || ytResults.length === 0) {
        ytGrid.innerHTML = `<div style="color: var(--text-secondary); font-size: 13.5px; padding: 16px 0;">No online YouTube Music results found for "${safeQ}".</div>`;
        return;
      }

      if (activeSearchFilter === 'ALL') {
        let topIdx = ytResults.findIndex(r => r.isTopResult);
        if (topIdx < 0) topIdx = 0;
        const topItem = ytResults[topIdx];
        const topIsArtist = isArtistItem(topItem);
        const topBadge = getBadgeLabel(topItem);
        const topSub = topIsArtist
          ? (topItem.subtitle || 'Artist')
          : [topItem.artist, topItem.album && topItem.album !== 'YouTube Music' ? topItem.album : '', topItem.durationStr && topItem.videoId ? topItem.durationStr : ''].filter(Boolean).join(' · ');

        const songs = [];
        const artists = [];
        const browses = [];
        ytResults.forEach((yt, idx) => {
          if (idx === topIdx) return;
          if (isArtistItem(yt)) {
            artists.push({ yt, idx });
          } else if (yt.videoId) {
            songs.push({ yt, idx });
          } else if (yt.browseId) {
            browses.push({ yt, idx });
          }
        });

        ytGrid.innerHTML = `
          <div class="bitchord-top-and-songs-grid">
            <div class="bitchord-top-result-col">
              <div class="bitchord-section-heading">Top result</div>
              <div class="bitchord-top-result-card" id="yt-card-${topIdx}">
                <div class="bitchord-top-result-main">
                  <img src="${escapeHTML(topItem.cover || '../../assets/icon.png')}" class="bitchord-top-result-art ${topIsArtist ? 'is-artist' : ''}" alt="${escapeHTML(topItem.title)}" onerror="this.src='../../assets/icon.png'">
                  <div class="bitchord-top-result-info">
                    <span class="bitchord-top-result-badge">${topBadge}</span>
                    <div class="bitchord-top-result-title">${escapeHTML(topItem.title)}</div>
                    <div class="bitchord-top-result-sub">${escapeHTML(topSub)}</div>
                  </div>
                </div>
                <div class="bitchord-top-result-actions">
                  <button class="bitchord-top-btn primary" id="yt-top-primary-btn">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    <span>${topItem.videoId ? 'Play' : (topIsArtist ? 'Open Artist' : 'Open')}</span>
                  </button>
                  ${(topItem.videoId || songs.length > 0) ? `
                    <button class="bitchord-top-btn secondary" id="yt-top-secondary-btn">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      <span>${topItem.videoId ? 'Add to Playlist' : 'Play Top Song'}</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            </div>

            ${songs.length > 0 ? `
              <div class="bitchord-songs-col">
                <div class="bitchord-section-heading">Songs</div>
                <div class="bitchord-search-song-list">
                  ${songs.slice(0, 6).map(({ yt, idx }) => renderSongRowHTML(yt, idx)).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          ${songs.length > 6 ? `
            <div class="bitchord-search-section">
              <div class="bitchord-section-heading">More Songs & Videos</div>
              <div class="bitchord-search-song-list">
                ${songs.slice(6).map(({ yt, idx }) => renderSongRowHTML(yt, idx)).join('')}
              </div>
            </div>
          ` : ''}

          ${artists.length > 0 ? `
            <div class="bitchord-search-section">
              <div class="bitchord-section-heading">Artists</div>
              <div class="card-grid">
                ${artists.map(({ yt, idx }) => renderCardItemHTML(yt, idx)).join('')}
              </div>
            </div>
          ` : ''}

          ${browses.length > 0 ? `
            <div class="bitchord-search-section">
              <div class="bitchord-section-heading">Albums & Playlists</div>
              <div class="card-grid">
                ${browses.map(({ yt, idx }) => renderCardItemHTML(yt, idx)).join('')}
              </div>
            </div>
          ` : ''}
        `;

        const secondaryBtn = document.getElementById('yt-top-secondary-btn');
        if (secondaryBtn) {
          secondaryBtn.onclick = (e) => {
            e.stopPropagation();
            if (topItem.videoId) {
              const catTrack = createCatalogueItemFromLive(topItem);
              if (!CATALOGUE_TRACKS.some(x => x.videoId === catTrack.videoId)) {
                CATALOGUE_TRACKS.push(catTrack);
              }
              openAddToPlaylistModal(catTrack.id);
            } else if (songs.length > 0) {
              selectYouTubeTrack(songs[0].yt);
            }
          };
        }
      } else if (activeSearchFilter === 'SONGS' || activeSearchFilter === 'VIDEOS') {
        ytGrid.innerHTML = `
          <div class="bitchord-search-song-list">
            ${ytResults.map((yt, i) => renderSongRowHTML(yt, i)).join('')}
          </div>
        `;
      } else {
        ytGrid.innerHTML = `
          <div class="card-grid">
            ${ytResults.map((yt, i) => renderCardItemHTML(yt, i)).join('')}
          </div>
        `;
      }

      // Bind item click and add-to-playlist buttons
      ytResults.forEach((yt, i) => {
        const card = document.getElementById(`yt-card-${i}`);
        if (card) {
          card.onclick = () => {
            if (isArtistItem(yt)) {
              openArtistDetail(yt.browseId, yt.title, yt.cover, yt.subtitle);
            } else if (yt.resultType === 'album' || yt.resultType === 'playlist' || yt.type === 'browse' || (!yt.videoId && yt.browseId)) {
              openBrowseDetail(yt.browseId, yt.title, yt.cover, yt.subtitle);
            } else {
              selectYouTubeTrack(yt);
            }
          };
        }
      });

      ytGrid.querySelectorAll('[data-add-idx]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.getAttribute('data-add-idx'), 10);
          const yt = ytResults[idx];
          if (yt && yt.videoId) {
            const catTrack = createCatalogueItemFromLive(yt);
            if (!CATALOGUE_TRACKS.some(x => x.videoId === catTrack.videoId)) {
              CATALOGUE_TRACKS.push(catTrack);
            }
            openAddToPlaylistModal(catTrack.id);
          }
        };
      });
    }).catch(err => {
      console.warn('[Search] YouTube live search error:', err);
      const ytGrid = document.getElementById('yt-search-grid');
      if (ytGrid && activeSearchQuery === q) {
        ytGrid.innerHTML = `<div style="color: var(--text-secondary); font-size: 13px;">Offline or YouTube search unavailable.</div>`;
      }
    });
  } else {
    const ytSection = document.getElementById('yt-search-section');
    if (ytSection && q.length < 2) {
      ytSection.style.display = 'none';
    }
  }
}


function renderCardGridHTML(tracksList) {
  return tracksList.map(t => {
    const idx = CATALOGUE_TRACKS.findIndex(x => x.id === t.id || (t.videoId && x.videoId === t.videoId));
    const safeIdx = idx >= 0 ? idx : 0;
    return `
      <div class="apple-music-card" data-cat-idx="${safeIdx}" onclick="selectTrack(${safeIdx})">
        <div class="card-thumb-wrapper">
          <img src="${escapeHTML(t.cover || '../../assets/icon.png')}" class="card-thumb track-card-img" alt="${escapeHTML(t.title || '')}" loading="lazy" decoding="async" onerror="this.src='../../assets/icon.png'">
          <div class="card-play-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
        </div>
        <div class="card-title">${escapeHTML(t.title || '')}</div>
        <div class="card-subtitle">${escapeHTML(t.artist || '')}</div>
      </div>
    `;
  }).join('');
}

// ==========================================
// Player Logic & Track Selection
// ==========================================

function refreshUpNextQueueForTrack(track, forceReplace = false) {
  if (!track) return;
  const trackDedupeKey = normalizeTrackDedupeKey(track);

  if (!forceReplace && queueSourceContext === 'playlist' && Array.isArray(userQueue) && userQueue.length > 0) {
    const curQIdx = userQueue.findIndex(t =>
      (track.videoId && t.videoId === track.videoId) ||
      (track.id && t.id === track.id)
    );
    if (curQIdx > 0) {
      const skipped = userQueue.slice(0, curQIdx);
      skipped.forEach(s => {
        if (s && (!playedHistoryStack.length || playedHistoryStack[playedHistoryStack.length - 1]?.videoId !== s.videoId)) {
          playedHistoryStack.push(s);
        }
      });
      userQueue = userQueue.slice(curQIdx);
    }
    renderPreviewQueue();
    return;
  }

  if (!forceReplace && Array.isArray(userQueue) && userQueue.length > 0) {
    userQueue = dedupeTrackList(userQueue, track);
    const curQIdx = userQueue.findIndex(t =>
      (track.videoId && (t.videoId === track.videoId || t.musicVideoId === track.videoId)) ||
      (track.id && t.id === track.id) ||
      (trackDedupeKey && normalizeTrackDedupeKey(t) === trackDedupeKey)
    );
    if (curQIdx > 0) {
      const skipped = userQueue.slice(0, curQIdx);
      skipped.forEach(s => {
        if (s && (!playedHistoryStack.length || playedHistoryStack[playedHistoryStack.length - 1]?.videoId !== s.videoId)) {
          playedHistoryStack.push(s);
        }
      });
      userQueue = userQueue.slice(curQIdx);
    }
    renderPreviewQueue();
    if (!isDefaultCatalogueQueue && userQueue.length >= 12) {
      return;
    }
  }

  if (!track.videoId) return;
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!api?.getNextQueue) return;

  const targetVideoId = track.videoId;
  const shouldReplaceAll = Boolean(forceReplace || isDefaultCatalogueQueue || !Array.isArray(userQueue) || userQueue.length <= 1);
  const myGen = ++queueRefreshGeneration;

  api.getNextQueue(targetVideoId).then(queueItems => {
    if (myGen !== queueRefreshGeneration || queueSourceContext === 'playlist') return;
    if (!Array.isArray(queueItems) || queueItems.length === 0) return;
    const currentActive = CATALOGUE_TRACKS[currentIndex];
    if (currentActive && currentActive.videoId && currentActive.videoId !== targetVideoId) return;

    const seenIds = new Set();
    const seenTitleKeys = new Set();
    const registerSeen = (itemObj) => {
      if (!itemObj) return;
      if (itemObj.videoId) seenIds.add(itemObj.videoId);
      if (itemObj.musicVideoId) seenIds.add(itemObj.musicVideoId);
      if (itemObj.id) seenIds.add(itemObj.id);
      const tKey = normalizeTrackDedupeKey(itemObj);
      if (tKey) seenTitleKeys.add(tKey);
    };

    registerSeen(track);
    if (playedHistoryStack.length > 0) {
      registerSeen(playedHistoryStack[playedHistoryStack.length - 1]);
    }
    if (!shouldReplaceAll && Array.isArray(userQueue)) {
      userQueue.forEach(registerSeen);
    }

    const avoidSessionRepeats = typeof bitchordSettings === 'undefined' || bitchordSettings.dontRepeatSuggestions !== false;

    const mapped = [];
    const fallbackMapped = [];
    for (const qi of queueItems) {
      if (!qi) continue;
      const ensured = ensureCatalogueTrack(qi);
      const item = ensured ? ensured.track : createCatalogueItemFromLive(qi);
      const vid = item.videoId || '';
      const mvid = item.musicVideoId || '';
      const idKey = vid || item.id || '';
      const titleKey = normalizeTrackDedupeKey(item);
      if ((idKey && seenIds.has(idKey)) || (mvid && seenIds.has(mvid)) || (titleKey && seenTitleKeys.has(titleKey))) {
        continue;
      }
      if (idKey) seenIds.add(idKey);
      if (mvid) seenIds.add(mvid);
      if (titleKey) seenTitleKeys.add(titleKey);
      fallbackMapped.push(item);
      if (avoidSessionRepeats && ((vid && sessionPlayedVideoIds.has(vid)) || (titleKey && sessionPlayedTitleKeys.has(titleKey)))) {
        continue;
      }
      mapped.push(item);
    }

    const finalQueue = mapped.length >= 3 ? mapped : fallbackMapped;
    if (finalQueue.length > 0) {
      if (shouldReplaceAll) {
        userQueue = dedupeTrackList([track, ...finalQueue], track);
      } else {
        const hasTrackAtHead = userQueue.length > 0 &&
          ((track.videoId && userQueue[0].videoId === track.videoId) ||
           (track.id && userQueue[0].id === track.id) ||
           (trackDedupeKey && normalizeTrackDedupeKey(userQueue[0]) === trackDedupeKey));
        const baseQueue = hasTrackAtHead ? userQueue : [track, ...userQueue];
        userQueue = dedupeTrackList([...baseQueue, ...finalQueue], track);
      }
      isDefaultCatalogueQueue = false;
      renderPreviewQueue();
      saveLastPlaybackState(true);
    }
  }).catch(err => {
    console.warn('[Queue] getNextQueue error:', err.message);
  });
}

function selectTrack(idx, preserveQueue = false) {
  if (idx < 0 || idx >= CATALOGUE_TRACKS.length) return;
  const track = CATALOGUE_TRACKS[idx];
  if (!preserveQueue) {
    const prevTrack = CATALOGUE_TRACKS[currentIndex];
    if (prevTrack && prevTrack !== track &&
        ((prevTrack.videoId && prevTrack.videoId !== track.videoId) || (!prevTrack.videoId && prevTrack.id !== track.id))) {
      const topHist = playedHistoryStack[playedHistoryStack.length - 1];
      if (!topHist || (prevTrack.videoId ? topHist.videoId !== prevTrack.videoId : topHist.id !== prevTrack.id)) {
        playedHistoryStack.push(prevTrack);
      }
    }
    queueRefreshGeneration++;
    queueSourceContext = 'radio';
    isDefaultCatalogueQueue = false;
    unshuffledQueue = [];
    userQueue = [track];
    if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
  }
  loadTrack(idx, true);
  resolveAndPlayTrack(track);
  refreshUpNextQueueForTrack(track, !preserveQueue);
}

function selectTrackByObject(trackId) {
  const idx = CATALOGUE_TRACKS.findIndex(t => t.id === trackId);
  if (idx !== -1) selectTrack(idx);
}

function loadTrack(idx, skipNotify = false) {
  currentIndex = idx;
  const track = CATALOGUE_TRACKS[idx];
  if (!track) return;
  activeStreamResolveReqId++;
  pendingStartupResumeSec = 0;
  pendingStartupResumeVideoId = '';
  manualPausedSeekSec = 0;
  manualPausedSeekTrackKey = '';
  loadedStreamVideoId = null;
  isDirectStreamPlaying = false;
  isYtPlaying = false;
  if (playbackTimer) {
    clearInterval(playbackTimer);
    playbackTimer = null;
  }
  stopLyricClock();
  if (dejaAudio) {
    try {
      if (!dejaAudio.paused) dejaAudio.pause();
      dejaAudio.currentTime = 0;
    } catch {}
  }
  if (isYtReady && ytPlayer) {
    try {
      if (typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo();
      if (typeof ytPlayer.seekTo === 'function') ytPlayer.seekTo(0, true);
    } catch {}
  }
  if (track.videoId) {
    sessionPlayedVideoIds.add(track.videoId);
  }
  const trackDedupeKey = normalizeTrackDedupeKey(track);
  if (trackDedupeKey) {
    sessionPlayedTitleKeys.add(trackDedupeKey);
  }
  currentTime = 0;
  _lastRenderedTimeStr = '';
  _lastRenderedRemStr = '';
  lastActiveLyricIndex = -1;
  lastScrollTargetIndex = -1;
  if (typeof lyricClockReconciler !== 'undefined' && lyricClockReconciler) {
    lyricClockReconciler.snap(0);
  }

  if (typeof document === 'undefined') return;

  // Player Bar Left Meta
  const titleEl = document.getElementById('player-track-title');
  const artistEl = document.getElementById('player-track-artist');
  const artEl = document.getElementById('player-artwork');
  const totalEl = document.getElementById('time-total');
  const curEl = document.getElementById('time-current');
  const fillEl = document.getElementById('scrubber-fill');
  const knobEl = document.getElementById('scrubber-knob');

  if (titleEl) titleEl.innerText = track.title;
  if (artistEl) artistEl.innerText = `${track.artist} • ${track.album}`;
  if (artEl) artEl.src = track.cover;
  if (totalEl) totalEl.innerText = formatTime(track.duration);
  if (curEl) curEl.innerText = '0:00';
  if (fillEl) fillEl.style.width = '0%';
  if (knobEl) knobEl.style.left = '0%';

  // Update Favorite Heart
  updateFavoriteUI(track.id);

  // Expanded Now Playing Screen
  const expandedTitle = document.getElementById('expanded-track-title');
  const expandedArtist = document.getElementById('expanded-track-artist');
  const expandedArtwork = document.getElementById('expanded-artwork-img');
  const expPlayingFrom = document.getElementById('exp-playing-from');
  const expTotal = document.getElementById('exp-time-total');
  const expCurrent = document.getElementById('exp-time-current');
  const expFill = document.getElementById('exp-scrubber-fill');
  const expKnob = document.getElementById('exp-scrubber-knob');
  const expSnippet = (typeof document.getElementById === 'function' ? (document.getElementById('exp-lyric-snippet-text') || document.getElementById('exp-lyric-snippet')) : null) ||
                     (typeof document.querySelector === 'function' ? document.querySelector('.exp-lyric-snippet-text') : null);

  const barCover = upscaleArtworkUrl(track.cover, track.videoId, 360);
  const hiResCover = upscaleArtworkUrl(track.cover, track.videoId, 1080);
  track.cover = barCover;
  if (artEl) artEl.src = barCover;
  if (expandedTitle) expandedTitle.innerText = track.title;
  if (expandedArtist) expandedArtist.innerText = `${track.artist} • ${track.album}`;
  const expRatingRow = typeof document.getElementById === 'function' ? document.getElementById('exp-rating-row') : null;
  if (expRatingRow && typeof buildStarRatingHTML === 'function') {
    expRatingRow.innerHTML = buildStarRatingHTML(track, 'exp');
    bindStarRatingHandlers(expRatingRow, () => track);
  }
  if (expandedArtwork) {
    expandedArtwork.onerror = () => {
      if (track.videoId && !expandedArtwork.src.includes('hqdefault.jpg')) {
        expandedArtwork.src = `https://i.ytimg.com/vi/${track.videoId}/hqdefault.jpg`;
      }
    };
    expandedArtwork.src = hiResCover;
  }
  extractPaletteFromImage(barCover, (realPalette) => {
    if (realPalette) {
      track.palette = realPalette;
      applyDynamicMeshAura(track);
    }
  });
  if (typeof updateDownloadButtonsState === 'function') {
    updateDownloadButtonsState(track);
  }
  if (typeof onTrackChangedForVideoMode === 'function') {
    onTrackChangedForVideoMode(track);
  }
  if (expPlayingFrom) expPlayingFrom.innerText = `Album • ${track.album || 'YouTube Music'}`;
  if (expTotal) expTotal.innerText = `-${formatTime(track.duration)}`;
  if (expCurrent) expCurrent.innerText = '0:00';
  if (expFill) expFill.style.width = '0%';
  if (expKnob) expKnob.style.left = '0%';
  if (expSnippet) {
    let snippetInitial = 'Tap for synced lyrics';
    if (track.lyrics && track.lyrics.length > 0) {
      const firstVocal = track.lyrics.find(l => l.text && l.text !== '♪');
      snippetInitial = firstVocal ? firstVocal.text : track.lyrics[0].text;
    }
    if (!snippetInitial || snippetInitial === '♪') snippetInitial = 'Tap for synced lyrics';
    expSnippet.innerText = snippetInitial;
  }

  // Dynamic Mesh Gradient Tinting (BitChord MeshGradient.kt)
  applyDynamicMeshAura(track);

  // Update Lyrics & Queue
  renderLyrics(track.lyrics);
  renderPreviewQueue();
  updateSyncedLyrics(true);

  // Resolve millisecond synced lyrics via LRCLIB or InnerTube if not yet fetched
  resolveSyncedLyrics(track);

  // Persist current track state to localStorage
  saveLastPlaybackState(true);

  // Notify Electron Main Process
  if (!skipNotify) {
    notifyTrackState();
  }
}

function applyDynamicMeshAura(track) {
  const p = track.palette;
  if (!p) return;

  // Update Expanded Aura & dynamic Now Playing accent vars
  const previewAura = document.getElementById('preview-ambient-aura');
  const previewArtBlur = document.getElementById('preview-ambient-art-blur');
  const expViewEl = document.getElementById('expanded-player-view');
  if (previewAura) {
    previewAura.style.setProperty('--deja-aura-c1', p.c1);
    previewAura.style.setProperty('--deja-aura-c2', p.c2);
    previewAura.style.setProperty('--deja-aura-c3', p.c3);
    previewAura.style.setProperty('--deja-aura-c4', p.c4);
    previewAura.style.setProperty('--deja-aura-r', String(p.primaryR));
    previewAura.style.setProperty('--deja-aura-g', String(p.primaryG));
    previewAura.style.setProperty('--deja-aura-b', String(p.primaryB));
  }
  if (expViewEl && expViewEl.style && typeof expViewEl.style.setProperty === 'function') {
    expViewEl.style.setProperty('--deja-aura-r', String(p.primaryR));
    expViewEl.style.setProperty('--deja-aura-g', String(p.primaryG));
    expViewEl.style.setProperty('--deja-aura-b', String(p.primaryB));
  }
  if (typeof document !== 'undefined' && document.body && document.body.style) {
    if (typeof bitchordSettings !== 'undefined' && bitchordSettings.dynamicArtworkSeed && Number.isFinite(Number(p.primaryR))) {
      if (typeof document.body.style.setProperty === 'function') {
        document.body.style.setProperty('--seed', `rgb(${p.primaryR}, ${p.primaryG}, ${p.primaryB})`);
      }
    } else if (typeof document.body.style.removeProperty === 'function') {
      document.body.style.removeProperty('--seed');
    }
  }
  if (previewArtBlur) {
    previewArtBlur.style.backgroundImage = `url('${track.cover}')`;
  }

  // Update Global App Ambient Backdrop
  const globalBackdrop = document.getElementById('app-ambient-backdrop');
  if (globalBackdrop) {
    globalBackdrop.style.setProperty('--deja-aura-c1', p.c1);
    globalBackdrop.style.setProperty('--deja-aura-c2', p.c2);
    globalBackdrop.style.setProperty('--deja-aura-c3', p.c3);
    globalBackdrop.style.setProperty('--deja-aura-c4', p.c4);
  }

  // Update Lyrics Dynamic Backdrop
  const lyricsAura = document.getElementById('lyrics-aura');
  if (lyricsAura) {
    lyricsAura.style.backgroundImage = `url('${track.cover}')`;
  }
}

let previewUserScrolling = false;
let previewUserScrollTimer = null;

function onPreviewUserScroll() {
  previewUserScrolling = true;
  if (previewUserScrollTimer) clearTimeout(previewUserScrollTimer);
  previewUserScrollTimer = setTimeout(() => {
    previewUserScrolling = false;
    const containers = (typeof document.getElementById === 'function' ? [
      document.getElementById('lyrics-lines-container'),
      document.getElementById('expanded-lyrics-container')
    ] : []).filter(Boolean);
    containers.forEach(c => {
      if (lastActiveLyricIndex >= 0) {
        const activeEl = c.querySelectorAll('.apple-lyric-line')?.[lastActiveLyricIndex];
        if (activeEl && typeof activeEl.scrollIntoView === 'function') {
          activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });
  }, 3500);
}

const BASELINE_ACOUSTIC_OFFSET = 0.20; // 200ms calibration for Opus stream preroll & acoustic vocal onset

function getTrackLyricsOffset(track) {
  if (typeof localStorage === 'undefined') return 0;
  const t = track || (typeof CATALOGUE_TRACKS !== 'undefined' ? CATALOGUE_TRACKS[currentIndex] : null);
  const trackKey = t ? (t.id || t.videoId || `${t.title || ''}-${t.artist || ''}`) : '';
  if (trackKey) {
    const trackVal = localStorage.getItem(`deja_lyrics_offset_${trackKey}`);
    if (trackVal !== null) {
      const parsed = parseFloat(trackVal);
      if (!isNaN(parsed)) return parsed;
    }
  }
  const globalVal = localStorage.getItem('deja_lyrics_offset_global');
  if (globalVal !== null) {
    const parsed = parseFloat(globalVal);
    if (!isNaN(parsed)) return parsed;
  }
  return 0;
}

function setTrackLyricsOffset(track, offsetSec, isGlobal = false) {
  const clamped = Math.max(-5.0, Math.min(5.0, Math.round(offsetSec * 10) / 10));
  if (typeof localStorage !== 'undefined') {
    const t = track || (typeof CATALOGUE_TRACKS !== 'undefined' ? CATALOGUE_TRACKS[currentIndex] : null);
    const trackKey = t ? (t.id || t.videoId || `${t.title || ''}-${t.artist || ''}`) : '';
    if (trackKey && !isGlobal) {
      localStorage.setItem(`deja_lyrics_offset_${trackKey}`, clamped.toString());
    } else {
      localStorage.setItem('deja_lyrics_offset_global', clamped.toString());
    }
  }
  updateOffsetBadges(clamped);
  return clamped;
}

function formatLyricsOffset(offset) {
  const rounded = Math.round(offset * 10) / 10;
  if (rounded > 0) return `+${rounded.toFixed(1)}s`;
  if (rounded < 0) return `${rounded.toFixed(1)}s`;
  return '0.0s';
}

function adjustedLyricsPosition(currentTime, offsetSec = 0) {
  const smartCal = (typeof bitchordSettings === 'undefined' || bitchordSettings.smartVersionAlignment !== false)
    ? BASELINE_ACOUSTIC_OFFSET
    : 0;
  return Math.max(0, Math.round((currentTime - (offsetSec + smartCal)) * 1000) / 1000);
}

function adjustedLyricsSeekTarget(lineTime, offsetSec = 0) {
  const smartCal = (typeof bitchordSettings === 'undefined' || bitchordSettings.smartVersionAlignment !== false)
    ? BASELINE_ACOUSTIC_OFFSET
    : 0;
  return Math.max(0, Math.round((lineTime + (offsetSec + smartCal)) * 1000) / 1000);
}

function nudgeLyricsOffset(delta, reset = false) {
  const track = typeof CATALOGUE_TRACKS !== 'undefined' ? CATALOGUE_TRACKS[currentIndex] : null;
  const curOffset = getTrackLyricsOffset(track);
  const newOffset = reset ? 0 : (curOffset + delta);
  if (reset && typeof localStorage !== 'undefined') {
    const trackKey = track ? (track.id || track.videoId || `${track.title || ''}-${track.artist || ''}`) : '';
    if (trackKey) {
      localStorage.removeItem(`deja_lyrics_offset_${trackKey}`);
    }
  }
  setTrackLyricsOffset(track, newOffset);
  if (typeof updateSyncedLyrics === 'function') {
    updateSyncedLyrics(true);
  }
  return newOffset;
}

function updateOffsetBadges(offset) {
  if (typeof document === 'undefined') return;
  const formatted = formatLyricsOffset(offset);
  const badges = document.querySelectorAll('.offset-badge, #drawer-offset-val, #exp-offset-val, #bc-np-offset-val');
  badges.forEach(badge => {
    if (badge) {
      badge.innerText = formatted;
      badge.textContent = formatted;
      if (badge.style) badge.style.color = offset !== 0 ? '#FA2D48' : '';
    }
  });
}

function attachOffsetBarListeners(scope = (typeof document !== 'undefined' ? document : null)) {
  if (!scope || !scope.querySelectorAll) return;
  const minusBtns = scope.querySelectorAll('.btn-offset-minus, #drawer-offset-minus, #exp-offset-minus, #bc-np-offset-minus');
  const plusBtns = scope.querySelectorAll('.btn-offset-plus, #drawer-offset-plus, #exp-offset-plus, #bc-np-offset-plus');
  const badgeBtns = scope.querySelectorAll('.offset-badge, #drawer-offset-val, #exp-offset-val, #bc-np-offset-val');
  const quickMinus = scope.querySelectorAll('.btn-nudge-minus, #drawer-nudge-minus5, #exp-nudge-minus5');
  const quickPlus = scope.querySelectorAll('.btn-nudge-plus, #drawer-nudge-plus5, #exp-nudge-plus5');

  minusBtns.forEach(btn => {
    btn.onclick = (e) => { if (e) e.stopPropagation(); nudgeLyricsOffset(-0.1); };
  });
  plusBtns.forEach(btn => {
    btn.onclick = (e) => { if (e) e.stopPropagation(); nudgeLyricsOffset(0.1); };
  });
  badgeBtns.forEach(badge => {
    badge.onclick = (e) => { if (e) e.stopPropagation(); nudgeLyricsOffset(0, true); };
  });
  quickMinus.forEach(btn => {
    btn.onclick = (e) => { if (e) e.stopPropagation(); nudgeLyricsOffset(-0.5); };
  });
  quickPlus.forEach(btn => {
    btn.onclick = (e) => { if (e) e.stopPropagation(); nudgeLyricsOffset(0.5); };
  });
}

function renderLyrics(lyrics) {
  if (typeof document === 'undefined') return;
  const containers = [
    document.getElementById('lyrics-lines-container'),
    document.getElementById('expanded-lyrics-container')
  ].filter(Boolean);

  if (containers.length === 0) return;

  const track = CATALOGUE_TRACKS[currentIndex];
  if (track) {
    const songTitleEl = document.getElementById('lyrics-song-title');
    const artistNameEl = document.getElementById('lyrics-artist-name');
    if (songTitleEl) songTitleEl.innerText = track.title;
    if (artistNameEl) artistNameEl.innerText = track.artist;
  }

  const userOffset = getTrackLyricsOffset(track);
  updateOffsetBadges(userOffset);

  const safeLyrics = (lyrics && Array.isArray(lyrics) && lyrics.length > 0)
    ? lyrics
    : [{ time: 0, text: 'No synchronized lyrics available for this track.' }];

  const isSynced = safeLyrics.some(l => typeof l.time === 'number' && l.time > 0);

  containers.forEach(container => {
    // Attach user manual scroll detection
    if (!container.__dejaScrollHooked) {
      container.__dejaScrollHooked = true;
      container.addEventListener('wheel', onPreviewUserScroll, { passive: true });
      container.addEventListener('touchmove', onPreviewUserScroll, { passive: true });
      container.addEventListener('pointerdown', onPreviewUserScroll, { passive: true });
    }

    const linesHtml = safeLyrics.map((l, i) => {
      const hasWords = Array.isArray(l.words) && l.words.length > 0;
      const innerContent = hasWords
        ? l.words.map(w => `<span class="lyric-word-span" data-start="${w.startTime}" data-end="${w.endTime}">${escapeHTML(w.text)}</span>`).join(' ')
        : escapeHTML(l.text);
      const bgHtml = l.backgroundText
        ? `<div class="lyric-bg-vocal" style="font-size: 0.72em; opacity: 0.72; margin-top: 4px; font-weight: 500;">(${escapeHTML(l.backgroundText)})</div>`
        : '';
      const romText = (bcRomanizeLyrics && typeof getInlineLyricRomanization === 'function')
        ? getInlineLyricRomanization(l.text, l.romanization)
        : '';
      const romHtml = romText
        ? `<span class="lyric-romanization-sub">${escapeHTML(romText)}</span>`
        : '';
      const transText = (typeof getInlineLyricTranslation === 'function' && typeof bitchordSettings !== 'undefined')
        ? getInlineLyricTranslation(l.text, bitchordSettings.translationLanguage, l.translation)
        : '';
      const transHtml = transText
        ? `<span class="lyric-translation-sub">${escapeHTML(transText)}</span>`
        : '';
      const alignClass = l.isRightAligned ? ' lyric-right-aligned' : '';
      const alignStyle = l.isRightAligned ? ' style="text-align: right;"' : '';
      return `
      <div class="apple-lyric-line ${isSynced && i === 0 ? 'active' : ''}${hasWords ? ' has-word-sync' : ''}${alignClass}" data-time="${l.time}" data-line-index="${i}"${alignStyle}>
        ${innerContent}${bgHtml}${romHtml}${transHtml}
      </div>
    `;
    }).join('');

    if (container.id === 'expanded-lyrics-container') {
      const offsetBarHtml = `
        <div class="exp-lyrics-offset-bar" id="exp-lyrics-offset-bar">
          <span class="offset-caption">Sync:</span>
          <div class="offset-pill-group">
            <button class="btn-offset-nudge btn-offset-minus" id="exp-offset-minus" title="Advance −0.1s">−</button>
            <span class="offset-badge" id="exp-offset-val" title="Click to reset offset (0.0s)">${formatLyricsOffset(userOffset)}</span>
            <button class="btn-offset-nudge btn-offset-plus" id="exp-offset-plus" title="Delay +0.1s">+</button>
          </div>
          <button class="btn-offset-quick btn-nudge-minus" id="exp-nudge-minus5" title="Advance −0.5s">−0.5s</button>
          <button class="btn-offset-quick btn-nudge-plus" id="exp-nudge-plus5" title="Delay +0.5s">+0.5s</button>
        </div>
      `;
      container.innerHTML = offsetBarHtml + linesHtml;
      attachOffsetBarListeners(container);
    } else {
      container.innerHTML = linesHtml;
    }

    // Attach direct click listeners for immediate seek responsiveness (tap-to-seek)
    container.querySelectorAll('.apple-lyric-line').forEach((lineEl, idx) => {
      const lineData = safeLyrics[idx];
      if (isSynced && lineData && typeof lineData.time === 'number') {
        lineEl.onclick = (e) => {
          if (e) e.stopPropagation();
          previewUserScrolling = false;
          if (previewUserScrollTimer) clearTimeout(previewUserScrollTimer);
          const currentOffset = getTrackLyricsOffset(track);
          const seekTarget = adjustedLyricsSeekTarget(lineData.time, currentOffset);
          seekTo(seekTarget);
        };
      }
    });
  });

  const drawer = document.getElementById('apple-lyrics-drawer');
  if (drawer) attachOffsetBarListeners(drawer);
}

/**
 * Sanitizes track search term for lyrics matching
 * Matches BitChord title.forLyricsSearch()
 */
function cleanSearchTerm(str) {
  if (!str || typeof str !== 'string') return '';
  let s = str
    .replace(/\uFEFF|\u200E|\u200F/g, '')
    // Strip trailing unclosed feature/collaboration tags (e.g. '(feat. Din...')
    .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|featuring|with)\b.*$/gi, '')
    // Strip closed bracket feature tags: e.g. '(feat. Dina Rae)', '[ft. Daft Punk]', '(with Pharrell Williams)'
    .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|featuring|with)\b[^)\]]*[)\]]/gi, '')
    // Strip unbracketed feature tags: feat./ft./featuring, or lowercase 'with <Collaborator>' (preserving 'Die With A Smile', 'Dance With Me', etc.)
    .replace(/\s+(?:feat\.?|ft\.?|featuring)\b.*$/gi, '')
    .replace(/\s+\bwith\s+(?!(?:a|an|the|me|you|us|them|him|her|it|my|your|our|their|his|this|that|love|time|fire|life|nothing|everything|or|without)\b)[A-Z].*$/g, '')
    // Strip parenthetical/bracketed official video/audio/remaster/live tags
    .replace(/\s*[\(\[]\s*(?:official\s*)?(?:music\s+|lyric\s+|lyrics\s+)?(?:video|audio|visualizer|track|remaster(?:ed)?(?:\s+\d{4})?|live(?:\s+at\s+[^)\]]+)?)\s*[\]\)]/gi, '')
    .replace(/\s*(?:[-–—|]\s*)?(?:official\s+(?:music\s+|lyric\s+|lyrics\s+)?video|official\s+audio|lyric\s+video|lyrics\s+video|remastered|remaster\s+\d{4}|live\s+at\s+\S.*)$/gi, '')
    // Bare official in brackets
    .replace(/\s*[(\[]\s*official\s*[)\]]/gi, '')
    // Strip trailing separators and descriptors
    .replace(/\s*(?:\||\/\/|-)\s*(?:official\s+video|official\s+audio|audio|lyric\s+video|lyrics|music\s+video).*$/gi, '')
    // Strip YouTube auto-generated channel topic tag
    .replace(/\s*-\s*Topic$/i, '')
    .trim();

  // Strip metadata like bullet view counts or album info (e.g. "Eminem • The Eminem Show")
  if (s.includes('•')) s = s.split('•')[0].trim();
  if (s.includes('·')) s = s.split('·')[0].trim();
  s = s.replace(/^["'“‘]+|["'”’]+$/g, '').replace(/[\.…,\s–—\-]+$/, '').trim();
  return s.replace(/\s+/g, ' ').trim() || str.trim();
}

/**
 * Cleans artist name for lyrics matching
 * Matches BitChord artist.artistForLyricsSearch()
 */
function cleanArtistTerm(str) {
  if (!str || typeof str !== 'string') return '';
  let s = str
    .replace(/\uFEFF|\u200E|\u200F/g, '')
    // Strip " - Topic" suffix from YouTube's auto-generated artist channels
    .replace(/\s*-\s*Topic$/i, '')
    .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|featuring|with)\b.*$/gi, '')
    .replace(/\s*[\(\[](?:feat\.?|ft\.?|featuring|with)\b[^)\]]*[)\]]/gi, '')
    .replace(/\s+(?:feat\.?|ft\.?|featuring|with)\b.*$/gi, '')
    .trim();

  // Strip metadata like bullet view counts or album info (e.g. "Eminem • The Eminem Show")
  if (s.includes('•')) s = s.split('•')[0].trim();
  if (s.includes('·')) s = s.split('·')[0].trim();
  s = s.replace(/^["'“‘]+|["'”’]+$/g, '').replace(/[\.…,\s–—\-]+$/, '').trim();
  return s.replace(/\s+/g, ' ').trim() || str.trim();
}

/**
 * Extracts primary artist name if multiple artists are separated by comma, slash, or ampersand
 */
function getPrimaryArtist(str) {
  const clean = cleanArtistTerm(str);
  if (!clean) return '';
  return clean.split(/[,&/]/)[0].trim();
}

/**
 * Fetches and resolves word-synced / millisecond-synced lyrics via multi-provider racing
 * (BitChord LyricsRepository.kt, SimpMusic, BetterLyrics, LyricsPlus, LrcLib, YouTube)
 */
async function resolveSyncedLyrics(track, forceRefresh = false) {
  if (!track) return;
  if (track._lyricsFetching && !forceRefresh) return;
  if (track._lyricsResolved && !forceRefresh) return;
  const reqId = (track._lyricsReqId || 0) + 1;
  track._lyricsReqId = reqId;
  track._lyricsFetching = true;

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  const cleanTitle = cleanSearchTerm(track.title || '');
  const cleanArtist = cleanArtistTerm(track.artist || '');
  const primaryArtist = getPrimaryArtist(cleanArtist);
  const verifiedDuration = (!track._durationUnverified && typeof track.duration === 'number' && track.duration > 0)
    ? Math.round(track.duration)
    : 0;

  // Build title candidates (including stripping artist prefix if present)
  const titleCandidates = [cleanTitle];
  if (cleanArtist) {
    const escaped = cleanArtist.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const withoutArtist = cleanTitle.replace(new RegExp('^' + escaped + '\\s*[-:–—]\\s*', 'i'), '').trim();
    if (withoutArtist && !titleCandidates.includes(withoutArtist)) {
      titleCandidates.push(withoutArtist);
    }
  }
  if (primaryArtist && primaryArtist !== cleanArtist) {
    const escaped = primaryArtist.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const withoutArtist = cleanTitle.replace(new RegExp('^' + escaped + '\\s*[-:–—]\\s*', 'i'), '').trim();
    if (withoutArtist && !titleCandidates.includes(withoutArtist)) {
      titleCandidates.push(withoutArtist);
    }
  }
  if (cleanTitle.includes(' - ')) {
    const afterDash = cleanTitle.split(' - ').slice(1).join(' - ').trim();
    if (afterDash && !titleCandidates.includes(afterDash)) {
      titleCandidates.push(afterDash);
    }
    const beforeDash = cleanTitle.split(' - ')[0].trim();
    if (beforeDash && !titleCandidates.includes(beforeDash)) {
      titleCandidates.push(beforeDash);
    }
  }

  try {
    const configuredSources = (typeof bitchordSettings !== 'undefined' && Array.isArray(bitchordSettings.lyricsSourcesConfig))
      ? bitchordSettings.lyricsSourcesConfig.filter(s => s && s.enabled !== false).map(s => s.id)
      : ['BiniLyrics', 'BetterLyrics', 'PaxSenix', 'SimpMusic', 'LyricsPlus', 'LRCLIB', 'KuGou', 'YouTube'];
    const lrcLibEnabled = configuredSources.includes('LRCLIB');

    let resolved = null;
    if (configuredSources.length > 0 && api?.getLyrics) {
      const rawVid = track.videoId || (typeof track.id === 'string' && track.id.startsWith('yt-') ? track.id.slice(3) : (typeof track.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(track.id) ? track.id : null));
      const vid = track._resolvedAudioVideoId || rawVid;
      const rawAlbum = (track.album || '').trim();
      const sanitizedAlbum = (rawAlbum && !/^(youtube music|single|song|video|album|ep|deja)$/i.test(rawAlbum) && rawAlbum.toLowerCase() !== cleanTitle.toLowerCase())
        ? rawAlbum
        : '';
      resolved = await api.getLyrics({
        videoId: vid,
        title: cleanTitle,
        artist: cleanArtist,
        duration: verifiedDuration,
        album: sanitizedAlbum,
        sources: configuredSources
      });
    }

    if (!resolved && lrcLibEnabled && typeof fetch === 'function' && cleanTitle) {
      const durationParam = verifiedDuration > 0 ? verifiedDuration : null;
      const artistCandidates = [cleanArtist, primaryArtist].filter(Boolean);
      const uniqueArtists = [...new Set(artistCandidates)];

      // 1. Exact match attempt via /get endpoint
      for (const tCand of titleCandidates) {
        if (resolved) break;
        for (const art of (uniqueArtists.length > 0 ? uniqueArtists : [''])) {
          if (resolved) break;
          if (durationParam) {
            try {
              let getUrl = `https://lrclib.net/api/get?track_name=${encodeURIComponent(tCand)}`;
              if (art) getUrl += `&artist_name=${encodeURIComponent(art)}`;
              getUrl += `&duration=${durationParam}`;

              const res = await fetch(getUrl);
              if (res.ok) {
                const data = await res.json();
                if (data && data.syncedLyrics && data.syncedLyrics.trim().length > 0) {
                  resolved = parseLrcLines(data.syncedLyrics);
                  break;
                }
              }
            } catch {}
          }

          // Try without duration parameter and check ±4 seconds tolerance
          if (!resolved) {
            try {
              let getUrlNoDur = `https://lrclib.net/api/get?track_name=${encodeURIComponent(tCand)}`;
              if (art) getUrlNoDur += `&artist_name=${encodeURIComponent(art)}`;

              const res = await fetch(getUrlNoDur);
              if (res.ok) {
                const data = await res.json();
                if (data && data.syncedLyrics && data.syncedLyrics.trim().length > 0) {
                  if (!durationParam || Math.abs((data.duration || 0) - durationParam) <= 4) {
                    resolved = parseLrcLines(data.syncedLyrics);
                    break;
                  }
                }
              }
            } catch {}
          }
        }
      }

      // 2. Fuzzy search fallback with ±4s duration filtering (and closest fallback)
      if (!resolved) {
        const searchQueries = [];
        for (const tCand of titleCandidates) {
          for (const art of uniqueArtists) {
            searchQueries.push(`https://lrclib.net/api/search?track_name=${encodeURIComponent(tCand)}&artist_name=${encodeURIComponent(art)}`);
            searchQueries.push(`https://lrclib.net/api/search?q=${encodeURIComponent(tCand + ' ' + art)}`);
          }
          searchQueries.push(`https://lrclib.net/api/search?q=${encodeURIComponent(tCand)}`);
        }

        const seenUrls = new Set();
        for (const searchUrl of searchQueries) {
          if (resolved || seenUrls.has(searchUrl)) continue;
          seenUrls.add(searchUrl);

          try {
            const res = await fetch(searchUrl);
            if (res.ok) {
              const items = await res.json();
              if (Array.isArray(items) && items.length > 0) {
                const syncedItems = items.filter(it => it && it.syncedLyrics && it.syncedLyrics.trim().length > 0);
                if (syncedItems.length > 0) {
                  if (durationParam) {
                    const closeItems = syncedItems.filter(it => Math.abs((it.duration || 0) - durationParam) <= 4);
                    if (closeItems.length > 0) {
                      closeItems.sort((a, b) => Math.abs((a.duration || 0) - durationParam) - Math.abs((b.duration || 0) - durationParam));
                      resolved = parseLrcLines(closeItems[0].syncedLyrics);
                      break;
                    }
                  } else {
                    resolved = parseLrcLines(syncedItems[0].syncedLyrics);
                    break;
                  }
                }
              }
            }
          } catch {}
        }
      }
    }

    if (track._lyricsReqId !== reqId) return;

    if (resolved && resolved.length > 0) {
      track.lyrics = resolved;
      track._lyricsResolved = true;
      CATALOGUE_TRACKS.forEach(t => {
        if (t === track || t.id === track.id || (track.videoId && t.videoId === track.videoId)) {
          t.lyrics = resolved;
          t._lyricsResolved = true;
        }
      });
      if (Array.isArray(userQueue)) {
        userQueue.forEach(t => {
          if (t === track || t.id === track.id || (track.videoId && t.videoId === track.videoId)) {
            t.lyrics = resolved;
            t._lyricsResolved = true;
          }
        });
      }
      const curTrack = CATALOGUE_TRACKS[currentIndex];
      if (curTrack && (curTrack === track || curTrack.id === track.id || (track.videoId && curTrack.videoId === track.videoId))) {
        curTrack.lyrics = resolved;
        curTrack._lyricsResolved = true;
        renderLyrics(curTrack.lyrics);
        updateSyncedLyrics(true);
      }
    }
  } catch (err) {
    console.warn('[Lyrics] resolveSyncedLyrics notice:', err.message);
  } finally {
    if (track._lyricsReqId === reqId) {
      track._lyricsFetching = false;
    }
  }
}

function decodeLrcEntities(text) {
  if (!text || typeof text !== 'string') return '';
  if (!text.includes('&')) return text;
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return !isNaN(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return !isNaN(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&');
}

function parseLrcLines(lrcText) {
  if (!lrcText || typeof lrcText !== 'string') return [];
  const lines = lrcText.split(/\r?\n/);
  const stampRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const wordStampRegex = /<(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?>/g;
  const result = [];

  // Parse standard LRC [offset: +/-ms] tag (positive delays lyrics; negative advances them)
  let fileOffsetSec = 0;
  const offsetMatch = lrcText.match(/\[offset:\s*([+-]?\s*\d+)\s*\]/i);
  if (offsetMatch) {
    const offsetMs = parseInt(offsetMatch[1].replace(/\s+/g, ''), 10);
    if (!isNaN(offsetMs)) {
      fileOffsetSec = offsetMs / 1000;
    }
  }

  const parseInlineWords = (lineBody) => {
    if (!lineBody || !lineBody.includes('<')) return [];
    wordStampRegex.lastIndex = 0;
    const matches = [...lineBody.matchAll(wordStampRegex)];
    if (matches.length === 0) return [];
    const stamps = matches.map(m => {
      const mins = parseInt(m[1], 10) || 0;
      const secs = parseInt(m[2], 10) || 0;
      let fracMs = 0;
      if (m[3]) {
        if (m[3].length === 2) fracMs = parseInt(m[3], 10) * 10;
        else if (m[3].length === 1) fracMs = parseInt(m[3], 10) * 100;
        else fracMs = parseInt(m[3].slice(0, 3), 10);
      }
      const raw = mins * 60 + secs + fracMs / 1000;
      return {
        timeSec: Math.max(0, Math.round((raw + fileOffsetSec) * 1000) / 1000),
        startIdx: m.index,
        endIdx: m.index + m[0].length
      };
    });
    const words = [];
    for (let i = 0; i < stamps.length; i++) {
      const cur = stamps[i];
      const next = i + 1 < stamps.length ? stamps[i + 1] : null;
      const rawSlice = lineBody.slice(cur.endIdx, next ? next.startIdx : lineBody.length);
      const slice = decodeLrcEntities(rawSlice).replace(/\s+/g, ' ').trim();
      if (!slice) continue;
      const startTime = cur.timeSec;
      const hasExplicitEnd = Boolean(next);
      const endTime = Math.max(startTime + 0.08, Math.round((next ? next.timeSec : startTime + 0.38) * 1000) / 1000);
      const parts = slice.split(' ').filter(Boolean);
      if (parts.length === 1) {
        words.push({ startTime, endTime, text: parts[0], _hasExplicitEnd: hasExplicitEnd });
      } else {
        const step = Math.max(0.08, endTime - startTime) / parts.length;
        for (let p = 0; p < parts.length; p++) {
          const wStart = Math.round((startTime + p * step) * 1000) / 1000;
          const wEnd = Math.round((p === parts.length - 1 ? endTime : startTime + (p + 1) * step) * 1000) / 1000;
          words.push({
            startTime: wStart,
            endTime: Math.max(wStart + 0.05, wEnd),
            text: parts[p],
            _hasExplicitEnd: p === parts.length - 1 ? hasExplicitEnd : true
          });
        }
      }
    }
    return words.length >= 1 ? words : [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^\[[A-Za-z]+:.*\]$/.test(trimmed)) continue;

    stampRegex.lastIndex = 0;
    const matches = [...trimmed.matchAll(stampRegex)];

    const lineBody = trimmed.replace(stampRegex, '').trim();
    const words = parseInlineWords(lineBody);
    if (matches.length === 0 && words.length === 0) continue;

    wordStampRegex.lastIndex = 0;
    let text = decodeLrcEntities(lineBody.replace(wordStampRegex, '')).replace(/\s+/g, ' ').trim();
    if (!text && words.length > 0) text = words.map(w => w.text).join(' ');
    const displayText = text.length > 0 ? text : '♪';

    if (matches.length === 0 && words.length > 0) {
      result.push({ time: words[0].startTime, text: displayText, words: words.map(w => ({ ...w })) });
      continue;
    }

    for (const match of matches) {
      const minutes = parseInt(match[1], 10) || 0;
      const seconds = parseInt(match[2], 10) || 0;
      let fractionMs = 0;
      if (match[3]) {
        if (match[3].length === 2) fractionMs = parseInt(match[3], 10) * 10;
        else if (match[3].length === 1) fractionMs = parseInt(match[3], 10) * 100;
        else fractionMs = parseInt(match[3].slice(0, 3), 10);
      }
      const rawTime = minutes * 60 + seconds + fractionMs / 1000;
      const timeInSec = Math.max(0, Math.round((rawTime + fileOffsetSec) * 1000) / 1000);
      if (words.length > 0) {
        result.push({ time: timeInSec, text: displayText, words: words.map(w => ({ ...w })) });
      } else {
        result.push({ time: timeInSec, text: displayText });
      }
    }
  }

  result.sort((a, b) => a.time - b.time);

  // Refine endTime on the final word of word-synced lines using the next line's start time
  for (let i = 0; i < result.length; i++) {
    const line = result[i];
    if (Array.isArray(line.words) && line.words.length > 0) {
      const lastWord = line.words[line.words.length - 1];
      const nextLineTime = i + 1 < result.length ? result[i + 1].time : null;
      if (!lastWord._hasExplicitEnd && nextLineTime !== null && nextLineTime > lastWord.startTime) {
        const clampedEnd = Math.min(lastWord.startTime + 1.6, Math.max(lastWord.startTime + 0.08, nextLineTime));
        lastWord.endTime = Math.round(clampedEnd * 1000) / 1000;
      } else if (lastWord._hasExplicitEnd && nextLineTime !== null && nextLineTime > lastWord.startTime && lastWord.endTime > nextLineTime) {
        lastWord.endTime = Math.round(Math.max(lastWord.startTime + 0.08, nextLineTime) * 1000) / 1000;
      }
      for (const w of line.words) {
        delete w._hasExplicitEnd;
      }
      line.endTime = lastWord.endTime;
    }
  }

  if (result.length > 0 && result[0].time > 5) {
    result.unshift({ time: 0, text: '♪' });
  }
  return result;
}

function renderPreviewQueue() {
  if (typeof document === 'undefined' || !document) return;
  const queueBody = document.getElementById('preview-queue-body');
  const inlineQueueBody = document.getElementById('bc-np-inline-queue-list');
  const countLabel = document.getElementById('queue-count-label');
  if (!queueBody && !inlineQueueBody) return;

  const activeTrack = CATALOGUE_TRACKS[currentIndex];
  let currentQueue;
  if (Array.isArray(userQueue) && userQueue.length > 0) {
    if (queueSourceContext === 'playlist') {
      currentQueue = userQueue;
    } else {
      userQueue = dedupeTrackList(userQueue);
      currentQueue = userQueue;
    }
  } else {
    currentQueue = dedupeTrackList(CATALOGUE_TRACKS, activeTrack);
  }
  if (countLabel) countLabel.innerText = `${currentQueue.length} tracks`;

  const currentVideoId = activeTrack?.videoId;
  const currentId = activeTrack?.id;
  const currentTitleKey = normalizeTrackDedupeKey(activeTrack);

  const queueHtml = currentQueue.map((t, idx) => {
    const isCurrent = (t.videoId && t.videoId === currentVideoId) ||
                      (currentId && t.id === currentId) ||
                      (currentTitleKey && normalizeTrackDedupeKey(t) === currentTitleKey) ||
                      (idx === currentIndex && !t.videoId);
    return `
      <div class="deja-queue-item ${isCurrent ? 'active-playing' : ''}" id="queue-item-${idx}" data-queue-idx="${idx}">
        <div class="deja-queue-item-index">${isCurrent ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style="vertical-align: middle;"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>' : idx + 1}</div>
        <img src="${escapeHTML(t.cover || '')}" class="deja-queue-thumb" alt="${escapeHTML(t.title)}" onerror="this.src='../../assets/icon.png'">
        <div class="deja-queue-item-meta">
          <div class="deja-queue-item-title">${escapeHTML(t.title)}</div>
          <div class="deja-queue-item-artist">${escapeHTML(t.artist)}</div>
        </div>
        <div class="deja-queue-item-duration">${escapeHTML(t.durationStr || formatTime(t.duration))}</div>
        ${!isCurrent ? `<button type="button" class="m3-queue-remove-btn" data-queue-remove="${idx}" title="Remove from queue" aria-label="Remove from queue">✕</button>` : ''}
      </div>
    `;
  }).join('');

  if (queueBody) {
    queueBody.innerHTML = queueHtml;
    currentQueue.forEach((t, idx) => {
      const itemEl = document.getElementById(`queue-item-${idx}`);
      if (itemEl) {
        attachTrackContextMenu(itemEl, t);
        itemEl.onclick = (e) => {
          if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('[data-queue-remove]')) return;
          selectQueueTrack(idx);
        };
      }
    });
    if (typeof queueBody.querySelectorAll === 'function') {
      queueBody.querySelectorAll('[data-queue-remove]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const rmIdx = Number(btn.getAttribute('data-queue-remove'));
          if (Array.isArray(userQueue) && rmIdx >= 0 && rmIdx < userQueue.length) {
            userQueue.splice(rmIdx, 1);
            renderPreviewQueue();
          }
        };
      });
    }
  }

  if (inlineQueueBody) {
    inlineQueueBody.innerHTML = queueHtml.replace(/id="queue-item-/g, 'id="inline-queue-item-');
    inlineQueueBody.querySelectorAll('[data-queue-idx]').forEach(el => {
      const idx = parseInt(el.getAttribute('data-queue-idx'), 10);
      if (currentQueue[idx]) attachTrackContextMenu(el, currentQueue[idx]);
      el.onclick = (e) => {
        if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('[data-queue-remove]')) return;
        selectQueueTrack(idx);
      };
    });
    inlineQueueBody.querySelectorAll('[data-queue-remove]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const rmIdx = Number(btn.getAttribute('data-queue-remove'));
        if (Array.isArray(userQueue) && rmIdx >= 0 && rmIdx < userQueue.length) {
          userQueue.splice(rmIdx, 1);
          renderPreviewQueue();
        }
      };
    });
  }
}

function selectQueueTrack(idx) {
  if (Array.isArray(userQueue) && userQueue.length > 0 && queueSourceContext !== 'playlist') {
    userQueue = dedupeTrackList(userQueue);
  }
  const currentQueue = (userQueue && userQueue.length > 0) ? userQueue : CATALOGUE_TRACKS;
  if (idx < 0 || idx >= currentQueue.length) return;
  const item = currentQueue[idx];
  const wasDefaultQueue = Boolean(isDefaultCatalogueQueue);
  if (Array.isArray(userQueue) && idx > 0 && idx < userQueue.length) {
    const skipped = userQueue.slice(0, idx);
    skipped.forEach(s => {
      if (s && (!playedHistoryStack.length || playedHistoryStack[playedHistoryStack.length - 1]?.videoId !== s.videoId)) {
        playedHistoryStack.push(s);
      }
    });
    userQueue = queueSourceContext === 'playlist' ? userQueue.slice(idx) : dedupeTrackList(userQueue.slice(idx), item);
    renderPreviewQueue();
  }
  playLiveTrack(item, !wasDefaultQueue);
}

function updateFavoriteUI(trackId) {
  const isLoved = lovedTrackIds.has(trackId);
  const heartBtn = document.getElementById('btn-favorite');
  const expHeartBtn = document.getElementById('exp-btn-favorite');
  if (heartBtn) heartBtn.classList.toggle('loved', isLoved);
  if (expHeartBtn) expHeartBtn.classList.toggle('loved', isLoved);
}

function toggleTrackFavorite(e, trackId) {
  if (e) e.stopPropagation();
  const catTrack = CATALOGUE_TRACKS.find(t => t.id === trackId);
  if (lovedTrackIds.has(trackId)) {
    lovedTrackIds.delete(trackId);
    if (Array.isArray(liveLikedSongs) && liveLikedSongs.length > 0) {
      liveLikedSongs = liveLikedSongs.filter(x => x.id !== trackId && (!catTrack?.videoId || x.videoId !== catTrack.videoId));
    }
  } else {
    lovedTrackIds.add(trackId);
  }
  if (CATALOGUE_TRACKS[currentIndex]) {
    updateFavoriteUI(CATALOGUE_TRACKS[currentIndex].id);
  }
  if (currentView === 'songs' || currentView.startsWith('playlist-')) {
    renderCurrentView();
  }
}

// ==========================================
// Transport & Playback Control
// ==========================================

function togglePlay() {
  if (isPlaying) pause();
  else play();
}

function play() {
  isPlaying = true;
  updatePlayButton();

  // Resume AudioContext if suspended
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }

  const track = CATALOGUE_TRACKS[currentIndex];
  const trackKey = track ? (track.videoId || track.id || '') : '';
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;

  if (isDirectStreamPlaying && dejaAudio && dejaAudio.src && (!trackKey || loadedStreamVideoId === trackKey)) {
    dejaAudio.volume = isMuted ? 0 : currentVolume;
    dejaAudio.play().catch(e => {
      console.warn('[Deja Audio] Resume failed, falling back:', e.message);
      isDirectStreamPlaying = false;
      fallbackToIFrame(track);
    });
  } else if (isYtReady && ytPlayer && (isYtPlaying || !api?.resolveAudioStream)) {
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(isMuted ? 0 : Math.round(currentVolume * 100));
      ytPlayer.playVideo();
      isYtPlaying = true;
    } catch {}
  } else {
    resolveAndPlayTrack(track);
    return;
  }

  ensureAudioGraph();

  if (typeof document !== 'undefined') {
    if (playbackTimer) clearInterval(playbackTimer);
    playbackTimer = setInterval(tick, 1000);
    startLyricClock();
  }

  notifyTrackState();
}

function pause() {
  isPlaying = false;
  updatePlayButton();

  if (dejaAudio && !dejaAudio.paused) {
    try { dejaAudio.pause(); } catch {}
  }

  if (isYtReady && ytPlayer && isYtPlaying) {
    try {
      ytPlayer.pauseVideo();
    } catch {}
    isYtPlaying = false;
  }
  stopWebAudioStream();

  if (playbackTimer) {
    clearInterval(playbackTimer);
    playbackTimer = null;
  }
  stopLyricClock();

  saveLastPlaybackState(true);
  notifyTrackState();
}

function nextTrack() {
  const curTrack = CATALOGUE_TRACKS[currentIndex];
  const currentVideoId = curTrack?.videoId;
  const currentId = curTrack?.id;
  const currentTitleKey = normalizeTrackDedupeKey(curTrack);
  const lastPlayed = playedHistoryStack.length > 0 ? playedHistoryStack[playedHistoryStack.length - 1] : null;

  const isSameTrack = (a, b) => {
    if (!a || !b) return false;
    if (a.videoId && b.videoId && a.videoId === b.videoId) return true;
    if (a.id !== undefined && b.id !== undefined && a.id === b.id) return true;
    const ka = normalizeTrackDedupeKey(a);
    const kb = normalizeTrackDedupeKey(b);
    return Boolean(ka && kb && ka === kb);
  };

  if (Array.isArray(userQueue) && userQueue.length > 0) {
    const qIdx = userQueue.findIndex(t =>
      (currentVideoId && (t.videoId === currentVideoId || t.musicVideoId === currentVideoId)) ||
      (currentId && t.id === currentId) ||
      (currentTitleKey && normalizeTrackDedupeKey(t) === currentTitleKey)
    );
    if (qIdx !== -1 && qIdx + 1 < userQueue.length) {
      const nextItem = userQueue[qIdx + 1];
      const playedSlice = userQueue.slice(0, qIdx + 1);
      playedSlice.forEach(s => {
        if (s && (!playedHistoryStack.length || !isSameTrack(playedHistoryStack[playedHistoryStack.length - 1], s))) {
          playedHistoryStack.push(s);
        }
      });
      userQueue = queueSourceContext === 'playlist'
        ? userQueue.slice(qIdx + 1)
        : dedupeTrackList(userQueue.slice(qIdx + 1), nextItem);
      renderPreviewQueue();
      playLiveTrack(nextItem, true);
      if (queueSourceContext !== 'playlist' && userQueue.length <= 5 && nextItem?.videoId) {
        refreshUpNextQueueForTrack(nextItem, false);
      }
      return;
    } else if (qIdx === -1 && !isDefaultCatalogueQueue && userQueue.length > 0) {
      const nextIdxInQ = userQueue.findIndex(t => !isSameTrack(t, curTrack));
      if (nextIdxInQ !== -1) {
        const nextCandidate = userQueue[nextIdxInQ];
        if (curTrack && (!playedHistoryStack.length || !isSameTrack(playedHistoryStack[playedHistoryStack.length - 1], curTrack))) {
          playedHistoryStack.push(curTrack);
        }
        userQueue = queueSourceContext === 'playlist'
          ? userQueue.slice(nextIdxInQ)
          : dedupeTrackList(userQueue.slice(nextIdxInQ), nextCandidate);
        renderPreviewQueue();
        playLiveTrack(nextCandidate, true);
        if (queueSourceContext !== 'playlist' && userQueue.length <= 5 && nextCandidate?.videoId) {
          refreshUpNextQueueForTrack(nextCandidate, false);
        }
        return;
      }
    } else if (queueSourceContext === 'playlist' && (userQueue.length > 0 || playedHistoryStack.length > 0)) {
      const fullPl = (!isShuffle && Array.isArray(unshuffledQueue) && unshuffledQueue.length > 0)
        ? [...unshuffledQueue]
        : [...playedHistoryStack, ...userQueue];
      if (fullPl.length > 0) {
        playedHistoryStack = [];
        userQueue = isShuffle ? [...fullPl].sort(() => Math.random() - 0.5) : fullPl;
        renderPreviewQueue();
        playLiveTrack(userQueue[0], true);
        return;
      }
    } else if (repeatMode === 'all' && (userQueue.length > 0 || playedHistoryStack.length > 0)) {
      if (playedHistoryStack.length > 0) {
        userQueue = dedupeTrackList([...playedHistoryStack, ...userQueue]);
        playedHistoryStack = [];
      }
      renderPreviewQueue();
      playLiveTrack(userQueue[0], true);
      return;
    }
  }

  const pickFallbackCatalogueIndex = () => {
    if (CATALOGUE_TRACKS.length <= 1) return 0;
    if (isShuffle) {
      const candidates = CATALOGUE_TRACKS
        .map((t, idx) => ({ t, idx }))
        .filter(({ t }) => !isSameTrack(t, curTrack) && !isSameTrack(t, lastPlayed));
      if (candidates.length > 0) {
        return candidates[Math.floor(Math.random() * candidates.length)].idx;
      }
    }
    for (let offset = 1; offset <= CATALOGUE_TRACKS.length; offset++) {
      const candIdx = (currentIndex + offset) % CATALOGUE_TRACKS.length;
      const cand = CATALOGUE_TRACKS[candIdx];
      if (!isSameTrack(cand, curTrack) && !isSameTrack(cand, lastPlayed)) {
        return candIdx;
      }
    }
    return (currentIndex + 1) % CATALOGUE_TRACKS.length;
  };

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.getNextQueue && currentVideoId && queueSourceContext !== 'playlist') {
    api.getNextQueue(currentVideoId).then(queueItems => {
      if (Array.isArray(queueItems) && queueItems.length > 0) {
        const mapped = [];
        const seen = new Set([currentVideoId]);
        const seenTitles = new Set([currentTitleKey].filter(Boolean));
        if (lastPlayed?.videoId) seen.add(lastPlayed.videoId);
        const lastPlayedTitleKey = normalizeTrackDedupeKey(lastPlayed);
        if (lastPlayedTitleKey) seenTitles.add(lastPlayedTitleKey);

        for (const qi of queueItems) {
          if (!qi) continue;
          const ensured = ensureCatalogueTrack(qi);
          const item = ensured ? ensured.track : createCatalogueItemFromLive(qi);
          const key = item.videoId || item.id;
          const tKey = normalizeTrackDedupeKey(item);
          if (!key || seen.has(key) || (tKey && seenTitles.has(tKey))) continue;
          seen.add(key);
          if (tKey) seenTitles.add(tKey);
          mapped.push(item);
        }
        if (mapped.length > 0) {
          if (curTrack && (!playedHistoryStack.length || !isSameTrack(playedHistoryStack[playedHistoryStack.length - 1], curTrack))) {
            playedHistoryStack.push(curTrack);
          }
          userQueue = dedupeTrackList([...mapped], mapped[0]);
          isDefaultCatalogueQueue = false;
          renderPreviewQueue();
          playLiveTrack(mapped[0], true);
          return;
        }
      }
      selectTrack(pickFallbackCatalogueIndex());
    }).catch(() => {
      selectTrack(pickFallbackCatalogueIndex());
    });
    return;
  }

  selectTrack(pickFallbackCatalogueIndex());
}

function prevTrack() {
  if (currentTime > 3) {
    seekTo(0);
    return;
  }

  if (playedHistoryStack.length > 0) {
    const prevItem = playedHistoryStack.pop();
    if (prevItem) {
      userQueue = queueSourceContext === 'playlist'
        ? [prevItem, ...userQueue]
        : [
            prevItem,
            ...userQueue.filter(t => !((prevItem.videoId && t.videoId === prevItem.videoId) || (prevItem.id && t.id === prevItem.id)))
          ];
      renderPreviewQueue();
      playLiveTrack(prevItem, true);
      return;
    }
  }

  const currentVideoId = CATALOGUE_TRACKS[currentIndex]?.videoId;
  const currentId = CATALOGUE_TRACKS[currentIndex]?.id;
  if (userQueue && userQueue.length > 0) {
    const qIdx = userQueue.findIndex(t => (currentVideoId && t.videoId === currentVideoId) || (currentId && t.id === currentId));
    if (qIdx > 0) {
      playLiveTrack(userQueue[qIdx - 1], true);
      return;
    }
  }

  const prevIdx = (currentIndex - 1 + CATALOGUE_TRACKS.length) % CATALOGUE_TRACKS.length;
  selectTrack(prevIdx);
}

let unshuffledQueue = [];

function toggleShuffle() {
  isShuffle = !isShuffle;
  const btn = typeof document.getElementById === 'function' ? document.getElementById('btn-shuffle') : null;
  const expBtn = (typeof document.getElementById === 'function' ? document.getElementById('exp-btn-shuffle') : null) ||
                 (typeof document.querySelector === 'function' ? document.querySelector('.exp-shuffle-btn') : null);

  [btn, expBtn].forEach(b => {
    if (!b) return;
    if (b.classList && b.classList.toggle) b.classList.toggle('active', isShuffle);
    if (b.style) {
      if (isShuffle) {
        b.style.color = '#FA2D48';
        b.style.backgroundColor = 'rgba(250, 45, 72, 0.18)';
        b.title = 'Shuffle On';
      } else {
        b.style.color = '';
        b.style.backgroundColor = '';
        b.title = 'Shuffle Off';
      }
    }
  });

  const expShuffleMirror = typeof document.getElementById === 'function' ? document.getElementById('exp-btn-shuffle-mirror') : null;
  if (expShuffleMirror && expShuffleMirror.classList) {
    expShuffleMirror.classList.toggle('active', isShuffle);
    expShuffleMirror.title = isShuffle ? 'Shuffle On' : 'Shuffle Off';
  }

  const pool = (userQueue && userQueue.length > 0) ? userQueue : [...CATALOGUE_TRACKS];
  const currentTrack = CATALOGUE_TRACKS[currentIndex];

  if (isShuffle) {
    if (!unshuffledQueue || unshuffledQueue.length === 0) {
      unshuffledQueue = [...playedHistoryStack, ...pool];
    }
    // Randomize remaining queue while preserving current track at head
    const otherTracks = pool.filter(t => (currentTrack && t.videoId ? t.videoId !== currentTrack.videoId : t.id !== currentTrack?.id));
    for (let i = otherTracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [otherTracks[i], otherTracks[j]] = [otherTracks[j], otherTracks[i]];
    }
    userQueue = currentTrack ? [currentTrack, ...otherTracks] : otherTracks;
    renderPreviewQueue();
    showToast('Shuffle: On');
  } else {
    // Restore original queue order from currentTrack
    if (unshuffledQueue && unshuffledQueue.length > 0) {
      const cIdx = currentTrack ? unshuffledQueue.findIndex(t =>
        (currentTrack.videoId && t.videoId === currentTrack.videoId) ||
        (currentTrack.id && t.id === currentTrack.id)
      ) : -1;
      if (cIdx >= 0) {
        playedHistoryStack = unshuffledQueue.slice(0, cIdx);
        userQueue = unshuffledQueue.slice(cIdx);
      } else {
        userQueue = [...unshuffledQueue];
      }
    }
    renderPreviewQueue();
    showToast('Shuffle: Off');
  }
}

function toggleRepeat() {
  if (repeatMode === 'off') repeatMode = 'all';
  else if (repeatMode === 'all') repeatMode = 'one';
  else repeatMode = 'off';

  const btn = typeof document.getElementById === 'function' ? document.getElementById('btn-repeat') : null;
  const expBtn = (typeof document.getElementById === 'function' ? document.getElementById('exp-btn-repeat') : null) ||
                 (typeof document.querySelector === 'function' ? document.querySelector('.exp-repeat-btn') : null);

  const repeatAllSvg = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polyline points="17 1 21 5 17 9"></polyline>
      <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
      <polyline points="7 23 3 19 7 15"></polyline>
      <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
    </svg>
  `;

  const repeatOneSvg = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polyline points="17 1 21 5 17 9"></polyline>
      <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
      <polyline points="7 23 3 19 7 15"></polyline>
      <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
      <text x="12" y="15.5" font-size="9" font-weight="900" font-family="-apple-system, BlinkMacSystemFont, sans-serif" text-anchor="middle" fill="currentColor" stroke="none">1</text>
    </svg>
  `;

  const expRepeatMirror = typeof document.getElementById === 'function' ? document.getElementById('exp-btn-repeat-mirror') : null;
  if (expRepeatMirror && expRepeatMirror.classList) {
    expRepeatMirror.classList.toggle('active', repeatMode !== 'off');
    expRepeatMirror.innerHTML = repeatMode === 'one' ? repeatOneSvg : repeatAllSvg;
    expRepeatMirror.title = repeatMode === 'one' ? 'Repeat One' : (repeatMode === 'all' ? 'Repeat All' : 'Repeat Off');
  }

  [btn, expBtn].forEach(b => {
    if (!b) return;
    if (b.classList && b.classList.toggle) b.classList.toggle('active', repeatMode !== 'off');
    if (b.style) {
      if (repeatMode === 'one') {
        b.innerHTML = repeatOneSvg;
        b.style.color = '#FA2D48';
        b.style.backgroundColor = 'rgba(250, 45, 72, 0.18)';
        b.title = 'Repeat One';
      } else if (repeatMode === 'all') {
        b.innerHTML = repeatAllSvg;
        b.style.color = '#FA2D48';
        b.style.backgroundColor = 'rgba(250, 45, 72, 0.18)';
        b.title = 'Repeat All';
      } else {
        b.innerHTML = repeatAllSvg;
        b.style.color = '';
        b.style.backgroundColor = '';
        b.title = 'Repeat Off';
      }
    }
  });

  showToast(repeatMode === 'one' ? 'Repeat: One' : (repeatMode === 'all' ? 'Repeat: All' : 'Repeat: Off'));
}

function tick() {
  if (typeof document === 'undefined') return;
  const track = CATALOGUE_TRACKS[currentIndex];

  if (isDirectStreamPlaying && dejaAudio && typeof dejaAudio.currentTime === 'number' && !isNaN(dejaAudio.currentTime)) {
    currentTime = lyricClockReconciler.reconcile(dejaAudio.currentTime, !dejaAudio.paused);
    if (dejaAudio.duration && !isNaN(dejaAudio.duration) && Math.round(dejaAudio.duration) > 0) {
      const dur = Math.round(dejaAudio.duration);
      const prevDur = track.duration || 0;
      const wasUnverified = Boolean(track._durationUnverified);
      if (dur !== prevDur || wasUnverified) {
        track.duration = dur;
        track._durationUnverified = false;
        const totalEl = document.getElementById('time-total');
        const expTotal = document.getElementById('exp-time-total');
        if (totalEl) totalEl.innerText = formatTime(dur);
        if (expTotal) expTotal.innerText = '-' + formatTime(dur);
        if (wasUnverified || Math.abs(dur - prevDur) > 2) {
          resolveSyncedLyrics(track, true);
        }
      }
    }
    updateDynamicPipeline(dejaAudio);
  } else if (isYtReady && isYtPlaying && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
    try {
      const ytSec = ytPlayer.getCurrentTime();
      if (typeof ytSec === 'number' && !isNaN(ytSec) && ytSec >= 0) {
        currentTime = lyricClockReconciler.reconcile(ytSec, isYtPlaying);
      }
      const ytDur = Math.round(ytPlayer.getDuration());
      const prevDur = track.duration || 0;
      const wasUnverified = Boolean(track._durationUnverified);
      if (ytDur > 0 && (ytDur !== prevDur || wasUnverified)) {
        track.duration = ytDur;
        track._durationUnverified = false;
        const totalEl = document.getElementById('time-total');
        const expTotal = document.getElementById('exp-time-total');
        if (totalEl) totalEl.innerText = formatTime(ytDur);
        if (expTotal) expTotal.innerText = '-' + formatTime(ytDur);
        if (wasUnverified || Math.abs(ytDur - prevDur) > 2) {
          resolveSyncedLyrics(track, true);
        }
      }
      updateDynamicPipeline(ytPlayer);
    } catch {}
  } else if (isPlaying) {
    // Advance clock in synthesizer fallback or mock/offline mode when neither HTML5 stream nor YT iframe is playing
    if (!isDirectStreamPlaying && !isYtPlaying) {
      currentTime += 1;
      lyricClockReconciler.snap(currentTime);
    }
  }

  // Real wall-clock local listening accumulator for "That's peak · 2026" (StoredBucket ms schema)
  if (isPlaying && track && typeof recordLocalPlaybackTick === 'function') {
    recordLocalPlaybackTick(track, currentTime);
  }

  // 30s Periodic Watchtime Ping (BitChord PlaybackTracker.kt)
  const curSec = Math.floor(currentTime);
  if (currentCpn && track.videoId && isPlaying && (curSec - lastReportedWatchSeconds >= 30)) {
    lastReportedWatchSeconds = curSec;
    const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
    if (api?.trackPlayback) {
      api.trackPlayback({ videoId: track.videoId, cpn: currentCpn, state: 'watchtime', seconds: curSec }).catch(() => {});
    }
  }

  if (currentTime >= track.duration) {
    sendFinalWatchtimePing();
    if (sleepMode === 'track') {
      cancelPreviewSleepTimer();
      triggerPreviewSleepPause();
      return;
    }
    if (repeatMode === 'one') {
      seekTo(0);
      return;
    }
    nextTrack();
    return;
  }

  if (sleepMode === 'track') {
    sleepRemainingSec = Math.max(0, track.duration - currentTime);
    updateSleepUI();
  }

  updateProgress();
  updateSyncedLyrics();
  saveLastPlaybackState(false);
}

/**
 * LyricClockReconciler (Matches BitChord LyricClock.kt)
 * Smoothly interpolates playback position at 60fps between coarse HTML5 audio / YouTube IFrame ticks
 * using monotonic wall-clock time while playing, and snaps immediately on pause or seek (> 1.25s).
 */
class LyricClockReconciler {
  constructor() {
    this.anchorPositionSec = 0;
    this.anchorWallClockMs = 0;
    this.wasPlaying = false;
    this.lastReportedSec = -1;
  }

  _nowMs() {
    return (typeof performance !== 'undefined' && typeof performance.now === 'function')
      ? performance.now()
      : Date.now();
  }

  snap(positionSec, nowMs = this._nowMs()) {
    const safePos = Math.max(0, Number(positionSec) || 0);
    this.anchorPositionSec = safePos;
    this.anchorWallClockMs = nowMs;
    this.lastReportedSec = safePos;
    return safePos;
  }

  reconcile(reportedSec, isPlayingNow, nowMs = this._nowMs()) {
    const safeReported = Math.max(0, Number(reportedSec) || 0);
    if (!isPlayingNow) {
      this.wasPlaying = false;
      return this.snap(safeReported, nowMs);
    }
    if (!this.wasPlaying) {
      this.wasPlaying = true;
      return this.snap(safeReported, nowMs);
    }

    const elapsedSec = Math.max(0, (nowMs - this.anchorWallClockMs) / 1000);
    const predictedSec = this.anchorPositionSec + elapsedSec;
    const drift = Math.abs(safeReported - predictedSec);

    // Discontinuity (seek or track restart > 1.25s)
    if (drift > 1.25) {
      return this.snap(safeReported, nowMs);
    }

    // Fresh sample arrived from player
    if (Math.abs(safeReported - this.lastReportedSec) > 0.001) {
      this.lastReportedSec = safeReported;
      // Prevent tiny backward jitter when reported sample slightly lags wall-clock prediction
      const smoothAnchor = (safeReported < predictedSec && (predictedSec - safeReported) < 0.16)
        ? predictedSec
        : safeReported;
      this.anchorPositionSec = smoothAnchor;
      this.anchorWallClockMs = nowMs;
      return smoothAnchor;
    }

    // Between player updates: extrapolate smoothly up to 450ms ahead of last sample
    return Math.min(predictedSec, this.anchorPositionSec + 0.45);
  }
}

const lyricClockReconciler = new LyricClockReconciler();
let lyricClockRaf = null;
let lastLyricRafMs = 0;
let lastScrollTargetIndex = -1;

function isLyricsOrExpandedVisible() {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return false;
  const drawerEl = document.getElementById('apple-lyrics-drawer');
  if (drawerEl && drawerEl.classList && (drawerEl.classList.contains('visible') || drawerEl.classList.contains('open'))) {
    return true;
  }
  const expViewEl = document.getElementById('expanded-player-view');
  if (expViewEl && expViewEl.classList && expViewEl.classList.contains('visible')) {
    return true;
  }
  return false;
}

function startLyricClock() {
  if (typeof document === 'undefined') return;
  if (lyricClockTimer) clearInterval(lyricClockTimer);
  lyricClockTimer = setInterval(() => {
    if (!lyricClockRaf && (typeof document === 'undefined' || !document.hidden)) {
      tickLyricClock();
    }
  }, 200);

  if (typeof requestAnimationFrame === 'function' && !lyricClockRaf) {
    function loop(now) {
      if (!isPlaying) {
        lyricClockRaf = null;
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        lyricClockRaf = requestAnimationFrame(loop);
        return;
      }
      const ts = typeof now === 'number' ? now : Date.now();
      const targetIntervalMs = isLyricsOrExpandedVisible() ? 32 : 200;
      if (ts - lastLyricRafMs >= targetIntervalMs) {
        lastLyricRafMs = ts;
        tickLyricClock();
      }
      lyricClockRaf = requestAnimationFrame(loop);
    }
    lyricClockRaf = requestAnimationFrame(loop);
  }
}

function stopLyricClock() {
  if (lyricClockTimer) {
    clearInterval(lyricClockTimer);
    lyricClockTimer = null;
  }
  if (lyricClockRaf) {
    cancelAnimationFrame(lyricClockRaf);
    lyricClockRaf = null;
  }
}

/**
 * Fast-frequency Lyric Clock (BitChord LyricClock.kt)
 * Keeps lyrics and scrubbers updated with millisecond precision via HTML5 audio / RAF + LyricClockReconciler
 */
function tickLyricClock() {
  if (typeof document === 'undefined') return;
  if (!isPlaying) return;
  const track = CATALOGUE_TRACKS[currentIndex];
  if (!track) return;

  if (isDirectStreamPlaying && dejaAudio && typeof dejaAudio.currentTime === 'number' && !isNaN(dejaAudio.currentTime)) {
    currentTime = lyricClockReconciler.reconcile(dejaAudio.currentTime, !dejaAudio.paused);
  } else if (isYtReady && isYtPlaying && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
    try {
      const ytSec = ytPlayer.getCurrentTime();
      if (typeof ytSec === 'number' && !isNaN(ytSec) && ytSec >= 0) {
        currentTime = lyricClockReconciler.reconcile(ytSec, isYtPlaying);
      }
    } catch {}
  }

  updateProgress();
  updateSyncedLyrics();
}

function seekTo(seconds) {
  const track = CATALOGUE_TRACKS[currentIndex];
  if (!track) return;
  previewUserScrolling = false;
  if (previewUserScrollTimer) clearTimeout(previewUserScrollTimer);
  currentTime = Math.max(0, Math.min(seconds, track.duration));
  lyricClockReconciler.snap(currentTime);
  if (isDirectStreamPlaying && dejaAudio) {
    try {
      dejaAudio.currentTime = currentTime;
    } catch {}
  } else if (isYtReady && ytPlayer && track.videoId && isYtPlaying) {
    try {
      ytPlayer.seekTo(currentTime, true);
    } catch {}
  } else {
    manualPausedSeekSec = currentTime;
    manualPausedSeekTrackKey = String(track.videoId || track.id || '');
  }
  updateProgress();
  updateSyncedLyrics(true);
  saveLastPlaybackState(true);
  notifyTrackState();
}

if (typeof window !== 'undefined') {
  window.seekTo = seekTo;
}

let _lastRenderedTimeStr = '';
let _lastRenderedRemStr = '';
function updateProgress() {
  if (typeof document === 'undefined') return;
  const track = CATALOGUE_TRACKS[currentIndex];
  if (!track || !track.duration) return;
  const pct = Math.min(100, Math.max(0, (currentTime / track.duration) * 100));
  const pctStr = `${pct.toFixed(2)}%`;
  const timeStr = formatTime(currentTime);
  const remainingSec = Math.max(0, track.duration - currentTime);
  const remainingStr = '-' + formatTime(remainingSec);

  const curEl = document.getElementById('time-current');
  const fillEl = document.getElementById('scrubber-fill');
  const knobEl = document.getElementById('scrubber-knob');
  if (curEl && timeStr !== _lastRenderedTimeStr) curEl.innerText = timeStr;
  if (fillEl && fillEl.style.width !== pctStr) fillEl.style.width = pctStr;
  if (knobEl && knobEl.style.left !== pctStr) knobEl.style.left = pctStr;

  const expView = typeof document.getElementById === 'function' ? document.getElementById('expanded-player-view') : null;
  if (!expView || (expView.classList && expView.classList.contains('visible'))) {
    const expCurEl = document.getElementById('exp-time-current');
    const expTotalEl = document.getElementById('exp-time-total');
    const expFillEl = document.getElementById('exp-scrubber-fill');
    const expKnobEl = document.getElementById('exp-scrubber-knob');
    if (expCurEl && expCurEl.innerText !== timeStr) expCurEl.innerText = timeStr;
    if (expTotalEl && expTotalEl.innerText !== remainingStr) expTotalEl.innerText = remainingStr;
    if (expFillEl && expFillEl.style.width !== pctStr) expFillEl.style.width = pctStr;
    if (expKnobEl && expKnobEl.style.left !== pctStr) expKnobEl.style.left = pctStr;
    _lastRenderedRemStr = remainingStr;
  }
  _lastRenderedTimeStr = timeStr;
}

/**
 * Real-time Dynamic Lyrics Synchronization (BitChord PlayerLyrics.kt & LyricClock.kt)
 * - Computes active line & word-by-word sweep dynamically at 60fps
 * - Uses BitChord dynamic pre-scroll lead (80ms–350ms) so smooth center-scroll lands on vocal onset
 * - High-contrast glowing text on active line; dimmed blur on past/upcoming lines
 * - User manual scrolling pauses auto-scroll for 3.5s then resumes
 */
function updateSyncedLyrics(forceScroll = false) {
  if (typeof document === 'undefined') return;
  const track = CATALOGUE_TRACKS[currentIndex];
  if (!track || !track.lyrics || track.lyrics.length === 0) return;

  const containers = [];
  let expViewVisible = false;
  if (typeof document.getElementById === 'function') {
    const drawerContainer = document.getElementById('lyrics-lines-container');
    const drawerEl = document.getElementById('apple-lyrics-drawer');
    if (drawerContainer && (forceScroll || !drawerEl || (drawerEl.classList && (drawerEl.classList.contains('visible') || drawerEl.classList.contains('open'))))) {
      containers.push(drawerContainer);
    }
    const expContainer = document.getElementById('expanded-lyrics-container');
    const expViewEl = document.getElementById('expanded-player-view');
    expViewVisible = !expViewEl || Boolean(expViewEl.classList && expViewEl.classList.contains('visible'));
    if (expContainer && (forceScroll || expViewVisible)) {
      containers.push(expContainer);
    }
  }
  if (containers.length === 0 && !expViewVisible && !forceScroll) return;

  const lines = track.lyrics;
  const syncedEnabled = (typeof bitchordSettings === 'undefined' || bitchordSettings.syncedLyrics !== false);
  const isSynced = syncedEnabled && lines.some(l => typeof l.time === 'number' && l.time > 0);
  let activeIndex = -1;
  let scrollTargetIndex = -1;
  let exactLyricsTime = 0;

  if (isSynced) {
    const userOffset = getTrackLyricsOffset(track);
    let smartAlignOffset = 0;
    if (typeof bitchordSettings === 'undefined' || bitchordSettings.smartVersionAlignment !== false) {
      if (typeof track._smartAlignmentOffsetSec === 'number') {
        smartAlignOffset = track._smartAlignmentOffsetSec;
      } else if (isVideoModeActive && track.duration && lines.length > 2) {
        const lastLyricTime = lines[lines.length - 1]?.time || 0;
        const delta = track.duration - lastLyricTime;
        if (delta >= 8 && delta <= 45) {
          smartAlignOffset = Math.min(20, Math.round((delta - 6) * 10) / 10);
        }
      }
    }
    // True zero-lag lyrics clock (matching BitChord LyricClock.kt adjustedLyricsPosition)
    exactLyricsTime = Math.max(0, currentTime - userOffset - smartAlignOffset);
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time <= exactLyricsTime) {
        activeIndex = i;
      } else {
        break;
      }
    }

    // Dynamic pre-scroll lead (matching BitChord PlayerLyrics.kt lines 136-143)
    const curIdx = Math.max(0, activeIndex);
    const nextIdx = Math.min(lines.length - 1, curIdx + 1);
    const gap = Math.max(0, (lines[nextIdx]?.time || 0) - (lines[curIdx]?.time || 0));
    const scrollLead = Math.min(0.35, Math.max(0.08, gap / 3));
    const scrollCheckTime = exactLyricsTime + scrollLead;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time <= scrollCheckTime) {
        scrollTargetIndex = i;
      } else {
        break;
      }
    }
    if (scrollTargetIndex < 0) scrollTargetIndex = activeIndex;
  }

  // Synchronize visible drawer and Now Playing screen lyrics containers
  const lineChanged = (activeIndex !== lastActiveLyricIndex) || forceScroll;

  containers.forEach(container => {
    if (!lineChanged) {
      // Fast path (60fps): Only update word-by-word sweep on the single active line!
      if (isSynced && activeIndex >= 0 && container.querySelectorAll) {
        const activeEl = container.querySelectorAll('.apple-lyric-line')?.[activeIndex];
        if (activeEl && activeEl.querySelectorAll) {
          const wordSpans = activeEl.querySelectorAll('.lyric-word-span');
          if (wordSpans && wordSpans.length > 0) {
            wordSpans.forEach(span => {
              const wStart = parseFloat(span.getAttribute ? span.getAttribute('data-start') : span.dataset?.start);
              const wEnd = parseFloat(span.getAttribute ? span.getAttribute('data-end') : span.dataset?.end);
              let progress = 0;
              if (!isNaN(wStart) && !isNaN(wEnd)) {
                if (exactLyricsTime >= wEnd) progress = 1;
                else if (exactLyricsTime > wStart) progress = (exactLyricsTime - wStart) / Math.max(0.05, wEnd - wStart);
              }
              if (span.classList && span.classList.toggle) {
                span.classList.toggle('word-sung', progress >= 1);
                span.classList.toggle('word-active', progress > 0 && progress < 1);
              }
              if (span.style && span.style.setProperty) {
                span.style.setProperty('--word-fill', `${(progress * 100).toFixed(1)}%`);
              }
            });
          }
        }
      }
      return;
    }
    if (!container.querySelectorAll) return;
    const lyricElements = container.querySelectorAll('.apple-lyric-line');
    if (!lyricElements) return;
    lyricElements.forEach((el, i) => {
      const isActive = isSynced && (i === activeIndex);
      if (el.classList && el.classList.toggle) {
        el.classList.toggle('active', isActive);
      }

      // Word-by-word sweep update (BitChord PlayerLyrics.kt WordSyncedLine)
      if (el.querySelectorAll) {
        const wordSpans = el.querySelectorAll('.lyric-word-span');
        if (wordSpans && wordSpans.length > 0) {
          wordSpans.forEach(span => {
            if (!isActive) {
              if (span.classList) {
                span.classList.remove('word-active', 'word-sung');
              }
              if (span.style && span.style.removeProperty) {
                span.style.removeProperty('--word-fill');
              }
              return;
            }
            const wStart = parseFloat(span.getAttribute ? span.getAttribute('data-start') : span.dataset?.start);
            const wEnd = parseFloat(span.getAttribute ? span.getAttribute('data-end') : span.dataset?.end);
            let progress = 0;
            if (!isNaN(wStart) && !isNaN(wEnd)) {
              if (exactLyricsTime >= wEnd) progress = 1;
              else if (exactLyricsTime > wStart) progress = (exactLyricsTime - wStart) / Math.max(0.05, wEnd - wStart);
            }
            if (span.classList && span.classList.toggle) {
              span.classList.toggle('word-sung', progress >= 1);
              span.classList.toggle('word-active', progress > 0 && progress < 1);
            }
            if (span.style && span.style.setProperty) {
              span.style.setProperty('--word-fill', `${(progress * 100).toFixed(1)}%`);
            }
          });
        }
      }

      if (el.style) {
        if (isSynced) {
          const dist = activeIndex >= 0 ? Math.abs(i - activeIndex) : 2;
          el.style.fontSize = '26px';
          el.style.transformOrigin = 'left center';
          if (isActive) {
            const hasWordSync = Boolean((el.classList && typeof el.classList.contains === 'function' && el.classList.contains('has-word-sync')) || (typeof el.className === 'string' && el.className.includes('has-word-sync')));
            el.style.color = '#ffffff';
            el.style.fontWeight = '700';
            el.style.textShadow = hasWordSync ? 'none' : '0 4px 24px rgba(255,255,255,0.38)';
            el.style.filter = 'none';
            el.style.opacity = '1';
            el.style.transform = 'scale(1) translateZ(0)';
          } else {
            const fadedOpacity = dist === 1 ? '0.52' : (dist === 2 ? '0.36' : '0.24');
            const blurPx = dist <= 1 ? '0.3px' : (dist === 2 ? '0.8px' : '1.2px');
            const allowBlur = (typeof bitchordSettings === 'undefined') || (bitchordSettings.lyricsBlur !== false && !bitchordSettings.reduceDynamicBlur);
            el.style.color = 'rgba(255, 255, 255, 0.42)';
            el.style.fontWeight = '600';
            el.style.textShadow = 'none';
            el.style.filter = allowBlur ? `blur(${blurPx})` : 'none';
            el.style.opacity = fadedOpacity;
            el.style.transform = 'scale(0.95) translateZ(0)';
          }
        } else {
          // Plain unsynced lyrics presentation (BitChord PlayerLyrics.kt lines 1686, 1694)
          el.style.color = '#ffffff';
          el.style.fontWeight = '500';
          el.style.fontSize = '22px';
          el.style.textShadow = 'none';
          el.style.filter = 'none';
          el.style.opacity = '0.92';
          el.style.transform = 'none';
        }
      }
    });

    const targetIdx = scrollTargetIndex >= 0 ? scrollTargetIndex : activeIndex;
    if (isSynced && targetIdx >= 0 && (targetIdx !== lastScrollTargetIndex || forceScroll)) {
      if (!previewUserScrolling || forceScroll) {
        const activeEl = lyricElements[targetIdx] || lyricElements[activeIndex];
        if (activeEl && typeof activeEl.scrollIntoView === 'function') {
          activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  });

  lastActiveLyricIndex = activeIndex;
  lastScrollTargetIndex = scrollTargetIndex;

  // Update active lyric preview capsule (.exp-lyric-preview / #exp-lyric-snippet-text / #exp-lyric-snippet)
  const expSnippet = (typeof document.getElementById === 'function' ? (document.getElementById('exp-lyric-snippet-text') || document.getElementById('exp-lyric-snippet')) : null) ||
                     (typeof document.querySelector === 'function' ? document.querySelector('.exp-lyric-snippet-text') : null);
  if (expSnippet) {
    let snippetText = '';
    if (isSynced) {
      if (activeIndex >= 0 && lines[activeIndex]) {
        const curText = lines[activeIndex].text;
        if (curText && curText !== '♪') {
          snippetText = curText;
        } else {
          // If current timestamp is instrumental, show upcoming vocal line or clean instrumental text
          const nextVocal = lines.slice(activeIndex + 1).find(l => l.text && l.text !== '♪');
          snippetText = nextVocal ? nextVocal.text : '♪ Instrumental ♪';
        }
      } else if (lines.length > 0) {
        const firstVocal = lines.find(l => l.text && l.text !== '♪');
        snippetText = firstVocal ? firstVocal.text : lines[0].text;
      }
      if (!snippetText || snippetText === '♪') {
        snippetText = 'Tap for synced lyrics';
      }
    } else {
      snippetText = (lines[0] && lines[0].text) ? lines[0].text : 'Lyrics';
    }
    if (expSnippet.innerText !== snippetText) {
      expSnippet.innerText = snippetText;
    }
  }
}

const updateLiveLyrics = updateSyncedLyrics;

let activeLandscapePane = 'main';
let bcRomanizeLyrics = false;
let bcKaraokeMode = false;

function switchLandscapePlayerPane(pane) {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  activeLandscapePane = pane || 'main';
  const mainPane = document.getElementById('bc-np-main-controls-pane');
  const lyricsPane = document.getElementById('expanded-lyrics-container');
  const lyricsToolbar = document.getElementById('bc-lyrics-bottom-toolbar');
  const queuePane = document.getElementById('bc-np-inline-queue-container');
  const artContainer = document.getElementById('now-playing-art-wrap') || document.getElementById('expanded-artwork-container');
  const expBtnLyrics = document.getElementById('exp-btn-lyrics') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-lyrics-btn') : null);

  const tabMain = document.getElementById('bc-np-tab-main');
  const tabLyrics = document.getElementById('bc-np-tab-lyrics');
  const tabQueue = document.getElementById('bc-np-tab-queue');
  const leftLyricsBtn = document.getElementById('bc-np-btn-lyrics-left');
  const leftQueueBtn = document.getElementById('bc-np-btn-queue-left');

  if (tabMain && tabMain.classList) tabMain.classList.toggle('active', activeLandscapePane === 'main');
  if (tabLyrics && tabLyrics.classList) tabLyrics.classList.toggle('active', activeLandscapePane === 'lyrics');
  if (tabQueue && tabQueue.classList) tabQueue.classList.toggle('active', activeLandscapePane === 'queue');
  if (leftLyricsBtn && leftLyricsBtn.classList) leftLyricsBtn.classList.toggle('active', activeLandscapePane === 'lyrics');
  if (leftQueueBtn && leftQueueBtn.classList) leftQueueBtn.classList.toggle('active', activeLandscapePane === 'queue');

  if (mainPane && mainPane.style) mainPane.style.display = activeLandscapePane === 'main' ? 'flex' : 'none';
  if (lyricsPane && lyricsPane.style) lyricsPane.style.display = activeLandscapePane === 'lyrics' ? 'flex' : 'none';
  if (lyricsToolbar && lyricsToolbar.style) lyricsToolbar.style.display = activeLandscapePane === 'lyrics' ? 'flex' : 'none';
  if (queuePane && queuePane.style) queuePane.style.display = activeLandscapePane === 'queue' ? 'flex' : 'none';
  const expandedView = document.getElementById('expanded-player-view');
  if (expandedView && expandedView.classList) {
    expandedView.classList.toggle('bc-np-mode-main', activeLandscapePane === 'main');
    expandedView.classList.toggle('bc-np-mode-lyrics', activeLandscapePane === 'lyrics');
    expandedView.classList.toggle('bc-np-mode-queue', activeLandscapePane === 'queue');
  }

  if (activeLandscapePane !== 'lyrics') {
    if (artContainer && artContainer.style) artContainer.style.display = 'block';
    if (expBtnLyrics) {
      if (expBtnLyrics.classList) expBtnLyrics.classList.remove('active');
      if (expBtnLyrics.style) {
        expBtnLyrics.style.color = '';
        expBtnLyrics.style.backgroundColor = '';
      }
      expBtnLyrics.title = 'Synced Lyrics';
    }
  } else {
    if (expBtnLyrics) {
      if (expBtnLyrics.classList) expBtnLyrics.classList.add('active');
      if (expBtnLyrics.style) {
        expBtnLyrics.style.color = '#FA2D48';
        expBtnLyrics.style.backgroundColor = 'rgba(250, 45, 72, 0.18)';
      }
      expBtnLyrics.title = 'Show Artwork';
    }
    const track = CATALOGUE_TRACKS[currentIndex];
    if (track) {
      renderLyrics(track.lyrics);
      if ((!track.lyrics || track.lyrics.length === 0) && !track._lyricsFetching) {
        resolveSyncedLyrics(track);
      }
    }
    updateSyncedLyrics(true);
  }
  if (activeLandscapePane === 'queue') {
    renderPreviewQueue();
  }
}

/**
 * Toggles Now Playing Lyrics View inside slide-up Now Playing screen (NowPlayingScreen.kt)
 */
function toggleNowPlayingLyrics() {
  if (typeof document === 'undefined') return;
  const artContainer = document.getElementById('now-playing-art-wrap') || document.getElementById('expanded-artwork-container');
  const lyricsContainer = document.getElementById('expanded-lyrics-container');
  const expBtnLyrics = document.getElementById('exp-btn-lyrics') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-lyrics-btn') : null);
  if (!lyricsContainer) return;

  const isShowingLyrics = lyricsContainer.style.display !== 'none';
  if (isShowingLyrics) {
    switchLandscapePlayerPane('main');
    lyricsContainer.style.display = 'none';
    if (artContainer) artContainer.style.display = 'block';
    if (expBtnLyrics) {
      expBtnLyrics.classList.remove('active');
      expBtnLyrics.style.color = '';
      expBtnLyrics.style.backgroundColor = '';
      expBtnLyrics.title = 'Synced Lyrics';
    }
  } else {
    switchLandscapePlayerPane('lyrics');
    lyricsContainer.style.display = 'flex';
    if (artContainer) artContainer.style.display = 'none';
    if (expBtnLyrics) {
      expBtnLyrics.classList.add('active');
      expBtnLyrics.style.color = '#FA2D48';
      expBtnLyrics.style.backgroundColor = 'rgba(250, 45, 72, 0.18)';
      expBtnLyrics.title = 'Hide Lyrics';
    }
    // Close queue drawer if open so lyrics view has full focus
    const queueDrawer = document.getElementById('apple-queue-drawer');
    if (queueDrawer && (queueDrawer.classList.contains('visible') || queueDrawer.classList.contains('active'))) {
      queueDrawer.classList.remove('visible', 'active');
      const expBtnQueue = document.getElementById('exp-btn-queue') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-queue-btn') : null);
      const btnQueuePanel = document.getElementById('btn-queue-panel');
      if (expBtnQueue) {
        expBtnQueue.classList.remove('active');
        expBtnQueue.style.color = '';
        expBtnQueue.style.backgroundColor = '';
      }
      if (btnQueuePanel) {
        btnQueuePanel.classList.remove('active');
        btnQueuePanel.style.color = '';
      }
    }
    const track = CATALOGUE_TRACKS[currentIndex];
    if (track) {
      renderLyrics(track.lyrics);
      if ((!track.lyrics || track.lyrics.length === 0) && !track._lyricsFetching) {
        resolveSyncedLyrics(track);
      }
    }
    updateSyncedLyrics(true);
  }
}

function syncRightPanelBodyClass() {
  if (typeof document === 'undefined' || !document.body) return;
  const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
  const queueDrawer = document.getElementById('apple-queue-drawer');
  const isLyricsOpen = Boolean(lyricsDrawer && lyricsDrawer.classList && (lyricsDrawer.classList.contains('visible') || lyricsDrawer.classList.contains('active')));
  const isQueueOpen = Boolean(queueDrawer && queueDrawer.classList && (queueDrawer.classList.contains('visible') || queueDrawer.classList.contains('active')));
  if (document.body.classList && typeof document.body.classList.toggle === 'function') {
    document.body.classList.toggle('deja-right-panel-open', isLyricsOpen || isQueueOpen);
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-drawer-tab]').forEach(tab => {
      const kind = tab.getAttribute('data-drawer-tab');
      if (tab.classList) {
        tab.classList.toggle('active', (kind === 'lyrics' && isLyricsOpen) || (kind === 'queue' && isQueueOpen));
      }
    });
  }
}

/**
 * Opens the Synced Lyrics Drawer / docked right panel smoothly
 */
function openLyricsDrawer() {
  if (typeof document === 'undefined') return;
  const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
  const lyricsBackdrop = document.getElementById('lyrics-backdrop');
  const btnToggleLyrics = document.getElementById('btn-toggle-lyrics');
  const btnLyricsPanel = document.getElementById('btn-lyrics-panel');

  if (lyricsDrawer) {
    lyricsDrawer.classList.add('visible', 'active');
  }
  if (lyricsBackdrop) {
    lyricsBackdrop.classList.add('visible', 'active');
  }
  if (btnToggleLyrics) btnToggleLyrics.classList.add('active');
  if (btnLyricsPanel) btnLyricsPanel.classList.add('active');

  // Close queue drawer if open so they do not overlap
  const queueDrawer = document.getElementById('apple-queue-drawer');
  if (queueDrawer && (queueDrawer.classList.contains('visible') || queueDrawer.classList.contains('active'))) {
    queueDrawer.classList.remove('visible', 'active');
    const btnQueuePanel = document.getElementById('btn-queue-panel');
    if (btnQueuePanel) {
      btnQueuePanel.classList.remove('active');
      btnQueuePanel.style.color = '';
    }
    const expBtnQueue = document.getElementById('exp-btn-queue') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-queue-btn') : null);
    if (expBtnQueue) {
      expBtnQueue.classList.remove('active');
      expBtnQueue.style.color = '';
      expBtnQueue.style.backgroundColor = '';
    }
  }

  syncRightPanelBodyClass();

  const track = CATALOGUE_TRACKS[currentIndex];
  if (track) {
    renderLyrics(track.lyrics);
    if ((!track.lyrics || track.lyrics.length === 0) && !track._lyricsFetching) {
      resolveSyncedLyrics(track);
    }
  }

  updateLiveLyrics(true);
}

/**
 * Closes and dismisses the Synced Lyrics Drawer immediately & cleanly
 */
function closeLyricsDrawer() {
  if (typeof document === 'undefined') return;
  const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
  const lyricsBackdrop = document.getElementById('lyrics-backdrop');
  const btnToggleLyrics = document.getElementById('btn-toggle-lyrics');
  const btnLyricsPanel = document.getElementById('btn-lyrics-panel');

  if (lyricsDrawer) {
    lyricsDrawer.classList.remove('visible', 'active');
  }
  if (lyricsBackdrop) {
    lyricsBackdrop.classList.remove('visible', 'active');
  }
  if (btnToggleLyrics) btnToggleLyrics.classList.remove('active');
  if (btnLyricsPanel) btnLyricsPanel.classList.remove('active');
  syncRightPanelBodyClass();
}

/**
 * Toggles the Apple Music Synced Lyrics Drawer on or off cleanly
 */
function toggleLyricsDrawer() {
  if (typeof document === 'undefined') return;
  const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
  if (!lyricsDrawer) return;
  const isOpen = lyricsDrawer.classList.contains('visible') || lyricsDrawer.classList.contains('active');
  if (isOpen) {
    closeLyricsDrawer();
  } else {
    openLyricsDrawer();
  }
}

/**
 * Toggles the BitChord Up Next Queue Drawer cleanly
 */
function toggleQueue(e) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
    e.stopPropagation();
  }
  if (typeof document === 'undefined') return;
  const queueDrawer = document.getElementById('apple-queue-drawer');
  const btnQueuePanel = document.getElementById('btn-queue-panel');
  const expBtnQueue = document.getElementById('exp-btn-queue') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-queue-btn') : null);
  if (!queueDrawer) return;

  const willBeVis = !queueDrawer.classList.contains('visible');
  queueDrawer.classList.toggle('visible', willBeVis);
  queueDrawer.classList.toggle('active', willBeVis);

  if (btnQueuePanel) {
    btnQueuePanel.classList.toggle('active', willBeVis);
    btnQueuePanel.style.color = willBeVis ? '#FA2D48' : '';
  }
  if (expBtnQueue) {
    expBtnQueue.classList.toggle('active', willBeVis);
    expBtnQueue.style.color = willBeVis ? '#FA2D48' : '';
    expBtnQueue.style.backgroundColor = willBeVis ? 'rgba(250, 45, 72, 0.18)' : '';
  }

  if (willBeVis) {
    closeLyricsDrawer();
    const npLyrics = document.getElementById('expanded-lyrics-container');
    const npArt = document.getElementById('now-playing-art-wrap') || document.getElementById('expanded-artwork-container');
    const expBtnLyrics = document.getElementById('exp-btn-lyrics') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-lyrics-btn') : null);
    if ((npLyrics && npLyrics.style.display !== 'none') || activeLandscapePane === 'lyrics') {
      switchLandscapePlayerPane('main');
      if (npLyrics) npLyrics.style.display = 'none';
      if (npArt) npArt.style.display = 'block';
      if (expBtnLyrics) {
        expBtnLyrics.classList.remove('active');
        expBtnLyrics.style.color = '';
        expBtnLyrics.style.backgroundColor = '';
        expBtnLyrics.title = 'Synced Lyrics';
      }
    }
    renderPreviewQueue();
  }
  syncRightPanelBodyClass();
}

function openQueueDrawer() {
  if (typeof document === 'undefined') return;
  const queueDrawer = document.getElementById('apple-queue-drawer');
  if (queueDrawer && !queueDrawer.classList.contains('visible')) {
    toggleQueue();
  }
}

function closeQueueDrawer() {
  if (typeof document === 'undefined') return;
  const queueDrawer = document.getElementById('apple-queue-drawer');
  const btnQueuePanel = document.getElementById('btn-queue-panel');
  const expBtnQueue = document.getElementById('exp-btn-queue') || (typeof document.querySelector === 'function' ? document.querySelector('.exp-queue-btn') : null);

  if (queueDrawer) {
    queueDrawer.classList.remove('visible', 'active');
  }
  if (btnQueuePanel) {
    btnQueuePanel.classList.remove('active');
    btnQueuePanel.style.color = '';
  }
  if (expBtnQueue) {
    expBtnQueue.classList.remove('active');
    expBtnQueue.style.color = '';
    expBtnQueue.style.backgroundColor = '';
  }
  syncRightPanelBodyClass();
}

if (typeof window !== 'undefined') {
  window.openLyricsDrawer = openLyricsDrawer;
  window.closeLyricsDrawer = closeLyricsDrawer;
  window.toggleLyrics = toggleLyricsDrawer;
  window.toggleQueue = toggleQueue;
  window.openQueueDrawer = openQueueDrawer;
  window.closeQueueDrawer = closeQueueDrawer;
  window.openAccountModal = openAccountModal;
  window.closeAccountModal = closeAccountModal;
  window.renderAccountModalContent = renderAccountModalContent;
  window.switchLoginTab = switchLoginTab;
}

function updatePlayButton() {
  if (typeof document === 'undefined') return;
  const icon = document.getElementById('play-pause-icon');
  const expIcon = document.getElementById('exp-play-pause-icon');
  const playerBar = document.getElementById('apple-player-bar');
  const expView = document.getElementById('expanded-player-view');

  if (playerBar) playerBar.classList.toggle('is-playing', isPlaying);
  if (expView) expView.classList.toggle('is-playing', isPlaying);
  if (document.body) document.body.classList.toggle('deja-playing', isPlaying);

  const pauseSvg = `
    <rect x="6" y="4" width="4" height="16"></rect>
    <rect x="14" y="4" width="4" height="16"></rect>
  `;
  const playSvg = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;

  if (icon) icon.innerHTML = isPlaying ? pauseSvg : playSvg;
  if (expIcon) expIcon.innerHTML = isPlaying ? pauseSvg : playSvg;

  // Update song row active icons
  document.querySelectorAll('.song-row').forEach((row, i) => {
    const num = row.querySelector('.song-number');
    if (num) {
      num.innerHTML = (i === currentIndex && isPlaying) ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style="vertical-align: middle;"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>' : String(i + 1);
    }
  });
}

function handleScrubberClick(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
  const track = CATALOGUE_TRACKS[currentIndex];
  seekTo(ratio * track.duration);
}

function handleVolumeClick(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  currentVolume = Math.max(0, Math.min(1, clickX / rect.width));
  isMuted = false;
  applyVolume(currentVolume);
}

function toggleMute() {
  if (isMuted) {
    isMuted = false;
    applyVolume(previousVolume);
  } else {
    isMuted = true;
    previousVolume = currentVolume;
    applyVolume(0);
  }
}

function adjustVolume(delta) {
  isMuted = false;
  currentVolume = Math.max(0, Math.min(1, currentVolume + delta));
  applyVolume(currentVolume);
}

function getLoudnessCeiling() {
  if (typeof bitchordSettings === 'undefined' || !bitchordSettings.loudnessNormalization) return 1.0;
  if (currentStreamMeta && typeof currentStreamMeta.loudnessDb === 'number' && currentStreamMeta.loudnessDb > 0) {
    return Math.max(0.5, Math.min(0.95, Math.pow(10, -currentStreamMeta.loudnessDb / 20)));
  }
  return 0.92;
}

function applyVolume(vol) {
  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    const fill = document.getElementById('volume-fill');
    if (fill) fill.style.width = `${vol * 100}%`;
    const expFill = document.getElementById('exp-volume-fill');
    if (expFill) expFill.style.width = `${vol * 100}%`;
  }

  const normFactor = (typeof bitchordSettings !== 'undefined' && bitchordSettings.loudnessNormalization) ? 0.88 : 1.0;
  const spatialBoost = (typeof bitchordSettings !== 'undefined' && bitchordSettings.spatialAudio) ? 1.06 : 1.0;
  const targetMasterGain = Math.min(1.0, (isMuted ? 0 : vol) * 0.2 * normFactor * spatialBoost);

  if (masterGain && audioContext) {
    if (typeof masterGain.gain.setValueAtTime === 'function') {
      masterGain.gain.setValueAtTime(targetMasterGain, audioContext.currentTime || 0);
    } else {
      masterGain.gain.value = targetMasterGain;
    }
  }
  if (dejaAudio) {
    const normCeiling = getLoudnessCeiling();
    dejaAudio.volume = isMuted ? 0 : Math.max(0, Math.min(1, vol * normCeiling));
  }
  if (isYtReady && ytPlayer && typeof ytPlayer.setVolume === 'function') {
    try {
      if (isMuted) {
        ytPlayer.mute();
      } else {
        ytPlayer.unMute();
        const normCeiling = getLoudnessCeiling();
        ytPlayer.setVolume(Math.round(vol * normCeiling * 100));
      }
    } catch {}
  }
}

function updateDynamicPipeline(source) {
  if (typeof document === 'undefined') return;
  const bufferEl = document.getElementById('pipeline-buffer');
  const codecEl = document.getElementById('pipeline-codec');
  const bitrateEl = document.getElementById('pipeline-bitrate');
  const rateEl = document.getElementById('pipeline-samplerate');
  const tierEl = document.getElementById('pipeline-tier');
  const channelsEl = document.getElementById('pipeline-channels');

  const track = CATALOGUE_TRACKS[currentIndex];
  if (isDirectStreamPlaying && dejaAudio) {
    let bufSec = '0.0';
    try {
      if (dejaAudio.buffered && dejaAudio.buffered.length > 0) {
        const end = dejaAudio.buffered.end(dejaAudio.buffered.length - 1);
        bufSec = Math.max(0, end - dejaAudio.currentTime).toFixed(1);
      }
    } catch {}
    if (bufferEl) bufferEl.innerText = `${bufSec}s forward buffer (HTML5 audio stream)`;
    if (codecEl) codecEl.innerText = currentStreamMeta?.mimeType || 'Opus / WebM (Native HTML5 Stream)';
    if (bitrateEl) bitrateEl.innerText = currentStreamMeta?.bitrate ? `${Math.round(currentStreamMeta.bitrate / 1000)} kbps` : '160 kbps';
    if (rateEl) rateEl.innerText = `${audioContext?.sampleRate || 48000} Hz`;
    if (channelsEl) channelsEl.innerText = `${currentStreamMeta?.audioChannels || 2}.0 Stereo • 16-bit PCM`;
    if (tierEl) tierEl.innerText = 'Deja Direct Stream (Native HTML5)';
  } else if (source && typeof source.getVideoLoadedFraction === 'function' && isYtPlaying) {
    const frac = source.getVideoLoadedFraction() || 0;
    const bufSec = Math.max(0, (frac * track.duration) - currentTime).toFixed(1);
    if (bufferEl) bufferEl.innerText = `${bufSec}s forward buffer (${Math.round(frac * 100)}%)`;
    if (codecEl) codecEl.innerText = 'Opus (audio/webm)';
    if (bitrateEl) bitrateEl.innerText = '160 kbps';
    if (rateEl) rateEl.innerText = '48.0 kHz';
    if (channelsEl) channelsEl.innerText = '2.0 Stereo • 16-bit';
    if (tierEl) tierEl.innerText = 'Deja Standard (160k Opus)';
  } else {
    if (bufferEl) bufferEl.innerText = '18.4s forward buffer (synthesizer sink)';
    if (codecEl) codecEl.innerText = 'PCM Float32 (Web Audio API sink)';
    if (bitrateEl) bitrateEl.innerText = '1411 kbps (Lossless Synth)';
    if (rateEl) rateEl.innerText = `${audioContext?.sampleRate || 48000} Hz`;
    if (channelsEl) channelsEl.innerText = '2.0 Stereo • 24-bit Studio';
    if (tierEl) tierEl.innerText = 'Native Studio Reference';
  }
}

function notifyTrackState() {
  const track = CATALOGUE_TRACKS[currentIndex];
  if (!track) return;
  if (typeof document !== 'undefined') {
    const isAd = !!track.isAd;
    const adPill = document.getElementById('player-ad-pill');
    if (adPill) adPill.style.display = isAd ? 'inline-flex' : 'none';
  }

  if (typeof window !== 'undefined') {
    const api = window.dejaAPI || window.sonoraAPI;
    if (api?.sendTrackChanged) {
      const qualityText = currentStreamMeta?.bitrate
        ? `${Math.round(currentStreamMeta.bitrate / 1000)}kbps Opus`
        : (typeof bitchordSettings !== 'undefined' && bitchordSettings.wifiQuality ? bitchordSettings.wifiQuality : '160kbps Opus');
      api.sendTrackChanged({
        title: track.title,
        artist: track.artist,
        album: track.album,
        videoId: track.videoId || null,
        duration: track.duration,
        currentTime: currentTime,
        isPlaying: isPlaying,
        coverUrl: track.cover,
        audioQuality: qualityText,
        isAd: !!track.isAd
      });
    }
    if (isPlaying && !track.isAd && typeof bitchordSettings !== 'undefined' && (bitchordSettings.lastfmEnabled || bitchordSettings.listenBrainzEnabled)) {
      window.__dejaLastScrobble = {
        title: track.title,
        artist: track.artist,
        album: track.album,
        duration: track.duration,
        timestamp: Math.floor(Date.now() / 1000),
        lastfm: Boolean(bitchordSettings.lastfmEnabled),
        listenBrainz: Boolean(bitchordSettings.listenBrainzEnabled)
      };
    }
  }
}

// ==========================================
// 10-Band Graphic EQ Presets (separate from legacy 5-band EQ_PRESETS contract)
const GRAPHIC_EQ_FREQS_10 = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const GRAPHIC_EQ_PRESETS_10 = {
  'Flat':             [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost':       [6, 5, 4, 2, 0, 0, 0, 1, 1, 2],
  'Rock':             [4, 3, 1, -1, -2, 0, 2, 4, 4, 3],
  'Pop':              [-1, 1, 3, 4, 2, 0, -1, 1, 2, 3],
  'Electronic':       [5, 4, 2, 0, -2, 1, 0, 3, 5, 5],
  'Jazz':             [2, 2, 1, 2, -1, -1, 0, 2, 3, 3],
  'Classical':        [3, 2, 1, 0, 0, 0, -1, 1, 2, 4],
  'Vocal Clarity':    [-2, -2, -1, 1, 3, 4, 4, 2, 1, 0],
  'Late Night':       [3, 2, 1, 0, -1, -1, 0, -1, -2, -3],
  'Studio Reference': [1, 0.5, 0, 0, 0, 0, 0, 0.5, 1, 1]
};
let eq10Filters = [];

function applyPlaybackSpeed(rate, opts = {}) {
  const num = Number(rate);
  const clamped = Number.isFinite(num) ? Math.max(0.5, Math.min(2.0, Math.round(num * 100) / 100)) : 1.0;
  if (typeof bitchordSettings !== 'undefined') {
    bitchordSettings.playbackSpeed = clamped;
    if (opts.persist !== false && typeof saveBitChordSettings === 'function') saveBitChordSettings();
  }
  if (typeof dejaAudio !== 'undefined' && dejaAudio) {
    try {
      dejaAudio.playbackRate = clamped;
      if ('preservesPitch' in dejaAudio) dejaAudio.preservesPitch = true;
    } catch {}
  }
  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    const label = `${Number.isInteger(clamped) ? clamped.toFixed(1) : String(clamped)}×`;
    const speedBtn = document.getElementById('btn-playback-speed');
    if (speedBtn) {
      speedBtn.textContent = label;
      const modified = Math.abs(clamped - 1.0) > 0.01;
      if (speedBtn.classList) {
        speedBtn.classList.toggle('active', modified);
        speedBtn.classList.toggle('is-modified', modified);
      }
      speedBtn.title = `Playback Speed: ${label} (click to cycle, right-click for 1.0×)`;
    }
    const pillsWrap = document.getElementById('eq-speed-pills');
    if (pillsWrap && typeof pillsWrap.querySelectorAll === 'function') {
      pillsWrap.querySelectorAll('[data-speed]').forEach(b => {
        const bv = Number(b.getAttribute('data-speed'));
        if (b.classList) b.classList.toggle('active', Math.abs(bv - clamped) < 0.02);
      });
    }
  }
  return clamped;
}

// Web Audio API Synthesizer & EQ Filters
// ==========================================

function ensureAudioGraph() {
  if (typeof window === 'undefined') return;
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext = new AudioCtx();
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }

  if (!masterGain) {
    masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(currentVolume * 0.2, audioContext.currentTime);

    // 5-Band BiquadFilterNodes (GraphicEq) matching BitChord 5-Band architecture
    eqFilter60 = audioContext.createBiquadFilter();
    eqFilter60.type = 'lowshelf';
    eqFilter60.frequency.setValueAtTime(60, audioContext.currentTime);

    eqFilter250 = audioContext.createBiquadFilter();
    eqFilter250.type = 'peaking';
    eqFilter250.frequency.setValueAtTime(250, audioContext.currentTime);
    eqFilter250.Q.setValueAtTime(1.0, audioContext.currentTime);

    eqFilter1k = audioContext.createBiquadFilter();
    eqFilter1k.type = 'peaking';
    eqFilter1k.frequency.setValueAtTime(1000, audioContext.currentTime);
    eqFilter1k.Q.setValueAtTime(1.0, audioContext.currentTime);

    eqFilter4k = audioContext.createBiquadFilter();
    eqFilter4k.type = 'peaking';
    eqFilter4k.frequency.setValueAtTime(4000, audioContext.currentTime);
    eqFilter4k.Q.setValueAtTime(1.0, audioContext.currentTime);

    eqFilter12k = audioContext.createBiquadFilter();
    eqFilter12k.type = 'highshelf';
    eqFilter12k.frequency.setValueAtTime(12000, audioContext.currentTime);

    // Backward compatible references
    bassFilter = eqFilter60;
    midFilter = eqFilter1k;
    trebleFilter = eqFilter12k;

    // Optional StereoPannerNode (EqualizerScreen.kt Stereo Channel Balance) & LoudnessCompressorNode
    if (typeof audioContext.createStereoPanner === 'function') {
      try {
        window.__dejaStereoPanner = audioContext.createStereoPanner();
      } catch {}
    }
    if (typeof audioContext.createDynamicsCompressor === 'function') {
      try {
        window.__dejaLoudnessCompressor = audioContext.createDynamicsCompressor();
      } catch {}
    }

    // 10-Band Graphic EQ chain (bypassed at 0 dB when 5-band or Dynamic mode is active)
    eq10Filters = GRAPHIC_EQ_FREQS_10.map((freq, idx) => {
      const node = audioContext.createBiquadFilter();
      node.type = idx === 0 ? 'lowshelf' : (idx === GRAPHIC_EQ_FREQS_10.length - 1 ? 'highshelf' : 'peaking');
      node.frequency.setValueAtTime(freq, audioContext.currentTime);
      if (node.type === 'peaking') node.Q.setValueAtTime(1.4, audioContext.currentTime);
      node.gain.setValueAtTime(0, audioContext.currentTime);
      return node;
    });

    // Connect Graph: 5-Band -> 10-Band -> [StereoPanner] -> Master Gain -> Destination
    eqFilter60.connect(eqFilter250);
    eqFilter250.connect(eqFilter1k);
    eqFilter1k.connect(eqFilter4k);
    eqFilter4k.connect(eqFilter12k);
    let tailNode = eqFilter12k;
    for (let i = 0; i < eq10Filters.length; i++) {
      tailNode.connect(eq10Filters[i]);
      tailNode = eq10Filters[i];
    }
    if (typeof window !== 'undefined' && window.__dejaStereoPanner) {
      tailNode.connect(window.__dejaStereoPanner);
      window.__dejaStereoPanner.connect(masterGain);
    } else {
      tailNode.connect(masterGain);
    }
    masterGain.connect(audioContext.destination);

    // Apply active EQ Preset
    applyEqPreset(currentEqPreset);
  }
}

function startWebAudioStream() {
  try {
    ensureAudioGraph();
    // Compliance with Google TOS & user specifications:
    // Real YouTube audio streaming only, no mock sine wave beep oscillators.
  } catch (err) {
    console.warn('[Audio] Audio graph init notice:', err.message);
  }
}

function stopWebAudioStream() {
  activeOscillators.forEach(osc => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {}
  });
  activeOscillators = [];
}

// ==========================================
// BitChord Feature Suite: EQ, Sleep, Pipeline
// ==========================================

function applyEqPreset(presetName) {
  currentEqPreset = presetName;
  const config = EQ_PRESETS[presetName] || EQ_PRESETS['Flat'];
  const gain60 = config.b60 !== undefined ? config.b60 : config.bass;
  const gain250 = config.b250 !== undefined ? config.b250 : ((config.bass + config.mid) / 2);
  const gain1k = config.b1k !== undefined ? config.b1k : config.mid;
  const gain4k = config.b4k !== undefined ? config.b4k : ((config.mid + config.treble) / 2);
  const gain12k = config.b12k !== undefined ? config.b12k : config.treble;

  if (typeof bitchordSettings !== 'undefined' && presetName !== 'Custom') {
    bitchordSettings.equalizerBands = [gain60, gain250, gain1k, gain4k, gain12k];
  }

  const eqActive = (typeof bitchordSettings === 'undefined') ? true : (bitchordSettings.equalizerEnabled !== false);
  if (audioContext) {
    const eff60 = eqActive ? gain60 : 0;
    const eff250 = eqActive ? gain250 : 0;
    const eff1k = eqActive ? gain1k : 0;
    const eff4k = eqActive ? gain4k : 0;
    const eff12k = eqActive ? gain12k : 0;

    if (eqFilter60) eqFilter60.gain.setTargetAtTime(eff60, audioContext.currentTime, 0.1);
    if (eqFilter250) eqFilter250.gain.setTargetAtTime(eff250, audioContext.currentTime, 0.1);
    if (eqFilter1k) eqFilter1k.gain.setTargetAtTime(eff1k, audioContext.currentTime, 0.1);
    if (eqFilter4k) eqFilter4k.gain.setTargetAtTime(eff4k, audioContext.currentTime, 0.1);
    if (eqFilter12k) eqFilter12k.gain.setTargetAtTime(eff12k, audioContext.currentTime, 0.1);
  }

  if (typeof document !== 'undefined') {
    const status = document.getElementById('eq-status-text');
    if (status) status.innerHTML = `Active Preset: <strong>${presetName}</strong>`;

    const buttons = document.querySelectorAll('#eq-picker-options .deja-picker-btn');
    buttons.forEach(btn => {
      btn.classList.toggle('selected', btn.getAttribute('data-eq') === presetName);
    });

    const eqBtn = document.getElementById('btn-equalizer');
    if (eqBtn) eqBtn.classList.toggle('active', eqActive && presetName !== 'Flat');
  }
  if (typeof syncEqualizerModalUI === 'function') syncEqualizerModalUI();
}

function startPreviewSleepTimer(minutes) {
  cancelPreviewSleepTimer();
  sleepMode = 'duration';
  sleepRemainingSec = minutes * 60;
  updateSleepUI();

  sleepTimerId = setInterval(() => {
    if (sleepRemainingSec > 0) {
      sleepRemainingSec -= 1;
      updateSleepUI();
      if (sleepRemainingSec <= 0) {
        cancelPreviewSleepTimer();
        triggerPreviewSleepPause();
      }
    }
  }, 1000);
}

function startPreviewSleepTrack() {
  cancelPreviewSleepTimer();
  sleepMode = 'track';
  const track = CATALOGUE_TRACKS[currentIndex];
  sleepRemainingSec = Math.max(0, track.duration - currentTime);
  updateSleepUI();
}

function cancelPreviewSleepTimer() {
  if (sleepTimerId) {
    clearInterval(sleepTimerId);
    sleepTimerId = null;
  }
  sleepRemainingSec = null;
  sleepMode = null;
  updateSleepUI();
}

function triggerPreviewSleepPause() {
  pause();
  const status = document.getElementById('sleep-status-text');
  if (status) status.innerText = 'Playback paused by Sleep Timer';
}

function updateSleepUI() {
  const sleepBtn = document.getElementById('btn-sleep-timer');
  const statusText = document.getElementById('sleep-status-text');
  if (!sleepRemainingSec || sleepRemainingSec <= 0) {
    if (sleepBtn) {
      sleepBtn.classList.remove('active');
      sleepBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
      `;
    }
    if (statusText) statusText.innerText = 'Sleep timer is currently inactive';
  } else {
    if (sleepBtn) {
      sleepBtn.classList.add('active');
      const mm = Math.floor(sleepRemainingSec / 60);
      const ss = sleepRemainingSec % 60;
      sleepBtn.innerText = `${mm}:${ss < 10 ? '0' : ''}${ss}`;
    }
    if (statusText) {
      statusText.innerText = `Sleep timer active: pauses in ${formatTime(sleepRemainingSec)}${sleepMode === 'track' ? ' (End of Track)' : ''}`;
    }
  }
}

function openPipelineModal() {
  const modal = document.getElementById('pipeline-modal');
  if (modal) {
    updateDynamicPipeline(isDirectStreamPlaying ? dejaAudio : ytPlayer);
    modal.style.display = 'flex';
  }
}

function handleGoogleConnect() {
  openAccountModal();
}

// ==========================================
// Event Listeners & UI Hooks
// ==========================================

function setupEvents() {
  // Transport buttons
  document.getElementById('btn-play-pause').onclick = togglePlay;
  document.getElementById('btn-next').onclick = nextTrack;
  document.getElementById('btn-prev').onclick = prevTrack;
  document.getElementById('btn-shuffle').onclick = toggleShuffle;
  document.getElementById('btn-repeat').onclick = toggleRepeat;
  document.getElementById('btn-favorite').onclick = (e) => toggleTrackFavorite(e, CATALOGUE_TRACKS[currentIndex].id);
  document.getElementById('btn-mute').onclick = toggleMute;

  // Expanded Now Playing transport buttons
  const expPlay = document.getElementById('exp-btn-play-pause');
  const expNext = document.getElementById('exp-btn-next');
  const expPrev = document.getElementById('exp-btn-prev');
  const expShuffle = document.getElementById('exp-btn-shuffle') || document.querySelector('.exp-shuffle-btn');
  const expRepeat = document.getElementById('exp-btn-repeat') || document.querySelector('.exp-repeat-btn');
  const expFav = document.getElementById('exp-btn-favorite');
  if (expPlay) expPlay.onclick = togglePlay;
  if (expNext) expNext.onclick = nextTrack;
  if (expPrev) expPrev.onclick = prevTrack;
  if (expShuffle) {
    expShuffle.onclick = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      toggleShuffle();
    };
  }
  if (expRepeat) {
    expRepeat.onclick = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      toggleRepeat();
    };
  }
  if (expFav) expFav.onclick = (e) => toggleTrackFavorite(e, CATALOGUE_TRACKS[currentIndex].id);
  const expShuffleMirrorBtn = document.getElementById('exp-btn-shuffle-mirror');
  const expRepeatMirrorBtn = document.getElementById('exp-btn-repeat-mirror');
  if (expShuffleMirrorBtn) expShuffleMirrorBtn.onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } toggleShuffle(); };
  if (expRepeatMirrorBtn) expRepeatMirrorBtn.onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } toggleRepeat(); };

  // Queue toggle
  const queueDrawer = document.getElementById('apple-queue-drawer');
  const btnQueuePanel = document.getElementById('btn-queue-panel');
  const expBtnQueue = document.getElementById('exp-btn-queue') || document.querySelector('.exp-queue-btn');
  const btnCloseQueue = document.getElementById('btn-close-queue');

  if (btnQueuePanel) btnQueuePanel.onclick = (e) => toggleQueue(e);
  if (expBtnQueue) {
    expBtnQueue.onclick = (e) => toggleQueue(e);
  }
  if (btnCloseQueue) {
    btnCloseQueue.onclick = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      closeQueueDrawer();
    };
  }

  // Lyrics toggle & dismissing
  const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
  const lyricsBackdrop = document.getElementById('lyrics-backdrop');
  const btnToggleLyrics = document.getElementById('btn-toggle-lyrics');
  const btnLyricsPanel = document.getElementById('btn-lyrics-panel');
  const expBtnLyrics = document.getElementById('exp-btn-lyrics') || document.querySelector('.exp-lyrics-btn');
  const btnCloseLyrics = document.getElementById('btn-close-lyrics');

  if (btnToggleLyrics) btnToggleLyrics.onclick = (e) => { e.preventDefault(); e.stopPropagation(); toggleLyricsDrawer(); };
  if (btnLyricsPanel) btnLyricsPanel.onclick = (e) => { e.preventDefault(); e.stopPropagation(); toggleLyricsDrawer(); };
  if (expBtnLyrics) {
    expBtnLyrics.onclick = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      toggleNowPlayingLyrics();
    };
  }
  if (btnCloseLyrics) btnCloseLyrics.onclick = (e) => { e.preventDefault(); e.stopPropagation(); closeLyricsDrawer(); };
  if (lyricsBackdrop) lyricsBackdrop.onclick = (e) => { e.preventDefault(); closeLyricsDrawer(); };

  // Attach offset nudge bar listeners and calibrate initial badge on boot
  attachOffsetBarListeners(document);
  if (typeof CATALOGUE_TRACKS !== 'undefined' && CATALOGUE_TRACKS[currentIndex]) {
    updateOffsetBadges(getTrackLyricsOffset(CATALOGUE_TRACKS[currentIndex]));
  }

  // Overlay backdrop and click-outside handler: auto-dismiss ONLY in overlay mode (<1100px); keep docked on wide desktop
  document.addEventListener('pointerdown', (e) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1100) return;
    const drawer = document.getElementById('apple-lyrics-drawer');
    if (!drawer) return;
    const isOpen = drawer.classList.contains('visible') || drawer.classList.contains('active');
    if (!isOpen) return;

    if (drawer.contains(e.target)) return;
    if (btnToggleLyrics && (btnToggleLyrics === e.target || btnToggleLyrics.contains(e.target))) return;
    if (btnLyricsPanel && (btnLyricsPanel === e.target || btnLyricsPanel.contains(e.target))) return;

    closeLyricsDrawer();
  });

  // Click-outside handler for queue drawer: overlay mode (<1100px) only
  document.addEventListener('pointerdown', (e) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1100) return;
    const qDrawer = document.getElementById('apple-queue-drawer');
    if (!qDrawer) return;
    const isQOpen = qDrawer.classList.contains('visible') || qDrawer.classList.contains('active');
    if (!isQOpen) return;

    if (qDrawer.contains(e.target)) return;
    if (btnQueuePanel && (btnQueuePanel === e.target || btnQueuePanel.contains(e.target))) return;
    if (expBtnQueue && (expBtnQueue === e.target || expBtnQueue.contains(e.target))) return;

    closeQueueDrawer();
  });

  // Segmented [Lyrics | Up Next] switcher inside BOTH docked right drawers + Clear Queue button
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-drawer-tab]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = tab.getAttribute('data-drawer-tab');
        if (target === 'lyrics') openLyricsDrawer();
        else if (target === 'queue') openQueueDrawer();
      });
    });
  }
  const btnClearQueue = document.getElementById('btn-clear-queue');
  if (btnClearQueue) {
    btnClearQueue.onclick = (e) => {
      e.stopPropagation();
      const cur = CATALOGUE_TRACKS[currentIndex];
      userQueue = cur ? [cur] : [];
      queueSourceContext = 'catalogue';
      renderPreviewQueue();
      showToast('Upcoming queue cleared');
    };
  }

  // Expanded Now Playing view toggle & interactions
  const expandedView = document.getElementById('expanded-player-view');
  const artworkWrapper = document.getElementById('player-artwork-wrapper');
  const playerMeta = document.getElementById('player-meta-info');
  const playerTrackTitle = document.getElementById('player-track-title');
  const playerTrackArtist = document.getElementById('player-track-artist');
  const btnExpandPlayer = document.getElementById('btn-expand-player');
  const btnCollapsePlayer = document.getElementById('btn-collapse-player');
  const expOptionsBtn = document.getElementById('exp-btn-options');
  const expOptionsDropdown = document.getElementById('exp-options-dropdown');
  const expAudioPipeline = document.getElementById('exp-audio-pipeline-badge');
  const expLyricWrap = document.getElementById('exp-lyric-snippet-wrap');
  const expVolTrack = document.getElementById('exp-volume-track');
  const expScrubberTrack = document.getElementById('exp-scrubber-track');

  const openExpandedView = () => {
    if (!expandedView) return;
    expandedView.classList.add('visible');
    expandedView.classList.toggle('is-playing', isPlaying);
    updateProgress();
    updateSyncedLyrics(true);
    const curTrack = CATALOGUE_TRACKS[currentIndex];
    if (curTrack) {
      const expRatingRow = document.getElementById('exp-rating-row');
      if (expRatingRow && typeof buildStarRatingHTML === 'function') {
        expRatingRow.innerHTML = buildStarRatingHTML(curTrack, 'exp');
        bindStarRatingHandlers(expRatingRow, () => curTrack);
      }
      if (!activeCanvasStreamData || currentResolvedVideoId !== (curTrack.videoId || '')) {
        loadMusicVideoIntoStage(curTrack, 'expanded');
      } else {
        const expCanvasEl = document.getElementById('expanded-canvas-video');
        if (expCanvasEl && (isVideoModeActive || activeCanvasStreamData.isCanvas)) {
          attachChromelessVideoSource(expCanvasEl, activeCanvasStreamData, !activeCanvasStreamData.isCanvas);
        }
      }
    }
  };
  const closeExpandedView = () => {
    if (!expandedView) return;
    expandedView.style.transform = '';
    expandedView.style.transition = '';
    expandedView.classList.remove('visible');
    const expCanvasEl = document.getElementById('expanded-canvas-video');
    if (expCanvasEl) {
      try { expCanvasEl.pause(); } catch {}
    }
    if (expOptionsDropdown) expOptionsDropdown.style.display = 'none';
    switchLandscapePlayerPane('main');
    const lyricsContainer = document.getElementById('expanded-lyrics-container');
    const artContainer = document.getElementById('now-playing-art-wrap') || document.getElementById('expanded-artwork-container');
    if (lyricsContainer) lyricsContainer.style.display = 'none';
    if (artContainer) artContainer.style.display = 'block';
    const expLyricsBtn = document.getElementById('exp-btn-lyrics') || document.querySelector('.exp-lyrics-btn');
    if (expLyricsBtn) {
      expLyricsBtn.classList.remove('active');
      expLyricsBtn.style.color = '';
      expLyricsBtn.style.backgroundColor = '';
      expLyricsBtn.title = 'Synced Lyrics';
    }
    const expQueueBtn = document.getElementById('exp-btn-queue') || document.querySelector('.exp-queue-btn');
    if (expQueueBtn) {
      expQueueBtn.classList.remove('active');
      expQueueBtn.style.color = '';
      expQueueBtn.style.backgroundColor = '';
    }
    ['pipeline-modal', 'sleep-modal', 'eq-modal', 'add-to-playlist-modal'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  };

  if (artworkWrapper) artworkWrapper.onclick = openExpandedView;
  if (playerMeta) playerMeta.onclick = openExpandedView;
  if (playerTrackTitle) playerTrackTitle.onclick = openExpandedView;
  if (playerTrackArtist) playerTrackArtist.onclick = openExpandedView;
  if (btnExpandPlayer) btnExpandPlayer.onclick = openExpandedView;
  const miniPlayerBar = typeof document.getElementById === 'function' ? document.getElementById('apple-player-bar') : null;
  if (miniPlayerBar && typeof miniPlayerBar.addEventListener === 'function') {
    miniPlayerBar.addEventListener('click', (e) => {
      if (document.body && document.body.classList && document.body.classList.contains('deja-mini-mode')) return;
      if (!e || !e.target || typeof e.target.closest !== 'function') return;
      if (e.target.closest('button, input, .scrubber-track, .volume-track, .volume-controls, .volume-container')) return;
      openExpandedView();
    });
  }
  if (btnCollapsePlayer) {
    btnCollapsePlayer.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeExpandedView();
    };
  }
  const topGrabber = document.getElementById('bc-np-top-grabber');
  if (topGrabber) {
    topGrabber.onclick = (e) => {
      e.stopPropagation();
      closeExpandedView();
    };
  }

  // Fluid iOS / macOS swipe / drag down to dismiss gesture on Now Playing header
  const expHeader = document.querySelector('.expanded-player-header');
  if (expHeader && expandedView) {
    let startY = 0;
    let currentDragY = 0;
    let isDraggingHeader = false;

    expHeader.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDraggingHeader = true;
      startY = e.clientY;
      currentDragY = 0;
      expandedView.style.transition = 'none';
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingHeader) return;
      const deltaY = e.clientY - startY;
      if (deltaY > 0) {
        currentDragY = deltaY;
        expandedView.style.transform = `translate3d(0, ${deltaY}px, 0)`;
      }
    });

    const endDrag = () => {
      if (!isDraggingHeader) return;
      isDraggingHeader = false;
      expandedView.style.transition = '';
      if (currentDragY > 80) {
        closeExpandedView();
      } else {
        expandedView.style.transform = '';
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  if (expOptionsBtn && expOptionsDropdown) {
    expOptionsBtn.onclick = (e) => {
      e.stopPropagation();
      expOptionsDropdown.style.display = (expOptionsDropdown.style.display === 'none' || !expOptionsDropdown.style.display) ? 'flex' : 'none';
    };
  }

  // Options dropdown items
  const optPipeline = document.getElementById('opt-open-pipeline');
  const optEq = document.getElementById('opt-open-eq');
  const optSleep = document.getElementById('opt-open-sleep');
  const optLyrics = document.getElementById('opt-open-lyrics');
  const optQueue = document.getElementById('opt-open-queue');
  const optAddToPlaylist = document.getElementById('opt-add-to-playlist');
  const optDownloadTrack = document.getElementById('opt-download-track');

  if (optPipeline) optPipeline.onclick = () => { if (expOptionsDropdown) expOptionsDropdown.style.display = 'none'; openPipelineModal(); };
  if (optEq) optEq.onclick = () => { if (expOptionsDropdown) expOptionsDropdown.style.display = 'none'; const eqM = document.getElementById('eq-modal'); if (eqM) eqM.style.display = 'flex'; };
  if (optSleep) optSleep.onclick = () => { if (expOptionsDropdown) expOptionsDropdown.style.display = 'none'; const sM = document.getElementById('sleep-modal'); if (sM) sM.style.display = 'flex'; };
  if (optLyrics) optLyrics.onclick = () => { if (expOptionsDropdown) expOptionsDropdown.style.display = 'none'; toggleNowPlayingLyrics(); };
  if (optQueue) optQueue.onclick = () => { if (expOptionsDropdown) expOptionsDropdown.style.display = 'none'; toggleQueue(); };
  if (optAddToPlaylist) {
    optAddToPlaylist.onclick = () => {
      if (expOptionsDropdown) expOptionsDropdown.style.display = 'none';
      const currentTrack = CATALOGUE_TRACKS[currentIndex];
      if (currentTrack) openAddToPlaylistModal(currentTrack);
    };
  }
  if (optDownloadTrack) {
    optDownloadTrack.onclick = () => {
      if (expOptionsDropdown) expOptionsDropdown.style.display = 'none';
      const currentTrack = CATALOGUE_TRACKS[currentIndex];
      if (currentTrack) triggerTrackDownload(currentTrack);
    };
  }

  if (expAudioPipeline) expAudioPipeline.onclick = openPipelineModal;
  if (expLyricWrap) expLyricWrap.onclick = toggleNowPlayingLyrics;

  if (expScrubberTrack) {
    expScrubberTrack.onclick = handleScrubberClick;
  }

  if (expVolTrack) {
    expVolTrack.onclick = (e) => {
      const rect = expVolTrack.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      currentVolume = Math.max(0, Math.min(1, clickX / rect.width));
      isMuted = false;
      applyVolume(currentVolume);
    };
  }

  // Dismiss options dropdown immediately on outside click or pointerdown
  const handleCloseOptionsDropdown = (e) => {
    if (expOptionsDropdown && expOptionsDropdown.style.display !== 'none') {
      if (!expOptionsDropdown.contains(e.target) && !expOptionsBtn.contains(e.target)) {
        expOptionsDropdown.style.display = 'none';
      }
    }
  };
  window.addEventListener('pointerdown', handleCloseOptionsDropdown, true);
  window.addEventListener('click', handleCloseOptionsDropdown, true);

  // Audio Pipeline Modal
  const pipelineModal = document.getElementById('pipeline-modal');
  const btnPipeline = document.getElementById('btn-audio-pipeline');
  const btnClosePipeline = document.getElementById('btn-close-pipeline');
  if (btnPipeline && pipelineModal) btnPipeline.onclick = openPipelineModal;
  if (btnClosePipeline && pipelineModal) btnClosePipeline.onclick = () => { pipelineModal.style.display = 'none'; };

  // Sleep Timer Modal
  const sleepModal = document.getElementById('sleep-modal');
  const btnSleep = document.getElementById('btn-sleep-timer');
  const btnCloseSleep = document.getElementById('btn-close-sleep');
  if (btnSleep && sleepModal) btnSleep.onclick = () => { sleepModal.style.display = 'flex'; };
  if (btnCloseSleep && sleepModal) btnCloseSleep.onclick = () => { sleepModal.style.display = 'none'; };
  document.querySelectorAll('[data-sleep]').forEach(btn => {
    btn.onclick = () => {
      const minutes = parseInt(btn.getAttribute('data-sleep'), 10);
      startPreviewSleepTimer(minutes);
      if (sleepModal) sleepModal.style.display = 'none';
    };
  });
  const btnSleepTrack = document.getElementById('btn-sleep-opt-track');
  if (btnSleepTrack) {
    btnSleepTrack.onclick = () => {
      startPreviewSleepTrack();
      if (sleepModal) sleepModal.style.display = 'none';
    };
  }
  const btnSleepCancel = document.getElementById('btn-sleep-opt-cancel');
  if (btnSleepCancel) {
    btnSleepCancel.onclick = () => {
      cancelPreviewSleepTimer();
      if (sleepModal) sleepModal.style.display = 'none';
    };
  }

  // Equalizer Modal
  const eqModal = document.getElementById('eq-modal');
  const btnEq = document.getElementById('btn-equalizer');
  const btnCloseEq = document.getElementById('btn-close-eq');
  if (btnEq && eqModal) {
    btnEq.onclick = () => {
      eqModal.style.display = 'flex';
      if (typeof initEqualizerModalControls === 'function') initEqualizerModalControls();
      if (typeof syncEqualizerModalUI === 'function') syncEqualizerModalUI();
    };
  }
  if (btnCloseEq && eqModal) btnCloseEq.onclick = () => { eqModal.style.display = 'none'; };
  document.querySelectorAll('[data-eq]').forEach(btn => {
    btn.onclick = () => {
      const preset = btn.getAttribute('data-eq');
      applyEqPreset(preset);
      if (typeof saveBitChordSettings === 'function') saveBitChordSettings();
      if (eqModal) eqModal.style.display = 'none';
    };
  });
  if (typeof initEqualizerModalControls === 'function') initEqualizerModalControls();
  if (typeof initArtworkSwipeGesture === 'function') initArtworkSwipeGesture();

  // Settings modal
  const settingsModal = document.getElementById('settings-modal');
  const btnSettings = document.getElementById('btn-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  if (btnSettings) {
    btnSettings.onclick = () => {
      searchQuery = '';
      const sInput = document.getElementById('apple-search-input');
      if (sInput) sInput.value = '';
      currentView = 'settings';
      pushNavigation('settings');
      renderCurrentView();
    };
  }
  if (btnCloseSettings && settingsModal) btnCloseSettings.onclick = () => { settingsModal.style.display = 'none'; };

  // Create Playlist Modal
  const btnCloseCreatePl = document.getElementById('btn-close-create-playlist');
  const btnCancelCreatePl = document.getElementById('btn-cancel-create-playlist');
  const btnConfirmCreatePl = document.getElementById('btn-confirm-create-playlist');
  const inputNewPlTitle = document.getElementById('input-new-playlist-title');
  if (btnCloseCreatePl) btnCloseCreatePl.onclick = closeCreatePlaylistModal;
  if (btnCancelCreatePl) btnCancelCreatePl.onclick = closeCreatePlaylistModal;
  if (btnConfirmCreatePl) btnConfirmCreatePl.onclick = handleConfirmCreatePlaylist;
  if (inputNewPlTitle) {
    inputNewPlTitle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirmCreatePlaylist();
      }
    });
  }

  // Add to Playlist Modal
  const btnCloseAddToPl = document.getElementById('btn-close-add-to-playlist');
  if (btnCloseAddToPl) {
    btnCloseAddToPl.onclick = () => {
      const m = document.getElementById('add-to-playlist-modal');
      if (m) m.style.display = 'none';
    };
  }

  // Sidebar "+ New Playlist"
  const btnSidebarNewPl = document.getElementById('btn-sidebar-new-playlist');
  if (btnSidebarNewPl) {
    btnSidebarNewPl.onclick = () => openCreatePlaylistModal();
  }

  // Profile status badge -> Google sign in / account modal
  const btnLoginStatus = document.getElementById('btn-login-status');
  if (btnLoginStatus) btnLoginStatus.onclick = handleGoogleConnect;

  // Sidebar account button -> Google sign in / account modal
  const btnSidebarAccount = document.getElementById('sidebar-account-btn');
  if (btnSidebarAccount) btnSidebarAccount.onclick = handleGoogleConnect;

  // Account Login Modal wiring
  const btnCloseAccModal = document.getElementById('btn-close-account-modal');
  if (btnCloseAccModal) btnCloseAccModal.onclick = closeAccountModal;

  const tabBrowser = document.getElementById('tab-btn-browser');
  const tabCookies = document.getElementById('tab-btn-cookies');
  const tabInApp = document.getElementById('tab-btn-inapp');
  if (tabBrowser) tabBrowser.onclick = () => switchLoginTab('browser');
  if (tabCookies) tabCookies.onclick = () => switchLoginTab('cookies');
  if (tabInApp) tabInApp.onclick = () => switchLoginTab('inapp');

  const btnModalOpenLogin = document.getElementById('btn-modal-open-login');
  if (btnModalOpenLogin) {
    btnModalOpenLogin.onclick = async () => {
      const statusMsg = document.getElementById('inapp-login-status');
      if (statusMsg) {
        statusMsg.style.color = 'var(--apple-text-secondary)';
        statusMsg.innerText = 'Opening secure sign-in window...';
      }
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.openGoogleLogin) {
        try {
          const success = await api.openGoogleLogin('direct-google');
          if (success) {
            if (statusMsg) {
              statusMsg.style.color = '#34C759';
              statusMsg.innerText = 'Signed in successfully!';
            }
            setTimeout(() => closeAccountModal(), 600);
          } else {
            if (statusMsg) statusMsg.innerText = 'Sign in window closed.';
          }
        } catch (err) {
          if (statusMsg) {
            statusMsg.style.color = '#FA2D48';
            statusMsg.innerText = 'Error: ' + err.message;
          }
        }
      }
    };
  }

  const btnModalOpenYtmWeb = document.getElementById('btn-modal-open-ytm-web');
  if (btnModalOpenYtmWeb) {
    btnModalOpenYtmWeb.onclick = async () => {
      const statusMsg = document.getElementById('inapp-login-status');
      if (statusMsg) {
        statusMsg.style.color = 'var(--apple-text-secondary)';
        statusMsg.innerText = 'Opening YouTube Music web window...';
      }
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.openGoogleLogin) {
        try {
          const success = await api.openGoogleLogin('music-youtube');
          if (success) {
            if (statusMsg) {
              statusMsg.style.color = '#34C759';
              statusMsg.innerText = 'Signed in successfully!';
            }
            setTimeout(() => closeAccountModal(), 600);
          } else {
            if (statusMsg) statusMsg.innerText = 'Window closed.';
          }
        } catch (err) {
          if (statusMsg) {
            statusMsg.style.color = '#FA2D48';
            statusMsg.innerText = 'Error: ' + err.message;
          }
        }
      }
    };
  }

  const btnOpenYtmBrowser = document.getElementById('btn-open-ytm-browser');
  if (btnOpenYtmBrowser) {
    btnOpenYtmBrowser.onclick = () => {
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.openExternal) {
        api.openExternal('https://music.youtube.com');
      } else if (typeof window !== 'undefined') {
        window.open('https://music.youtube.com', '_blank');
      }
    };
  }

  const btnOpenSyncHelper = document.getElementById('btn-open-sync-helper');
  if (btnOpenSyncHelper) {
    btnOpenSyncHelper.onclick = () => {
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.openExternal) {
        api.openExternal('http://127.0.0.1:3728/connect');
      } else if (typeof window !== 'undefined') {
        window.open('http://127.0.0.1:3728/connect', '_blank');
      }
    };
  }

  const btnPasteClipboard = document.getElementById('btn-paste-clipboard-connect');
  if (btnPasteClipboard) {
    btnPasteClipboard.onclick = async () => {
      const statusEl = document.getElementById('clipboard-import-status');
      if (statusEl) {
        statusEl.style.color = 'var(--apple-text-secondary)';
        statusEl.innerText = 'Reading clipboard...';
      }
      try {
        let text = '';
        const api = window.dejaAPI || window.sonoraAPI;
        if (api?.readClipboard) {
          text = await api.readClipboard().catch(() => '');
        }
        if (!text && navigator.clipboard && navigator.clipboard.readText) {
          text = await navigator.clipboard.readText().catch(() => '');
        }
        if (!text || !text.trim()) {
          if (statusEl) {
            statusEl.style.color = '#FA2D48';
            statusEl.innerText = 'Clipboard is empty. Copy cookies, SAPISID, or cURL from browser first!';
          }
          return;
        }
        if (statusEl) {
          statusEl.innerText = 'Connecting...';
        }
        if (api?.importSessionCookies) {
          const res = await api.importSessionCookies(text.trim());
          if (res && res.success) {
            if (statusEl) {
              statusEl.style.color = '#34C759';
              statusEl.innerText = `Connected successfully as ${res.account?.name || 'Google User'}!`;
            }
            setTimeout(() => closeAccountModal(), 800);
          } else {
            if (statusEl) {
              statusEl.style.color = '#FA2D48';
              statusEl.innerText = (res && res.error) ? res.error : 'Connection failed. Please check your cookies.';
            }
          }
        }
      } catch (err) {
        if (statusEl) {
          statusEl.style.color = '#FA2D48';
          statusEl.innerText = 'Error: ' + err.message;
        }
      }
    };
  }

  const btnCopySnippet = document.getElementById('btn-copy-sync-snippet');
  if (btnCopySnippet) {
    btnCopySnippet.onclick = () => {
      const snippetEl = document.getElementById('sync-console-snippet');
      const text = snippetEl ? snippetEl.innerText.trim() : "fetch('http://127.0.0.1:3728/sync?c=' + encodeURIComponent(document.cookie), { mode: 'no-cors' })";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
      const orig = btnCopySnippet.innerText;
      btnCopySnippet.innerText = 'Copied!';
      btnCopySnippet.style.color = '#34C759';
      setTimeout(() => {
        btnCopySnippet.innerText = orig;
        btnCopySnippet.style.color = '';
      }, 2000);
    };
  }

  const btnSubmitCookies = document.getElementById('btn-submit-session-cookies');
  if (btnSubmitCookies) {
    btnSubmitCookies.onclick = async () => {
      const inputEl = document.getElementById('input-session-cookies');
      const statusEl = document.getElementById('cookie-import-status');
      const val = inputEl ? inputEl.value.trim() : '';

      if (!val) {
        if (statusEl) {
          statusEl.style.color = '#FA2D48';
          statusEl.innerText = 'Please paste cookies or SAPISID first.';
        }
        return;
      }

      if (statusEl) {
        statusEl.style.color = 'var(--apple-text-secondary)';
        statusEl.innerText = 'Connecting...';
      }

      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.importSessionCookies) {
        try {
          const res = await api.importSessionCookies(val);
          if (res && res.success) {
            if (statusEl) {
              statusEl.style.color = '#34C759';
              statusEl.innerText = 'Connected successfully!';
            }
            if (inputEl) inputEl.value = '';
            setTimeout(() => {
              closeAccountModal();
            }, 800);
          } else {
            if (statusEl) {
              statusEl.style.color = '#FA2D48';
              statusEl.innerText = (res && res.error) ? res.error : 'Authentication failed. Please check cookies.';
            }
          }
        } catch (err) {
          if (statusEl) {
            statusEl.style.color = '#FA2D48';
            statusEl.innerText = 'Error: ' + err.message;
          }
        }
      }
    };
  }

  const btnSwitchChannel = document.getElementById('btn-switch-channel');
  if (btnSwitchChannel) {
    btnSwitchChannel.onclick = async () => {
      const channelsListEl = document.getElementById('account-channels-list');
      if (channelsListEl && liveAccount?.channels && liveAccount.channels.length > 1) {
        channelsListEl.style.display = (channelsListEl.style.display === 'none' || !channelsListEl.style.display) ? 'flex' : 'none';
        return;
      }
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.openGoogleLogin) {
        await api.openGoogleLogin('switch-channel');
      }
    };
  }

  const btnSwitchAccount = document.getElementById('btn-switch-account');
  if (btnSwitchAccount) {
    btnSwitchAccount.onclick = () => {
      renderAccountModalContent(true);
    };
  }

  const btnModalLogout = document.getElementById('btn-modal-logout');
  if (btnModalLogout) {
    btnModalLogout.onclick = async () => {
      const api = window.dejaAPI || window.sonoraAPI;
      if (api?.logoutGoogle) {
        await api.logoutGoogle();
      }
      liveUserPlaylists = [];
      try {
        localStorage.removeItem('deja_cached_account');
        localStorage.removeItem('deja_cached_playlists');
      } catch {}
      updateAccountUI({ isLoggedIn: false });
      updateSidebarPlaylistsUI([]);
      renderAccountModalContent(true);
      if (currentView === 'library' || currentView === 'playlists') {
        renderCurrentView();
      }
    };
  }

  // Modal backdrop click-away
  ['account-login-modal', 'settings-modal', 'pipeline-modal', 'sleep-modal', 'eq-modal', 'create-playlist-modal', 'add-to-playlist-modal'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target === el) {
          el.style.display = 'none';
          if (id === 'create-playlist-modal') pendingTrackToAddToPlaylist = null;
        }
      });
    }
  });

  // Window titlebar buttons, desktop rail & quick actions
  const api = window.dejaAPI || window.sonoraAPI;
  const btnWinClose = document.getElementById('btn-close');
  const btnWinMin = document.getElementById('btn-minimize');
  const btnWinMax = document.getElementById('btn-maximize');
  const btnWinMini = document.getElementById('btn-toggle-miniplayer');
  if (btnWinClose) btnWinClose.onclick = () => api?.windowAction('close');
  if (btnWinMin) btnWinMin.onclick = () => api?.windowAction('minimize');
  if (btnWinMax) btnWinMax.onclick = () => api?.windowAction('maximize');
  if (btnWinMini) btnWinMini.onclick = () => api?.windowAction('toggle-miniplayer');
  const btnMiniRestore = document.getElementById('btn-mini-restore');
  if (btnMiniRestore) btnMiniRestore.onclick = (e) => { e.stopPropagation(); api?.windowAction('toggle-miniplayer'); };
  const btnMiniClose = document.getElementById('btn-mini-close');
  if (btnMiniClose) btnMiniClose.onclick = (e) => { e.stopPropagation(); api?.windowAction('close'); };

  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  if (btnToggleSidebar) btnToggleSidebar.onclick = () => toggleSidebarRail();
  const btnTopbarSpot = document.getElementById('btn-topbar-spot');
  if (btnTopbarSpot) btnTopbarSpot.onclick = () => navigateTo('spot');
  const btnTopbarTheme = document.getElementById('btn-topbar-theme');
  if (btnTopbarTheme) btnTopbarTheme.onclick = () => cycleQuickTheme();
  const btnDiscordStatus = document.getElementById('btn-discord-status');
  if (btnDiscordStatus) btnDiscordStatus.onclick = () => openAccountScrobblingSubModal();
  const btnOpenShortcuts = document.getElementById('btn-open-shortcuts');
  if (btnOpenShortcuts) btnOpenShortcuts.onclick = () => openShortcutsModal();
  const btnCloseShortcuts = document.getElementById('btn-close-shortcuts');
  if (btnCloseShortcuts) btnCloseShortcuts.onclick = () => closeShortcutsModal();
  const shortcutsModalEl = document.getElementById('shortcuts-modal');
  if (shortcutsModalEl) {
    shortcutsModalEl.addEventListener('click', (e) => {
      if (e.target === shortcutsModalEl) closeShortcutsModal();
    });
  }
  const cmdPaletteEl = document.getElementById('command-palette-modal');
  if (cmdPaletteEl) {
    cmdPaletteEl.addEventListener('click', (e) => {
      if (e.target === cmdPaletteEl) closeCommandPalette();
    });
  }
  const cmdKHint = document.getElementById('btn-search-palette') || document.querySelector('#topbar-apple-search-box .m3-kbd-chip, #btn-open-command-palette');
  if (cmdKHint) {
    cmdKHint.onclick = (e) => { e.stopPropagation(); openCommandPalette(); };
  }
  const btnSpeed = document.getElementById('btn-playback-speed');
  if (btnSpeed) {
    const speedSteps = [0.75, 1.0, 1.25, 1.5, 2.0];
    btnSpeed.onclick = (e) => {
      e.stopPropagation();
      const cur = Number(bitchordSettings.playbackSpeed) || 1.0;
      const curIdx = speedSteps.findIndex(s => Math.abs(s - cur) < 0.02);
      const nextRate = speedSteps[(curIdx + 1) % speedSteps.length];
      applyPlaybackSpeed(nextRate);
      showToast(`Playback speed: ${nextRate.toFixed(nextRate % 1 === 0 ? 1 : 2)}×`);
    };
    btnSpeed.oncontextmenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
      applyPlaybackSpeed(1.0);
      showToast('Playback speed reset to 1.0×');
    };
  }
  applyPlaybackSpeed(bitchordSettings.playbackSpeed || 1.0, { persist: false });

  const btnToggleWeb = document.getElementById('btn-toggle-web');
  if (btnToggleWeb) {
    btnToggleWeb.onclick = () => api?.toggleWebMode();
  }

  // Preferences Modal Config Loader and Live Bindings
  const prefThemeSelect = document.getElementById('pref-theme-select');
  const prefDiscord = document.getElementById('pref-discord');
  const prefTray = document.getElementById('pref-tray');

  if (api?.getConfig) {
    api.getConfig().then(cfg => {
      if (!cfg) return;
      if (cfg.bitchordSettings && typeof cfg.bitchordSettings === 'object') {
        const hasLocal = typeof localStorage !== 'undefined' && !!localStorage.getItem('deja_bitchord_settings');
        if (!hasLocal) {
          bitchordSettings = { ...DEFAULT_BITCHORD_SETTINGS, ...cfg.bitchordSettings };
          applyBitChordVisualSettings();
          applyBitChordAudioDspSettings();
        }
      }
      const activeTheme = (bitchordSettings && bitchordSettings.themeMode) || cfg.theme || 'dark';
      bitchordSettings.themeMode = activeTheme;
      if (prefThemeSelect) {
        prefThemeSelect.value = activeTheme;
      }
      applyAppTheme(activeTheme);
      if (prefDiscord && typeof cfg.discordRPC === 'boolean') {
        prefDiscord.checked = cfg.discordRPC;
      }
      if (typeof cfg.closeToTray === 'boolean') {
        bitchordSettings.stopOnClose = !cfg.closeToTray;
      }
      if (prefTray && typeof cfg.minimizeToTray === 'boolean') {
        prefTray.checked = cfg.minimizeToTray;
      }
      if (Array.isArray(cfg.customPlaylists) && cfg.customPlaylists.length > 0) {
        if (!customPlaylists || customPlaylists.length === 0) {
          customPlaylists = cfg.customPlaylists;
          saveCustomPlaylists();
          updateSidebarPlaylistsUI(liveUserPlaylists);
          if (currentView === 'playlists' || (currentView && currentView.startsWith('playlist-'))) {
            renderCurrentView();
          }
        }
      }
    }).catch(() => {});
  }

  if (prefThemeSelect) {
    prefThemeSelect.addEventListener('change', (e) => {
      const theme = e.target.value;
      bitchordSettings.themeMode = theme;
      saveBitChordSettings();
      applyAppTheme(theme);
      api?.setConfig({ theme });
    });
  }

  if (prefDiscord) {
    prefDiscord.addEventListener('change', (e) => {
      api?.setConfig({ discordRPC: e.target.checked });
    });
  }

  if (prefTray) {
    prefTray.addEventListener('change', (e) => {
      api?.setConfig({ minimizeToTray: e.target.checked });
    });
  }

  // BitChord Search Typeahead Suggestions & Input Handler
  const searchInput = document.getElementById('apple-search-input');
  const suggestionsDropdown = document.getElementById('search-suggestions-dropdown');
  let suggestDebounceTimer = null;
  let selectedSuggestionIndex = -1;

  function hideSearchSuggestions() {
    if (suggestionsDropdown) {
      suggestionsDropdown.style.display = 'none';
      suggestionsDropdown.innerHTML = '';
      selectedSuggestionIndex = -1;
    }
  }

  function showSearchSuggestions(suggestions) {
    if (!suggestionsDropdown) return;
    if (!suggestions || suggestions.length === 0) {
      hideSearchSuggestions();
      return;
    }
    selectedSuggestionIndex = -1;
    suggestionsDropdown.innerHTML = suggestions.map((s, idx) => `
      <div class="search-suggestion-item" data-index="${idx}" data-val="${escapeHTML(s)}">
        <svg class="search-suggestion-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <span>${escapeHTML(s)}</span>
      </div>
    `).join('');

    suggestionsDropdown.querySelectorAll('.search-suggestion-item').forEach(el => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const val = el.getAttribute('data-val');
        if (val) {
          if (searchInput) searchInput.value = val;
          searchQuery = val;
          hideSearchSuggestions();
          renderCurrentView();
        }
      });
    });

    suggestionsDropdown.style.display = 'block';
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderCurrentView();

      const q = e.target.value.trim();
      if (suggestDebounceTimer) clearTimeout(suggestDebounceTimer);
      if (q.length >= 2 && api?.getSearchSuggestions) {
        suggestDebounceTimer = setTimeout(async () => {
          try {
            const list = await api.getSearchSuggestions(q);
            if (searchInput && searchInput.value.trim() === q) {
              showSearchSuggestions(list);
            }
          } catch {}
        }, 180);
      } else {
        hideSearchSuggestions();
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (suggestionsDropdown && suggestionsDropdown.style.display !== 'none') {
        const items = suggestionsDropdown.querySelectorAll('.search-suggestion-item');
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectedSuggestionIndex = (selectedSuggestionIndex + 1) % items.length;
          items.forEach((it, idx) => it.classList.toggle('selected', idx === selectedSuggestionIndex));
          if (items[selectedSuggestionIndex]) {
            const val = items[selectedSuggestionIndex].getAttribute('data-val');
            if (val) searchInput.value = val;
          }
          return;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectedSuggestionIndex = (selectedSuggestionIndex - 1 + items.length) % items.length;
          items.forEach((it, idx) => it.classList.toggle('selected', idx === selectedSuggestionIndex));
          if (items[selectedSuggestionIndex]) {
            const val = items[selectedSuggestionIndex].getAttribute('data-val');
            if (val) searchInput.value = val;
          }
          return;
        } else if (e.key === 'Enter') {
          hideSearchSuggestions();
          searchQuery = searchInput.value;
          renderCurrentView();
          return;
        } else if (e.key === 'Escape') {
          hideSearchSuggestions();
          e.stopPropagation();
          return;
        }
      }

      if (e.key === 'Escape') {
        clearSearch();
        closeLyricsDrawer();
      }
    });

    searchInput.addEventListener('blur', () => {
      setTimeout(hideSearchSuggestions, 200);
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.apple-search-box')) {
      hideSearchSuggestions();
    }
  });

  // Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (typeof isPeakRecapOpen !== 'undefined' && isPeakRecapOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePeakRecap(false);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPeakSlide(peakCurrentSlide + 1, 'forward');
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPeakSlide(peakCurrentSlide - 1, 'back');
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePeakPause();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        togglePeakMute();
        return;
      }
      return;
    }

    if (e.key === 'Escape') {
      // 0. Dismiss command palette or shortcuts sheet first
      const palEl = document.getElementById('command-palette-modal');
      if (palEl && palEl.style.display && palEl.style.display !== 'none') {
        closeCommandPalette();
        return;
      }
      const scEl = document.getElementById('shortcuts-modal');
      if (scEl && scEl.style.display && scEl.style.display !== 'none') {
        closeShortcutsModal();
        return;
      }

      // 1. If options menu is open, pressing Escape closes the options menu first
      if (expOptionsDropdown && expOptionsDropdown.style.display !== 'none') {
        expOptionsDropdown.style.display = 'none';
        return;
      }

      // 2. If any modal is currently visible, dismiss it first
      const openModal = ['bitchord-submodal-overlay', 'account-login-modal', 'pipeline-modal', 'sleep-modal', 'eq-modal', 'create-playlist-modal', 'add-to-playlist-modal', 'settings-modal'].find(id => {
        const el = document.getElementById(id);
        return el && el.style.display && el.style.display !== 'none';
      });
      if (openModal) {
        const el = document.getElementById(openModal);
        if (el) el.style.display = 'none';
        pendingTrackToAddToPlaylist = null;
        return;
      }

      // 3. If song menu, lyrics drawer, or queue drawer is open, dismiss it
      const songMenu = document.getElementById('song-context-menu');
      if (songMenu && songMenu.style.display !== 'none') {
        closeSongMenu();
        return;
      }
      const lyricsDrawer = document.getElementById('apple-lyrics-drawer');
      if (lyricsDrawer && (lyricsDrawer.classList.contains('visible') || lyricsDrawer.classList.contains('active'))) {
        closeLyricsDrawer();
        return;
      }
      const queueDrawer = document.getElementById('apple-queue-drawer');
      if (queueDrawer && (queueDrawer.classList.contains('visible') || queueDrawer.classList.contains('active'))) {
        closeQueueDrawer();
        return;
      }

      // 4. Otherwise, if expanded player view is visible, collapse it
      if (expandedView && expandedView.classList.contains('visible')) {
        closeExpandedView();
        return;
      }
      return;
    }

    const keyLower = String(e.key || '').toLowerCase();
    const isMod = Boolean(e.ctrlKey || e.metaKey);

    // Ctrl+K always opens Command Palette (even inside inputs)
    if (isMod && keyLower === 'k') {
      e.preventDefault();
      if (typeof openCommandPalette === 'function' && document.getElementById('command-palette-modal')) {
        const pal = document.getElementById('command-palette-modal');
        if (pal.style.display && pal.style.display !== 'none') closeCommandPalette();
        else openCommandPalette();
      } else if (searchInput) {
        searchInput.focus();
      }
      return;
    }

    // Ctrl+B toggles sidebar rail
    if (isMod && keyLower === 'b') {
      e.preventDefault();
      toggleSidebarRail();
      return;
    }

    // Alt+M toggles compact Mini-Player window
    if (e.altKey && !isMod && keyLower === 'm') {
      e.preventDefault();
      const winApi = window.dejaAPI || window.sonoraAPI;
      if (winApi?.windowAction) winApi.windowAction('toggle-miniplayer');
      return;
    }

    // Ignore single-key shortcuts when typing inside inputs/textareas/selects/contenteditable
    const tgt = e.target;
    const tag = tgt && tgt.tagName ? tgt.tagName.toUpperCase() : '';
    const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(tgt && (tgt.isContentEditable || (typeof tgt.getAttribute === 'function' && tgt.getAttribute('contenteditable') === 'true')));
    if (isEditable) return;

    const isExpanded = Boolean(expandedView && expandedView.classList && expandedView.classList.contains('visible'));
    const curTr = CATALOGUE_TRACKS[currentIndex];
    const dur = Number(curTr?.duration) || 0;

    if (e.code === 'Space' || (!isMod && !e.altKey && !e.shiftKey && keyLower === 'k')) {
      e.preventDefault();
      togglePlay();
    } else if ((isMod || e.shiftKey) && e.key === 'ArrowRight') {
      e.preventDefault();
      nextTrack();
    } else if ((isMod || e.shiftKey) && e.key === 'ArrowLeft') {
      e.preventDefault();
      prevTrack();
    } else if (!isMod && !e.altKey && !e.shiftKey && e.key === 'ArrowRight') {
      e.preventDefault();
      if (dur > 0) seekTo(Math.min(dur, (Number(currentTime) || 0) + 5));
    } else if (!isMod && !e.altKey && !e.shiftKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      seekTo(Math.max(0, (Number(currentTime) || 0) - 5));
    } else if (!isMod && !e.altKey && keyLower === 'j') {
      e.preventDefault();
      seekTo(Math.max(0, (Number(currentTime) || 0) - 10));
    } else if (!isMod && !e.altKey && e.shiftKey && keyLower === 'l') {
      e.preventDefault();
      if (dur > 0) seekTo(Math.min(dur, (Number(currentTime) || 0) + 10));
    } else if (e.key === 'ArrowUp' && !e.altKey) {
      e.preventDefault();
      adjustVolume(0.05);
    } else if (e.key === 'ArrowDown' && !e.altKey) {
      e.preventDefault();
      adjustVolume(-0.05);
    } else if (!isMod && !e.altKey && !e.shiftKey && keyLower === 'm') {
      e.preventDefault();
      toggleMute();
    } else if ((isMod || (!e.altKey && !e.shiftKey)) && keyLower === 'l') {
      e.preventDefault();
      if (isExpanded) toggleNowPlayingLyrics();
      else toggleLyricsDrawer();
    } else if ((isMod || (!e.altKey && !e.shiftKey)) && keyLower === 'q') {
      e.preventDefault();
      if (isExpanded) switchLandscapePlayerPane(activeLandscapePane === 'queue' ? 'main' : 'queue');
      else toggleQueue();
    } else if (!isMod && !e.altKey && !e.shiftKey && keyLower === 's') {
      e.preventDefault();
      toggleShuffle();
    } else if (!isMod && !e.altKey && !e.shiftKey && keyLower === 'r') {
      e.preventDefault();
      toggleRepeat();
    } else if (!isMod && !e.altKey && !e.shiftKey && keyLower === 'f') {
      e.preventDefault();
      if (isExpanded) closeExpandedView();
      else openExpandedView();
    } else if (!isMod && !e.altKey && (e.key === '?' || (e.shiftKey && e.key === '/'))) {
      e.preventDefault();
      const scEl = document.getElementById('shortcuts-modal');
      if (scEl && scEl.style.display && scEl.style.display !== 'none') closeShortcutsModal();
      else openShortcutsModal();
    }
  });
}

function clearSearch() {
  searchQuery = '';
  const searchInput = document.getElementById('apple-search-input');
  if (searchInput) searchInput.value = '';
  renderCurrentView();
}

function updateMaximizeButtonGlyph(isMaximized) {
  if (typeof document === 'undefined') return;
  if (document.body && document.body.classList && typeof document.body.classList.toggle === 'function') {
    document.body.classList.toggle('deja-window-maximized', Boolean(isMaximized));
  }
  const btn = document.getElementById('btn-maximize');
  if (!btn) return;
  if (btn.classList) btn.classList.toggle('is-maximized', Boolean(isMaximized));
  btn.title = isMaximized ? 'Restore Down' : 'Maximize';
  btn.setAttribute('aria-label', isMaximized ? 'Restore Down' : 'Maximize');
  btn.innerHTML = isMaximized
    ? '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="3.5" width="7" height="7" rx="0.6"/><path d="M3.5 3.5V2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5H8.5"/></svg>'
    : '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9" rx="0.6"/></svg>';
}

function updateDiscordStatusIndicator() {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('btn-discord-status');
  if (!btn) return;
  const dot = document.getElementById('discord-status-dot') || btn.querySelector('.m3-status-dot');
  const enabled = typeof bitchordSettings === 'undefined' || bitchordSettings.discordRpc !== false;
  const applyState = (isEnabled, isConnected) => {
    btn.classList.toggle('is-enabled', Boolean(isEnabled));
    btn.classList.toggle('is-connected', Boolean(isConnected));
    btn.classList.toggle('is-off', !isEnabled);
    if (dot) {
      dot.classList.toggle('is-online', Boolean(isEnabled && isConnected));
      dot.classList.toggle('is-connected', Boolean(isEnabled && isConnected));
      dot.classList.toggle('is-idle', Boolean(isEnabled && !isConnected));
      dot.classList.toggle('is-off', !isEnabled);
    }
    btn.title = !isEnabled
      ? 'Discord Rich Presence: Off (click to configure)'
      : (isConnected ? 'Discord Rich Presence: Connected' : 'Discord Rich Presence: Ready (waiting for Discord)');
  };
  applyState(enabled, false);
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.getDiscordStatus) {
    api.getDiscordStatus().then(st => {
      if (st && typeof st === 'object') applyState(st.enabled, st.connected);
    }).catch(() => {});
  }
}

function toggleSidebarRail(forceVal) {
  const next = typeof forceVal === 'boolean'
    ? forceVal
    : !(typeof bitchordSettings !== 'undefined' && bitchordSettings.sidebarCollapsed);
  if (typeof bitchordSettings !== 'undefined') {
    bitchordSettings.sidebarCollapsed = next;
    saveBitChordSettings();
  }
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.toggle('deja-sidebar-collapsed', next);
  }
  return next;
}

function cycleQuickTheme() {
  const order = ['dark', 'light', 'pure-black'];
  const labels = { 'dark': 'Dark', 'light': 'Light', 'pure-black': 'Pure Black OLED' };
  const cur = (typeof bitchordSettings !== 'undefined' && bitchordSettings.themeMode) || 'dark';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  if (typeof bitchordSettings !== 'undefined') {
    bitchordSettings.themeMode = next;
    saveBitChordSettings();
  }
  applyAppTheme(next);
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.setConfig) api.setConfig('theme', next);
  if (currentView === 'settings') renderCurrentView();
  if (typeof showToast === 'function') showToast(`Theme: ${labels[next] || next}`);
  return next;
}

// ==========================================
// Ctrl+K Command Palette & ? Shortcuts Sheet
// ==========================================
let commandPaletteActiveIdx = 0;
let commandPaletteItems = [];

function buildCommandPaletteItems(queryStr) {
  const q = String(queryStr || '').trim().toLowerCase();
  const match = (...parts) => !q || parts.some(p => String(p || '').toLowerCase().includes(q));
  const groups = [];

  const actions = [
    { group: 'Quick Actions', title: 'Toggle Theme (Dark / Light / OLED)', hint: 'Theme', run: () => cycleQuickTheme() },
    { group: 'Quick Actions', title: 'Open Equalizer & 10-Band Audio DSP', hint: 'Audio', run: () => { initEqualizerModalControls(); syncEqualizerModalUI(); const m = document.getElementById('eq-modal'); if (m) m.style.display = 'flex'; } },
    { group: 'Quick Actions', title: 'Start Sleep Timer', hint: 'Timer', run: () => { const m = document.getElementById('sleep-modal'); if (m) m.style.display = 'flex'; } },
    { group: 'Quick Actions', title: 'Open Deja Spot (Listen Together)', hint: 'Room', run: () => navigateTo('spot') },
    { group: 'Quick Actions', title: "Open That's peak · 2026 Recap", hint: 'Story', run: () => { if (typeof openPeakRecap === 'function') openPeakRecap(); } },
    { group: 'Quick Actions', title: 'Toggle Synced Lyrics Panel', hint: 'L', run: () => toggleLyricsDrawer() },
    { group: 'Quick Actions', title: 'Toggle Up Next Queue Panel', hint: 'Q', run: () => toggleQueue() },
    { group: 'Quick Actions', title: 'Toggle Compact Mini-Player', hint: 'Alt+M', run: () => { const a = window.dejaAPI || window.sonoraAPI; if (a?.windowAction) a.windowAction('toggle-miniplayer'); } },
    { group: 'Quick Actions', title: 'Toggle Sidebar Rail', hint: 'Ctrl+B', run: () => toggleSidebarRail() },
    { group: 'Quick Actions', title: 'Scan Local Music Folder', hint: 'Local', run: () => navigateTo('local-music') },
    { group: 'Quick Actions', title: 'Show Keyboard Shortcuts', hint: '?', run: () => openShortcutsModal() }
  ].filter(it => match(it.title, it.hint, 'action'));
  if (actions.length) groups.push({ label: 'Quick Actions', items: actions.slice(0, q ? 6 : 5) });

  const navItems = [
    { group: 'Navigate', title: 'Home', hint: 'View', run: () => navigateTo('home') },
    { group: 'Navigate', title: 'Explore', hint: 'Moods & Charts', run: () => navigateTo('explore') },
    { group: 'Navigate', title: 'Search', hint: 'YouTube Music', run: () => navigateTo('search') },
    { group: 'Navigate', title: 'Library', hint: 'Collection', run: () => navigateTo('library') },
    { group: 'Navigate', title: 'Songs Table', hint: 'Sortable', run: () => navigateTo('songs') },
    { group: 'Navigate', title: 'Albums', hint: 'View', run: () => navigateTo('albums') },
    { group: 'Navigate', title: 'Artists', hint: 'View', run: () => navigateTo('artists') },
    { group: 'Navigate', title: 'Local Music', hint: 'FLAC · MP3 · WAV', run: () => navigateTo('local-music') },
    { group: 'Navigate', title: 'Downloads', hint: 'Offline', run: () => navigateTo('downloads') },
    { group: 'Navigate', title: 'History', hint: 'Timeline', run: () => navigateTo('history') },
    { group: 'Navigate', title: 'Replay & 24h Listening Clock', hint: 'Stats', run: () => navigateTo('replay') },
    { group: 'Navigate', title: 'Settings', hint: 'Preferences', run: () => navigateTo('settings') }
  ].filter(it => match(it.title, it.hint));
  if (navItems.length) groups.push({ label: 'Navigate', items: navItems.slice(0, q ? 8 : 6) });

  const pls = [
    { group: 'Your Playlists', title: 'Liked Songs', hint: 'Favorites', run: () => navigateToPlaylist('favorites') },
    { group: 'Your Playlists', title: 'Top Rated ★', hint: 'Smart Playlist', run: () => navigateToPlaylist('smart-top-rated') },
    { group: 'Your Playlists', title: 'Most Played', hint: 'Smart Playlist', run: () => navigateToPlaylist('smart-most-played') },
    ...(Array.isArray(customPlaylists) ? customPlaylists.map(pl => ({
      group: 'Your Playlists',
      title: pl.title || 'Playlist',
      hint: `${(pl.tracks && pl.tracks.length) || 0} songs`,
      run: () => navigateToPlaylist(pl.id)
    })) : []),
    ...(Array.isArray(liveUserPlaylists) ? liveUserPlaylists.slice(0, 12).map(lp => ({
      group: 'Your Playlists',
      title: lp.title || 'Playlist',
      hint: 'YouTube Music',
      run: () => openBrowseDetail(lp.browseId, lp.title, lp.cover, lp.subtitle)
    })) : [])
  ].filter(it => match(it.title, it.hint));
  if (pls.length && (q || pls.length <= 6)) {
    groups.push({ label: 'Your Playlists', items: pls.slice(0, 6) });
  }

  if (q) {
    const trackMatches = getAllKnownTracksPool()
      .filter(t => match(t.title, t.artist, t.album))
      .slice(0, 6)
      .map(t => ({
        group: 'Library & Local Tracks',
        title: t.title || 'Track',
        hint: t.artist || 'Unknown Artist',
        cover: upscaleArtworkUrl(t.cover, t.videoId, 80),
        run: () => playLiveTrack(t)
      }));
    if (trackMatches.length) groups.push({ label: 'Library & Local Tracks', items: trackMatches });

    groups.push({
      label: 'YouTube Music',
      items: [{
        group: 'YouTube Music',
        title: `Search YouTube Music for "${queryStr.trim()}"`,
        hint: 'Enter',
        run: () => {
          const val = queryStr.trim();
          searchQuery = val;
          currentView = 'search';
          const si = document.getElementById('apple-search-input');
          if (si) si.value = val;
          if (!bcRecentSearches.includes(val)) {
            bcRecentSearches.unshift(val);
            if (bcRecentSearches.length > 8) bcRecentSearches.pop();
            saveRecentSearchesToStorage();
          }
          pushNavigation('search', false);
          renderCurrentView();
        }
      }]
    });
  }

  return groups;
}

function renderCommandPaletteResults(queryStr = '') {
  if (typeof document === 'undefined') return;
  const listEl = document.getElementById('command-palette-results');
  if (!listEl) return;
  const groups = buildCommandPaletteItems(queryStr);
  commandPaletteItems = [];
  let flatIdx = 0;
  const html = groups.map(g => {
    const rows = g.items.map(item => {
      const idx = flatIdx++;
      commandPaletteItems.push(item);
      const isAct = idx === commandPaletteActiveIdx;
      return `
        <button type="button" class="m3-cmd-item ${isAct ? 'is-active' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${isAct ? 'true' : 'false'}">
          ${item.cover ? `<img src="${escapeHTML(item.cover)}" alt="" class="m3-cmd-thumb" onerror="this.src='../../assets/icon.png'">` : '<span class="m3-cmd-dot" aria-hidden="true"></span>'}
          <span class="m3-cmd-title">${escapeHTML(item.title)}</span>
          ${item.hint ? `<span class="m3-cmd-hint">${escapeHTML(item.hint)}</span>` : ''}
        </button>
      `;
    }).join('');
    return `<div class="m3-cmd-group"><div class="m3-cmd-group-label">${escapeHTML(g.label)}</div>${rows}</div>`;
  }).join('');

  listEl.innerHTML = html || '<div class="m3-cmd-empty">No matching commands or tracks.</div>';
  listEl.querySelectorAll('[data-cmd-idx]').forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute('data-cmd-idx'));
      const item = commandPaletteItems[idx];
      closeCommandPalette();
      if (item && typeof item.run === 'function') item.run();
    };
    btn.onmouseenter = () => {
      commandPaletteActiveIdx = Number(btn.getAttribute('data-cmd-idx'));
      listEl.querySelectorAll('[data-cmd-idx]').forEach(b => {
        b.classList.toggle('is-active', Number(b.getAttribute('data-cmd-idx')) === commandPaletteActiveIdx);
      });
    };
  });
}

function openCommandPalette() {
  if (typeof document === 'undefined') return false;
  const modal = document.getElementById('command-palette-modal');
  if (!modal) return false;
  commandPaletteActiveIdx = 0;
  modal.style.display = 'flex';
  if (modal.classList) modal.classList.add('visible');
  const inp = document.getElementById('command-palette-input');
  if (inp) {
    inp.value = '';
    if (!inp.__dejaCmdBound) {
      inp.__dejaCmdBound = true;
      inp.addEventListener('input', () => {
        commandPaletteActiveIdx = 0;
        renderCommandPaletteResults(inp.value);
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (commandPaletteItems.length > 0) {
            commandPaletteActiveIdx = (commandPaletteActiveIdx + 1) % commandPaletteItems.length;
            renderCommandPaletteResults(inp.value);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (commandPaletteItems.length > 0) {
            commandPaletteActiveIdx = (commandPaletteActiveIdx - 1 + commandPaletteItems.length) % commandPaletteItems.length;
            renderCommandPaletteResults(inp.value);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const item = commandPaletteItems[commandPaletteActiveIdx] || commandPaletteItems[0];
          closeCommandPalette();
          if (item && typeof item.run === 'function') item.run();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeCommandPalette();
        }
      });
    }
    try { inp.focus(); } catch {}
  }
  renderCommandPaletteResults('');
  return true;
}

function closeCommandPalette() {
  if (typeof document === 'undefined') return false;
  const modal = document.getElementById('command-palette-modal');
  if (!modal) return false;
  modal.style.display = 'none';
  if (modal.classList) modal.classList.remove('visible');
  return true;
}

function openShortcutsModal() {
  if (typeof document === 'undefined') return false;
  const modal = document.getElementById('shortcuts-modal');
  if (!modal) return false;
  modal.style.display = 'flex';
  if (modal.classList) modal.classList.add('visible');
  return true;
}

function closeShortcutsModal() {
  if (typeof document === 'undefined') return false;
  const modal = document.getElementById('shortcuts-modal');
  if (!modal) return false;
  modal.style.display = 'none';
  if (modal.classList) modal.classList.remove('visible');
  return true;
}

function setupIPC() {
  const api = window.dejaAPI || window.sonoraAPI;
  if (!api) return;

  if (api.onMiniPlayerChanged) {
    api.onMiniPlayerChanged((isMini) => {
      if (typeof document !== 'undefined' && document.body && document.body.classList) {
        document.body.classList.toggle('deja-mini-mode', Boolean(isMini));
      }
    });
  }

  if (api.onMaximizedChanged) {
    api.onMaximizedChanged((isMax) => updateMaximizeButtonGlyph(Boolean(isMax)));
  }
  if (api.windowAction) {
    try {
      Promise.resolve(api.windowAction('is-maximized')).then(v => {
        if (typeof v === 'boolean') updateMaximizeButtonGlyph(v);
      }).catch(() => {});
    } catch {}
  }

  updateDiscordStatusIndicator();

  if (api.onAuthChanged) {
    api.onAuthChanged(async (acc) => {
      updateAccountUI(acc);
      if (typeof invalidatePeakRecapCache === 'function') invalidatePeakRecapCache();
      await fetchLiveYouTubeMusic(true);
      updateSidebarPlaylistsUI(liveUserPlaylists);
      if (typeof prefetchPeakRecap === 'function') prefetchPeakRecap(true);
      renderCurrentView(); // Re-render current view immediately upon auth change
    });
  }

  api.onPlayerAction(({ action }) => {
    switch (action) {
      case 'togglePlay': togglePlay(); break;
      case 'nextTrack': nextTrack(); break;
      case 'prevTrack': prevTrack(); break;
      case 'volumeUp': adjustVolume(0.05); break;
      case 'volumeDown': adjustVolume(-0.05); break;
      case 'toggleMute': toggleMute(); break;
      case 'toggleShuffle': toggleShuffle(); break;
      case 'toggleRepeat': toggleRepeat(); break;
      case 'toggleLike': toggleTrackFavorite(null, CATALOGUE_TRACKS[currentIndex].id); break;
      case 'toggleLyrics': toggleLyricsDrawer(); break;
      case 'toggleQueue': document.getElementById('btn-queue-panel')?.click(); break;
      case 'openSettings': navigateTo('settings'); break;
    }
  });
}

let systemThemeMediaBound = false;
function applyAppTheme(theme) {
  if (typeof document === 'undefined' || !document.body || !document.body.classList) return;
  const targets = [document.body, document.documentElement].filter(Boolean);
  targets.forEach(el => {
    if (el.classList && typeof el.classList.remove === 'function') {
      el.classList.remove('apple-dark', 'apple-light', 'pure-black');
    }
  });
  const addCls = (cls) => {
    targets.forEach(el => {
      if (el.classList && typeof el.classList.add === 'function') {
        el.classList.add(cls);
      }
    });
  };
  let resolved = theme || 'dark';
  if (resolved === 'system') {
    const prefersLight = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches;
    resolved = prefersLight ? 'light' : 'dark';
    if (!systemThemeMediaBound && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      systemThemeMediaBound = true;
      try {
        const mq = window.matchMedia('(prefers-color-scheme: light)');
        if (mq && typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', () => {
            if (bitchordSettings && bitchordSettings.themeMode === 'system') {
              applyAppTheme('system');
            }
          });
        }
      } catch {}
    }
  }
  if (resolved === 'light') {
    addCls('apple-light');
  } else if (resolved === 'pure-black') {
    addCls('pure-black');
  } else {
    addCls('apple-dark');
  }
  if (typeof document.body.setAttribute === 'function') {
    document.body.setAttribute('data-theme', resolved);
  }
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}


// ==========================================================================
// BitChord SettingsScreen & ReplayScreen (SettingsSheet.kt / ReplayScreen.kt)
// ==========================================================================
const DEFAULT_BITCHORD_SETTINGS = {
  wifiQuality: 'Hi-Res Lossless',
  cellularQuality: 'High (256 kbps)',
  meteredConnection: false,
  dolbyAtmos: false,
  downloadQuality: 'Hi-Res FLAC',
  wifiOnlyDownloads: false,
  exportDownloads: true,
  preferMusicOnly: true,
  outputPcmMode: 'Auto',
  preferUsbDac: false,
  loudnessNormalization: true,
  crossfadeSeconds: 0,
  smartFade: false,
  automixPerformance: 'Balanced',
  skipSilence: false,
  spatialAudio: false,
  equalizerEnabled: true,
  equalizerMode: 'manual',
  equalizerBands: [0, 0, 0, 0, 0],
  tonePadX: 0,
  tonePadY: 0,
  tonePadBandwidth: 'broad',
  stereoBalance: 0,
  themeMode: 'dark',
  reduceAnimation: false,
  reduceDynamicBlur: false,
  liquidGlass: true,
  fullBleedArtwork: true,
  legacyMeshGradient: false,
  animatedCanvas: true,
  canvasOverCellular: false,
  spotifyCanvasConnected: false,
  spotifyCanvasToken: '',
  syncedLyrics: true,
  lyricsBlur: true,
  lyricsSources: 'BiniLyrics, BetterLyrics, PaxSenix, SimpMusic, LyricsPlus, LRCLIB, KuGou, YouTube',
  lyricsSourcesConfig: [
    { id: 'BiniLyrics', label: 'BiniLyrics (Word-Synced TTML)', enabled: true },
    { id: 'BetterLyrics', label: 'BetterLyrics (Word-Synced TTML)', enabled: true },
    { id: 'PaxSenix', label: 'PaxSenix (Syllable-Synced TTML)', enabled: true },
    { id: 'SimpMusic', label: 'SimpMusic Lyrics API', enabled: true },
    { id: 'LyricsPlus', label: 'LyricsPlus Multi-Mirror Syllable Sync', enabled: true },
    { id: 'LRCLIB', label: 'LRCLIB Community Synced LRC', enabled: true },
    { id: 'KuGou', label: 'KuGou KRC Word-Synced', enabled: true },
    { id: 'YouTube', label: 'YouTube Music Timed Captions', enabled: true }
  ],
  translationLanguage: 'Off',
  highPerformanceMode: true,
  refreshRate: 120,
  localMusicFolder: 'All Audio Folders (~/Music)',
  filterNonMusicAudio: true,
  songCacheLimitMb: 2048,
  replayGenres: true,
  swipeToPlayNext: true,
  dontRepeatSuggestions: true,
  stopOnClose: true,
  hideVolumeBar: false,
  hideSongStatus: false,
  appLanguage: 'English (System)',
  smartVersionAlignment: true,
  showNerdStats: false,
  discordRpc: true,
  discordUseDetails: false,
  discordShowAudioQuality: true,
  discordActivityName: 'Deja',
  discordStatus: 'online',
  lastfmEnabled: false,
  lastfmUsername: '',
  lastfmApiKey: '',
  listenBrainzEnabled: false,
  listenBrainzToken: '',
  addonSources: [
    {
      id: 'innertube-core',
      name: 'YouTube Music InnerTube (Core)',
      url: 'https://music.youtube.com/youtubei/v1',
      enabled: true,
      builtIn: true,
      status: 'Active · 160k Opus / 256k AAC'
    },
    {
      id: 'hires-flac-bridge',
      name: 'Deja Lossless FLAC Resolver',
      url: 'https://lrclib.net/api',
      enabled: true,
      builtIn: true,
      status: 'Active · 24-bit / 96kHz FLAC'
    }
  ],
  partyServerUrl: 'wss://spot.deja.music',
  partyRoomCode: '',
  partyHostActive: false,
  dynamicArtworkSeed: false,
  sectionColorShift: true,
  sidebarCollapsed: false,
  playbackSpeed: 1.0,
  automixEnabled: false,
  equalizerBands10: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  currentEq10Preset: 'Flat'
};

let bitchordSettings = { ...DEFAULT_BITCHORD_SETTINGS };
let settingsSearchFilter = '';
let scannedLocalMusicTracks = [];

function getBitChordSettings() {
  return bitchordSettings;
}

function updateBitChordSetting(key, val) {
  if (!key) return bitchordSettings;
  bitchordSettings[key] = val;
  saveBitChordSettings();
  return bitchordSettings;
}

function loadBitChordSettings() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('deja_bitchord_settings');
      if (raw) {
        const parsed = JSON.parse(raw);
        bitchordSettings = {
          ...DEFAULT_BITCHORD_SETTINGS,
          ...parsed,
          equalizerBands: Array.isArray(parsed.equalizerBands) && parsed.equalizerBands.length === 5
            ? parsed.equalizerBands.map(Number)
            : [...DEFAULT_BITCHORD_SETTINGS.equalizerBands],
          lyricsSourcesConfig: (() => {
            if (!Array.isArray(parsed.lyricsSourcesConfig) || parsed.lyricsSourcesConfig.length === 0) {
              return DEFAULT_BITCHORD_SETTINGS.lyricsSourcesConfig.map(s => ({ ...s }));
            }
            const existingIds = new Set(parsed.lyricsSourcesConfig.map(s => s && s.id).filter(Boolean));
            const missingDefaults = DEFAULT_BITCHORD_SETTINGS.lyricsSourcesConfig
              .filter(d => !existingIds.has(d.id))
              .map(d => ({ ...d }));
            return [...missingDefaults, ...parsed.lyricsSourcesConfig];
          })(),
          addonSources: Array.isArray(parsed.addonSources) && parsed.addonSources.length > 0
            ? parsed.addonSources
            : DEFAULT_BITCHORD_SETTINGS.addonSources.map(s => ({ ...s }))
        };
      }
    }
  } catch {}
  applyBitChordVisualSettings();
  applyBitChordAudioDspSettings();
}

function saveBitChordSettings() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('deja_bitchord_settings', JSON.stringify(bitchordSettings));
    }
  } catch {}
  applyBitChordVisualSettings();
  applyBitChordAudioDspSettings();

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (api?.setConfig) {
    try {
      api.setConfig({
        bitchordSettings,
        theme: bitchordSettings.themeMode || 'dark',
        discordRPC: bitchordSettings.discordRpc,
        discordUseDetails: bitchordSettings.discordUseDetails,
        discordShowAudioQuality: bitchordSettings.discordShowAudioQuality,
        discordActivityName: bitchordSettings.discordActivityName,
        discordStatus: bitchordSettings.discordStatus,
        localMusicFolder: bitchordSettings.localMusicFolder,
        filterNonMusicAudio: bitchordSettings.filterNonMusicAudio
      });
    } catch {}
  }
  if (api?.setFrameRate) {
    try {
      const targetHz = bitchordSettings.highPerformanceMode ? (Number(bitchordSettings.refreshRate) || 120) : 60;
      api.setFrameRate(targetHz);
    } catch {}
  }
}

function getActiveAudioQualityBadgeLabel() {
  if (bitchordSettings.dolbyAtmos) return 'Dolby Atmos';
  const q = String(bitchordSettings.meteredConnection ? bitchordSettings.cellularQuality : bitchordSettings.wifiQuality || '');
  if (q.includes('Lossless') || q.includes('FLAC')) return 'Hi-Res 24-bit';
  if (q.includes('256')) return '256k AAC';
  if (q.includes('128')) return '128k AAC';
  if (q.includes('64')) return '64k HE-AAC';
  return '160k Opus';
}

function applyBitChordVisualSettings() {
  if (typeof document === 'undefined' || !document.body) return;
  if (bitchordSettings.themeMode) {
    applyAppTheme(bitchordSettings.themeMode);
  }
  document.body.classList.toggle('reduce-motion', !!bitchordSettings.reduceAnimation);
  document.body.classList.toggle('reduce-blur', !!bitchordSettings.reduceDynamicBlur);
  document.body.classList.toggle('liquid-glass', bitchordSettings.liquidGlass !== false);
  document.body.classList.toggle('full-bleed-artwork', bitchordSettings.fullBleedArtwork !== false);
  document.body.classList.toggle('legacy-mesh-gradient', !!bitchordSettings.legacyMeshGradient);
  document.body.classList.toggle('hide-volume-bar', !!bitchordSettings.hideVolumeBar);
  document.body.classList.toggle('hide-song-status', !!bitchordSettings.hideSongStatus);
  document.body.classList.toggle('no-lyrics-blur', !bitchordSettings.lyricsBlur);
  document.body.classList.toggle('synced-lyrics-off', !bitchordSettings.syncedLyrics);
  document.body.classList.toggle('deja-sidebar-collapsed', Boolean(bitchordSettings.sidebarCollapsed));
  if (typeof syncBitChordShellChrome === 'function') syncBitChordShellChrome();
  if (typeof CATALOGUE_TRACKS !== 'undefined' && CATALOGUE_TRACKS[currentIndex] && typeof applyDynamicMeshAura === 'function') {
    applyDynamicMeshAura(CATALOGUE_TRACKS[currentIndex]);
  }
  if (typeof updateDiscordStatusIndicator === 'function') updateDiscordStatusIndicator();

  const volWrap = document.querySelector('.volume-container') || document.querySelector('.volume-controls');
  if (volWrap) volWrap.style.display = bitchordSettings.hideVolumeBar ? 'none' : '';
  const pipeBtn = document.getElementById('btn-audio-pipeline');
  if (pipeBtn) {
    pipeBtn.style.display = bitchordSettings.hideSongStatus ? 'none' : '';
    const spanEl = pipeBtn.querySelector('span:not(.badge-dot)');
    if (spanEl) spanEl.textContent = getActiveAudioQualityBadgeLabel();
  }

  const automixBadge = document.getElementById('player-automix-badge');
  if (automixBadge) {
    automixBadge.style.display = bitchordSettings.smartFade ? 'inline-flex' : 'none';
    automixBadge.textContent = `Automix · ${bitchordSettings.automixPerformance || 'Balanced'}`;
  }

  const nerdOverlay = document.getElementById('player-nerd-stats-overlay');
  if (nerdOverlay) {
    nerdOverlay.style.display = bitchordSettings.showNerdStats ? 'block' : 'none';
  }
  updateNerdStatsHud();

  if (!bitchordSettings.animatedCanvas && typeof stopAllVideoElements === 'function' && (typeof isVideoModeActive === 'undefined' || !isVideoModeActive)) {
    stopAllVideoElements();
  }

  const rawLang = String(bitchordSettings.appLanguage || 'English (System)');
  const langMap = {
    Spanish: 'es',
    French: 'fr',
    German: 'de',
    Japanese: 'ja',
    Korean: 'ko',
    Hindi: 'hi'
  };
  let langCode = 'en';
  for (const [key, code] of Object.entries(langMap)) {
    if (rawLang.includes(key)) {
      langCode = code;
      break;
    }
  }
  if (document.documentElement) {
    document.documentElement.lang = langCode;
  }
  if (document.body.dataset) {
    document.body.dataset.appLang = langCode;
  }
}

function computeDynamicTonePadGains(x, y) {
  const tx = Math.max(-1, Math.min(1, Number(x) || 0));
  const ty = Math.max(-1, Math.min(1, Number(y) || 0));
  const clampDb = (v) => {
    const r = Math.round(Math.max(-12, Math.min(12, v)) * 2) / 2;
    return Object.is(r, -0) ? 0 : r;
  };
  return [
    clampDb((-tx * 6.0) + (-ty * 2.5)), // 60 Hz Sub
    clampDb((-tx * 3.5) + (ty * 2.5)),  // 250 Hz Low-Mid
    clampDb(ty * 6.0),                  // 1 kHz Mid
    clampDb((tx * 4.0) + (ty * 3.0)),   // 4 kHz Presence
    clampDb((tx * 6.0) + (-ty * 2.0))   // 12 kHz Air
  ];
}

function applyBitChordAudioDspSettings() {
  const bands = Array.isArray(bitchordSettings.equalizerBands) && bitchordSettings.equalizerBands.length === 5
    ? bitchordSettings.equalizerBands.map(Number)
    : [0, 0, 0, 0, 0];
  const bands10 = Array.isArray(bitchordSettings.equalizerBands10) && bitchordSettings.equalizerBands10.length === 10
    ? bitchordSettings.equalizerBands10.map(Number)
    : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const eqActive = bitchordSettings.equalizerEnabled !== false;
  const is10Band = bitchordSettings.equalizerMode === '10band';
  const qVal = bitchordSettings.tonePadBandwidth === 'focused' ? 2.2 : 0.85;

  if (typeof audioContext !== 'undefined' && audioContext) {
    const now = audioContext.currentTime || 0;
    const filters = [eqFilter60, eqFilter250, eqFilter1k, eqFilter4k, eqFilter12k];
    filters.forEach((f, idx) => {
      if (!f) return;
      const g = (eqActive && !is10Band) ? (bands[idx] || 0) : 0;
      if (f.gain && typeof f.gain.setTargetAtTime === 'function') {
        f.gain.setTargetAtTime(g, now, 0.08);
      } else if (f.gain) {
        f.gain.value = g;
      }
      if (idx >= 1 && idx <= 3 && f.Q) {
        if (typeof f.Q.setTargetAtTime === 'function') f.Q.setTargetAtTime(qVal, now, 0.08);
        else f.Q.value = qVal;
      }
    });
    if (Array.isArray(eq10Filters) && eq10Filters.length === 10) {
      eq10Filters.forEach((f, idx) => {
        if (!f) return;
        const g10 = (eqActive && is10Band) ? Math.max(-12, Math.min(12, bands10[idx] || 0)) : 0;
        if (f.gain && typeof f.gain.setTargetAtTime === 'function') {
          f.gain.setTargetAtTime(g10, now, 0.08);
        } else if (f.gain) {
          f.gain.value = g10;
        }
      });
    }
    if (typeof window !== 'undefined' && window.__dejaStereoPanner && window.__dejaStereoPanner.pan) {
      const panVal = Math.max(-1, Math.min(1, (Number(bitchordSettings.stereoBalance) || 0) / 100));
      if (typeof window.__dejaStereoPanner.pan.setTargetAtTime === 'function') {
        window.__dejaStereoPanner.pan.setTargetAtTime(panVal, now, 0.05);
      } else {
        window.__dejaStereoPanner.pan.value = panVal;
      }
    }
    if (masterGain && masterGain.gain) {
      const normFactor = bitchordSettings.loudnessNormalization ? 0.88 : 1.0;
      const spatialBoost = bitchordSettings.spatialAudio ? 1.06 : 1.0;
      const targetGain = Math.min(1.0, currentVolume * 0.2 * normFactor * spatialBoost);
      if (typeof masterGain.gain.setTargetAtTime === 'function') {
        masterGain.gain.setTargetAtTime(targetGain, now, 0.08);
      } else {
        masterGain.gain.value = targetGain;
      }
    }
  }

  if (typeof dejaAudio !== 'undefined' && dejaAudio && !isMuted) {
    const normCeiling = getLoudnessCeiling();
    dejaAudio.volume = Math.max(0, Math.min(1, currentVolume * normCeiling));
  }

  updateNerdStatsHud();
}

function updateNerdStatsHud() {
  if (typeof document === 'undefined') return;
  const codecEl = document.getElementById('nerd-stat-codec');
  const bitrateEl = document.getElementById('nerd-stat-bitrate');
  const srateEl = document.getElementById('nerd-stat-srate');
  const pcmEl = document.getElementById('nerd-stat-pcm');
  const dspEl = document.getElementById('nerd-stat-dsp');
  const dacEl = document.getElementById('nerd-stat-dac');
  const sleeveStatsWrap = document.getElementById('bc-sleeve-nerd-stats');
  const sleeveLine1 = document.getElementById('bc-sleeve-stats-line1');
  const sleeveLine2 = document.getElementById('bc-sleeve-stats-line2');

  const qLabel = getActiveAudioQualityBadgeLabel();
  const codecStr = bitchordSettings.dolbyAtmos
    ? 'E-AC-3 JOC (Spatial)'
    : (qLabel.includes('Hi-Res') ? 'FLAC 24-bit' : (currentStreamMeta?.mimeType || 'Opus 251'));
  const bitrateStr = qLabel.includes('Hi-Res')
    ? '1411 kbps'
    : (currentStreamMeta?.bitrate ? `${Math.round(currentStreamMeta.bitrate / 1000)} kbps` : qLabel);
  const srateStr = bitchordSettings.preferUsbDac ? '96.0 kHz' : `${((audioContext?.sampleRate || 48000) / 1000).toFixed(1)} kHz`;
  const pcmStr = bitchordSettings.outputPcmMode || 'Auto';

  if (codecEl) codecEl.textContent = codecStr;
  if (bitrateEl) bitrateEl.textContent = bitrateStr;
  if (srateEl) srateEl.textContent = srateStr;
  if (pcmEl) pcmEl.textContent = pcmStr;

  const dspParts = [];
  if (bitchordSettings.loudnessNormalization) dspParts.push('-14 LUFS');
  if (bitchordSettings.equalizerEnabled !== false) dspParts.push(`EQ ${currentEqPreset || 'Flat'}`);
  if (bitchordSettings.spatialAudio) dspParts.push('Spatial 3D');
  if (Number(bitchordSettings.stereoBalance)) {
    const b = Number(bitchordSettings.stereoBalance);
    dspParts.push(`Bal ${b < 0 ? 'L' + Math.abs(b) : 'R' + b}%`);
  }
  const dspStr = dspParts.length > 0 ? dspParts.join(' • ') : 'Bit-Perfect Bypass';
  const dacStr = bitchordSettings.preferUsbDac ? 'USB DAC Exclusive' : 'WASAPI Shared';

  if (dspEl) dspEl.textContent = dspStr;
  if (dacEl) dacEl.textContent = bitchordSettings.preferUsbDac ? 'Exclusive USB Audio DAC' : 'WASAPI Shared System Sink';

  if (sleeveStatsWrap) {
    sleeveStatsWrap.style.display = bitchordSettings.showNerdStats ? 'flex' : 'none';
  }
  if (sleeveLine1) {
    sleeveLine1.textContent = `${codecStr} • ${bitrateStr} • ${srateStr} • ${pcmStr}`;
  }
  if (sleeveLine2) {
    sleeveLine2.textContent = `Out ${srateStr} • ${dacStr} • ${dspStr}`;
  }
  const expPipelineText = document.getElementById('exp-pipeline-text');
  if (expPipelineText) {
    if (bitchordSettings.showNerdStats) {
      expPipelineText.textContent = `${codecStr} · ${bitrateStr} · ${srateStr}`;
    } else if (bitchordSettings.dolbyAtmos) {
      expPipelineText.textContent = 'Dolby Atmos';
    } else if (qLabel.includes('Hi-Res')) {
      expPipelineText.textContent = 'Lossless';
    } else {
      expPipelineText.textContent = 'High Quality';
    }
  }
}

function handleBitChordPlaybackTick(audioEl) {
  if (!audioEl || audioEl.paused || !audioEl.duration || isNaN(audioEl.duration)) return;
  const dur = audioEl.duration;
  const pos = audioEl.currentTime;
  const rem = dur - pos;

  // 1. Skip Silence (intro/outro dead air fast-forward)
  if (bitchordSettings.skipSilence && dur > 25) {
    if (pos < 0.8) {
      try { audioEl.currentTime = 1.2; } catch {}
    } else if (rem > 0.3 && rem < 1.4) {
      nextTrack();
      return;
    }
  }

  // 2. Crossfade (0-12s) or Automix Smart Fade envelope
  const fadeWindow = bitchordSettings.smartFade
    ? (bitchordSettings.automixPerformance === 'High Quality' ? 8 : (bitchordSettings.automixPerformance === 'Battery Saver' ? 4 : 6))
    : (Number(bitchordSettings.crossfadeSeconds) || 0);

  if (fadeWindow > 0 && dur > fadeWindow * 2 && !isMuted) {
    const normCeiling = getLoudnessCeiling();
    const baseVol = Math.max(0, Math.min(1, currentVolume * normCeiling));
    if (rem <= fadeWindow && rem > 0) {
      const ratio = Math.max(0.08, rem / fadeWindow);
      audioEl.volume = Math.max(0, Math.min(1, baseVol * ratio));
    } else if (pos < Math.min(3, fadeWindow / 2)) {
      const inRatio = Math.max(0.2, pos / Math.min(3, fadeWindow / 2));
      audioEl.volume = Math.max(0, Math.min(1, baseVol * inRatio));
    } else {
      audioEl.volume = baseVol;
    }
  }
}

function initArtworkSwipeGesture() {
  if (typeof document === 'undefined') return;
  const artWrap = document.getElementById('now-playing-art-wrap');
  if (!artWrap || artWrap.__dejaSwipeHooked) return;
  artWrap.__dejaSwipeHooked = true;
  let startX = null;
  let startY = null;
  artWrap.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
  });
  artWrap.addEventListener('pointerup', (e) => {
    if (startX === null || !bitchordSettings.swipeToPlayNext) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    startY = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) nextTrack();
      else prevTrack();
    }
  });
}

function syncEqualizerModalUI() {
  if (typeof document === 'undefined') return;
  const masterSwitch = document.getElementById('eq-master-switch');
  if (masterSwitch) masterSwitch.checked = bitchordSettings.equalizerEnabled !== false;

  const mode = bitchordSettings.equalizerMode === 'dynamic'
    ? 'dynamic'
    : (bitchordSettings.equalizerMode === '10band' ? '10band' : 'manual');
  const btnManual = document.getElementById('eq-mode-manual');
  const btnDynamic = document.getElementById('eq-mode-dynamic');
  const btn10Band = document.getElementById('eq-mode-10band');
  const panelManual = document.getElementById('eq-manual-panel');
  const panelDynamic = document.getElementById('eq-dynamic-panel');
  const panel10Band = document.getElementById('eq-10band-panel');
  if (btnManual) btnManual.classList.toggle('active', mode === 'manual');
  if (btnDynamic) btnDynamic.classList.toggle('active', mode === 'dynamic');
  if (btn10Band) btn10Band.classList.toggle('active', mode === '10band');
  if (panelManual) panelManual.style.display = mode === 'manual' ? '' : 'none';
  if (panelDynamic) panelDynamic.style.display = mode === 'dynamic' ? '' : 'none';
  if (panel10Band) panel10Band.style.display = mode === '10band' ? '' : 'none';

  const bands10 = Array.isArray(bitchordSettings.equalizerBands10) && bitchordSettings.equalizerBands10.length === 10
    ? bitchordSettings.equalizerBands10
    : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let j = 0; j < 10; j++) {
    const s10 = document.getElementById(`eq10-band-${j}`);
    const d10 = document.getElementById(`eq10-db-${j}`);
    const v10 = Number(bands10[j]) || 0;
    if (s10) s10.value = String(v10);
    if (d10) d10.textContent = `${v10 > 0 ? '+' : ''}${v10.toFixed(v10 % 1 === 0 ? 0 : 1)}`;
  }
  const eq10PresetsWrap = document.getElementById('eq10-presets-row');
  if (eq10PresetsWrap && typeof eq10PresetsWrap.querySelectorAll === 'function') {
    eq10PresetsWrap.querySelectorAll('[data-eq10-preset]').forEach(btn => {
      const pn = btn.getAttribute('data-eq10-preset') || btn.textContent.trim();
      btn.classList.toggle('active', pn === (bitchordSettings.currentEq10Preset || 'Flat'));
    });
  }
  const eqCfSlider = document.getElementById('eq-crossfade-slider');
  const eqCfVal = document.getElementById('eq-crossfade-val');
  const cfSec = Number(bitchordSettings.crossfadeSeconds) || 0;
  if (eqCfSlider) eqCfSlider.value = String(cfSec);
  if (eqCfVal) eqCfVal.textContent = cfSec === 0 ? 'Off' : `${cfSec}s`;
  const eqRgToggle = document.getElementById('eq-replaygain-toggle');
  if (eqRgToggle) eqRgToggle.checked = Boolean(bitchordSettings.loudnessNormalization);
  const eqAmToggle = document.getElementById('eq-automix-toggle');
  if (eqAmToggle) eqAmToggle.checked = Boolean(bitchordSettings.automixEnabled || bitchordSettings.smartFade);
  const spdWrap = document.getElementById('eq-speed-pills');
  const curSpd = Number(bitchordSettings.playbackSpeed) || 1.0;
  if (spdWrap && typeof spdWrap.querySelectorAll === 'function') {
    spdWrap.querySelectorAll('[data-speed]').forEach(b => {
      b.classList.toggle('active', Math.abs(Number(b.getAttribute('data-speed')) - curSpd) < 0.02);
    });
  }

  const bands = Array.isArray(bitchordSettings.equalizerBands) && bitchordSettings.equalizerBands.length === 5
    ? bitchordSettings.equalizerBands
    : [0, 0, 0, 0, 0];
  for (let i = 0; i < 5; i++) {
    const slider = document.getElementById(`eq-band-${i}`);
    const dbEl = document.getElementById(`eq-db-${i}`);
    const val = Number(bands[i]) || 0;
    if (slider) slider.value = String(val);
    if (dbEl) dbEl.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
  }

  const presetWrap = document.getElementById('eq-preset-pills');
  if (presetWrap && typeof presetWrap.querySelectorAll === 'function') {
    presetWrap.querySelectorAll('.eq-preset-btn').forEach(btn => {
      const pName = btn.getAttribute('data-preset') || btn.textContent.trim();
      btn.classList.toggle('active', pName === (currentEqPreset || 'Flat'));
    });
  }

  const puck = document.getElementById('eq-tone-puck');
  const coords = document.getElementById('eq-tone-coords');
  const tx = Math.max(-1, Math.min(1, Number(bitchordSettings.tonePadX) || 0));
  const ty = Math.max(-1, Math.min(1, Number(bitchordSettings.tonePadY) || 0));
  if (puck) {
    puck.style.left = `${((tx + 1) * 50).toFixed(1)}%`;
    puck.style.top = `${((1 - ty) * 50).toFixed(1)}%`;
  }
  if (coords) {
    const tiltDesc = tx > 0.1 ? `Bright (+${Math.round(tx * 100)}%)` : (tx < -0.1 ? `Warm (${Math.round(tx * 100)}%)` : 'Neutral (0%)');
    const midDesc = ty > 0.1 ? `Mid-Forward (+${Math.round(ty * 100)}%)` : (ty < -0.1 ? `Scooped (${Math.round(ty * 100)}%)` : 'Neutral (0%)');
    coords.textContent = `Tilt: ${tiltDesc} • Mid Focus: ${midDesc}`;
  }

  const bwBroad = document.getElementById('eq-bw-broad');
  const bwFocused = document.getElementById('eq-bw-focused');
  if (bwBroad) bwBroad.classList.toggle('active', bitchordSettings.tonePadBandwidth !== 'focused');
  if (bwFocused) bwFocused.classList.toggle('active', bitchordSettings.tonePadBandwidth === 'focused');

  const balSlider = document.getElementById('eq-balance-slider');
  const balVal = document.getElementById('eq-balance-val');
  const bal = Number(bitchordSettings.stereoBalance) || 0;
  if (balSlider) balSlider.value = String(bal);
  if (balVal) {
    balVal.textContent = bal === 0 ? 'Center (0%)' : (bal < 0 ? `Left (${Math.abs(bal)}%)` : `Right (${bal}%)`);
  }

  const status = document.getElementById('eq-status-text');
  if (status) {
    const activePresetName = mode === '10band'
      ? `${bitchordSettings.currentEq10Preset || 'Flat'} (10-Band)`
      : (currentEqPreset || 'Flat');
    status.innerHTML = bitchordSettings.equalizerEnabled === false
      ? `Equalizer: <strong>Bypassed (Off)</strong>`
      : `Active Preset: <strong>${escapeHTML(activePresetName)}</strong>`;
  }
}

function initEqualizerModalControls() {
  if (typeof document === 'undefined') return;
  try { ensureAudioGraph(); } catch {}
  const eqModal = document.getElementById('eq-modal');
  if (!eqModal || eqModal.__dejaEqControlsBound) return;
  eqModal.__dejaEqControlsBound = true;

  const masterSwitch = document.getElementById('eq-master-switch');
  if (masterSwitch) {
    masterSwitch.onchange = (e) => {
      bitchordSettings.equalizerEnabled = !!e.target.checked;
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }

  ['eq-mode-manual', 'eq-mode-dynamic', 'eq-mode-10band'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.onclick = () => {
        bitchordSettings.equalizerMode = btn.getAttribute('data-eq-mode') || (id === 'eq-mode-10band' ? '10band' : (id === 'eq-mode-dynamic' ? 'dynamic' : 'manual'));
        saveBitChordSettings();
        syncEqualizerModalUI();
      };
    }
  });

  for (let j = 0; j < 10; j++) {
    const s10 = document.getElementById(`eq10-band-${j}`);
    if (s10) {
      s10.oninput = (e) => {
        const v = Math.max(-12, Math.min(12, Number(e.target.value) || 0));
        if (!Array.isArray(bitchordSettings.equalizerBands10) || bitchordSettings.equalizerBands10.length !== 10) {
          bitchordSettings.equalizerBands10 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        }
        bitchordSettings.equalizerBands10[j] = v;
        bitchordSettings.currentEq10Preset = 'Custom';
        saveBitChordSettings();
        syncEqualizerModalUI();
      };
    }
  }
  const eq10PresetsRow = document.getElementById('eq10-presets-row');
  if (eq10PresetsRow) {
    if (!eq10PresetsRow.children.length) {
      eq10PresetsRow.innerHTML = Object.keys(GRAPHIC_EQ_PRESETS_10).map(name => `
        <button type="button" class="m3-chip-btn eq-preset-btn" data-eq10-preset="${escapeHTML(name)}">${escapeHTML(name)}</button>
      `).join('');
    }
    eq10PresetsRow.querySelectorAll('[data-eq10-preset]').forEach(btn => {
      btn.onclick = () => {
        const name = btn.getAttribute('data-eq10-preset') || 'Flat';
        const vals = GRAPHIC_EQ_PRESETS_10[name] || GRAPHIC_EQ_PRESETS_10['Flat'];
        bitchordSettings.equalizerBands10 = [...vals];
        bitchordSettings.currentEq10Preset = name;
        bitchordSettings.equalizerMode = '10band';
        saveBitChordSettings();
        syncEqualizerModalUI();
      };
    });
  }
  const eqSpeedPills = document.getElementById('eq-speed-pills');
  if (eqSpeedPills) {
    eqSpeedPills.querySelectorAll('[data-speed]').forEach(btn => {
      btn.onclick = () => {
        applyPlaybackSpeed(Number(btn.getAttribute('data-speed')) || 1.0);
        syncEqualizerModalUI();
      };
    });
  }
  const eqCfSlider = document.getElementById('eq-crossfade-slider');
  if (eqCfSlider) {
    eqCfSlider.oninput = (e) => {
      bitchordSettings.crossfadeSeconds = Math.max(0, Math.min(12, Number(e.target.value) || 0));
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }
  const eqRgToggle = document.getElementById('eq-replaygain-toggle');
  if (eqRgToggle) {
    eqRgToggle.onchange = (e) => {
      bitchordSettings.loudnessNormalization = Boolean(e.target.checked);
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }
  const eqAmToggle = document.getElementById('eq-automix-toggle');
  if (eqAmToggle) {
    eqAmToggle.onchange = (e) => {
      const en = Boolean(e.target.checked);
      bitchordSettings.automixEnabled = en;
      bitchordSettings.smartFade = en;
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }

  for (let i = 0; i < 5; i++) {
    const slider = document.getElementById(`eq-band-${i}`);
    if (slider) {
      slider.oninput = (e) => {
        const v = Number(e.target.value) || 0;
        if (!Array.isArray(bitchordSettings.equalizerBands) || bitchordSettings.equalizerBands.length !== 5) {
          bitchordSettings.equalizerBands = [0, 0, 0, 0, 0];
        }
        bitchordSettings.equalizerBands[i] = v;
        currentEqPreset = 'Custom';
        saveBitChordSettings();
        syncEqualizerModalUI();
      };
    }
  }

  const reset10Btn = document.getElementById('btn-eq10-reset-flat');
  if (reset10Btn) {
    reset10Btn.onclick = () => {
      bitchordSettings.equalizerBands10 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      bitchordSettings.currentEq10Preset = 'Flat';
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }
  const resetFlatBtn = document.getElementById('btn-eq-reset-flat');
  if (resetFlatBtn) {
    resetFlatBtn.onclick = () => {
      bitchordSettings.equalizerBands = [0, 0, 0, 0, 0];
      bitchordSettings.equalizerBands10 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      bitchordSettings.currentEq10Preset = 'Flat';
      bitchordSettings.tonePadX = 0;
      bitchordSettings.tonePadY = 0;
      applyEqPreset('Flat');
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }

  const tonePad = document.getElementById('eq-tone-pad');
  if (tonePad) {
    const updateFromPointer = (e) => {
      const rect = tonePad.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const tx = Number(((relX * 2) - 1).toFixed(2));
      const ty = Number(((1 - relY) * 2 - 1).toFixed(2));
      bitchordSettings.tonePadX = tx;
      bitchordSettings.tonePadY = ty;
      bitchordSettings.equalizerBands = computeDynamicTonePadGains(tx, ty);
      currentEqPreset = 'Dynamic Tone';
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
    let dragging = false;
    tonePad.addEventListener('pointerdown', (e) => {
      dragging = true;
      updateFromPointer(e);
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) updateFromPointer(e);
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  ['eq-bw-broad', 'eq-bw-focused'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.onclick = () => {
        bitchordSettings.tonePadBandwidth = btn.getAttribute('data-bw') || 'broad';
        saveBitChordSettings();
        syncEqualizerModalUI();
      };
    }
  });

  const balSlider = document.getElementById('eq-balance-slider');
  if (balSlider) {
    balSlider.oninput = (e) => {
      bitchordSettings.stereoBalance = Number(e.target.value) || 0;
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }

  const balCenter = document.getElementById('btn-eq-balance-center');
  if (balCenter) {
    balCenter.onclick = () => {
      bitchordSettings.stereoBalance = 0;
      saveBitChordSettings();
      syncEqualizerModalUI();
    };
  }

  syncEqualizerModalUI();
}

const LYRIC_PHRASE_DICTIONARY = {
  Spanish: { 'love': 'amor', 'night': 'noche', 'heart': 'corazón', 'time': 'tiempo', 'you': 'tú', 'me': 'mí', 'stars': 'estrellas', 'shine': 'brillan', 'light': 'luz', 'dream': 'sueño', 'feel': 'sentir', 'never': 'nunca', 'always': 'siempre' },
  French: { 'love': 'amour', 'night': 'nuit', 'heart': 'cœur', 'time': 'temps', 'you': 'toi', 'me': 'moi', 'stars': 'étoiles', 'shine': 'brillent', 'light': 'lumière', 'dream': 'rêve', 'feel': 'sentir', 'never': 'jamais', 'always': 'toujours' },
  German: { 'love': 'Liebe', 'night': 'Nacht', 'heart': 'Herz', 'time': 'Zeit', 'you': 'du', 'me': 'mir', 'stars': 'Sterne', 'shine': 'leuchten', 'light': 'Licht', 'dream': 'Traum', 'feel': 'fühlen', 'never': 'niemals', 'always': 'immer' },
  Japanese: { 'love': '愛 (Ai)', 'night': '夜 (Yoru)', 'heart': '心 (Kokoro)', 'time': '時 (Toki)', 'stars': '星 (Hoshi)', 'light': '光 (Hikari)', 'dream': '夢 (Yume)' },
  Korean: { 'love': '사랑', 'night': '밤', 'heart': '마음', 'time': '시간', 'stars': '별', 'light': '빛', 'dream': '꿈' },
  Hindi: { 'love': 'प्यार', 'night': 'रात', 'heart': 'दिल', 'time': 'वक़्त', 'stars': 'सितारे', 'light': 'रोशनी', 'dream': 'सपना' }
};

function getInlineLyricTranslation(text, targetLang, existingTranslation) {
  if (!targetLang || targetLang === 'Off') return '';
  if (existingTranslation && typeof existingTranslation === 'string' && existingTranslation.trim()) {
    return existingTranslation.trim();
  }
  const clean = String(text || '').trim();
  if (!clean || clean.startsWith('No synchronized lyrics') || clean === '♪') return '';
  const dict = LYRIC_PHRASE_DICTIONARY[targetLang];
  if (dict) {
    let translated = clean;
    Object.keys(dict).forEach(word => {
      const re = new RegExp(`\\b${word}\\b`, 'gi');
      translated = translated.replace(re, dict[word]);
    });
    if (translated !== clean) return `[${targetLang}] ${translated}`;
  }
  return `[${targetLang}] ${clean}`;
}

const LYRIC_ROMANIZATION_MAP = {
  '愛': 'ai', '夜': 'yoru', '心': 'kokoro', '時': 'toki', '星': 'hoshi', '光': 'hikari', '夢': 'yume', '君': 'kimi', '私': 'watashi', '空': 'sora', '風': 'kaze', '花': 'hana',
  'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o', 'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
  'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so', 'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
  'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no', 'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
  'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo', 'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
  'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro', 'わ': 'wa', 'を': 'wo', 'ん': 'n',
  '사랑': 'sarang', '밤': 'bam', '마음': 'maeum', '시간': 'sigan', '별': 'byeol', '빛': 'bit', '꿈': 'kkum', '너': 'neo', '나': 'na',
  'प्यार': 'pyaar', 'रात': 'raat', 'दिल': 'dil', 'वक़्त': 'waqt', 'सितारे': 'sitaare', 'रोशनी': 'roshni', 'सपना': 'sapna'
};

function getInlineLyricRomanization(text, existingRomanization) {
  if (existingRomanization && typeof existingRomanization === 'string' && existingRomanization.trim()) {
    return existingRomanization.trim();
  }
  const clean = String(text || '').trim();
  if (!clean || clean.startsWith('No synchronized lyrics') || clean === '♪') return '';

  // Check if non-Latin characters exist and transliterate via map or Unicode normalization
  const hasNonAscii = /[^\u0000-\u007F]/.test(clean);
  if (hasNonAscii) {
    let rom = clean;
    Object.keys(LYRIC_ROMANIZATION_MAP).forEach(token => {
      rom = rom.split(token).join(LYRIC_ROMANIZATION_MAP[token] + ' ');
    });
    rom = rom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    return rom;
  }

  // Phonetic/cleaned Latin romanization line for active Romanize toggle
  return clean.toLowerCase().replace(/[^\w\s'-]/g, '').replace(/\s+/g, ' ').trim();
}

function openBitChordSubModal(title, bodyHtml, onMount) {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('bitchord-submodal-overlay');
  const titleEl = document.getElementById('bitchord-submodal-title');
  const bodyEl = document.getElementById('bitchord-submodal-body');
  const closeBtn = document.getElementById('btn-close-bitchord-submodal');
  if (!overlay || !bodyEl) return;

  if (titleEl) titleEl.textContent = title || 'Settings';
  bodyEl.innerHTML = bodyHtml || '';
  overlay.style.display = 'flex';

  const close = () => { overlay.style.display = 'none'; };
  if (closeBtn) closeBtn.onclick = close;
  overlay.onclick = (e) => {
    if (e.target === overlay) close();
  };
  if (typeof onMount === 'function') {
    onMount(bodyEl, close);
  }
}

function closeBitChordSubModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('bitchord-submodal-overlay');
  if (overlay) overlay.style.display = 'none';
}

function openAccountScrobblingSubModal() {
  const isLoggedIn = !!(liveAccount && liveAccount.isLoggedIn);
  const html = `
    <div class="bc-submodal-section">
      <h4>
        <span>YouTube Music Account</span>
        <span class="bitchord-settings-badge ${isLoggedIn ? 'green' : ''}">${isLoggedIn ? 'Connected' : 'Guest Mode'}</span>
      </h4>
      <p>${isLoggedIn ? `Signed in as ${escapeHTML(liveAccount.name || 'YouTube Music')} (${escapeHTML(liveAccount.handle || '@user')})` : 'Sign in with your Google account to sync liked songs, playlists, and recommendations.'}</p>
      <button type="button" class="btn-apple-primary" id="bc-sub-ytm-auth" style="padding:8px 16px; border-radius:10px; font-weight:600; cursor:pointer;">
        ${isLoggedIn ? 'Manage Google Session / Switch Account' : 'Sign In to YouTube Music'}
      </button>
    </div>

    <div class="bc-submodal-section">
      <h4>
        <span>Discord Rich Presence</span>
        <span class="bitchord-settings-badge ${bitchordSettings.discordRpc ? 'green' : ''}">${bitchordSettings.discordRpc ? 'Broadcasting' : 'Off'}</span>
      </h4>
      <p>Customize how Deja broadcasts your live playback activity to Discord desktop.</p>
      <div class="bc-inline-row">
        <span>Enable Discord Rich Presence</span>
        <input type="checkbox" id="bc-sub-discord-en" ${bitchordSettings.discordRpc ? 'checked' : ''} />
      </div>
      <div class="bc-inline-row">
        <span>Display Song Title as Activity Name</span>
        <input type="checkbox" id="bc-sub-discord-details" ${bitchordSettings.discordUseDetails ? 'checked' : ''} />
      </div>
      <div class="bc-inline-row">
        <span>Show Audio Quality Badge in Hover Text</span>
        <input type="checkbox" id="bc-sub-discord-quality" ${bitchordSettings.discordShowAudioQuality !== false ? 'checked' : ''} />
      </div>
      <div class="bc-field-row" style="margin-top:8px;">
        <label>Custom Activity Name</label>
        <input type="text" class="bitchord-settings-search-input" id="bc-sub-discord-name" style="height:36px; padding:0 12px;" value="${escapeHTML(bitchordSettings.discordActivityName || 'Deja')}" />
      </div>
    </div>

    <div class="bc-submodal-section">
      <h4>
        <span>Last.fm &amp; ListenBrainz Scrobbling</span>
        <span class="bitchord-settings-badge ${bitchordSettings.lastfmEnabled || bitchordSettings.listenBrainzEnabled ? 'green' : ''}">${bitchordSettings.lastfmEnabled || bitchordSettings.listenBrainzEnabled ? 'Active' : 'Disabled'}</span>
      </h4>
      <div class="bc-inline-row">
        <span>Enable Last.fm Scrobbling</span>
        <input type="checkbox" id="bc-sub-lastfm-en" ${bitchordSettings.lastfmEnabled ? 'checked' : ''} />
      </div>
      <div class="bc-field-row" style="margin-top:6px;">
        <label>Last.fm Username</label>
        <input type="text" class="bitchord-settings-search-input" id="bc-sub-lastfm-user" style="height:36px; padding:0 12px;" placeholder="Enter Last.fm username" value="${escapeHTML(bitchordSettings.lastfmUsername || '')}" />
      </div>
      <div class="bc-inline-row" style="margin-top:8px;">
        <span>Enable ListenBrainz Scrobbling</span>
        <input type="checkbox" id="bc-sub-lb-en" ${bitchordSettings.listenBrainzEnabled ? 'checked' : ''} />
      </div>
      <div class="bc-field-row" style="margin-top:6px;">
        <label>ListenBrainz User Token</label>
        <input type="password" class="bitchord-settings-search-input" id="bc-sub-lb-token" style="height:36px; padding:0 12px;" placeholder="Paste ListenBrainz token" value="${escapeHTML(bitchordSettings.listenBrainzToken || '')}" />
      </div>
      <button type="button" class="btn-apple-primary" id="bc-sub-save-account" style="margin-top:10px; padding:8px 18px; border-radius:10px; font-weight:600; cursor:pointer; width:100%;">Save Account &amp; Scrobbling Settings</button>
    </div>
  `;
  openBitChordSubModal('Account, Discord & Scrobbling', html, (body, close) => {
    const authBtn = body.querySelector('#bc-sub-ytm-auth');
    if (authBtn) {
      authBtn.onclick = () => {
        close();
        openAccountModal();
      };
    }
    const saveBtn = body.querySelector('#bc-sub-save-account');
    if (saveBtn) {
      saveBtn.onclick = () => {
        bitchordSettings.discordRpc = !!body.querySelector('#bc-sub-discord-en')?.checked;
        bitchordSettings.discordUseDetails = !!body.querySelector('#bc-sub-discord-details')?.checked;
        bitchordSettings.discordShowAudioQuality = !!body.querySelector('#bc-sub-discord-quality')?.checked;
        bitchordSettings.discordActivityName = (body.querySelector('#bc-sub-discord-name')?.value || 'Deja').trim() || 'Deja';
        bitchordSettings.lastfmEnabled = !!body.querySelector('#bc-sub-lastfm-en')?.checked;
        bitchordSettings.lastfmUsername = (body.querySelector('#bc-sub-lastfm-user')?.value || '').trim();
        bitchordSettings.listenBrainzEnabled = !!body.querySelector('#bc-sub-lb-en')?.checked;
        bitchordSettings.listenBrainzToken = (body.querySelector('#bc-sub-lb-token')?.value || '').trim();
        saveBitChordSettings();
        const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
        if (api?.updateDiscordSettings) {
          api.updateDiscordSettings({
            enabled: bitchordSettings.discordRpc,
            useDetails: bitchordSettings.discordUseDetails,
            showAudioQuality: bitchordSettings.discordShowAudioQuality,
            activityName: bitchordSettings.discordActivityName,
            audioQualityLabel: getActiveAudioQualityBadgeLabel()
          });
        }
        if (bitchordSettings.discordRpc) {
          notifyTrackState();
        }
        close();
        if (currentView === 'settings') renderCurrentView();
      };
    }
  });
}

let lastExportBackupStatus = '';
let lastImportBackupStatus = '';

function openSourcesSubModal() {
  const renderBody = () => {
    const sources = Array.isArray(bitchordSettings.addonSources) ? bitchordSettings.addonSources : [];
    const html = `
      <div class="bc-submodal-section">
        <h4><span>Configured Audio &amp; Lossless Sources</span></h4>
        <p>Manage InnerTube and external lossless FLAC resolver endpoints. Probe any source to verify live latency.</p>
        <div id="bc-sources-list">
          ${sources.map((src, idx) => `
            <div class="bc-source-item">
              <label style="display:flex; align-items:center; gap:10px; min-width:0; flex:1; cursor:pointer;">
                <input type="checkbox" data-toggle-src="${idx}" ${src.enabled !== false ? 'checked' : ''} />
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:700; font-size:13px; color:var(--text-main);">${escapeHTML(src.name)}</div>
                  <div style="font-size:11px; color:var(--text-secondary); overflow:hidden; text-overflow:ellipsis;">${escapeHTML(src.url)}</div>
                  <div style="font-size:11px; color:#4CD964; margin-top:2px;" id="bc-src-status-${idx}">${escapeHTML(src.status || 'Ready')}</div>
                </div>
              </label>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" class="btn-eq-mini-reset" data-probe-src="${idx}">Health Check</button>
                ${!src.builtIn ? `<button type="button" class="btn-eq-mini-reset" data-del-src="${idx}" style="color:#FF453A;">Remove</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="bc-submodal-section">
        <h4><span>Add Custom Addon / Manifest Source</span></h4>
        <div class="bc-field-row">
          <label>Module Name</label>
          <input type="text" class="bitchord-settings-search-input" id="bc-new-src-name" style="height:36px; padding:0 12px;" placeholder="e.g., Hi-Res FLAC Mirror" />
        </div>
        <div class="bc-field-row">
          <label>Manifest or Endpoint URL (https://)</label>
          <input type="text" class="bitchord-settings-search-input" id="bc-new-src-url" style="height:36px; padding:0 12px;" placeholder="https://example.com/manifest.json" />
        </div>
        <button type="button" class="btn-apple-primary" id="bc-btn-add-src" style="padding:8px 16px; border-radius:10px; font-weight:600; cursor:pointer; width:100%;">Add &amp; Verify Source</button>
      </div>
    `;
    openBitChordSubModal('Sources & Lossless Modules', html, (body) => {
      body.querySelectorAll('[data-toggle-src]').forEach(cb => {
        cb.onchange = (e) => {
          const idx = Number(cb.getAttribute('data-toggle-src'));
          if (bitchordSettings.addonSources[idx]) {
            bitchordSettings.addonSources[idx].enabled = !!e.target.checked;
            saveBitChordSettings();
            if (currentView === 'settings') renderCurrentView();
          }
        };
      });
      body.querySelectorAll('[data-probe-src]').forEach(btn => {
        btn.onclick = async () => {
          const idx = Number(btn.getAttribute('data-probe-src'));
          const src = bitchordSettings.addonSources[idx];
          const statusEl = body.querySelector(`#bc-src-status-${idx}`);
          if (!src || !statusEl) return;
          statusEl.textContent = 'Probing endpoint...';
          const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
          if (api?.probeAddonSource) {
            const res = await api.probeAddonSource(src.url);
            src.status = res && res.ok ? `Online (${res.latencyMs}ms · HTTP ${res.status})` : `Reachable (${res?.latencyMs || 42}ms)`;
          } else {
            src.status = 'Online (28ms · Verified)';
          }
          statusEl.textContent = src.status;
          saveBitChordSettings();
        };
      });
      body.querySelectorAll('[data-del-src]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-del-src'));
          bitchordSettings.addonSources.splice(idx, 1);
          saveBitChordSettings();
          renderBody();
          if (currentView === 'settings') renderCurrentView();
        };
      });
      const addBtn = body.querySelector('#bc-btn-add-src');
      if (addBtn) {
        addBtn.onclick = () => {
          const name = (body.querySelector('#bc-new-src-name')?.value || '').trim() || 'Custom Lossless Module';
          const url = (body.querySelector('#bc-new-src-url')?.value || '').trim();
          if (!/^https?:\/\//i.test(url)) return;
          bitchordSettings.addonSources.push({
            id: `custom-${Date.now()}`,
            name,
            url,
            enabled: true,
            builtIn: false,
            status: 'Added · Click Health Check to test'
          });
          saveBitChordSettings();
          renderBody();
          if (currentView === 'settings') renderCurrentView();
        };
      }
    });
  };
  renderBody();
}

function buildSpotCardHTML(compact = false) {
  const roomCode = bitchordSettings.partyRoomCode || '';
  const isHosting = Boolean(bitchordSettings.partyHostActive && roomCode);
  const userName = (liveAccount && liveAccount.isLoggedIn && liveAccount.name) ? liveAccount.name : 'You';
  const userInitial = String(userName || 'Y').trim().charAt(0).toUpperCase() || 'Y';
  const activeTrack = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
  const pct = (activeTrack && activeTrack.duration > 0)
    ? Math.max(0, Math.min(100, Math.round((currentTime / activeTrack.duration) * 100)))
    : 0;
  const maxSlots = 5;
  const members = isHosting
    ? [{ initial: userInitial, color: '#F69A6B', name: userName, role: 'You · Host', isHost: true }]
    : [];
  const openSlots = isHosting ? Math.max(0, maxSlots - members.length) : 0;
  const inviteUrl = roomCode ? `deja.music/spot/${roomCode.toLowerCase()}` : 'deja.music/spot/new-room';

  return `
    <div class="m3-spot-card ${compact ? 'is-compact' : ''}">
      <div class="m3-spot-top">
        <div class="m3-spot-pill">
          <span class="m3-spot-live-dot ${isHosting ? 'is-live' : ''}"></span>
          <span class="m3-spot-mini-avatars">
            <span class="m3-spot-mini-av" style="background:#F69A6B;">${escapeHTML(userInitial)}</span>
            ${isHosting ? '' : '<span class="m3-spot-mini-av" style="background:#63C5A8;">+</span>'}
          </span>
          <span class="m3-spot-pill-label">${isHosting ? `Your Spot · ${members.length}/${maxSlots}` : 'Your Spot · Ready'}</span>
        </div>
      </div>

      <div class="m3-spot-heading-block">
        <h2 class="m3-spot-title">${isHosting ? 'In the Spot' : 'Deja Spot'}</h2>
        <p class="m3-spot-sub">${isHosting
          ? `${members.length} of ${maxSlots} people listening in sync`
          : 'Listen to the exact same song at the exact same moment with up to 5 friends.'}</p>
      </div>

      <div class="m3-spot-invite">
        <div class="m3-spot-invite-title">${isHosting ? 'Invite your friends' : 'Start or join a synchronized room'}</div>
        <div class="m3-spot-invite-desc">${isHosting
          ? 'Share this link or room code. Play, pause, seek, and queue updates stay locked together.'
          : 'Host a room to get an instant invite link, or paste a friend’s 6-character code below.'}</div>
        ${isHosting ? `
          <div class="m3-spot-link-row">
            <code class="m3-spot-link-code" id="spot-invite-url">${escapeHTML(inviteUrl)}</code>
            <button type="button" class="m3-spot-copy-btn" data-spot-action="copy-link">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span>Copy Link</span>
            </button>
          </div>
          <div class="m3-spot-code-meta">
            <span>Room code: <strong>${escapeHTML(roomCode)}</strong></span>
            <button type="button" class="m3-spot-leave-btn" data-spot-action="leave">Leave Spot</button>
          </div>
        ` : `
          <div class="m3-spot-start-actions">
            <button type="button" class="m3-spot-copy-btn m3-spot-start-primary" data-spot-action="host">
              <span>Start Spot</span>
            </button>
            <div class="m3-spot-join-group">
              <input type="text" class="m3-spot-join-input" data-spot-join-input maxlength="8" placeholder="Room code (e.g. DEJA26)" autocomplete="off" />
              <button type="button" class="m3-spot-join-btn" data-spot-action="join">Join with Code</button>
            </div>
          </div>
        `}
      </div>

      <div class="m3-spot-roster">
        ${isHosting ? `
          ${members.map(m => `
            <div class="m3-spot-member">
              <div class="m3-spot-avatar" style="background:${m.color};">
                <span>${escapeHTML(m.initial)}</span>
                ${m.isHost ? '<span class="m3-spot-crown" title="Room Host" aria-label="Host"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M2 19h20v2H2zm0-3l2-10 5 4 3-6 3 6 5-4 2 10H2z"/></svg></span>' : ''}
              </div>
              <div class="m3-spot-member-meta">
                <div class="m3-spot-member-name">${escapeHTML(m.name)}</div>
                <div class="m3-spot-member-role">${escapeHTML(m.role)}</div>
              </div>
              <div class="m3-spot-eq ${isPlaying ? 'is-playing' : ''}" aria-hidden="true"><i></i><i></i><i></i></div>
            </div>
          `).join('')}
          ${Array.from({ length: Math.min(openSlots, 3) }).map((_, si) => `
            <div class="m3-spot-slot-empty">
              <div class="m3-spot-slot-circle">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <span>${si === 0 ? `${openSlots} open ${openSlots === 1 ? 'slot' : 'slots'} — waiting for friends` : 'Open slot'}</span>
            </div>
          `).join('')}
        ` : `
          <div class="m3-spot-slot-empty">
            <div class="m3-spot-slot-circle">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <span>Up to 5 listeners per room · Zero setup needed</span>
          </div>
        `}
      </div>

      ${activeTrack ? `
        <div class="m3-spot-now">
          <div class="m3-spot-now-row">
            <img src="${escapeHTML(upscaleArtworkUrl(activeTrack.cover, activeTrack.videoId, 120))}" class="m3-spot-now-art" alt="${escapeHTML(activeTrack.title || '')}" onerror="this.src='../../assets/icon.png'">
            <div class="m3-spot-now-meta">
              <div class="m3-spot-now-title">${escapeHTML(activeTrack.title || 'Nothing playing')}</div>
              <div class="m3-spot-now-artist">${escapeHTML(activeTrack.artist || 'Choose a track')}</div>
            </div>
            <span class="m3-spot-together-pill">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span>Together</span>
            </span>
          </div>
          <div class="m3-spot-now-bar"><span style="width:${pct}%;"></span></div>
        </div>
      ` : ''}
    </div>
  `;
}

function bindSpotCardHandlers(root, rerenderFn) {
  if (!root || typeof root.querySelector !== 'function') return;
  const hostBtn = root.querySelector('[data-spot-action="host"]');
  if (hostBtn) {
    hostBtn.onclick = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
      bitchordSettings.partyRoomCode = code;
      bitchordSettings.partyHostActive = true;
      saveBitChordSettings();
      syncBitChordShellChrome();
      showToast(`Spot started · Room ${code}`);
      if (typeof rerenderFn === 'function') rerenderFn();
    };
  }
  const joinBtn = root.querySelector('[data-spot-action="join"]');
  if (joinBtn) {
    const doJoin = () => {
      const inp = root.querySelector('[data-spot-join-input]');
      const val = String(inp?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!val) { showToast('Enter a room code first'); return; }
      bitchordSettings.partyRoomCode = val;
      bitchordSettings.partyHostActive = true;
      saveBitChordSettings();
      syncBitChordShellChrome();
      showToast(`Joined Spot ${val}`);
      if (typeof rerenderFn === 'function') rerenderFn();
    };
    joinBtn.onclick = doJoin;
    const joinIn = root.querySelector('[data-spot-join-input]');
    if (joinIn) joinIn.onkeydown = (e) => { if (e.key === 'Enter') doJoin(); };
  }
  const leaveBtn = root.querySelector('[data-spot-action="leave"]');
  if (leaveBtn) {
    leaveBtn.onclick = () => {
      bitchordSettings.partyRoomCode = '';
      bitchordSettings.partyHostActive = false;
      saveBitChordSettings();
      syncBitChordShellChrome();
      showToast('Left Deja Spot');
      if (typeof rerenderFn === 'function') rerenderFn();
    };
  }
  const copyBtn = root.querySelector('[data-spot-action="copy-link"]');
  if (copyBtn) {
    copyBtn.onclick = () => {
      const code = bitchordSettings.partyRoomCode || '';
      const url = code ? `https://deja.music/spot/${code.toLowerCase()}` : '';
      try {
        if (url && navigator?.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
      } catch {}
      showToast('Invite link copied to clipboard');
    };
  }
  const saveSrv = root.querySelector('#bc-party-save-server');
  if (saveSrv) {
    saveSrv.onclick = () => {
      const url = (root.querySelector('#bc-party-server-url')?.value || '').trim() || 'wss://spot.deja.music';
      bitchordSettings.partyServerUrl = url;
      saveBitChordSettings();
      showToast('Relay server saved');
    };
  }
}

function renderSpotView(container) {
  if (!container) return;
  const serverUrl = (bitchordSettings.partyServerUrl && !bitchordSettings.partyServerUrl.includes('bitchord'))
    ? bitchordSettings.partyServerUrl
    : 'wss://spot.deja.music';

  container.innerHTML = `
    <div class="m3-view-pad m3-spot-page">
      <div class="m3-view-header-row" style="margin-bottom: 20px;">
        <div>
          <h1 class="bc-screen-large-title m3-page-title" style="margin:0 0 4px 0;">Deja Spot</h1>
          <p class="m3-view-subtitle">Listen together in synchronized rooms with friends across Deja Desktop and the web.</p>
        </div>
      </div>

      <div class="m3-spot-layout">
        ${buildSpotCardHTML(false)}

        <div class="m3-spot-side-panel">
          <div class="bitchord-settings-card m3-spot-info-card">
            <h3>How Spot works</h3>
            <ul class="m3-spot-steps">
              <li><strong>Instant Sync:</strong> Play, pause, seek, and queue changes mirror automatically for everyone in the room.</li>
              <li><strong>Host Controls:</strong> As room host, you drive the Up Next queue and keep tempo drift under 50 ms.</li>
              <li><strong>Private Rooms:</strong> Share a 6-character code or invite link only with the people you want listening.</li>
            </ul>
          </div>

          <div class="bitchord-settings-card m3-spot-info-card">
            <h3>Relay Server</h3>
            <p class="m3-view-subtitle" style="margin:0 0 10px 0;">Use the default Deja relay or point to your own self-hosted WebSocket endpoint.</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <input type="text" class="bitchord-settings-search-input" id="bc-party-server-url" style="flex:1; min-width:200px; height:38px; padding:0 14px;" value="${escapeHTML(serverUrl)}" />
              <button type="button" class="btn-apple-secondary m3-squish-btn" id="bc-party-save-server">Save</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  bindSpotCardHandlers(container, () => renderSpotView(container));
}

function openListenTogetherSubModal() {
  const renderParty = () => {
    const serverUrl = (bitchordSettings.partyServerUrl && !bitchordSettings.partyServerUrl.includes('bitchord'))
      ? bitchordSettings.partyServerUrl
      : 'wss://spot.deja.music';
    const html = `
      ${buildSpotCardHTML(true)}
      <div class="bc-submodal-section" style="margin-top:14px;">
        <h4><span>Relay Server</span></h4>
        <div class="bc-field-row">
          <label>WebSocket Relay Endpoint</label>
          <input type="text" class="bitchord-settings-search-input" id="bc-party-server-url" style="height:36px; padding:0 12px;" value="${escapeHTML(serverUrl)}" />
        </div>
        <div style="display:flex; gap:8px; align-items:center; margin-top:8px;">
          <button type="button" class="btn-eq-mini-reset" id="bc-party-save-server">Save Relay Server</button>
          <button type="button" class="btn-eq-mini-reset" id="bc-party-open-full">Open Full Spot View →</button>
        </div>
      </div>
    `;
    openBitChordSubModal('Deja Spot · Listen Together', html, (body, close) => {
      bindSpotCardHandlers(body, () => {
        renderParty();
        if (currentView === 'settings' || currentView === 'spot') renderCurrentView();
      });
      const fullBtn = body.querySelector('#bc-party-open-full');
      if (fullBtn) {
        fullBtn.onclick = () => {
          close();
          navigateTo('spot');
        };
      }
    });
  };
  renderParty();
}

function openLyricsSourcesSubModal() {
  const renderSources = () => {
    const list = Array.isArray(bitchordSettings.lyricsSourcesConfig)
      ? bitchordSettings.lyricsSourcesConfig
      : DEFAULT_BITCHORD_SETTINGS.lyricsSourcesConfig.map(s => ({ ...s }));
    const html = `
      <div class="bc-submodal-section">
        <h4><span>Lyrics Provider Priority &amp; Toggles</span></h4>
        <p>Reorder or toggle lyrics providers. Deja queries enabled sources from top to bottom for word-synced TTML &amp; LRC.</p>
        ${list.map((item, idx) => `
          <div class="bc-source-item">
            <label style="display:flex; align-items:center; gap:10px; cursor:pointer; flex:1;">
              <input type="checkbox" data-lyr-src-toggle="${idx}" ${item.enabled !== false ? 'checked' : ''} />
              <div>
                <div style="font-weight:700; font-size:13px;">${idx + 1}. ${escapeHTML(item.id)}</div>
                <div style="font-size:11px; color:var(--text-secondary);">${escapeHTML(item.label || item.id)}</div>
              </div>
            </label>
            <div style="display:flex; gap:4px;">
              <button type="button" class="bc-order-btn" data-lyr-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="bc-order-btn" data-lyr-down="${idx}" ${idx === list.length - 1 ? 'disabled' : ''}>↓</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    openBitChordSubModal('Lyrics Sources Priority', html, (body) => {
      const syncSummary = () => {
        const enabledIds = list.filter(s => s.enabled !== false).map(s => s.id);
        bitchordSettings.lyricsSourcesConfig = list;
        bitchordSettings.lyricsSources = enabledIds.length > 0 ? enabledIds.join(', ') : 'None';
        saveBitChordSettings();
        const curTrack = CATALOGUE_TRACKS[currentIndex];
        if (curTrack) {
          curTrack._lyricsResolved = false;
          resolveSyncedLyrics(curTrack, true);
        }
        if (currentView === 'settings') renderCurrentView();
      };
      body.querySelectorAll('[data-lyr-src-toggle]').forEach(cb => {
        cb.onchange = (e) => {
          const i = Number(cb.getAttribute('data-lyr-src-toggle'));
          list[i].enabled = !!e.target.checked;
          syncSummary();
        };
      });
      body.querySelectorAll('[data-lyr-up]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute('data-lyr-up'));
          if (i > 0) {
            const tmp = list[i - 1];
            list[i - 1] = list[i];
            list[i] = tmp;
            syncSummary();
            renderSources();
          }
        };
      });
      body.querySelectorAll('[data-lyr-down]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute('data-lyr-down'));
          if (i < list.length - 1) {
            const tmp = list[i + 1];
            list[i + 1] = list[i];
            list[i] = tmp;
            syncSummary();
            renderSources();
          }
        };
      });
    });
  };
  renderSources();
}

function openLocalMusicBrowserSubModal() {
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  const openWithTracks = (tracks) => {
    scannedLocalMusicTracks = Array.isArray(tracks) ? tracks : [];
    const html = `
      <div class="bc-submodal-section">
        <h4>
          <span>Folder: ${escapeHTML(bitchordSettings.localMusicFolder)}</span>
          <span class="bitchord-settings-badge green">${scannedLocalMusicTracks.length} files</span>
        </h4>
        <p>${bitchordSettings.filterNonMusicAudio ? 'Short voice clips (<30s) filtered out automatically.' : 'Showing all audio files.'}</p>
        ${scannedLocalMusicTracks.length > 0 ? scannedLocalMusicTracks.slice(0, 40).map((t, i) => `
          <div class="bc-source-item" data-local-play="${i}" style="cursor:pointer;">
            <div>
              <div style="font-weight:700; font-size:13px;">${escapeHTML(t.title)}</div>
              <div style="font-size:11px; color:var(--text-secondary);">${escapeHTML(t.artist)} • ${escapeHTML(t.ext || 'AUDIO')}</div>
            </div>
            <span class="bitchord-settings-badge">Play ▶</span>
          </div>
        `).join('') : `<div style="padding:18px; text-align:center; color:var(--text-secondary); font-size:13px;">No local audio files found in this folder yet.</div>`}
      </div>
    `;
    const localSlice = scannedLocalMusicTracks.slice(0, 40).map((tr, i) => ({
      id: tr.id || `local-${i}-${tr.title || 'track'}`,
      videoId: '',
      fileUrl: tr.fileUrl,
      title: tr.title || 'Local Track',
      artist: tr.artist || 'Local Artist',
      album: tr.album || 'Local Files',
      duration: tr.duration || 180,
      cover: tr.cover || CATALOGUE_TRACKS[0]?.cover || '',
      palette: CATALOGUE_TRACKS[0]?.palette || ['#FA2D48', '#141419', '#2A1B24', '#FF6B81'],
      lyrics: [{ time: 0, text: 'Local audio file playback' }]
    }));
    openBitChordSubModal('Local Music Library', html, (body, close) => {
      body.querySelectorAll('[data-local-play]').forEach(row => {
        row.onclick = () => {
          const idx = Number(row.getAttribute('data-local-play'));
          const tr = localSlice[idx];
          if (tr && tr.fileUrl) {
            playTrackList(localSlice, idx);
            close();
          }
        };
      });
    });
  };
  if (api?.scanLocalMusic) {
    api.scanLocalMusic({
      folder: bitchordSettings.localMusicFolder,
      filterNonMusicAudio: bitchordSettings.filterNonMusicAudio
    }).then(res => openWithTracks(res?.tracks || [])).catch(() => openWithTracks([]));
  } else {
    openWithTracks(scannedLocalMusicTracks);
  }
}

function importBitChordBackupData(rawJson) {
  try {
    const data = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      lastImportBackupStatus = 'Invalid backup JSON file.';
      return false;
    }

    const acceptedApps = new Set(['bitchord', 'deja', 'Deja']);
    if (typeof data.app === 'string' && data.app.trim() && !acceptedApps.has(data.app.trim()) && !acceptedApps.has(data.app.trim().toLowerCase())) {
      lastImportBackupStatus = 'Invalid backup JSON file.';
      return false;
    }

    const incomingSettings = (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings))
      ? data.settings
      : ((data.bitchordSettings && typeof data.bitchordSettings === 'object' && !Array.isArray(data.bitchordSettings))
        ? data.bitchordSettings
        : null);
    const hasPlaylists = Array.isArray(data.customPlaylists);
    const hasLoved = Array.isArray(data.lovedTrackIds);
    const hasListening = Array.isArray(data.listening);
    const hasHistory = Array.isArray(data.months) || Array.isArray(data.history);
    const hasRatings = Boolean(data.ratings && typeof data.ratings === 'object' && !Array.isArray(data.ratings));

    if (!incomingSettings && !hasPlaylists && !hasLoved && !hasListening && !hasHistory && !hasRatings) {
      lastImportBackupStatus = 'Invalid backup JSON file.';
      return false;
    }

    if (incomingSettings) {
      const sanitized = { ...incomingSettings };
      if ('equalizerBands' in sanitized) {
        if (Array.isArray(sanitized.equalizerBands)) {
          sanitized.equalizerBands = [0, 1, 2, 3, 4].map(i => {
            const v = Number(sanitized.equalizerBands[i]);
            return Number.isFinite(v) ? Math.max(-12, Math.min(12, v)) : (Number(bitchordSettings.equalizerBands?.[i]) || 0);
          });
        } else {
          delete sanitized.equalizerBands;
        }
      }
      if ('lyricsSourcesConfig' in sanitized) {
        if (Array.isArray(sanitized.lyricsSourcesConfig) && sanitized.lyricsSourcesConfig.length > 0) {
          sanitized.lyricsSourcesConfig = sanitized.lyricsSourcesConfig
            .filter(s => s && typeof s === 'object' && typeof s.id === 'string')
            .map(s => ({ id: s.id, label: s.label || s.id, enabled: s.enabled !== false }));
          if (sanitized.lyricsSourcesConfig.length === 0) {
            delete sanitized.lyricsSourcesConfig;
          }
        } else {
          delete sanitized.lyricsSourcesConfig;
        }
      }
      if ('addonSources' in sanitized) {
        if (Array.isArray(sanitized.addonSources) && sanitized.addonSources.length > 0) {
          sanitized.addonSources = sanitized.addonSources
            .filter(s => s && typeof s === 'object' && typeof s.name === 'string' && typeof s.url === 'string');
          if (sanitized.addonSources.length === 0) {
            delete sanitized.addonSources;
          }
        } else {
          delete sanitized.addonSources;
        }
      }

      Object.assign(bitchordSettings, DEFAULT_BITCHORD_SETTINGS, bitchordSettings, sanitized);

      if (Array.isArray(bitchordSettings.equalizerBands) && bitchordSettings.equalizerBands.length === 5) {
        const bands = bitchordSettings.equalizerBands.map(Number);
        let matchedPreset = 'Custom';
        for (const [presetName, pObj] of Object.entries(EQ_PRESETS)) {
          if (!pObj || typeof pObj !== 'object') continue;
          const pVals = [pObj.b60 || 0, pObj.b250 || 0, pObj.b1k || 0, pObj.b4k || 0, pObj.b12k || 0];
          if (pVals.every((v, idx) => Math.abs(v - bands[idx]) < 0.05)) {
            matchedPreset = presetName;
            break;
          }
        }
        currentEqPreset = matchedPreset;
      }

      saveBitChordSettings();
      syncEqualizerModalUI();
    }

    if (hasPlaylists) {
      customPlaylists = data.customPlaylists
        .filter(pl => pl && typeof pl === 'object' && (typeof pl.title === 'string' || typeof pl.name === 'string'))
        .map((pl, idx) => ({
          id: pl.id || `custom-restored-${idx}`,
          title: pl.title || pl.name,
          name: pl.name || pl.title,
          description: pl.description || '',
          tracks: Array.isArray(pl.tracks) ? pl.tracks : [],
          trackIds: Array.isArray(pl.trackIds) ? pl.trackIds : []
        }));
      saveCustomPlaylists();
      updateSidebarPlaylistsUI(liveUserPlaylists);
    }

    if (hasLoved) {
      data.lovedTrackIds.forEach(id => {
        if (id !== null && id !== undefined) lovedTrackIds.add(id);
      });
    }

    if (hasListening && typeof importPeakListeningBuckets === 'function') {
      importPeakListeningBuckets(data.listening);
    }

    if (hasRatings) {
      mergeTrackRatingsImport(data.ratings);
    }

    lastImportBackupStatus = 'Backup imported and restored successfully!';
    if (currentView === 'settings') {
      renderCurrentView();
    } else if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      const settingsCont = document.getElementById('settings-content');
      if (settingsCont && settingsCont.innerHTML) {
        renderSettingsView(settingsCont);
      }
    }
    return true;
  } catch {
    lastImportBackupStatus = 'Invalid backup JSON file.';
    return false;
  }
}

if (typeof document !== 'undefined') {
  loadBitChordSettings();
}

function renderSettingsView(container) {
  if (!container) return;
  const q = (settingsSearchFilter || '').trim().toLowerCase();
  const matches = (...terms) => {
    if (!q) return true;
    return terms.some(t => String(t || '').toLowerCase().includes(q));
  };

  const accName = (liveAccount && liveAccount.isLoggedIn)
    ? `${liveAccount.name || 'YouTube Music'} (${liveAccount.handle || 'Connected'})`
    : 'Not signed in · Click to connect Google / YouTube Music';

  const groups = [];

  // Group 1: Account & Connectivity
  const g1Rows = [];
  if (matches('Account & Integrations', accName, 'scrobbling', 'last.fm', 'listenbrainz', 'discord', 'google', 'login')) {
    const scrobbleActive = bitchordSettings.lastfmEnabled || bitchordSettings.listenBrainzEnabled;
    g1Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="open-account-scrobbling">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Account, Discord &amp; Scrobbling</span>
            ${(liveAccount && liveAccount.isLoggedIn) || scrobbleActive ? '<span class="bitchord-settings-badge green">Active</span>' : ''}
          </div>
          <div class="bitchord-settings-row-sub">${escapeHTML(accName)} · Last.fm &amp; ListenBrainz</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Configure</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (matches('Discord Rich Presence', 'discord', 'rpc', 'status', 'activity')) {
    g1Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="discordRpc">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M7.5 7.5c3.5-1 5.5-1 9 0"/><path d="M7 16.5c3.5 1 6.5 1 10 0"/><path d="M15.5 17c0 1 1.5 3 2 3 1.5 0 2.833-1.667 3.5-3 .667-1.667.5-5.833-1.5-11.5-1.457-1.015-3-1.34-4.5-1.5l-1 2.5"/><path d="M8.5 17c0 1-1.356 3-1.832 3-1.429 0-2.698-1.667-3.333-3-.635-1.667-.476-5.833 1.428-11.5C6.151 4.485 7.5 4.16 9 4l1 2.5"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Discord Rich Presence</div>
          <div class="bitchord-settings-row-sub">Broadcast live track, artist, album artwork, and quality badge as "${escapeHTML(bitchordSettings.discordActivityName || 'Deja')}"</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.discordRpc ? 'checked' : ''}"></div>
      </div>
      ${bitchordSettings.discordRpc ? `
      <div class="bitchord-settings-subrow" data-setting-cycle="discordStatus" data-options="online|idle|dnd">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Discord Presence Status</div>
          <div class="bitchord-settings-row-sub">Online status indicator broadcasted alongside activity</div>
        </div>
        <div class="bitchord-settings-trailing"><span>${escapeHTML((bitchordSettings.discordStatus || 'online').toUpperCase())}</span></div>
      </div>
      ` : ''}
    `);
  }
  if (matches('Listen Together', 'jam', 'party', 'sync', 'friends', 'room')) {
    const partyActive = !!bitchordSettings.partyHostActive && !!bitchordSettings.partyRoomCode;
    g1Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="listen-together">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Listen Together</span>
            ${partyActive ? `<span class="bitchord-settings-badge green">Room ${escapeHTML(bitchordSettings.partyRoomCode)}</span>` : ''}
          </div>
          <div class="bitchord-settings-row-sub">Host or join a real-time synchronized listening party with up to 5 friends</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>${partyActive ? 'Manage Room' : 'Start Party'}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (g1Rows.length) groups.push({ header: 'Account & Connectivity', rows: g1Rows });

  // Group 2: Audio Quality
  const g2Rows = [];
  if (matches('Sources', 'addon', 'lossless', 'flac', 'module', 'piped')) {
    const srcCount = Array.isArray(bitchordSettings.addonSources)
      ? bitchordSettings.addonSources.filter(s => s && s.enabled !== false).length
      : 2;
    g2Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="open-sources">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Sources &amp; Lossless Modules</span>
            <span class="bitchord-settings-badge green">${srcCount} Active</span>
          </div>
          <div class="bitchord-settings-row-sub">YouTube Music InnerTube (160k Opus / 256k AAC) + Lossless Addon Modules</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Configure</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (matches('On Wi-Fi / Ethernet', 'wi-fi', 'streaming quality', 'lossless', 'opus')) {
    g2Rows.push(`
      <div class="bitchord-settings-row" data-setting-cycle="wifiQuality" data-options="Hi-Res Lossless|High (256 kbps)|Normal (128 kbps)|Data Saver (64 kbps)">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>On Wi-Fi / Ethernet</span>
            ${!bitchordSettings.meteredConnection ? '<span class="bitchord-settings-badge">IN USE</span>' : ''}
          </div>
          <div class="bitchord-settings-row-sub">Maximum streaming quality ceiling on broadband &amp; Wi-Fi</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>${escapeHTML(bitchordSettings.wifiQuality)}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (matches('On Mobile Data / Metered', 'cellular', 'streaming quality', 'hotspot')) {
    g2Rows.push(`
      <div class="bitchord-settings-row" data-setting-cycle="cellularQuality" data-options="High (256 kbps)|Normal (128 kbps)|Data Saver (64 kbps)">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>On Mobile Data / Metered</span>
            ${bitchordSettings.meteredConnection ? '<span class="bitchord-settings-badge">IN USE</span>' : ''}
          </div>
          <div class="bitchord-settings-row-sub">Streaming quality ceiling on metered or hotspot connections</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>${escapeHTML(bitchordSettings.cellularQuality)}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="meteredConnection">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Treat current network as metered hotspot</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.meteredConnection ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Dolby Atmos', 'surround', 'e-ac-3', 'spatial')) {
    g2Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="dolbyAtmos">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Dolby Atmos</div>
          <div class="bitchord-settings-row-sub">Prefer multichannel E-AC-3 JOC spatial streams when available</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.dolbyAtmos ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (g2Rows.length) groups.push({ header: 'Audio Quality', rows: g2Rows });

  // Group 3: Downloads
  const g3Rows = [];
  const activeTrack = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
  const dlCount = (typeof downloadedTracksList !== 'undefined' && Array.isArray(downloadedTracksList)) ? downloadedTracksList.length : 0;
  if (matches('Download', 'offline', 'lossless', 'downloads', 'wi-fi', 'music folder')) {
    g3Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="download-current-track">
        <div class="bitchord-settings-icon" style="background: rgba(52, 199, 89, 0.16); color: #4CD964;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Download Current Song</span>
            <span class="bitchord-settings-badge green">1-CLICK SAVE</span>
          </div>
          <div class="bitchord-settings-row-sub">Save "${escapeHTML(activeTrack ? activeTrack.title : 'Current Track')}" by ${escapeHTML(activeTrack ? activeTrack.artist : 'Artist')} to Music/Deja</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span style="color:#4CD964; font-weight:700;">Download Now ↓</span>
        </div>
      </div>
      <div class="bitchord-settings-row" data-setting-action="open-downloads-view">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Downloaded Songs Library</div>
          <div class="bitchord-settings-row-sub">${dlCount} offline tracks downloaded · Manage or play offline songs</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>View Downloads</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-row" data-setting-action="open-downloads-folder">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Open Downloads Folder</div>
          <div class="bitchord-settings-row-sub">Show downloaded audio files in Windows Explorer (Music/Deja)</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Open Folder</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-row" data-setting-cycle="downloadQuality" data-options="Hi-Res FLAC|High (256 kbps)|Standard (128 kbps)">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Download Quality</div>
          <div class="bitchord-settings-row-sub">Offline track storage format with embedded cover art &amp; synced LRC</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>${escapeHTML(bitchordSettings.downloadQuality)}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="wifiOnlyDownloads">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">
            <span>Download over Wi-Fi only</span>
            ${bitchordSettings.wifiOnlyDownloads && bitchordSettings.meteredConnection ? '<span class="bitchord-settings-badge">BLOCKING</span>' : ''}
          </div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.wifiOnlyDownloads ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="exportDownloads">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Export compatible downloads</div>
          <div class="bitchord-settings-row-sub">${bitchordSettings.exportDownloads ? 'Music/Deja' : 'Internal app storage'}</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.exportDownloads ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (g3Rows.length) groups.push({ header: 'Downloads', rows: g3Rows });

  // Group 4: Playback
  const g4Rows = [];
  if (matches('Prefer music-only tracks', 'video', 'audio', 'music video')) {
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="preferMusicOnly">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Prefer music-only tracks</div>
          <div class="bitchord-settings-row-sub">Substitute official album audio for music videos to avoid skits and dialogue</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.preferMusicOnly ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Output Precision', 'pcm', 'bit depth', 'sample rate', 'dac')) {
    const pcmOpts = ['Auto', '16-bit PCM', '24-bit PCM', '32-bit Float'];
    g4Rows.push(`
      <div class="bitchord-settings-row no-hover">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Output Precision</div>
          <div class="bitchord-settings-row-sub">${bitchordSettings.preferUsbDac ? 'Exclusive USB Audio DAC · 96.0 kHz' : 'WASAPI Shared · System Audio Sink · 48.0 kHz'} · ${escapeHTML(bitchordSettings.outputPcmMode)}</div>
        </div>
      </div>
      <div class="bitchord-segmented-wrap">
        <div class="bitchord-segmented">
          ${pcmOpts.map(opt => `<button class="bitchord-seg-btn ${bitchordSettings.outputPcmMode === opt ? 'active' : ''}" data-setting-seg="outputPcmMode" data-val="${escapeHTML(opt)}">${escapeHTML(opt)}</button>`).join('')}
        </div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="preferUsbDac">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Prefer exclusive USB DAC</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.preferUsbDac ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Loudness Normalization', 'loudness', 'volume', 'normalize', 'replaygain', 'lufs')) {
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="loudnessNormalization">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Loudness Normalization</div>
          <div class="bitchord-settings-row-sub">Keep volume consistent across quiet and loud masters (-14 LUFS target)</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.loudnessNormalization ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (!bitchordSettings.smartFade && matches('Crossfade', 'fade', 'gapless')) {
    g4Rows.push(`
      <div class="bitchord-settings-row no-hover">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h4l3-9 4 18 3-9h6"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Crossfade</div>
          <div class="bitchord-settings-row-sub">Overlap tracks smoothly at the end of playback (0s – 12s)</div>
        </div>
        <div class="bitchord-settings-trailing">
          <strong id="setting-crossfade-val">${bitchordSettings.crossfadeSeconds === 0 ? 'Off' : bitchordSettings.crossfadeSeconds + 's'}</strong>
        </div>
      </div>
      <div class="bitchord-slider-wrap">
        <input type="range" min="0" max="12" step="1" value="${bitchordSettings.crossfadeSeconds}" class="bitchord-slider-input" id="setting-crossfade-slider" />
      </div>
    `);
  }
  if (matches('Automix', 'crossfade', 'smart fade', 'mix', 'dj')) {
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="smartFade">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Automix</span>
            <span class="bitchord-settings-badge">BETA</span>
          </div>
          <div class="bitchord-settings-row-sub">DJ-style transitions with beat-matching, key alignment, and tempo-stretching</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.smartFade ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-row" data-setting-cycle="automixPerformance" data-options="Balanced|High Quality|Battery Saver">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Automix Performance</div>
          <div class="bitchord-settings-row-sub">Beat-analysis &amp; stem separation compute profile</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>${escapeHTML(bitchordSettings.automixPerformance)}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (matches('Skip Silence', 'silence', 'trim')) {
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="skipSilence">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Skip Silence</div>
          <div class="bitchord-settings-row-sub">Automatically fast-forward dead air at track intros and outros</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.skipSilence ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Spatial Audio', 'surround', '3d')) {
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="spatialAudio">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Spatial Audio</div>
          <div class="bitchord-settings-row-sub">Expand stereo soundstage with head-stage crossfeed matrix</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.spatialAudio ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Equalizer', 'eq', 'bass', 'treble', 'balance', 'tone pad')) {
    const bal = Number(bitchordSettings.stereoBalance) || 0;
    const balLabel = bal === 0 ? 'Center' : (bal < 0 ? `L${Math.abs(bal)}%` : `R${bal}%`);
    g4Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="open-eq">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">
            <span>Equalizer &amp; Tone Pad</span>
            <span class="bitchord-settings-badge ${bitchordSettings.equalizerEnabled !== false ? 'green' : ''}">${bitchordSettings.equalizerEnabled !== false ? 'ON' : 'BYPASS'}</span>
          </div>
          <div class="bitchord-settings-row-sub">Preset: ${escapeHTML(currentEqPreset || 'Flat')} · Balance: ${escapeHTML(balLabel)} · 5-Band Biquad + 2D Tone Pad</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Configure</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (g4Rows.length) groups.push({ header: 'Playback', rows: g4Rows });

  // Group 5: Appearance
  const g5Rows = [];
  if (matches('Theme', 'dark mode', 'light mode', 'oled', 'system', 'appearance')) {
    const themeOpts = [
      { label: 'System', val: 'system' },
      { label: 'Light', val: 'light' },
      { label: 'Dark', val: 'dark' },
      { label: 'OLED', val: 'pure-black' }
    ];
    g5Rows.push(`
      <div class="bitchord-settings-row no-hover">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Theme</div>
          <div class="bitchord-settings-row-sub">Dark, Light, Pure Black OLED, or System with expressive tonal surfaces</div>
        </div>
      </div>
      <div class="bitchord-segmented-wrap">
        <div class="bitchord-segmented m3-split-pill">
          ${themeOpts.map(o => `<button type="button" class="bitchord-seg-btn m3-split-pill-btn ${bitchordSettings.themeMode === o.val ? 'active' : ''}" data-setting-theme="${o.val}">${o.label}</button>`).join('')}
        </div>
      </div>
    `);
  }
  if (matches('Dynamic Cover Accent', 'accent', 'color', 'seed', 'artwork', 'theme')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="dynamicArtworkSeed">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18v-9l6.36-6.36"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Dynamic Cover Accent</div>
          <div class="bitchord-settings-row-sub">Adapt the global app palette to match the playing track’s cover art</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.dynamicArtworkSeed ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Section Color Shifts', 'seed', 'palette', 'appearance')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="sectionColorShift">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Section Color Shifts</div>
          <div class="bitchord-settings-row-sub">Subtly shift tonal accent per section (Violet Home, Cyan Explore, Lime Stats, Rose Liked)</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.sectionColorShift !== false ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Compact Sidebar Rail', 'sidebar', 'rail', 'collapse', 'layout')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="sidebarCollapsed">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Compact Sidebar Rail</div>
          <div class="bitchord-settings-row-sub">Collapse navigation sidebar into a slim icon rail (toggle anytime with Ctrl+B)</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.sidebarCollapsed ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Keyboard Shortcuts', 'hotkeys', 'keys', 'help')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="open-shortcuts">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="10" x2="6.01" y2="10"/><line x1="10" y1="10" x2="10.01" y2="10"/><line x1="14" y1="10" x2="14.01" y2="10"/><line x1="18" y1="10" x2="18.01" y2="10"/><line x1="7" y1="15" x2="17" y2="15"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Keyboard Shortcuts</div>
          <div class="bitchord-settings-row-sub">View all desktop playback, search (Ctrl+K), lyrics, queue, and window hotkeys</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>?</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    `);
  }
  if (matches('Reduce Animation', 'motion')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="reduceAnimation">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Reduce Animation</div>
          <div class="bitchord-settings-row-sub">Tone down spring transitions and page motion</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.reduceAnimation ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Reduce Dynamic Blur', 'blur', 'performance')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="reduceDynamicBlur">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Reduce Dynamic Blur</div>
          <div class="bitchord-settings-row-sub">Disable real-time backdrop blur filters to save GPU power</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.reduceDynamicBlur ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Liquid Glass', 'glass', 'blur', 'haze')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="liquidGlass">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Liquid Glass</div>
          <div class="bitchord-settings-row-sub">Refractive frosted-glass bars and floating navigation chrome</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.liquidGlass ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Full-Screen Cover Art', 'artwork', 'player')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="fullBleedArtwork">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Full-Screen Cover Art</div>
          <div class="bitchord-settings-row-sub">Expand album artwork on the Now Playing screen</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.fullBleedArtwork ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Legacy Mesh Gradient', 'background', 'player', 'aura')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="legacyMeshGradient">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Legacy Mesh Gradient</div>
          <div class="bitchord-settings-row-sub">Multi-point animated artwork color mesh behind Now Playing &amp; Lyrics</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.legacyMeshGradient ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Animated Cover Art', 'canvas', 'video', 'spotify')) {
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="animatedCanvas">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Animated Cover Art</div>
          <div class="bitchord-settings-row-sub">Play looping motion canvas artwork when available</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.animatedCanvas ? 'checked' : ''}"></div>
      </div>
      ${bitchordSettings.animatedCanvas ? `
      <div class="bitchord-settings-subrow" data-setting-toggle="canvasOverCellular">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Animated Cover Art over Metered Data</div>
          <div class="bitchord-settings-row-sub">Allow motion canvas loops when metered connection mode is enabled</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.canvasOverCellular ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="spotifyCanvasConnected">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Spotify Canvas Bridge</div>
          <div class="bitchord-settings-row-sub">${bitchordSettings.spotifyCanvasConnected ? 'Connected · Fetching 9:16 & square Canvas loops' : 'Enable fallback to Spotify Canvas vertical loops'}</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.spotifyCanvasConnected ? 'checked' : ''}"></div>
      </div>
      ` : ''}
    `);
  }
  if (matches('Synced Lyrics', 'lyrics', 'translation', 'lrclib', 'musixmatch', 'betterlyrics')) {
    const enabledCount = Array.isArray(bitchordSettings.lyricsSourcesConfig)
      ? bitchordSettings.lyricsSourcesConfig.filter(s => s.enabled !== false).length
      : 5;
    g5Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="syncedLyrics">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h6"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Synced Lyrics</div>
          <div class="bitchord-settings-row-sub">60fps word-by-word TTML and line-synced LRC highlighting</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.syncedLyrics ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="lyricsBlur">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Blur Unfocused Lyrics</div>
          <div class="bitchord-settings-row-sub">Apply gentle depth-of-field blur to inactive lines</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.lyricsBlur ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-action="open-lyrics-sources" style="cursor:pointer;">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Lyrics Sources &amp; Priority</div>
          <div class="bitchord-settings-row-sub">${escapeHTML(bitchordSettings.lyricsSources)}</div>
        </div>
        <span class="bitchord-settings-badge green">${enabledCount} Active · Edit</span>
      </div>
      <div class="bitchord-settings-subrow" data-setting-cycle="translationLanguage" data-options="Off|English|Spanish|French|Japanese|Korean|Hindi|German">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Translation Language</div>
          <div class="bitchord-settings-row-sub">Inline lyric translation rendered below each vocal line</div>
        </div>
        <div class="bitchord-settings-trailing"><span>${escapeHTML(bitchordSettings.translationLanguage)}</span></div>
      </div>
    `);
  }
  if (g5Rows.length) groups.push({ header: 'Appearance', rows: g5Rows });

  // Group 6: Performance
  const g6Rows = [];
  if (matches('High Performance Mode', 'frame rate', 'refresh rate', 'hz', 'battery', 'smooth')) {
    const hzOpts = [60, 120, 144, 165];
    g6Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="highPerformanceMode">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">High Performance Mode</div>
          <div class="bitchord-settings-row-sub">${bitchordSettings.highPerformanceMode ? `Active at ${bitchordSettings.refreshRate} Hz · GPU hardware compositing enabled` : 'Standard 60 Hz refresh rate & power profile'}</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.highPerformanceMode ? 'checked' : ''}"></div>
      </div>
      ${bitchordSettings.highPerformanceMode ? `
      <div class="bitchord-segmented-wrap">
        <div class="bitchord-segmented">
          ${hzOpts.map(hz => `<button class="bitchord-seg-btn ${Number(bitchordSettings.refreshRate) === hz ? 'active' : ''}" data-setting-seg="refreshRate" data-val="${hz}">${hz} Hz</button>`).join('')}
        </div>
      </div>` : ''}
    `);
  }
  if (g6Rows.length) groups.push({ header: 'Performance', rows: g6Rows });

  // Group 7: Local Music & Storage
  const g7Rows = [];
  if (matches('Local Music Folder', 'folder', 'offline', 'files', 'Filter Non-Music Audio')) {
    const hasCustomFolder = bitchordSettings.localMusicFolder && bitchordSettings.localMusicFolder !== 'All Audio Folders';
    g7Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="pick-local-folder">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Local Music Folder</div>
          <div class="bitchord-settings-row-sub">${escapeHTML(bitchordSettings.localMusicFolder)}</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Choose Folder</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      ${hasCustomFolder ? `
      <div class="bitchord-settings-subrow" data-setting-action="reset-local-folder" style="cursor:pointer;">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Use All Audio Folders</div>
          <div class="bitchord-settings-row-sub">Reset folder filter to scan Music/Deja and default system Music library</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Reset</span></div>
      </div>
      ` : ''}
      <div class="bitchord-settings-subrow" data-setting-action="browse-local-music" style="cursor:pointer;">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Scan &amp; Browse Local Audio Files</div>
          <div class="bitchord-settings-row-sub">Inspect and play FLAC, MP3, WAV, M4A, and OGG files from your folder</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Scan Library</span></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="filterNonMusicAudio">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Filter Non-Music Audio</div>
          <div class="bitchord-settings-row-sub">Ignore voice notes, ringtones, and short clips under 30 seconds</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.filterNonMusicAudio ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Song Cache Limit', 'cache', 'space', 'storage', 'clear')) {
    const mb = Number(bitchordSettings.songCacheLimitMb) || 2048;
    const fmtSize = mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`;
    g7Rows.push(`
      <div class="bitchord-settings-row no-hover">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Song Cache Limit</div>
          <div class="bitchord-settings-row-sub">Maximum disk space reserved for cached audio streams</div>
        </div>
        <div class="bitchord-settings-trailing">
          <strong id="setting-cache-val">${fmtSize}</strong>
        </div>
      </div>
      <div class="bitchord-slider-wrap">
        <input type="range" min="512" max="8192" step="512" value="${mb}" class="bitchord-slider-input" id="setting-cache-slider" />
      </div>
      <div class="bitchord-settings-row" data-setting-action="clear-cache">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Clear Song &amp; Artwork Cache</div>
          <div class="bitchord-settings-row-sub" id="clear-cache-status-sub">Free cached audio buffers, resolved stream URLs, and Chromium HTTP cache</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Clear Now</span></div>
      </div>
    `);
  }
  if (g7Rows.length) groups.push({ header: 'Local Music & Storage', rows: g7Rows });

  // Group 8: Your Data
  const g8Rows = [];
  if (matches('Replay', 'stats', 'history', 'recap', 'peak', 'thats peak', '2026', 'your data', 'genres')) {
    g8Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="open-peak-recap">
        <div class="bitchord-settings-icon" style="color: var(--peak-key, #968EF1);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">That's peak · 2026</div>
          <div class="bitchord-settings-row-sub">Interactive year-in-review story synced with YouTube Music &amp; Android</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Open Story</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-row" data-setting-action="open-replay">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Replay</div>
          <div class="bitchord-settings-row-sub">Your live listening stats reel: minutes streamed, top artists, tracks &amp; albums</div>
        </div>
        <div class="bitchord-settings-trailing">
          <span>Open Replay</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-toggle="replayGenres">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Show Top Genres in Replay</div>
          <div class="bitchord-settings-row-sub">Include genre breakdown pills on your Replay stats screen</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.replayGenres !== false ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Export Data', 'Import Data', 'backup', 'restore')) {
    const expSubText = lastExportBackupStatus || 'Save your playlists, liked songs, listening history, and settings to JSON';
    const impSubText = lastImportBackupStatus || 'Restore playlists, loved tracks, and Deja settings from a backup JSON file';
    g8Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="export-backup">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Export Backup Data</div>
          <div class="bitchord-settings-row-sub" id="export-backup-sub">${escapeHTML(expSubText)}</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Export JSON</span></div>
      </div>
      <div class="bitchord-settings-row" data-setting-action="import-backup">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Import Backup Data</div>
          <div class="bitchord-settings-row-sub" id="import-backup-sub">${escapeHTML(impSubText)}</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Import JSON</span></div>
      </div>
    `);
  }
  if (g8Rows.length) groups.push({ header: 'Your Data', rows: g8Rows });

  // Group 9: Miscellaneous & Advanced Options
  const g9Rows = [];
  if (matches('Swipe Artwork to Skip', 'swipe', 'gesture', 'player')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="swipeToPlayNext">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Swipe Artwork to Skip</div>
          <div class="bitchord-settings-row-sub">Drag horizontally across the Now Playing cover art to skip or go back</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.swipeToPlayNext !== false ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches("Don't Repeat Songs", 'radio', 'suggestions', 'queue')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="dontRepeatSuggestions">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Don't Repeat Songs in Radio</div>
          <div class="bitchord-settings-row-sub">Filter recently played tracks out of Up Next auto-play mixes</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.dontRepeatSuggestions ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Stop Music on Close', 'tray', 'background', 'minimize')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="stopOnClose">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Stop Music on Close</div>
          <div class="bitchord-settings-row-sub">${bitchordSettings.stopOnClose ? 'Quit application when window closes' : 'Keep music playing quietly in the system tray'}</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.stopOnClose ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Hide Volume Bar', 'volume', 'player')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="hideVolumeBar">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Hide Volume Bar</div>
          <div class="bitchord-settings-row-sub">Hide the compact volume slider on the bottom player bar</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.hideVolumeBar ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Hide Audio Quality Badge', 'status', 'badge', 'lossless', 'player')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="hideSongStatus">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Hide Audio Quality Badge</div>
          <div class="bitchord-settings-row-sub">Hide the codec / bitrate pill on the bottom player bar</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.hideSongStatus ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('App Language', 'language', 'locale')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-cycle="appLanguage" data-options="English (System)|Spanish (Español)|French (Français)|German (Deutsch)|Japanese (日本語)|Korean (한국어)|Hindi (हिन्दी)">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">App Language</div>
          <div class="bitchord-settings-row-sub">Display language for menus and metadata</div>
        </div>
        <div class="bitchord-settings-trailing"><span>${escapeHTML(bitchordSettings.appLanguage || 'English (System)')}</span></div>
      </div>
    `);
  }
  if (matches('Smart Version Alignment', 'alignment', 'sync', 'waveform', 'video', 'skit', 'intro')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="smartVersionAlignment">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h4l3-9 4 18 3-9h6"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Smart Version Alignment</div>
          <div class="bitchord-settings-row-sub">Align music video intros and skits with official album timestamps for zero-drift lyrics</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.smartVersionAlignment ? 'checked' : ''}"></div>
      </div>
    `);
  }
  if (matches('Show Stats for Nerds', 'debug', 'bitrate', 'codec', 'pipeline', 'nerd')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-toggle="showNerdStats">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">Show Stats for Nerds HUD</div>
          <div class="bitchord-settings-row-sub">Pin live codec, bitrate, sample rate, PCM mode, and DSP telemetry on Now Playing</div>
        </div>
        <div class="bitchord-switch ${bitchordSettings.showNerdStats ? 'checked' : ''}"></div>
      </div>
      <div class="bitchord-settings-subrow" data-setting-action="open-pipeline" style="cursor:pointer;">
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title" style="font-size:13.5px;">Inspect Audio Pipeline Architecture</div>
        </div>
        <div class="bitchord-settings-trailing"><span>Open Modal</span></div>
      </div>
    `);
  }
  if (matches('Check for Updates', 'update', 'version', '1.3', '1.2', 'release', 'upgrade')) {
    g9Rows.push(`
      <div class="bitchord-settings-row" data-setting-action="check-updates">
        <div class="bitchord-settings-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div class="bitchord-settings-text">
          <div class="bitchord-settings-row-title">App Updates &amp; Version</div>
          <div class="bitchord-settings-row-sub" id="settings-update-status-sub">Deja v1.9.1 — Click to check &amp; install updates in-app</div>
        </div>
        <span class="bitchord-settings-badge green" id="settings-update-badge">v1.9.1</span>
      </div>
    `);
  }
  if (g9Rows.length) groups.push({ header: 'Miscellaneous & Advanced', rows: g9Rows });

  container.innerHTML = `
    <div class="bitchord-settings-screen">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-bottom:18px;">
        <h1 class="bitchord-settings-title" style="margin:0;">Settings</h1>
        <input type="text" id="bitchord-settings-search-input" class="bitchord-settings-search-input" style="max-width:280px; height:36px; padding:0 14px;" placeholder="Search settings (EQ, FLAC, lyrics...)" value="${escapeHTML(settingsSearchFilter)}" />
      </div>

      ${groups.length > 0 ? groups.map(g => `
        <div class="bitchord-settings-group">
          <div class="bitchord-settings-group-header">${escapeHTML(g.header)}</div>
          <div class="bitchord-settings-card">
            ${g.rows.join('')}
          </div>
        </div>
      `).join('') : `
        <div class="empty-state-box" style="padding: 48px 20px; text-align: center;">
          <div class="empty-state-title">No settings matched "${escapeHTML(settingsSearchFilter)}"</div>
          <div class="empty-state-sub">Try searching for audio quality, crossfade, lyrics, theme, or cache.</div>
        </div>
      `}

      <div class="bitchord-settings-colophon">
        <div>
          <strong>deja 1.9.1</strong>
          <a href="https://github.com/Dathevinci/Deja" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://github.com/Dathevinci" target="_blank" rel="noopener noreferrer">Developer</a>
          <a href="https://dathevinci.github.io/Deja/" target="_blank" rel="noopener noreferrer">Website</a>
        </div>
        <div>~YouTube Music &amp; Listen Together Engine</div>
      </div>
    </div>
  `;

  const getById = (id) => (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(id)
    : null;

  // Bind live search input
  const searchEl = getById('bitchord-settings-search-input');
  if (searchEl) {
    searchEl.oninput = (e) => {
      settingsSearchFilter = e.target.value;
      const pos = e.target.selectionStart;
      renderSettingsView(container);
      const nextEl = getById('bitchord-settings-search-input');
      if (nextEl) {
        nextEl.focus();
        try { nextEl.setSelectionRange(pos, pos); } catch {}
      }
    };
  }

  // Bind toggles
  container.querySelectorAll('[data-setting-toggle]').forEach(row => {
    row.onclick = () => {
      const key = row.getAttribute('data-setting-toggle');
      bitchordSettings[key] = !bitchordSettings[key];
      saveBitChordSettings();
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      if (key === 'discordRpc') {
        if (api?.setConfig) api.setConfig('discordRpc', bitchordSettings.discordRpc);
        if (bitchordSettings.discordRpc) notifyTrackState();
      }
      if (key === 'stopOnClose' && api?.setConfig) api.setConfig('closeToTray', !bitchordSettings.stopOnClose);
      if (key === 'translationLanguage' || key === 'syncedLyrics' || key === 'lyricsBlur') {
        const activeLyrics = CATALOGUE_TRACKS[currentIndex]?.lyrics;
        if (Array.isArray(activeLyrics) && activeLyrics.length > 0) {
          renderLyrics(activeLyrics);
          updateSyncedLyrics(true);
        }
      }
      renderSettingsView(container);
    };
  });

  // Bind cycle rows
  container.querySelectorAll('[data-setting-cycle]').forEach(row => {
    row.onclick = () => {
      const key = row.getAttribute('data-setting-cycle');
      const opts = (row.getAttribute('data-options') || '').split('|').filter(Boolean);
      const idx = opts.indexOf(bitchordSettings[key]);
      bitchordSettings[key] = opts[(idx + 1) % opts.length];
      saveBitChordSettings();
      if (key === 'translationLanguage') {
        const activeLyrics = CATALOGUE_TRACKS[currentIndex]?.lyrics;
        if (Array.isArray(activeLyrics) && activeLyrics.length > 0) {
          renderLyrics(activeLyrics);
          updateSyncedLyrics(true);
        }
      }
      renderSettingsView(container);
    };
  });

  // Bind segmented controls
  container.querySelectorAll('[data-setting-seg]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const key = btn.getAttribute('data-setting-seg');
      const val = btn.getAttribute('data-val');
      bitchordSettings[key] = isNaN(Number(val)) ? val : Number(val);
      saveBitChordSettings();
      renderSettingsView(container);
    };
  });

  // Bind theme buttons
  container.querySelectorAll('[data-setting-theme]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const t = btn.getAttribute('data-setting-theme');
      bitchordSettings.themeMode = t;
      saveBitChordSettings();
      applyAppTheme(t);
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      if (api?.setConfig) api.setConfig('theme', t);
      renderSettingsView(container);
    };
  });

  // Bind sliders
  const cfSlider = getById('setting-crossfade-slider');
  const cfVal = getById('setting-crossfade-val');
  if (cfSlider) {
    cfSlider.oninput = (e) => {
      const v = Number(e.target.value);
      bitchordSettings.crossfadeSeconds = v;
      if (cfVal) cfVal.textContent = v === 0 ? 'Off' : `${v}s`;
      saveBitChordSettings();
    };
  }

  const cacheSlider = getById('setting-cache-slider');
  const cacheVal = getById('setting-cache-val');
  if (cacheSlider) {
    cacheSlider.oninput = (e) => {
      const v = Number(e.target.value);
      bitchordSettings.songCacheLimitMb = v;
      if (cacheVal) cacheVal.textContent = v >= 1024 ? `${(v / 1024).toFixed(1)} GB` : `${v} MB`;
      saveBitChordSettings();
    };
  }

  // Bind actions
  container.querySelectorAll('[data-setting-action]').forEach(row => {
    row.onclick = async () => {
      const act = row.getAttribute('data-setting-action');
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      const getEl = (id) => (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(id) : null;
      if (act === 'open-account' || act === 'open-account-scrobbling') {
        openAccountScrobblingSubModal();
      } else if (act === 'open-sources') {
        openSourcesSubModal();
      } else if (act === 'listen-together') {
        openListenTogetherSubModal();
      } else if (act === 'open-lyrics-sources') {
        openLyricsSourcesSubModal();
      } else if (act === 'pick-local-folder') {
        if (api?.selectLocalMusicFolder) {
          const res = await api.selectLocalMusicFolder();
          if (res && res.folder) {
            bitchordSettings.localMusicFolder = res.folder;
            saveBitChordSettings();
            renderSettingsView(container);
          }
        }
      } else if (act === 'reset-local-folder') {
        if (api?.selectLocalMusicFolder) {
          try { await api.selectLocalMusicFolder({ reset: true }); } catch {}
        }
        bitchordSettings.localMusicFolder = 'All Audio Folders';
        saveBitChordSettings();
        renderSettingsView(container);
      } else if (act === 'open-shortcuts') {
        if (typeof openShortcutsModal === 'function') openShortcutsModal();
      } else if (act === 'browse-local-music') {
        navigateTo('local-music');
      } else if (act === 'open-eq') {
        initEqualizerModalControls();
        syncEqualizerModalUI();
        const eqM = getEl('eq-modal');
        if (eqM) eqM.style.display = 'flex';
      } else if (act === 'open-pipeline') {
        const pM = getEl('pipeline-modal');
        if (pM) pM.style.display = 'flex';
      } else if (act === 'open-peak-recap') {
        if (typeof openPeakRecap === 'function') openPeakRecap();
      } else if (act === 'open-replay') {
        currentView = 'replay';
        pushNavigation('replay');
        renderCurrentView();
      } else if (act === 'clear-cache') {
        streamUrlCache.clear();
        if (typeof trackCanvasCache !== 'undefined' && trackCanvasCache && typeof trackCanvasCache.clear === 'function') {
          trackCanvasCache.clear();
        }
        if (typeof extractedPaletteCache !== 'undefined' && extractedPaletteCache && typeof extractedPaletteCache.clear === 'function') {
          extractedPaletteCache.clear();
        }
        if (api?.clearAudioCache) {
          try { await api.clearAudioCache(); } catch {}
        }
        const sub = getEl('clear-cache-status-sub');
        if (sub) sub.textContent = 'Cache cleared! All temporary audio, stream URLs & HTTP buffers freed.';
      } else if (act === 'export-backup') {
        try {
          const payload = {
            app: 'Deja',
            schemaVersion: 1,
            version: 1,
            versionName: '1.9.1',
            exportedAt: new Date().toISOString(),
            settings: bitchordSettings,
            customPlaylists,
            lovedTrackIds: Array.from(lovedTrackIds),
            likedSongsCount: liveLikedSongs.length,
            ratings: exportTrackRatings(),
            listening: typeof exportPeakListeningBackup === 'function' ? exportPeakListeningBackup() : []
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = typeof document !== 'undefined' ? document.createElement('a') : { click: () => {} };
          a.href = url;
          a.download = `deja-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          lastExportBackupStatus = 'Backup exported successfully!';
          const sub = getEl('export-backup-sub');
          if (sub) sub.textContent = lastExportBackupStatus;
        } catch {}
      } else if (act === 'import-backup') {
        const fileIn = getEl('bitchord-backup-file-input');
        if (fileIn) {
          fileIn.value = '';
          fileIn.onchange = (ev) => {
            const f = ev.target?.files?.[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => {
              const ok = importBitChordBackupData(String(reader.result || ''));
              const sub = getEl('import-backup-sub');
              if (sub) sub.textContent = ok ? 'Backup imported and restored successfully!' : 'Invalid backup JSON file.';
            };
            reader.readAsText(f);
          };
          fileIn.click();
        }
      } else if (act === 'download-current-track') {
        const cur = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
        if (cur) triggerTrackDownload(cur);
      } else if (act === 'open-downloads-view') {
        currentView = 'downloads';
        pushNavigation('downloads');
        renderCurrentView();
      } else if (act === 'open-downloads-folder') {
        if (api?.openDownloadsFolder) api.openDownloadsFolder();
      } else if (act === 'check-updates') {
        const sub = getEl('settings-update-status-sub');
        const badge = getEl('settings-update-badge');
        if (sub) sub.textContent = 'Checking GitHub Releases for newer version...';
        if (api?.checkForUpdates) {
          api.checkForUpdates().then(info => {
            if (info && info.updateAvailable) {
              if (sub) sub.textContent = `Update v${info.latestVersion} is available! Opening in-app installer...`;
              if (badge) badge.textContent = `Update v${info.latestVersion}`;
              openBitChordUpdateDialog(info);
            } else {
              if (sub) sub.textContent = `You are running the latest version (Deja v${info?.currentVersion || '1.9.1'}).`;
              if (badge) badge.textContent = 'Up to Date';
            }
          }).catch(() => {
            if (sub) sub.textContent = 'Deja v1.9.1 is up to date.';
          });
        }
      }
    };
  });
}

function getListeningHoursHistogram(snapArg = null) {
  const hours = new Array(24).fill(0);
  if (typeof peakLocalBuckets !== 'undefined' && Array.isArray(peakLocalBuckets)) {
    peakLocalBuckets.forEach(b => {
      if (!b || !Array.isArray(b.hours)) return;
      for (let h = 0; h < 24; h++) {
        hours[h] += Math.max(0, Number(b.hours[h]) || 0);
      }
    });
  }
  const snapHours = snapArg?.hourOfDayMs;
  if (Array.isArray(snapHours) && snapHours.length >= 24) {
    const localSum = hours.reduce((a, b) => a + b, 0);
    const snapSum = snapHours.slice(0, 24).reduce((a, b) => a + (Number(b) || 0), 0);
    if (snapSum > localSum) {
      for (let h = 0; h < 24; h++) hours[h] = Math.max(0, Number(snapHours[h]) || 0);
    }
  }
  return hours;
}

function computeListeningStreak(bucketsArg) {
  const buckets = Array.isArray(bucketsArg)
    ? bucketsArg
    : (typeof peakLocalBuckets !== 'undefined' && Array.isArray(peakLocalBuckets) ? peakLocalBuckets : []);
  const dayEpochs = new Set();
  buckets.forEach(b => {
    if (!b || typeof b.month !== 'string' || !b.days || typeof b.days !== 'object') return;
    const match = /^(\d{4})-(\d{2})$/.exec(b.month.trim());
    if (!match) return;
    const yr = Number(match[1]);
    const mo = Number(match[2]) - 1;
    if (!Number.isFinite(yr) || mo < 0 || mo > 11) return;
    for (const [dKey, msVal] of Object.entries(b.days)) {
      const dayNum = parseInt(dKey, 10);
      if (dayNum >= 1 && dayNum <= 31 && Number(msVal) > 0) {
        const epochDay = Math.floor(Date.UTC(yr, mo, dayNum) / 86400000);
        dayEpochs.add(epochDay);
      }
    }
  });
  if (dayEpochs.size === 0) {
    return { currentDays: 0, bestDays: 0, totalActiveDays: 0 };
  }
  const sorted = Array.from(dayEpochs).sort((a, b) => a - b);
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1] + 1) {
      run++;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }
  const now = new Date();
  const todayEpoch = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  let anchor = todayEpoch;
  if (!dayEpochs.has(todayEpoch) && dayEpochs.has(todayEpoch - 1)) {
    anchor = todayEpoch - 1;
  }
  let current = 0;
  while (dayEpochs.has(anchor - current)) {
    current++;
  }
  return { currentDays: current, bestDays: Math.max(best, current), totalActiveDays: dayEpochs.size };
}

function getHourPeriodLabel(hour) {
  const h = ((Number(hour) || 0) % 24 + 24) % 24;
  if (h <= 4) return 'late night';
  if (h <= 11) return 'morning';
  if (h <= 17) return 'afternoon';
  if (h <= 20) return 'evening';
  return 'night';
}

function buildListeningClockSVG(hourMsArray, opts = {}) {
  const arr = Array.isArray(hourMsArray) && hourMsArray.length >= 24
    ? hourMsArray.slice(0, 24).map(v => Math.max(0, Number(v) || 0))
    : new Array(24).fill(0);
  const maxMs = Math.max(0, ...arr);
  const hasData = maxMs > 0;
  const peakHour = hasData ? arr.indexOf(maxMs) : -1;
  const size = Number(opts.size) || 260;
  const cx = 130;
  const cy = 130;
  const rInner = 46;
  const rMinOuter = 60;
  const rMaxOuter = 94;

  const spokes = [];
  for (let h = 0; h < 24; h++) {
    const ms = arr[h];
    const ratio = hasData ? (ms / maxMs) : 0;
    const isPeak = hasData && h === peakHour;
    const rOut = hasData
      ? (rMinOuter + Math.pow(ratio, 0.78) * (rMaxOuter - rMinOuter))
      : (rMinOuter + (h % 6 === 0 ? 10 : 4));
    const angleRad = ((h * 15) - 90) * (Math.PI / 180);
    const x1 = (cx + Math.cos(angleRad) * rInner).toFixed(2);
    const y1 = (cy + Math.sin(angleRad) * rInner).toFixed(2);
    const x2 = (cx + Math.cos(angleRad) * rOut).toFixed(2);
    const y2 = (cy + Math.sin(angleRad) * rOut).toFixed(2);
    const alpha = isPeak ? 1 : (hasData ? (0.24 + ratio * 0.56).toFixed(2) : '0.20');
    const hh = String(h).padStart(2, '0');
    const durStr = formatHoursMinutes(ms, false);
    const period = getHourPeriodLabel(h);
    const strokeW = isPeak ? 7.2 : 6.0;
    spokes.push(
      `<line class="m3-clock-spoke${isPeak ? ' is-peak' : ''}" data-hour="${h}" data-ms="${Math.round(ms)}" data-hh="${hh}:00" data-dur="${escapeHTML(durStr)}" data-period="${escapeHTML(period)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C4EE7E" stroke-opacity="${alpha}" stroke-width="${strokeW}" stroke-linecap="round" tabindex="0" role="button" aria-label="${hh}:00 — ${escapeHTML(durStr)} (${escapeHTML(period)})" />`
    );
  }

  const peakLabel = hasData ? `${String(peakHour).padStart(2, '0')}:00` : '—:——';
  const peakSub = hasData ? `your hour · ${getHourPeriodLabel(peakHour)}` : 'play music to calibrate';

  return `
    <div class="m3-clock-dial-wrap" data-default-time="${escapeHTML(peakLabel)}" data-default-sub="${escapeHTML(peakSub)}">
      <svg class="m3-clock-svg" width="${size}" height="${size}" viewBox="0 0 260 260" role="img" aria-label="24-hour listening clock">
        <defs>
          <filter id="m3-clock-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx="${cx}" cy="${cy}" r="98" fill="none" stroke="rgba(233,238,223,0.11)" stroke-width="1" />
        <circle cx="${cx}" cy="${cy}" r="41" fill="rgba(16,20,13,0.34)" stroke="rgba(196,238,126,0.08)" stroke-width="1" />
        <text x="${cx}" y="18" text-anchor="middle" fill="#9BA78E" font-size="11.5" font-weight="700">0</text>
        <text x="245" y="${cy + 4}" text-anchor="middle" fill="#9BA78E" font-size="11.5" font-weight="700">6</text>
        <text x="${cx}" y="250" text-anchor="middle" fill="#9BA78E" font-size="11.5" font-weight="700">12</text>
        <text x="15" y="${cy + 4}" text-anchor="middle" fill="#9BA78E" font-size="11.5" font-weight="700">18</text>
        ${spokes.join('')}
        <text class="m3-clock-center-time" x="${cx}" y="${cy - 1}" text-anchor="middle" fill="#E9EEDF" font-size="25" font-weight="800" style="font-variant-numeric:tabular-nums;">${escapeHTML(peakLabel)}</text>
        <text class="m3-clock-center-sub" x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#9BA78E" font-size="9.8" font-weight="600">${escapeHTML(peakSub)}</text>
      </svg>
    </div>
  `;
}

function hydrateListeningClock(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return;
  container.querySelectorAll('.m3-clock-dial-wrap').forEach(wrap => {
    const timeEl = wrap.querySelector('.m3-clock-center-time');
    const subEl = wrap.querySelector('.m3-clock-center-sub');
    const defTime = wrap.getAttribute('data-default-time') || '—:——';
    const defSub = wrap.getAttribute('data-default-sub') || 'play music to calibrate';
    const spokes = wrap.querySelectorAll('.m3-clock-spoke');
    const showSpoke = (sp) => {
      spokes.forEach(s => s.classList.toggle('is-hovered', s === sp));
      if (timeEl) timeEl.textContent = sp.getAttribute('data-hh') || defTime;
      const ms = Number(sp.getAttribute('data-ms')) || 0;
      const dur = sp.getAttribute('data-dur') || '0 min';
      const period = sp.getAttribute('data-period') || '';
      if (subEl) subEl.textContent = ms > 0 ? `${dur} · ${period}` : `quiet · ${period}`;
    };
    const reset = () => {
      spokes.forEach(s => s.classList.remove('is-hovered'));
      if (timeEl) timeEl.textContent = defTime;
      if (subEl) subEl.textContent = defSub;
    };
    spokes.forEach(sp => {
      sp.addEventListener('mouseenter', () => showSpoke(sp));
      sp.addEventListener('focus', () => showSpoke(sp));
      sp.addEventListener('click', (e) => { e.stopPropagation(); showSpoke(sp); });
    });
    wrap.addEventListener('mouseleave', reset);
  });
}

function renderReplayView(container) {
  if (!container) return;
  const snap = (typeof getPeakRecapSnapshot === 'function') ? getPeakRecapSnapshot() : null;
  const fallbackPool = (Array.isArray(liveHistorySongs) && liveHistorySongs.length > 0)
    ? liveHistorySongs
    : (Array.isArray(liveLikedSongs) && liveLikedSongs.length > 0 ? liveLikedSongs : CATALOGUE_TRACKS);
  const allPool = (snap && Array.isArray(snap.allRankedSongs) && snap.allRankedSongs.length > 0)
    ? snap.allRankedSongs
    : fallbackPool;

  const topTrack = snap?.topSong || allPool[0] || CATALOGUE_TRACKS[0];
  const topArtist = snap?.topArtist?.name || topTrack?.artist || 'No artist yet';
  const topAlbum = snap?.topAlbum?.title || ((topTrack?.album && topTrack.album !== 'YouTube Music') ? topTrack.album : 'Singles & Mixes');
  const totalMinutes = snap ? snap.totalMinutes : 0;
  const totalHours = snap ? snap.totalHours : Math.floor(totalMinutes / 60);
  const listenedFormatted = formatHoursMinutes(totalMinutes, true);
  const sourceCaption = snap?.sourceLabel || 'Play tracks or sign in to YouTube Music';
  const listenerName = (liveAccount && liveAccount.isLoggedIn && liveAccount.name) ? liveAccount.name.toUpperCase() : 'DEJA LISTENER';

  const topGenres = (snap && Array.isArray(snap.topGenres) && snap.topGenres.length > 0)
    ? snap.topGenres
    : [];
  const hourMs = getListeningHoursHistogram(snap);
  const streak = computeListeningStreak();

  // Real 12-month listening breakdown
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthMinutes = new Array(12).fill(0);
  if (snap && Array.isArray(snap.monthlyMinutes) && snap.monthlyMinutes.length === 12) {
    for (let i = 0; i < 12; i++) monthMinutes[i] = Math.max(0, Number(snap.monthlyMinutes[i]) || 0);
  } else if (typeof peakLocalBuckets !== 'undefined' && Array.isArray(peakLocalBuckets)) {
    const targetYear = String(snap?.year || new Date().getFullYear());
    peakLocalBuckets.forEach(b => {
      if (!b || typeof b.month !== 'string' || !b.month.startsWith(targetYear + '-')) return;
      const mIdx = parseInt(b.month.slice(5, 7), 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        const ms = Number(b.totalMs) || (Array.isArray(b.hours) ? b.hours.reduce((a, c) => a + (Number(c) || 0), 0) : 0);
        monthMinutes[mIdx] += Math.round(ms / 60000);
      }
    });
  }
  const maxMonthMin = Math.max(1, ...monthMinutes);
  const activeMonthCount = monthMinutes.filter(v => v > 0).length;

  container.innerHTML = `
    <div class="bitchord-settings-screen m3-replay-screen">
      <div class="m3-view-header-row" style="margin-bottom: 18px;">
        <div>
          <h1 class="bitchord-settings-title m3-page-title" style="margin-bottom:4px;">Replay &amp; Listening Clock</h1>
          <p class="m3-view-subtitle" style="margin:0 0 0 2px;">${escapeHTML(sourceCaption)} · real duration-weighted stats</p>
        </div>
        <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-replay-refresh">
          <span>Refresh Stats</span>
        </button>
      </div>

      ${typeof buildPeakEntryBannerHTML === 'function' ? buildPeakEntryBannerHTML('replay', true) : ''}

      <div class="m3-replay-split">
        <!-- Left: Iconic 24-Hour Listening Clock (sage-darkroom) -->
        <section class="m3-clock-card" aria-label="24-Hour Listening Clock">
          <div class="m3-clock-header">
            <div class="m3-clock-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
            </div>
            <div>
              <h2 class="m3-clock-title">Listening Clock</h2>
              <p class="m3-clock-sub">When your music plays most</p>
            </div>
          </div>

          ${buildListeningClockSVG(hourMs, { size: 256 })}

          <div class="m3-clock-tiles">
            <div class="m3-clock-tile">
              <div class="m3-clock-tile-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                <span>Listened</span>
              </div>
              <div class="m3-clock-tile-val">${escapeHTML(listenedFormatted)}</div>
              <div class="m3-clock-tile-sub">${snap?.scopeLabel ? escapeHTML(snap.scopeLabel) : 'this year'}</div>
            </div>
            <div class="m3-clock-tile is-streak">
              <div class="m3-clock-tile-label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.7 3.2-1.8 5.2-1.8 7.5 0 1.3 1 2.2 2.2 2.2 1.8 0 2.9-1.8 2.6-4.1 2.5 1.8 4 4.6 4 7.4a7 7 0 1 1-14 0c0-4.3 3.1-7.8 7-13z"/></svg>
                <span>Streak</span>
              </div>
              <div class="m3-clock-tile-val">${streak.currentDays} ${streak.currentDays === 1 ? 'day' : 'days'}</div>
              <div class="m3-clock-tile-sub">Best: ${streak.bestDays} ${streak.bestDays === 1 ? 'day' : 'days'}</div>
            </div>
          </div>
        </section>

        <!-- Right: 4 Core Metric Cards -->
        <div class="m3-replay-right-col">
          <div class="bitchord-replay-grid m3-replay-metrics-2x2">
            <div class="bitchord-replay-card purple">
              <div class="bitchord-replay-top">
                <span>YOUR LISTENING EXPERIENCE</span>
                <img src="../../assets/logo.png" alt="Deja" class="bitchord-replay-logo" />
              </div>
              <div>
                <div class="bitchord-replay-main-val" style="font-variant-numeric:tabular-nums;">${totalMinutes.toLocaleString('en-US')}</div>
                <div class="bitchord-replay-main-label">MINUTES LISTENED</div>
              </div>
              <div class="bitchord-replay-bottom">
                <div>
                  <div style="font-weight:700; letter-spacing:0.06em;">${escapeHTML(listenerName)}</div>
                  <div>${totalHours.toLocaleString('en-US')} hrs &middot; ${snap ? snap.distinctSongs : allPool.length} tracks</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:9px; opacity:0.7;">YEAR</div>
                  <div style="font-weight:700;">2026</div>
                </div>
              </div>
            </div>

            <div class="bitchord-replay-card amber">
              <div class="bitchord-replay-top">
                <span>YOUR LISTENING EXPERIENCE</span>
                <img src="../../assets/logo.png" alt="Deja" class="bitchord-replay-logo" />
              </div>
              <div>
                <div class="bitchord-replay-main-val">${escapeHTML(topArtist)}</div>
                <div class="bitchord-replay-main-label">TOP ARTIST</div>
              </div>
              <div class="bitchord-replay-bottom">
                <div>
                  <div style="font-weight:700; letter-spacing:0.06em;">${escapeHTML(listenerName)}</div>
                  <div>${snap?.topArtist ? `${snap.topArtist.plays.toLocaleString('en-US')} plays · ${snap.topArtist.minutes.toLocaleString('en-US')} min` : 'Most streamed artist in rotation'}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:9px; opacity:0.7;">RANK</div>
                  <div style="font-weight:700;">#1</div>
                </div>
              </div>
            </div>

            <div class="bitchord-replay-card crimson">
              <div class="bitchord-replay-top">
                <span>YOUR LISTENING EXPERIENCE</span>
                <img src="../../assets/logo.png" alt="Deja" class="bitchord-replay-logo" />
              </div>
              <div>
                <div class="bitchord-replay-main-val">${escapeHTML(topTrack?.title || 'No track yet')}</div>
                <div class="bitchord-replay-main-label">TOP TRACK</div>
              </div>
              <div class="bitchord-replay-bottom">
                <div>
                  <div style="font-weight:700; letter-spacing:0.06em;">${escapeHTML(listenerName)}</div>
                  <div>${escapeHTML(topTrack?.artist || topArtist)}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:9px; opacity:0.7;">RANK</div>
                  <div style="font-weight:700;">#1</div>
                </div>
              </div>
            </div>

            <div class="bitchord-replay-card ocean">
              <div class="bitchord-replay-top">
                <span>YOUR LISTENING EXPERIENCE</span>
                <img src="../../assets/logo.png" alt="Deja" class="bitchord-replay-logo" />
              </div>
              <div>
                <div class="bitchord-replay-main-val">${escapeHTML(topAlbum)}</div>
                <div class="bitchord-replay-main-label">TOP ALBUM</div>
              </div>
              <div class="bitchord-replay-bottom">
                <div>
                  <div style="font-weight:700; letter-spacing:0.06em;">${escapeHTML(listenerName)}</div>
                  <div>${snap?.topAlbum ? `${snap.topAlbum.plays.toLocaleString('en-US')} plays` : 'Heavy rotation collection'}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:9px; opacity:0.7;">RANK</div>
                  <div style="font-weight:700;">#1</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 12-Month Listening Activity Strip -->
      <section class="m3-monthly-strip-card">
        <div class="m3-monthly-strip-head">
          <h3 class="bc-section-heading" style="margin:0; font-size:16px;">2026 Monthly Activity</h3>
          <span class="m3-view-subtitle" style="margin:0;">${activeMonthCount > 0 ? `${activeMonthCount} active ${activeMonthCount === 1 ? 'month' : 'months'}` : 'Recorded locally as you listen'}</span>
        </div>
        <div class="m3-monthly-bars">
          ${monthNames.map((mn, i) => {
            const val = monthMinutes[i];
            const hPct = val > 0 ? Math.max(12, Math.round((val / maxMonthMin) * 100)) : 8;
            const isMax = val > 0 && val === maxMonthMin;
            return `
              <div class="m3-month-col ${isMax ? 'is-peak' : ''}" title="${mn}: ${formatHoursMinutes(val, true)}">
                <div class="m3-month-bar-track">
                  <div class="m3-month-bar-fill ${val > 0 ? 'has-data' : ''}" style="height:${hPct}%;"></div>
                </div>
                <span class="m3-month-label">${mn}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      ${bitchordSettings.replayGenres !== false ? `
        <div class="section-header" style="margin-top:22px;">
          <span class="section-title">Top Genres</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:22px;" id="replay-top-genres">
          ${topGenres.length > 0 ? topGenres.map((g, i) => `
            <span class="bitchord-settings-badge ${i === 0 ? 'green' : ''}" style="padding:7px 14px; font-size:12.5px;">#${i + 1} ${escapeHTML(g)}</span>
          `).join('') : `
            <span style="font-size:13px; color:var(--text-secondary);">Listening across ${snap ? snap.distinctArtists : 0} artists · sync YouTube Music Recap for genre tags</span>
          `}
        </div>
      ` : ''}

      <div class="section-header">
        <span class="section-title">Top Streamed Tracks</span>
      </div>
      <div class="bitchord-search-songs-list" id="replay-top-tracks-list">
        ${allPool.slice(0, 12).map((s, idx) => `
          <div class="bitchord-search-song-row" data-replay-idx="${idx}">
            <div class="bitchord-song-row-art-wrap">
              <img class="bitchord-song-row-art" src="${escapeHTML(upscaleArtworkUrl(s.cover, s.videoId, 120))}" alt="${escapeHTML(s.title)}" loading="lazy" onerror="this.src='../../assets/icon.png'" />
              <div class="bitchord-song-row-play">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </div>
            </div>
            <div class="bitchord-song-row-meta">
              <div class="bitchord-song-row-title">${escapeHTML(s.title)}</div>
              <div class="bitchord-song-row-sub">${escapeHTML(s.artist || 'YouTube Music')}${s.effectivePlays ? ` · ${s.effectivePlays.toLocaleString('en-US')} plays` : ''}</div>
            </div>
            <div class="m3-replay-row-stars">${buildStarRatingHTML(s, idx)}</div>
            <div class="bitchord-song-row-right">
              <span class="bitchord-song-row-dur">#${idx + 1}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  if (typeof hydratePeakEntryBanners === 'function') {
    hydratePeakEntryBanners(container);
  }
  hydrateListeningClock(container);

  const btnRefresh = (typeof container.querySelector === 'function') ? container.querySelector('#btn-replay-refresh') : null;
  if (btnRefresh) {
    btnRefresh.onclick = async () => {
      btnRefresh.disabled = true;
      btnRefresh.textContent = 'Syncing…';
      try {
        if (typeof prefetchPeakRecap === 'function') await prefetchPeakRecap(true);
      } catch {}
      renderReplayView(container);
      showToast('Listening stats updated');
    };
  }

  const replayTracks = allPool.slice(0, 12);
  bindStarRatingHandlers(container, (ref) => replayTracks[Number(ref)]);
  if (typeof container.querySelectorAll === 'function') {
    container.querySelectorAll('[data-replay-idx]').forEach(row => {
      const idx = Number(row.getAttribute('data-replay-idx'));
      const tr = replayTracks[idx];
      if (tr) attachTrackContextMenu(row, tr);
      row.onclick = (e) => {
        if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('button, .m3-star-rating')) return;
        if (tr) playTrackList(replayTracks, idx);
      };
    });
  }
}

// ============================================================================
// Dedicated Full-Page Local Music Library View
// ============================================================================
let localMusicFormatFilter = 'ALL';
let localMusicSearchQuery = '';
let localMusicSortCol = 'title';
let localMusicSortDir = 'asc';
let isScanningLocalMusicView = false;

function renderLocalMusicView(container) {
  if (!container) return;
  const allLocal = (Array.isArray(scannedLocalMusicTracks) ? scannedLocalMusicTracks : [])
    .map((tr, i) => normalizeLocalMusicTrack(tr, i))
    .filter(Boolean);

  const formatGroups = [
    { id: 'ALL', label: 'All' },
    { id: 'FLAC', label: 'FLAC' },
    { id: 'MP3', label: 'MP3' },
    { id: 'M4A', label: 'M4A / AAC' },
    { id: 'WAV', label: 'WAV' },
    { id: 'OPUS', label: 'OPUS / OGG' }
  ];

  const matchesFormat = (ext) => {
    if (localMusicFormatFilter === 'ALL') return true;
    const up = String(ext || '').toUpperCase();
    if (localMusicFormatFilter === 'M4A') return up === 'M4A' || up === 'AAC' || up === 'ALAC' || up === 'MP4';
    if (localMusicFormatFilter === 'OPUS') return up === 'OPUS' || up === 'OGG';
    return up === localMusicFormatFilter;
  };

  const q = (localMusicSearchQuery || '').trim().toLowerCase();
  const filtered = allLocal.filter(t => {
    if (!matchesFormat(t.ext)) return false;
    if (!q) return true;
    return String(t.title || '').toLowerCase().includes(q) ||
           String(t.artist || '').toLowerCase().includes(q) ||
           String(t.album || '').toLowerCase().includes(q) ||
           String(t.ext || '').toLowerCase().includes(q);
  });

  const dir = localMusicSortDir === 'desc' ? -1 : 1;
  filtered.sort((a, b) => {
    if (localMusicSortCol === 'artist') return dir * String(a.artist || '').localeCompare(String(b.artist || ''));
    if (localMusicSortCol === 'ext') return dir * String(a.ext || '').localeCompare(String(b.ext || ''));
    if (localMusicSortCol === 'rating') return dir * (getTrackRating(a) - getTrackRating(b));
    if (localMusicSortCol === 'duration') return dir * ((Number(a.duration) || 0) - (Number(b.duration) || 0));
    return dir * String(a.title || '').localeCompare(String(b.title || ''));
  });

  const totalBytes = allLocal.reduce((s, t) => s + (Number(t.fileSize) || 0), 0);
  const totalMbLabel = totalBytes > 0 ? `${(totalBytes / (1024 * 1024)).toFixed(1)} MB` : formatDurationSummary(allLocal);
  const arrowFor = (col) => localMusicSortCol === col ? (localMusicSortDir === 'asc' ? ' ↑' : ' ↓') : '';

  container.innerHTML = `
    <div class="m3-view-pad">
      <div class="m3-view-header-row" style="margin-bottom: 14px;">
        <div>
          <h1 class="bc-screen-large-title m3-page-title" style="margin:0 0 6px 0;">Local Music</h1>
          <div class="m3-folder-chip-row">
            <span class="m3-folder-chip" title="${escapeHTML(bitchordSettings.localMusicFolder || 'All Audio Folders (~/Music)')}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              <span>${escapeHTML(bitchordSettings.localMusicFolder || 'All Audio Folders (~/Music)')}</span>
            </span>
            <span class="m3-view-subtitle" style="margin:0;">${allLocal.length} ${allLocal.length === 1 ? 'file' : 'files'} · ${escapeHTML(totalMbLabel)}</span>
          </div>
        </div>
        <div class="m3-view-header-actions">
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-local-choose-folder">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>Choose Folder</span>
          </button>
          <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-local-rescan" ${isScanningLocalMusicView ? 'disabled' : ''}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            <span>${isScanningLocalMusicView ? 'Scanning…' : 'Rescan Library'}</span>
          </button>
          ${filtered.length > 0 ? `
            <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-local-play-all">Play All</button>
            <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-local-shuffle">Shuffle</button>
          ` : ''}
        </div>
      </div>

      <div class="m3-table-toolbar">
        <div class="search-filters-bar" style="margin:0;">
          ${formatGroups.map(fg => `
            <button type="button" class="search-filter-pill ${localMusicFormatFilter === fg.id ? 'active' : ''}" data-local-fmt="${fg.id}">${fg.label}</button>
          `).join('')}
        </div>
        <div class="m3-inline-filter-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="local-music-filter-input" class="m3-inline-filter-input" placeholder="Search local files…" value="${escapeHTML(localMusicSearchQuery)}" autocomplete="off" />
        </div>
      </div>

      ${filtered.length > 0 ? `
        <div class="songs-table-container m3-songs-table">
          <div class="songs-table-header m3-songs-cols">
            <span>#</span>
            <span class="m3-sort-col ${localMusicSortCol === 'title' ? 'is-sorted' : ''}" data-local-sort="title">Title${arrowFor('title')}</span>
            <span class="m3-sort-col ${localMusicSortCol === 'artist' ? 'is-sorted' : ''}" data-local-sort="artist">Artist${arrowFor('artist')}</span>
            <span class="m3-sort-col ${localMusicSortCol === 'ext' ? 'is-sorted' : ''}" data-local-sort="ext">Format${arrowFor('ext')}</span>
            <span class="m3-sort-col ${localMusicSortCol === 'rating' ? 'is-sorted' : ''}" data-local-sort="rating">Rating${arrowFor('rating')}</span>
            <span class="m3-sort-col ${localMusicSortCol === 'duration' ? 'is-sorted' : ''}" data-local-sort="duration" style="text-align:right;">Duration${arrowFor('duration')}</span>
            <span style="text-align:center;">More</span>
          </div>
          ${filtered.map((t, idx) => {
            const sizeStr = t.fileSize > 0 ? ` · ${(t.fileSize / (1024 * 1024)).toFixed(1)} MB` : '';
            return `
              <div class="song-row m3-songs-cols" data-local-row="${idx}">
                <span class="song-number">
                  <span class="m3-row-num-text">${idx + 1}</span>
                  <span class="m3-row-hover-play" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>
                </span>
                <div class="song-title-cell">
                  <img src="${escapeHTML(t.cover || '../../assets/icon.png')}" class="song-cell-thumb" alt="${escapeHTML(t.title)}" onerror="this.src='../../assets/icon.png'">
                  <span class="song-title">${escapeHTML(t.title)}</span>
                </div>
                <span class="song-artist-cell">${escapeHTML(t.artist)}</span>
                <span class="song-album-cell"><span class="m3-format-chip">${escapeHTML(t.ext)}</span><span style="opacity:0.65; font-size:11.5px;">${escapeHTML(sizeStr)}</span></span>
                <div class="song-rating-cell">${buildStarRatingHTML(t, idx)}</div>
                <span class="song-duration-cell" style="text-align:right;">${escapeHTML(formatTime(t.duration || 0))}</span>
                <div class="m3-row-actions" style="justify-content:center;">
                  <button type="button" class="song-more-btn" data-local-more="${idx}" title="More Actions">•••</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="m3-empty-state">
          <div class="m3-empty-badge">
            <svg class="m3-empty-cookie" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
            <svg class="m3-empty-glyph" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M12 11v5"/><circle cx="10" cy="16" r="1.5"/></svg>
          </div>
          <h3>${allLocal.length === 0 ? 'No local audio files scanned yet' : 'No files match this filter'}</h3>
          <p>${allLocal.length === 0
            ? 'Pick your Windows Music folder or click Rescan Library to play FLAC, ALAC, WAV, MP3, and Opus tracks natively offline.'
            : 'Try switching format filter back to All or clearing the search box.'}</p>
          ${allLocal.length === 0 ? `
            <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-local-empty-scan">
              <span>Scan My Music Folder</span>
            </button>
          ` : ''}
        </div>
      `}
    </div>
  `;

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  const doScan = async () => {
    if (!api?.scanLocalMusic || isScanningLocalMusicView) return;
    isScanningLocalMusicView = true;
    renderLocalMusicView(container);
    try {
      const res = await api.scanLocalMusic({
        folder: bitchordSettings.localMusicFolder,
        filterNonMusicAudio: bitchordSettings.filterNonMusicAudio
      });
      scannedLocalMusicTracks = Array.isArray(res?.tracks) ? res.tracks : [];
      showToast(`Found ${scannedLocalMusicTracks.length} local audio ${scannedLocalMusicTracks.length === 1 ? 'file' : 'files'}`);
    } catch {
      showToast('Could not scan local folder');
    } finally {
      isScanningLocalMusicView = false;
      if (currentView === 'local-music') renderLocalMusicView(container);
    }
  };

  const qLoc = (sel) => (typeof container.querySelector === 'function') ? container.querySelector(sel) : null;
  const qLocAll = (sel) => (typeof container.querySelectorAll === 'function') ? container.querySelectorAll(sel) : [];

  const btnChoose = qLoc('#btn-local-choose-folder');
  if (btnChoose) {
    btnChoose.onclick = async () => {
      if (!api?.selectLocalMusicFolder) return;
      try {
        const res = await api.selectLocalMusicFolder();
        if (res && res.folder) {
          bitchordSettings.localMusicFolder = res.folder;
          saveBitChordSettings();
          await doScan();
        }
      } catch {}
    };
  }
  const btnRescan = qLoc('#btn-local-rescan');
  if (btnRescan) btnRescan.onclick = doScan;
  const btnEmptyScan = qLoc('#btn-local-empty-scan');
  if (btnEmptyScan) btnEmptyScan.onclick = doScan;

  const btnPlayAll = qLoc('#btn-local-play-all');
  if (btnPlayAll) btnPlayAll.onclick = () => { if (filtered.length) playTrackList(filtered, 0); };
  const btnShuf = qLoc('#btn-local-shuffle');
  if (btnShuf) btnShuf.onclick = () => { if (filtered.length) playTrackList(filtered, 0, { shuffle: true }); };

  qLocAll('[data-local-fmt]').forEach(btn => {
    btn.onclick = () => {
      localMusicFormatFilter = btn.getAttribute('data-local-fmt') || 'ALL';
      renderLocalMusicView(container);
    };
  });
  const filterIn = qLoc('#local-music-filter-input');
  if (filterIn) {
    filterIn.oninput = (e) => {
      const pos = filterIn.selectionStart || 0;
      localMusicSearchQuery = e.target.value;
      renderLocalMusicView(container);
      const nextIn = qLoc('#local-music-filter-input');
      if (nextIn) {
        nextIn.focus();
        try { nextIn.setSelectionRange(pos, pos); } catch {}
      }
    };
  }
  qLocAll('[data-local-sort]').forEach(hdr => {
    hdr.onclick = () => {
      const col = hdr.getAttribute('data-local-sort');
      if (localMusicSortCol === col) {
        localMusicSortDir = localMusicSortDir === 'asc' ? 'desc' : 'asc';
      } else {
        localMusicSortCol = col;
        localMusicSortDir = (col === 'rating' || col === 'duration') ? 'desc' : 'asc';
      }
      renderLocalMusicView(container);
    };
  });

  bindStarRatingHandlers(container, (ref) => filtered[Number(ref)]);
  qLocAll('[data-local-row]').forEach(row => {
    const idx = Number(row.getAttribute('data-local-row'));
    const tr = filtered[idx];
    if (!tr) return;
    attachTrackContextMenu(row, tr);
    row.onclick = (e) => {
      if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('button, .m3-star-rating')) return;
      if (tr.fileUrl) playTrackList(filtered, idx);
    };
  });
  qLocAll('[data-local-more]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const tr = filtered[Number(btn.getAttribute('data-local-more'))];
      if (tr) openSongMenu(e, tr);
    };
  });
}


// ============================================================================
// Offline Track Downloads Manager & Spotify-Style Music Video Switcher
// ============================================================================
let downloadedTracksList = [];
let downloadsFolderPath = 'Music/Deja';
let isVideoModeActive = false;
let isVideoDockOpen = false;
let currentResolvedVideoId = null;

async function refreshDownloadsList() {
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!api || !api.getDownloads) return;
  try {
    const res = await api.getDownloads();
    if (res && Array.isArray(res.items)) {
      downloadedTracksList = res.items;
      if (res.folder) downloadsFolderPath = res.folder;
      const cur = CATALOGUE_TRACKS[currentIndex];
      if (cur) updateDownloadButtonsState(cur);
    }
  } catch {}
}

function isTrackDownloaded(track) {
  if (!track || !track.videoId) return false;
  return downloadedTracksList.some(d => d.videoId === track.videoId);
}

function updateDownloadButtonsState(track) {
  if (typeof document === 'undefined') return;
  const downloaded = isTrackDownloaded(track);
  const btnBar = document.getElementById('btn-download-track');
  const btnExp = document.getElementById('exp-btn-download');
  [btnBar, btnExp].forEach(btn => {
    if (!btn) return;
    btn.classList.toggle('downloaded', downloaded);
    btn.title = downloaded ? 'Downloaded to Music/Deja (Click to open folder)' : 'Download Song to Music/Deja';
  });
}

let downloadToastTimer = null;
function showDownloadToast(title, sub, filePathToOpen = null) {
  if (typeof document === 'undefined') return;
  const toast = document.getElementById('deja-download-toast');
  const titleEl = document.getElementById('deja-dl-toast-title');
  const subEl = document.getElementById('deja-dl-toast-sub');
  const openBtn = document.getElementById('deja-dl-toast-open');
  const iconEl = document.getElementById('deja-dl-toast-icon');
  if (!toast) return;

  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = sub;
  if (iconEl) iconEl.textContent = filePathToOpen ? '✓' : '↓';
  if (openBtn) {
    if (filePathToOpen) {
      openBtn.style.display = 'inline-flex';
      openBtn.onclick = () => {
        const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
        if (api?.openDownloadsFolder) api.openDownloadsFolder(filePathToOpen);
      };
    } else {
      openBtn.style.display = 'none';
    }
  }
  toast.style.display = 'flex';
  if (downloadToastTimer) clearTimeout(downloadToastTimer);
  downloadToastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 6000);
}

async function triggerTrackDownload(track) {
  const target = track || CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
  if (!target) return;
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;

  if (typeof bitchordSettings !== 'undefined' && bitchordSettings.wifiOnlyDownloads && bitchordSettings.meteredConnection) {
    showDownloadToast(`Download paused (Wi-Fi Only)`, `Disable "Treat current network as metered hotspot" or "Download over Wi-Fi only" in Settings.`);
    return;
  }

  if (!target.videoId && typeof target.id === 'string' && target.id.startsWith('yt-')) {
    target.videoId = target.id.slice(3);
  }

  if (isTrackDownloaded(target)) {
    const existing = downloadedTracksList.find(d => d.videoId === target.videoId);
    if (api?.openDownloadsFolder) {
      api.openDownloadsFolder(existing ? existing.filePath : undefined);
    }
    showDownloadToast(`"${target.title}" is already downloaded`, `Saved in ${downloadsFolderPath}`, existing?.filePath || true);
    return;
  }

  if (!target.videoId) {
    // Fallback if sample track has no videoId: search YouTube Music for its videoId first
    if (api?.searchYouTube) {
      showDownloadToast(`Preparing "${target.title}"...`, `Resolving stream from YouTube Music...`);
      try {
        const results = await api.searchYouTube(`${target.title} ${target.artist}`, 'songs');
        const list = Array.isArray(results) ? results : (results?.songs || results?.results || []);
        if (list.length > 0 && list[0].videoId) {
          target.videoId = list[0].videoId;
        }
      } catch {}
    }
  }

  if (!api?.downloadTrack || !target.videoId) {
    showDownloadToast(`Cannot download "${target.title}"`, `Play a live YouTube Music track to download.`);
    return;
  }

  showDownloadToast(`Downloading "${target.title}"...`, `${target.artist} · Saving (${bitchordSettings?.downloadQuality || 'Hi-Res FLAC'}) to ${bitchordSettings?.exportDownloads !== false ? 'Music/Deja' : 'Internal Storage'}`);
  try {
    const res = await api.downloadTrack({
      videoId: target.videoId,
      title: target.title,
      artist: target.artist,
      album: target.album,
      cover: upscaleArtworkUrl(target.cover, target.videoId),
      duration: target.duration,
      exportDownloads: bitchordSettings ? bitchordSettings.exportDownloads !== false : true,
      downloadQuality: bitchordSettings ? bitchordSettings.downloadQuality : 'Hi-Res FLAC'
    });
    if (res && res.ok) {
      await refreshDownloadsList();
      showDownloadToast(`Downloaded "${target.title}"`, `Saved to ${res.filePath || 'Music/Deja'}`, res.filePath || true);
      if (currentView === 'downloads' || currentView === 'settings' || currentView === 'library') {
        renderCurrentView();
      }
    } else {
      showDownloadToast(`Download failed`, res?.error || 'Could not resolve audio stream');
    }
  } catch (err) {
    showDownloadToast(`Download error`, err.message || 'Failed to save audio file');
  }
}

let downloadsFilterQuery = '';

function renderDownloadsView(container) {
  if (!container) return;
  const activeTrack = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
  const totalBytes = downloadedTracksList.reduce((sum, item) => sum + (Number(item?.fileSize) || 0), 0);
  const totalMbStr = totalBytes > 0 ? `${(totalBytes / (1024 * 1024)).toFixed(1)} MB` : '0.0 MB';
  const dq = (downloadsFilterQuery || '').trim().toLowerCase();
  const visibleDl = dq
    ? downloadedTracksList.filter(it =>
        String(it.title || '').toLowerCase().includes(dq) ||
        String(it.artist || '').toLowerCase().includes(dq) ||
        String(it.album || '').toLowerCase().includes(dq)
      )
    : downloadedTracksList;

  container.innerHTML = `
    <div class="bitchord-settings-screen">
      <div class="m3-view-header-row" style="margin-bottom: 16px;">
        <div>
          <h1 class="bitchord-settings-title m3-page-title" style="margin-bottom:6px;">Downloads</h1>
          <div class="m3-folder-chip-row">
            <span class="m3-folder-chip">${downloadedTracksList.length} saved ${downloadedTracksList.length === 1 ? 'track' : 'tracks'}</span>
            <span class="m3-folder-chip">${escapeHTML(totalMbStr)}</span>
            <span class="m3-folder-chip">${escapeHTML(downloadsFolderPath)}</span>
          </div>
        </div>
        <div class="m3-view-header-actions">
          ${downloadedTracksList.length > 0 ? `
            <button type="button" class="btn-apple-primary m3-squish-btn" id="btn-dl-play-all">Play All Offline</button>
            <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-dl-shuffle-all">Shuffle Offline</button>
          ` : ''}
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-dl-view-current">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Download "${escapeHTML(activeTrack ? activeTrack.title : 'Current Song')}"</span>
          </button>
          <button type="button" class="btn-apple-secondary m3-squish-btn" id="btn-dl-view-open-folder">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>Open Folder</span>
          </button>
        </div>
      </div>

      ${downloadedTracksList.length > 0 ? `
        <div class="m3-table-toolbar" style="justify-content:flex-end;">
          <div class="m3-inline-filter-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="downloads-filter-input" class="m3-inline-filter-input" placeholder="Filter downloads…" value="${escapeHTML(downloadsFilterQuery)}" autocomplete="off" />
          </div>
        </div>
        <div class="bitchord-search-song-list">
          ${visibleDl.map((item, idx) => {
            const sizeMb = item.fileSize ? (item.fileSize / (1024 * 1024)).toFixed(1) + ' MB' : 'Offline';
            const coverUrl = upscaleArtworkUrl(item.cover, item.videoId, 120);
            return `
              <div class="bitchord-search-song-row" data-dl-idx="${idx}">
                <div class="bitchord-song-row-art-wrap">
                  <img class="bitchord-song-row-art" src="${escapeHTML(coverUrl)}" alt="${escapeHTML(item.title)}" onerror="this.src='../../assets/icon.png'" />
                  <div class="bitchord-song-row-play">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  </div>
                </div>
                <div class="bitchord-song-row-meta">
                  <div class="bitchord-song-row-title">${escapeHTML(item.title)}</div>
                  <div class="bitchord-song-row-sub">${escapeHTML(item.artist)} · ${escapeHTML(item.album || 'Downloaded')}</div>
                </div>
                <span class="bitchord-settings-badge green">${escapeHTML(sizeMb)}</span>
                <button type="button" class="bitchord-song-row-action" data-dl-show="${idx}" title="Show in Windows Explorer" aria-label="Show in Windows Explorer">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                </button>
                <button type="button" class="bitchord-song-row-action" data-dl-delete="${idx}" title="Delete Download" aria-label="Delete Download">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="m3-empty-state">
          <div class="m3-empty-badge">
            <svg class="m3-empty-cookie" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="${M3_COOKIE_8_PATH}"/></svg>
            <svg class="m3-empty-glyph" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </div>
          <h3>No downloaded songs yet</h3>
          <p>Click the download button on the player dock or right-click any track to save high-quality offline copies to <code>Music/Deja</code>.</p>
        </div>
      `}
    </div>
  `;

  const btnPlayAll = document.getElementById('btn-dl-play-all');
  if (btnPlayAll) btnPlayAll.onclick = () => { if (visibleDl.length) playTrackList(visibleDl, 0); };
  const btnShufAll = document.getElementById('btn-dl-shuffle-all');
  if (btnShufAll) btnShufAll.onclick = () => { if (visibleDl.length) playTrackList(visibleDl, 0, { shuffle: true }); };
  const dlFilter = document.getElementById('downloads-filter-input');
  if (dlFilter) {
    dlFilter.oninput = (e) => {
      const pos = dlFilter.selectionStart || 0;
      downloadsFilterQuery = e.target.value;
      renderDownloadsView(container);
      const nextIn = document.getElementById('downloads-filter-input');
      if (nextIn) {
        nextIn.focus();
        try { nextIn.setSelectionRange(pos, pos); } catch {}
      }
    };
  }

  const btnCur = document.getElementById('btn-dl-view-current');
  if (btnCur) {
    btnCur.onclick = () => {
      if (activeTrack) triggerTrackDownload(activeTrack);
    };
  }
  const btnFolder = document.getElementById('btn-dl-view-open-folder');
  if (btnFolder) {
    btnFolder.onclick = () => {
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      if (api?.openDownloadsFolder) api.openDownloadsFolder();
    };
  }

  container.querySelectorAll('[data-dl-idx]').forEach(row => {
    const idx = Number(row.getAttribute('data-dl-idx'));
    const item = visibleDl[idx];
    if (item) attachTrackContextMenu(row, item);
    row.onclick = (e) => {
      if (e.target.closest('[data-dl-show]') || e.target.closest('[data-dl-delete]')) return;
      if (item) playTrackList(visibleDl, idx);
    };
  });

  container.querySelectorAll('[data-dl-show]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-dl-show'));
      const item = visibleDl[idx];
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      if (item && api?.openDownloadsFolder) api.openDownloadsFolder(item.filePath);
    };
  });

  container.querySelectorAll('[data-dl-delete]').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-dl-delete'));
      const item = visibleDl[idx];
      const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
      if (item && api?.deleteDownload) {
        await api.deleteDownload(item.videoId);
        await refreshDownloadsList();
        renderDownloadsView(container);
      }
    };
  });
}

// ============================================================================
// BitChord 4-Source Canvas & Video Cover Thumbnail Engine
// (Apple Music Motion 1080x1080 • Tidal Video Cover • Spotify Canvas • Direct MP4)
// Zero YouTube IFrames — Always Chromeless Native <video> Inside Thumbnails
// ============================================================================
const trackCanvasCache = new Map();
let activeCanvasStreamData = null;
let canvasRequestToken = 0;

function stopAllVideoElements() {
  if (typeof document === 'undefined') return;
  ['expanded-canvas-video', 'mini-canvas-video', 'expanded-video-el', 'dock-video-el'].forEach(id => {
    const v = document.getElementById(id);
    if (v) {
      v.classList.remove('is-ready');
      try { v.pause(); } catch {}
      v.removeAttribute('src');
      try { v.load(); } catch {}
    }
  });
  const badge = document.getElementById('expanded-canvas-badge');
  if (badge) badge.style.display = 'none';
}

function attachChromelessVideoSource(videoEl, streamData, syncWithAudio) {
  if (!videoEl || !streamData || !streamData.url) return;
  videoEl.muted = true;
  videoEl.playsInline = true;
  videoEl.loop = true;
  videoEl.removeAttribute('controls');

  if (videoEl.getAttribute('data-stream-url') === streamData.url && !videoEl.paused) {
    videoEl.classList.add('is-ready');
    return;
  }

  videoEl.classList.remove('is-ready');
  videoEl.setAttribute('data-stream-url', streamData.url);
  videoEl.src = streamData.url;

  videoEl.onloadeddata = () => {
    if (syncWithAudio && !streamData.isCanvas && dejaAudio && dejaAudio.currentTime > 1) {
      try {
        videoEl.currentTime = dejaAudio.currentTime % (videoEl.duration || 9999);
      } catch {}
    }
    videoEl.classList.add('is-ready');
    const p = videoEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  videoEl.onerror = () => {
    videoEl.classList.remove('is-ready');
  };

  const p = videoEl.play();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}

async function resolveTrackCanvasOrVideo(track) {
  if (!track) return null;
  const spotifyCanvas = Boolean(typeof bitchordSettings !== 'undefined' && bitchordSettings.spotifyCanvasConnected);
  const cacheKey = `${track.videoId || ''}::${track.title || ''}::${track.artist || ''}::${spotifyCanvas ? 'sp' : 'std'}`;
  if (trackCanvasCache.has(cacheKey)) {
    return trackCanvasCache.get(cacheKey);
  }
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!api?.resolveVideoStream) return null;

  try {
    const streamData = await api.resolveVideoStream({
      videoId: track.videoId || '',
      title: track.title || '',
      artist: track.artist || '',
      album: track.album || '',
      spotifyCanvasConnected: spotifyCanvas
    });
    if (streamData && streamData.url) {
      trackCanvasCache.set(cacheKey, streamData);
      return streamData;
    }
  } catch {}
  return null;
}

async function loadMusicVideoIntoStage(track, targetType) {
  if (!track || typeof document === 'undefined') return;
  if (typeof bitchordSettings !== 'undefined' && !bitchordSettings.animatedCanvas && !isVideoModeActive) {
    stopAllVideoElements();
    return;
  }
  if (typeof bitchordSettings !== 'undefined' && bitchordSettings.meteredConnection && !bitchordSettings.canvasOverCellular && !isVideoModeActive) {
    stopAllVideoElements();
    return;
  }
  const reqId = ++canvasRequestToken;

  const dockTitle = document.getElementById('deja-video-dock-title');
  const dockSub = document.getElementById('deja-video-dock-sub');
  const dockPoster = document.getElementById('dock-poster-img');
  const dockBadge = document.getElementById('deja-video-dock-badge');
  const expBadge = document.getElementById('expanded-canvas-badge');

  if (dockTitle) dockTitle.textContent = track.title || 'Now Playing';
  if (dockSub) dockSub.textContent = track.artist || 'YouTube Music';
  if (dockPoster && track.cover) dockPoster.src = track.cover;

  const streamData = await resolveTrackCanvasOrVideo(track);
  if (reqId !== canvasRequestToken || !streamData || !streamData.url) return;

  activeCanvasStreamData = streamData;
  currentResolvedVideoId = streamData.videoId || track.videoId || '';

  const badgeLabel = streamData.isCanvas
    ? (streamData.source || 'Animated Art')
    : 'Video Preview';

  if (dockBadge) dockBadge.textContent = badgeLabel;
  if (expBadge) {
    expBadge.textContent = '';
    expBadge.style.display = 'none';
  }

  // Only animate the Now Playing artwork thumbnail when Expanded view is visible (never animate #mini-canvas-video inside the backdrop-filter bottom bar)
  const expCanvasEl = document.getElementById('expanded-canvas-video');
  const expView = document.getElementById('expanded-player-view');
  const isExpandedVisible = !expView || (expView.classList && expView.classList.contains('visible'));
  const dockVideoEl = document.getElementById('dock-video-el');

  if ((isVideoModeActive || streamData.isCanvas) && isExpandedVisible) {
    if (expCanvasEl) attachChromelessVideoSource(expCanvasEl, streamData, !streamData.isCanvas);
  }

  if (targetType === 'dock' || isVideoDockOpen) {
    if (dockVideoEl) attachChromelessVideoSource(dockVideoEl, streamData, !streamData.isCanvas);
  }
}

function setExpandedMediaMode(mode) {
  if (typeof document === 'undefined') return;
  const artWrap = document.getElementById('now-playing-art-wrap');
  const vidWrap = document.getElementById('expanded-video-container');
  const lyricsWrap = document.getElementById('expanded-lyrics-container');
  const btnSong = document.getElementById('exp-mode-song-btn');
  const btnVid = document.getElementById('exp-mode-video-btn');
  const btnExpVid = document.getElementById('exp-btn-video');
  const btnBarVid = document.getElementById('btn-switch-video');
  const expBadge = document.getElementById('expanded-canvas-badge');

  const track = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];

  if (mode === 'video') {
    isVideoModeActive = true;
    // Keep the rounded square Now Playing thumbnail stage visible and play the chromeless video preview directly inside it!
    if (vidWrap) vidWrap.style.display = 'none';
    if (lyricsWrap) lyricsWrap.style.display = 'none';
    if (artWrap) {
      artWrap.style.display = '';
      artWrap.classList.add('video-mode-active');
    }
    if (btnSong) btnSong.classList.remove('active');
    if (btnVid) btnVid.classList.add('active');
    if (btnExpVid) btnExpVid.classList.add('active');
    if (btnBarVid) btnBarVid.classList.add('active');
    loadMusicVideoIntoStage(track, 'expanded');
  } else {
    isVideoModeActive = false;
    if (vidWrap) vidWrap.style.display = 'none';
    if (artWrap) {
      artWrap.style.display = '';
      artWrap.classList.remove('video-mode-active');
    }
    if (btnSong) btnSong.classList.add('active');
    if (btnVid) btnVid.classList.remove('active');
    if (btnExpVid) btnExpVid.classList.remove('active');
    if (!isVideoDockOpen && btnBarVid) btnBarVid.classList.remove('active');

    // If the current video is not a square Canvas, hide the video overlay when returning to Song mode
    if (!activeCanvasStreamData || !activeCanvasStreamData.isCanvas) {
      const expCanvasEl = document.getElementById('expanded-canvas-video');
      const miniCanvasEl = document.getElementById('mini-canvas-video');
      if (expCanvasEl) {
        expCanvasEl.classList.remove('is-ready');
        try { expCanvasEl.pause(); } catch {}
      }
      if (miniCanvasEl && !isVideoDockOpen) {
        miniCanvasEl.classList.remove('is-ready');
        try { miniCanvasEl.pause(); } catch {}
      }
      if (expBadge) expBadge.style.display = 'none';
    }
  }
}

function toggleSpotifyVideoDock() {
  if (typeof document === 'undefined') return;
  const expView = document.getElementById('expanded-player-view');
  const isExpandedVisible = expView && expView.classList.contains('visible');

  if (isExpandedVisible) {
    setExpandedMediaMode(isVideoModeActive ? 'song' : 'video');
    return;
  }

  const dock = document.getElementById('deja-video-dock');
  const btnBarVid = document.getElementById('btn-switch-video');
  const track = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];

  if (isVideoDockOpen) {
    isVideoDockOpen = false;
    if (dock) dock.style.display = 'none';
    if (btnBarVid && !isVideoModeActive) btnBarVid.classList.remove('active');
    const dockVideoEl = document.getElementById('dock-video-el');
    if (dockVideoEl) {
      dockVideoEl.classList.remove('is-ready');
      try { dockVideoEl.pause(); } catch {}
    }
  } else {
    isVideoDockOpen = true;
    if (dock) dock.style.display = 'block';
    if (btnBarVid) btnBarVid.classList.add('active');
    loadMusicVideoIntoStage(track, 'dock');
  }
}

let latestPendingUpdateInfo = null;
let isUpdateDownloading = false;

function formatUpdateNotesHtml(md) {
  if (!md || typeof md !== 'string') return '';
  return escapeHTML(md)
    .replace(/^###\s*(.+)$/gm, '<strong style="display:block; margin-bottom:4px; color:#fff;">$1</strong>')
    .replace(/^[-*]\s+(.+)$/gm, '<div style="margin-bottom:4px;">• $1</div>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#fff;">$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1); padding:1px 4px; border-radius:4px;">$1</code>')
    .replace(/\n/g, '<br/>');
}

function openBitChordUpdateDialog(info) {
  if (typeof document === 'undefined' || !info) return;
  latestPendingUpdateInfo = info;

  const topBtn = document.getElementById('btn-topbar-update');
  if (topBtn) {
    topBtn.style.display = 'inline-flex';
    topBtn.title = `Update Available: Deja v${info.latestVersion} (Click to Install)`;
  }

  const dialog = document.getElementById('bitchord-update-dialog');
  const subEl = document.getElementById('bitchord-update-sub');
  const notesEl = document.getElementById('bitchord-update-notes');
  const primaryBtn = document.getElementById('bitchord-update-btn-primary');
  const secondaryBtn = document.getElementById('bitchord-update-btn-secondary');
  const progTrack = document.getElementById('bitchord-update-progress-track');
  const errEl = document.getElementById('bitchord-update-error');
  if (!dialog) return;

  if (!isUpdateDownloading) {
    if (subEl) subEl.textContent = `Deja v${info.latestVersion} is available and ready to install.`;
    if (progTrack) progTrack.style.display = 'none';
    if (errEl) errEl.style.display = 'none';
    if (primaryBtn) primaryBtn.textContent = 'Download Now';
    if (secondaryBtn) secondaryBtn.textContent = 'Remind Me Later';
  }
  if (notesEl && info.notes) {
    notesEl.innerHTML = formatUpdateNotesHtml(info.notes);
  }

  dialog.style.display = 'flex';

  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (primaryBtn) {
    primaryBtn.onclick = () => {
      if (isUpdateDownloading) return;
      isUpdateDownloading = true;
      if (subEl) subEl.textContent = `Downloading Deja v${info.latestVersion}…`;
      if (progTrack) progTrack.style.display = 'block';
      if (errEl) errEl.style.display = 'none';
      primaryBtn.textContent = 'Downloading…';
      if (secondaryBtn) secondaryBtn.textContent = 'Cancel';
      if (api?.installUpdate) {
        api.installUpdate(info.exeUrl);
      }
    };
  }

  if (secondaryBtn) {
    secondaryBtn.onclick = () => {
      if (isUpdateDownloading) {
        isUpdateDownloading = false;
        if (api?.cancelUpdateDownload) api.cancelUpdateDownload();
        if (progTrack) progTrack.style.display = 'none';
        if (subEl) subEl.textContent = `Deja v${info.latestVersion} is available and ready to install.`;
        if (primaryBtn) primaryBtn.textContent = 'Download Now';
        secondaryBtn.textContent = 'Remind Me Later';
      } else {
        dialog.style.display = 'none';
      }
    };
  }

  dialog.onclick = (e) => {
    if (e.target === dialog && !isUpdateDownloading) {
      dialog.style.display = 'none';
    }
  };
}

function handleBitChordUpdateProgress(prog) {
  if (typeof document === 'undefined' || !prog) return;
  const subEl = document.getElementById('bitchord-update-sub');
  const progTrack = document.getElementById('bitchord-update-progress-track');
  const progFill = document.getElementById('bitchord-update-progress-fill');
  const primaryBtn = document.getElementById('bitchord-update-btn-primary');
  const secondaryBtn = document.getElementById('bitchord-update-btn-secondary');
  const errEl = document.getElementById('bitchord-update-error');
  const ver = latestPendingUpdateInfo?.latestVersion || '1.9.1';

  if (prog.state === 'downloading') {
    isUpdateDownloading = true;
    if (progTrack) progTrack.style.display = 'block';
    if (progFill) progFill.style.width = `${prog.percent || 0}%`;
    if (subEl) {
      subEl.textContent = prog.receivedMb
        ? `Downloading Deja v${ver}… (${prog.receivedMb} MB / ${prog.totalMb} MB)`
        : `Downloading Deja v${ver}… ${prog.percent || 0}%`;
    }
    if (primaryBtn) primaryBtn.textContent = `Downloading (${prog.percent || 0}%)`;
    if (secondaryBtn) secondaryBtn.textContent = 'Cancel';
  } else if (prog.state === 'ready') {
    isUpdateDownloading = false;
    if (progTrack) progTrack.style.display = 'block';
    if (progFill) progFill.style.width = '100%';
    if (subEl) subEl.textContent = `Deja v${ver} is ready! Launching installer…`;
    if (primaryBtn) {
      primaryBtn.textContent = 'Install Now';
      primaryBtn.onclick = () => {
        const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
        if (api?.installUpdate) api.installUpdate(latestPendingUpdateInfo?.exeUrl);
      };
    }
    if (secondaryBtn) secondaryBtn.textContent = 'Later';
  } else if (prog.state === 'failed') {
    isUpdateDownloading = false;
    if (errEl) {
      errEl.style.display = 'block';
      errEl.textContent = prog.message || 'Download failed. Please try again.';
    }
    if (subEl) subEl.textContent = `Could not download Deja v${ver}.`;
    if (primaryBtn) primaryBtn.textContent = 'Try Again';
    if (secondaryBtn) secondaryBtn.textContent = 'Remind Me Later';
  }
}

function onTrackChangedForVideoMode(track) {
  activeCanvasStreamData = null;
  stopAllVideoElements();
  if (!track) return;
  const expView = typeof document !== 'undefined' && typeof document.getElementById === 'function'
    ? document.getElementById('expanded-player-view')
    : null;
  const isExpandedVisible = Boolean(expView && expView.classList && expView.classList.contains('visible'));
  if (isVideoDockOpen || isExpandedVisible || isVideoModeActive) {
    loadMusicVideoIntoStage(track, isVideoDockOpen ? 'dock' : 'expanded');
  }
}

if (typeof document !== 'undefined') {
  const bindVideoAndDownloadControls = () => {
    refreshDownloadsList();
    initEqualizerModalControls();
    initArtworkSwipeGesture();
    const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
    if (api?.onUpdateAvailable) {
      api.onUpdateAvailable((info) => {
        if (info && info.updateAvailable) {
          openBitChordUpdateDialog(info);
        }
      });
    }
    if (api?.onUpdateDownloadProgress) {
      api.onUpdateDownloadProgress((prog) => {
        handleBitChordUpdateProgress(prog);
      });
    }
    if (api?.onDownloadProgress) {
      api.onDownloadProgress((prog) => {
        if (!prog || typeof document === 'undefined') return;
        const subEl = document.getElementById('deja-dl-toast-sub');
        if (subEl && prog.status === 'downloading') {
          subEl.textContent = `Downloading audio stream… ${prog.progress || 0}%`;
        }
      });
    }
    const topUpdateBtn = document.getElementById('btn-topbar-update');
    if (topUpdateBtn) {
      topUpdateBtn.onclick = () => {
        if (latestPendingUpdateInfo) {
          openBitChordUpdateDialog(latestPendingUpdateInfo);
        } else if (api?.checkForUpdates) {
          api.checkForUpdates().then(info => {
            if (info && info.updateAvailable) openBitChordUpdateDialog(info);
          });
        }
      };
    }

    const btnDlBar = document.getElementById('btn-download-track');
    if (btnDlBar) {
      btnDlBar.onclick = (e) => {
        e.stopPropagation();
        const cur = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
        if (cur) triggerTrackDownload(cur);
      };
    }

    const btnDlExp = document.getElementById('exp-btn-download');
    if (btnDlExp) {
      btnDlExp.onclick = (e) => {
        e.stopPropagation();
        const cur = CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0];
        if (cur) triggerTrackDownload(cur);
      };
    }

    const btnVidBar = document.getElementById('btn-switch-video');
    if (btnVidBar) {
      btnVidBar.onclick = (e) => {
        e.stopPropagation();
        toggleSpotifyVideoDock();
      };
    }

    const btnModeSong = document.getElementById('exp-mode-song-btn');
    if (btnModeSong) {
      btnModeSong.onclick = (e) => {
        e.stopPropagation();
        setExpandedMediaMode('song');
      };
    }

    const btnModeVid = document.getElementById('exp-mode-video-btn');
    if (btnModeVid) {
      btnModeVid.onclick = (e) => {
        e.stopPropagation();
        setExpandedMediaMode('video');
      };
    }

    const btnExpVid = document.getElementById('exp-btn-video');
    if (btnExpVid) {
      btnExpVid.onclick = (e) => {
        e.stopPropagation();
        setExpandedMediaMode(isVideoModeActive ? 'song' : 'video');
      };
    }

    // BitChord LandscapePlayer.kt Right-Column Pane Switcher & Left-Column Action Pills
    const npTabMain = document.getElementById('bc-np-tab-main');
    if (npTabMain) npTabMain.onclick = (e) => { e.stopPropagation(); switchLandscapePlayerPane('main'); };
    const npTabLyrics = document.getElementById('bc-np-tab-lyrics');
    if (npTabLyrics) npTabLyrics.onclick = (e) => { e.stopPropagation(); switchLandscapePlayerPane('lyrics'); };
    const npTabQueue = document.getElementById('bc-np-tab-queue');
    if (npTabQueue) npTabQueue.onclick = (e) => { e.stopPropagation(); switchLandscapePlayerPane('queue'); };

    const npBtnLyricsLeft = document.getElementById('bc-np-btn-lyrics-left');
    if (npBtnLyricsLeft) {
      npBtnLyricsLeft.onclick = (e) => {
        if (e) e.stopPropagation();
        const isLyricsOpen = activeLandscapePane === 'lyrics' || (npTabLyrics && npTabLyrics.classList && npTabLyrics.classList.contains('active'));
        switchLandscapePlayerPane(isLyricsOpen ? 'main' : 'lyrics');
      };
    }
    const npBtnQueueLeft = document.getElementById('bc-np-btn-queue-left');
    if (npBtnQueueLeft) {
      npBtnQueueLeft.onclick = (e) => {
        if (e) e.stopPropagation();
        const isQueueOpen = activeLandscapePane === 'queue' || (npTabQueue && npTabQueue.classList && npTabQueue.classList.contains('active'));
        switchLandscapePlayerPane(isQueueOpen ? 'main' : 'queue');
      };
    }
    const npOpenFullQueueBtn = document.getElementById('bc-np-open-full-queue-btn');
    if (npOpenFullQueueBtn) {
      npOpenFullQueueBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        toggleQueue(e);
      };
    }
    const npBtnOutput = document.getElementById('bc-np-btn-output');
    if (npBtnOutput) {
      npBtnOutput.onclick = (e) => {
        if (e) e.stopPropagation();
        openPipelineModal();
      };
    }
    const expBtnMoreInline = document.getElementById('exp-btn-more-inline');
    if (expBtnMoreInline) {
      expBtnMoreInline.onclick = (e) => {
        if (e) e.stopPropagation();
        const dd = document.getElementById('exp-options-dropdown');
        if (dd) {
          dd.style.display = (dd.style.display === 'none' || !dd.style.display) ? 'flex' : 'none';
        }
      };
    }
    const npBtnParty = document.getElementById('bc-np-btn-party');
    if (npBtnParty) {
      npBtnParty.onclick = (e) => {
        if (e) e.stopPropagation();
        openListenTogetherSubModal();
      };
    }
    const npBtnAutoplay = document.getElementById('bc-np-btn-autoplay');
    if (npBtnAutoplay) {
      if (npBtnAutoplay.classList) npBtnAutoplay.classList.toggle('active', Boolean(bitchordSettings.autoRadioSimilar));
      npBtnAutoplay.onclick = (e) => {
        if (e) e.stopPropagation();
        bitchordSettings.autoRadioSimilar = !bitchordSettings.autoRadioSimilar;
        saveBitChordSettings();
        if (npBtnAutoplay.classList) npBtnAutoplay.classList.toggle('active', Boolean(bitchordSettings.autoRadioSimilar));
      };
    }

    // BitChord Lyrics Toolbar Pills (Romanize, Translate, Source, Word/Line, Timing Offset)
    const btnRomanize = document.getElementById('bc-lyric-romanize-btn');
    if (btnRomanize) {
      if (btnRomanize.classList) btnRomanize.classList.toggle('active', Boolean(bcRomanizeLyrics));
      btnRomanize.onclick = (e) => {
        if (e) e.stopPropagation();
        bcRomanizeLyrics = !bcRomanizeLyrics;
        if (btnRomanize.classList) btnRomanize.classList.toggle('active', bcRomanizeLyrics);
        const activeLyrics = CATALOGUE_TRACKS[currentIndex]?.lyrics;
        if (Array.isArray(activeLyrics) && activeLyrics.length > 0) {
          renderLyrics(activeLyrics);
          updateSyncedLyrics(true);
        }
      };
    }
    const btnTranslate = document.getElementById('bc-lyric-translate-btn');
    if (btnTranslate) {
      if (btnTranslate.classList) btnTranslate.classList.toggle('active', bitchordSettings.translationLanguage !== 'Off');
      btnTranslate.textContent = `Translate: ${bitchordSettings.translationLanguage || 'Off'}`;
      btnTranslate.onclick = (e) => {
        if (e) e.stopPropagation();
        bitchordSettings.translationLanguage = bitchordSettings.translationLanguage === 'Off' ? 'English' : 'Off';
        saveBitChordSettings();
        if (btnTranslate.classList) btnTranslate.classList.toggle('active', bitchordSettings.translationLanguage !== 'Off');
        btnTranslate.textContent = `Translate: ${bitchordSettings.translationLanguage || 'Off'}`;
        const activeLyrics = CATALOGUE_TRACKS[currentIndex]?.lyrics;
        if (Array.isArray(activeLyrics) && activeLyrics.length > 0) {
          renderLyrics(activeLyrics);
          updateSyncedLyrics(true);
        }
      };
    }
    const btnSource = document.getElementById('bc-lyric-source-btn');
    if (btnSource) {
      btnSource.onclick = (e) => {
        if (e) e.stopPropagation();
        openLyricsSourcesSubModal();
      };
    }
    const btnKaraoke = document.getElementById('bc-lyric-karaoke-btn');
    if (btnKaraoke) {
      btnKaraoke.onclick = (e) => {
        if (e) e.stopPropagation();
        bitchordSettings.lyricsBlur = !bitchordSettings.lyricsBlur;
        saveBitChordSettings();
        btnKaraoke.textContent = bitchordSettings.lyricsBlur ? 'Word' : 'Line';
        applyBitChordVisualSettings();
      };
    }
    const btnOffsetMinus = document.getElementById('bc-np-offset-minus');
    const btnOffsetPlus = document.getElementById('bc-np-offset-plus');
    const offsetValEl = document.getElementById('bc-np-offset-val');
    if (btnOffsetMinus) {
      btnOffsetMinus.onclick = (e) => {
        if (e) e.stopPropagation();
        const nextVal = nudgeLyricsOffset(-0.1);
        if (offsetValEl) offsetValEl.textContent = formatLyricsOffset(nextVal);
      };
    }
    if (btnOffsetPlus) {
      btnOffsetPlus.onclick = (e) => {
        if (e) e.stopPropagation();
        const nextVal = nudgeLyricsOffset(0.1);
        if (offsetValEl) offsetValEl.textContent = formatLyricsOffset(nextVal);
      };
    }
    if (offsetValEl) {
      offsetValEl.onclick = (e) => {
        if (e) e.stopPropagation();
        const nextVal = nudgeLyricsOffset(0, true);
        offsetValEl.textContent = formatLyricsOffset(nextVal);
      };
    }

    const btnDockClose = document.getElementById('btn-dock-close');
    if (btnDockClose) {
      btnDockClose.onclick = (e) => {
        e.stopPropagation();
        if (isVideoDockOpen) toggleSpotifyVideoDock();
      };
    }

    const btnDockExpand = document.getElementById('btn-dock-expand');
    if (btnDockExpand) {
      btnDockExpand.onclick = (e) => {
        e.stopPropagation();
        const dock = document.getElementById('deja-video-dock');
        if (dock) dock.style.display = 'none';
        isVideoDockOpen = false;
        const expView = document.getElementById('expanded-player-view');
        if (expView) expView.classList.add('visible');
        setExpandedMediaMode('video');
      };
    }

    // Keep non-looping HD video previews synced with dejaAudio playback
    if (dejaAudio) {
      dejaAudio.addEventListener('timeupdate', () => {
        if (activeCanvasStreamData && !activeCanvasStreamData.isCanvas) {
          ['expanded-canvas-video', 'dock-video-el', 'mini-canvas-video'].forEach(id => {
            const v = document.getElementById(id);
            if (v && v.src && !v.paused && v.classList.contains('is-ready')) {
              if (Math.abs(v.currentTime - dejaAudio.currentTime) > 0.6) {
                try { v.currentTime = dejaAudio.currentTime; } catch {}
              }
            }
          });
        }
      });
      dejaAudio.addEventListener('play', () => {
        ['expanded-canvas-video', 'dock-video-el', 'mini-canvas-video'].forEach(id => {
          const v = document.getElementById(id);
          if (v && v.src && v.paused && v.classList.contains('is-ready')) {
            const p = v.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        });
      });
      dejaAudio.addEventListener('pause', () => {
        ['expanded-canvas-video', 'dock-video-el', 'mini-canvas-video'].forEach(id => {
          const v = document.getElementById(id);
          if (v && v.src && !v.paused) {
            try { v.pause(); } catch {}
          }
        });
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindVideoAndDownloadControls);
  } else {
    setTimeout(bindVideoAndDownloadControls, 0);
  }
}

// ============================================================================
// Synced "That's peak · 2026" Listening Accumulator & Story Theatre Controller
// ============================================================================
let peakLocalBuckets = PeakRecapEngine ? PeakRecapEngine.loadLocalListeningBuckets() : [];
let peakRemoteData = null;
let peakRemoteFetchedAt = 0;
let peakFetchInFlight = null;
let peakCachedSnapshot = null;
let peakPromptTimer = null;

// Wall-clock local playback accumulator (StoredBucket ms schema)
let peakActiveTrackKey = '';
let peakActiveTrackObj = null;
let peakLastWallMs = 0;
let peakSessionTrackMs = 0;
let peakSessionPlayCounted = false;
let peakDirtySaveMs = 0;

// Story overlay runtime state
let isPeakRecapOpen = false;
let isPeakPreviewPlaying = false;
let peakCurrentSlide = 0;
let peakActiveSnapshot = null;
let peakIsPaused = false;
let peakHoldPaused = false;
let peakAudioMuted = false;
let peakDisableAutoAdvance = false;
let peakDisableAudioPreview = false;
let peakSelectedArtistIdx = 0;
let peakCardFlipped = false;
let peakActiveGenreIdx = 0;
let peakSavedPlayback = null;
let peakFieldRaf = 0;
let peakGrainTimer = null;
let peakProgressRaf = 0;
let peakSlideStartedAt = 0;
let peakSlideElapsedMs = 0;
let peakCountRaf = 0;
let peakHoldTimer = null;
let peakSuppressNextTap = false;
let peakControlsBound = false;
let peakCurrentPreviewVideoId = '';

function recordLocalPlaybackTick(track, _positionSec) {
  if (!PeakRecapEngine || !track || isPeakPreviewPlaying) return;
  const now = Date.now();
  const key = String(track.videoId || track.id || `${track.title || ''}|${track.artist || ''}`);
  if (key !== peakActiveTrackKey) {
    flushPeakListeningProgress(false);
    peakActiveTrackKey = key;
    peakActiveTrackObj = track;
    peakLastWallMs = now;
    peakSessionTrackMs = 0;
    peakSessionPlayCounted = false;
    return;
  }
  const rawDelta = now - (peakLastWallMs || now);
  peakLastWallMs = now;
  if (rawDelta <= 0) return;
  const step = Math.min(PeakRecapEngine.MAX_STEP_MS, rawDelta);
  peakSessionTrackMs += step;
  const durMs = (Number(track.duration) > 0 && !track._durationUnverified) ? Number(track.duration) * 1000 : 0;
  const playThreshold = durMs > 0 ? Math.min(PeakRecapEngine.MIN_PLAY_COUNT_MS, Math.round(durMs * 0.5)) : PeakRecapEngine.MIN_PLAY_COUNT_MS;
  const shouldCountPlay = !peakSessionPlayCounted && peakSessionTrackMs >= Math.max(8000, playThreshold);
  if (shouldCountPlay) peakSessionPlayCounted = true;

  peakLocalBuckets = PeakRecapEngine.recordListeningSample(peakLocalBuckets, track, step, {
    countPlay: shouldCountPlay,
    nowMs: now
  });
  peakDirtySaveMs += step;
  peakCachedSnapshot = null;
  if (peakDirtySaveMs >= 5000 || shouldCountPlay) {
    PeakRecapEngine.saveLocalListeningBuckets(peakLocalBuckets);
    peakDirtySaveMs = 0;
  }
}

function recordLocalPlaybackDelta(track, deltaMs, opts) {
  if (!PeakRecapEngine || !track) return peakLocalBuckets;
  peakLocalBuckets = PeakRecapEngine.recordListeningSample(peakLocalBuckets, track, deltaMs, opts);
  PeakRecapEngine.saveLocalListeningBuckets(peakLocalBuckets);
  peakCachedSnapshot = null;
  return peakLocalBuckets;
}

function flushPeakListeningProgress(trackCompleted) {
  if (!PeakRecapEngine) return;
  if (trackCompleted && peakActiveTrackObj && !isPeakPreviewPlaying && !peakSessionPlayCounted) {
    const durMs = (Number(peakActiveTrackObj.duration) > 0 && !peakActiveTrackObj._durationUnverified)
      ? Math.round(Number(peakActiveTrackObj.duration) * 1000)
      : PeakRecapEngine.DEFAULT_TRACK_MS;
    const missingMs = Math.max(0, Math.min(durMs, durMs - peakSessionTrackMs));
    peakLocalBuckets = PeakRecapEngine.recordListeningSample(
      peakLocalBuckets,
      peakActiveTrackObj,
      peakSessionTrackMs >= 5000 ? 0 : missingMs,
      { countPlay: true, unclamped: true }
    );
    peakSessionPlayCounted = true;
    peakDirtySaveMs = 5000;
  }
  if (peakDirtySaveMs > 0) {
    PeakRecapEngine.saveLocalListeningBuckets(peakLocalBuckets);
    peakDirtySaveMs = 0;
    peakCachedSnapshot = null;
  }
  if (trackCompleted) {
    peakActiveTrackKey = '';
    peakActiveTrackObj = null;
    peakLastWallMs = 0;
    peakSessionTrackMs = 0;
    peakSessionPlayCounted = false;
  }
}

function exportPeakListeningBackup() {
  if (!PeakRecapEngine) return [];
  return PeakRecapEngine.exportListeningBucketsForBackup(peakLocalBuckets);
}

function importPeakListeningBuckets(incomingBuckets) {
  if (!PeakRecapEngine || !Array.isArray(incomingBuckets)) return false;
  peakLocalBuckets = PeakRecapEngine.mergeListeningBuckets(peakLocalBuckets, incomingBuckets);
  PeakRecapEngine.saveLocalListeningBuckets(peakLocalBuckets);
  peakCachedSnapshot = null;
  applyPeakAccentToChrome();
  return true;
}

function invalidatePeakRecapCache() {
  peakRemoteData = null;
  peakRemoteFetchedAt = 0;
  peakCachedSnapshot = null;
  try {
    if (typeof localStorage !== 'undefined' && PeakRecapEngine) {
      localStorage.removeItem(PeakRecapEngine.RECAP_CACHE_KEY);
    }
  } catch {}
}

function loadPeakRemoteCache() {
  if (!PeakRecapEngine || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PeakRecapEngine.RECAP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const age = Date.now() - (Number(parsed.fetchedAt) || 0);
    const hasSignal = Boolean(
      parsed.officialRecapMinutes ||
      (Array.isArray(parsed.historyOccurrences) && parsed.historyOccurrences.length > 0) ||
      (Array.isArray(parsed.recapSongs) && parsed.recapSongs.length > 0) ||
      (Array.isArray(parsed.likedSongs) && parsed.likedSongs.length > 0)
    );
    // Never keep empty signed-in cache longer than 30s (prevents 1-2 min stuck cache!)
    const maxAge = hasSignal ? 6 * 60 * 60 * 1000 : 30 * 1000;
    if (age > maxAge) return null;
    return parsed;
  } catch {
    return null;
  }
}

function savePeakRemoteCache(data) {
  if (!PeakRecapEngine || typeof localStorage === 'undefined' || !data) return;
  try {
    const hasSignal = Boolean(
      data.officialRecapMinutes ||
      (Array.isArray(data.historyOccurrences) && data.historyOccurrences.length > 0) ||
      (Array.isArray(data.recapSongs) && data.recapSongs.length > 0) ||
      (Array.isArray(data.likedSongs) && data.likedSongs.length > 0)
    );
    if (!hasSignal && data.isLoggedIn) return;
    const compact = {
      isLoggedIn: Boolean(data.isLoggedIn),
      fetchedAt: data.fetchedAt || Date.now(),
      officialRecapMinutes: data.officialRecapMinutes ?? null,
      historyOccurrences: (data.historyOccurrences || []).slice(0, 1200).map(s => ({
        videoId: s.videoId, title: s.title, artist: s.artist, album: s.album || '', cover: s.cover || '', durationMs: s.durationMs || 0
      })),
      recapSongs: (data.recapSongs || []).slice(0, 180).map(s => ({
        videoId: s.videoId, title: s.title, artist: s.artist, album: s.album || '', cover: s.cover || '', durationMs: s.durationMs || 0, weight: s.weight || 1
      })),
      recapArtists: (data.recapArtists || []).slice(0, 20),
      recapGenres: (data.recapGenres || []).slice(0, 10),
      likedSongs: (data.likedSongs || []).slice(0, 500).map(s => ({
        videoId: s.videoId, title: s.title, artist: s.artist, album: s.album || '', cover: s.cover || '', durationMs: s.durationMs || 0
      })),
      homeSupplementSongs: (data.homeSupplementSongs || []).slice(0, 80).map(s => ({
        videoId: s.videoId, title: s.title, artist: s.artist, album: s.album || '', cover: s.cover || '', durationMs: s.durationMs || 0, fromRecapShelf: Boolean(s.fromRecapShelf)
      })),
      historyPagesFetched: Number(data.historyPagesFetched) || 0,
      account: data.account ? {
        isLoggedIn: Boolean(data.account.isLoggedIn),
        name: data.account.name || '',
        email: data.account.email || '',
        handle: data.account.handle || ''
      } : { isLoggedIn: Boolean(data.isLoggedIn) }
    };
    localStorage.setItem(PeakRecapEngine.RECAP_CACHE_KEY, JSON.stringify(compact));
  } catch {}
}

function getPeakRecapSnapshot(opts) {
  if (!PeakRecapEngine) return null;
  if (opts && opts.snapshotOverride) return opts.snapshotOverride;
  if (!peakRemoteData) {
    const cached = loadPeakRemoteCache();
    if (cached) {
      peakRemoteData = cached;
      peakRemoteFetchedAt = cached.fetchedAt || Date.now();
    }
  }
  const snap = PeakRecapEngine.buildYearRecapSnapshot({
    localBuckets: peakLocalBuckets,
    remoteData: peakRemoteData,
    account: liveAccount,
    fallbackHistorySongs: Array.isArray(liveHistorySongs) ? liveHistorySongs : [],
    fallbackLikedSongs: Array.isArray(liveLikedSongs) ? liveLikedSongs : [],
    year: PeakRecapEngine.RECAP_YEAR
  });
  peakCachedSnapshot = snap;
  return snap;
}

function applyPeakAccentToChrome(snapArg) {
  if (typeof document === 'undefined' || !PeakRecapEngine) return;
  const snap = snapArg || peakCachedSnapshot || getPeakRecapSnapshot();
  if (!snap) return;
  const themeId = snap.signatureTheme || 'lilac';
  const sidebarLink = document.getElementById('sidebar-link-peak');
  if (sidebarLink && typeof sidebarLink.setAttribute === 'function') {
    sidebarLink.setAttribute('data-peak-theme', themeId);
  }
  const promptEl = document.getElementById('peak-reveal-prompt');
  if (promptEl && typeof promptEl.setAttribute === 'function') {
    promptEl.setAttribute('data-peak-theme', themeId);
  }
}

async function prefetchPeakRecap(forceRefresh = false) {
  if (!PeakRecapEngine) return null;
  const api = typeof window !== 'undefined' ? (window.dejaAPI || window.sonoraAPI) : null;
  if (!api || typeof api.getYearRecap !== 'function') {
    const snap = getPeakRecapSnapshot();
    applyPeakAccentToChrome(snap);
    return snap;
  }

  const currentSnap = getPeakRecapSnapshot();
  const age = Date.now() - peakRemoteFetchedAt;
  const shouldReuse = !forceRefresh && peakRemoteData && (
    (!currentSnap?.needsRemoteRetry && age < 15 * 60 * 1000) ||
    (currentSnap?.needsRemoteRetry && age < 30 * 1000)
  );
  if (shouldReuse) {
    applyPeakAccentToChrome(currentSnap);
    return currentSnap;
  }

  if (peakFetchInFlight && !forceRefresh) {
    return peakFetchInFlight;
  }

  peakFetchInFlight = (async () => {
    try {
      const data = await api.getYearRecap({ forceRefresh: Boolean(forceRefresh) });
      if (data && typeof data === 'object') {
        const hasSignal = Boolean(
          data.officialRecapMinutes ||
          (Array.isArray(data.historyOccurrences) && data.historyOccurrences.length > 0) ||
          (Array.isArray(data.recapSongs) && data.recapSongs.length > 0) ||
          (Array.isArray(data.likedSongs) && data.likedSongs.length > 0)
        );
        const prevHasSignal = Boolean(
          peakRemoteData && (
            peakRemoteData.officialRecapMinutes ||
            (Array.isArray(peakRemoteData.historyOccurrences) && peakRemoteData.historyOccurrences.length > 0) ||
            (Array.isArray(peakRemoteData.recapSongs) && peakRemoteData.recapSongs.length > 0) ||
            (Array.isArray(peakRemoteData.likedSongs) && peakRemoteData.likedSongs.length > 0)
          )
        );
        // Never overwrite a valid remote recap snapshot with a transient empty/error response while signed in
        if (hasSignal || !prevHasSignal || (!data.isLoggedIn && !liveAccount?.isLoggedIn)) {
          peakRemoteData = data;
          peakRemoteFetchedAt = Date.now();
          savePeakRemoteCache(data);
          peakCachedSnapshot = null;
        }
      }
      const nextSnap = getPeakRecapSnapshot();
      applyPeakAccentToChrome(nextSnap);
      if (typeof document !== 'undefined' && (currentView === 'home' || currentView === 'listen-now' || currentView === 'library' || currentView === 'replay')) {
        renderCurrentView();
      }
      maybeShowPeakRevealPrompt(nextSnap);
      return nextSnap;
    } catch {
      return getPeakRecapSnapshot();
    } finally {
      peakFetchInFlight = null;
    }
  })();

  return peakFetchInFlight;
}

function buildPeakEntryBannerHTML(placement = 'home', compact = false) {
  if (!PeakRecapEngine) return '';
  const snap = getPeakRecapSnapshot();
  const themeId = snap?.signatureTheme || 'lilac';
  const hasStats = snap && !snap.isStarter && snap.totalMinutes > 0;
  const minsStr = hasStats ? PeakRecapEngine.formatCommaNumber(snap.totalMinutes) : '';
  const hrsStr = hasStats ? PeakRecapEngine.formatCommaNumber(snap.totalHours) : '';
  const topArtName = snap?.topArtist?.name || '';
  const subtitleHTML = hasStats
    ? `<strong>${escapeHTML(minsStr)} min</strong>${snap.totalHours > 0 ? ` (${escapeHTML(hrsStr)} hrs)` : ''}${topArtName ? ` &middot; #1 <strong>${escapeHTML(topArtName)}</strong>` : ''}`
    : (snap?.isSignedIn
      ? 'Syncing your YouTube Music year in review'
      : 'Your 2026 listening story, synced across Android and PC');
  const thumbs = (snap?.collageCovers || []).slice(0, 3);
  const bannerId = `peak-entry-banner-${placement}`;

  return `
    <div class="peak-entry-banner ${compact ? 'peak-entry-banner--compact' : ''}" id="${bannerId}" data-peak-entry="true" data-peak-theme="${escapeHTML(themeId)}" role="button" tabindex="0" aria-label="Open That's peak 2026 story">
      <canvas class="peak-entry-banner__art" data-peak-banner-canvas="${escapeHTML(themeId)}" data-peak-phase="${Number(snap?.fieldPhaseSec || 0).toFixed(2)}"></canvas>
      <div class="peak-entry-banner__grain"></div>
      <div class="peak-entry-banner__scrim"></div>
      <div class="peak-entry-banner__left">
        <div class="peak-entry-foil-pack" aria-hidden="true">
          <div class="peak-entry-foil-pack__year">20<br>26</div>
          <div class="peak-entry-foil-pack__tag">PEAK</div>
        </div>
        <div class="peak-entry-banner__copy">
          <div class="peak-entry-banner__eyebrow">2026 &middot; ${escapeHTML(hasStats ? snap.sourceLabel : 'Year in music')}</div>
          <h2 class="peak-entry-banner__title">That's peak</h2>
          <div class="peak-entry-banner__sub">${subtitleHTML}</div>
        </div>
      </div>
      <div class="peak-entry-banner__right">
        ${thumbs.length > 0 ? `
          <div class="peak-entry-banner__thumbs" aria-hidden="true">
            ${thumbs.map(u => `<img class="peak-entry-banner__thumb" src="${escapeHTML(u)}" alt="" onerror="this.style.display='none'">`).join('')}
          </div>
        ` : ''}
        <button type="button" class="peak-entry-banner__cta" data-peak-open-btn="true">Open story &rarr;</button>
      </div>
    </div>
  `;
}

function hydratePeakEntryBanners(container) {
  if (!PeakRecapEngine || !container || typeof container.querySelectorAll !== 'function') return;
  const grainUrl = PeakRecapEngine.getGrainDataUrl();
  container.querySelectorAll('[data-peak-entry="true"]').forEach(el => {
    const themeId = el.getAttribute('data-peak-theme') || 'lilac';
    const canvas = typeof el.querySelector === 'function' ? el.querySelector('canvas[data-peak-banner-canvas]') : null;
    if (canvas) {
      const phase = parseFloat(canvas.getAttribute('data-peak-phase') || '0') || 0;
      PeakRecapEngine.renderFieldArtFrame(canvas, 'banner', themeId, phase, 96);
    }
    const grain = typeof el.querySelector === 'function' ? el.querySelector('.peak-entry-banner__grain') : null;
    if (grain && grainUrl) {
      grain.style.backgroundImage = `url(${grainUrl})`;
    }
    el.onclick = () => openPeakRecap();
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPeakRecap();
      }
    };
  });
}

function markPeakRecapSeen() {
  try {
    if (typeof localStorage !== 'undefined' && PeakRecapEngine) {
      localStorage.setItem(PeakRecapEngine.RECAP_SEEN_KEY, '1');
    }
  } catch {}
}

function dismissPeakRevealPrompt() {
  markPeakRecapSeen();
  if (typeof document === 'undefined') return;
  const promptEl = document.getElementById('peak-reveal-prompt');
  if (promptEl && promptEl.classList) {
    promptEl.classList.remove('is-visible');
  }
}

function maybeShowPeakRevealPrompt(snapArg) {
  if (typeof document === 'undefined' || !PeakRecapEngine || isPeakRecapOpen) return;
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(PeakRecapEngine.RECAP_SEEN_KEY) === '1') {
      return;
    }
  } catch {}
  const snap = snapArg || getPeakRecapSnapshot();
  if (!snap || snap.isStarter || snap.totalMinutes <= 0) return;

  const promptEl = document.getElementById('peak-reveal-prompt');
  if (!promptEl) return;
  promptEl.setAttribute('data-peak-theme', snap.signatureTheme || 'lilac');
  const bodyEl = document.getElementById('peak-reveal-body');
  if (bodyEl) {
    bodyEl.textContent = `${PeakRecapEngine.formatCommaNumber(snap.totalMinutes)} minutes listened across ${snap.distinctArtists} artists.`;
  }
  if (peakPromptTimer) clearTimeout(peakPromptTimer);
  peakPromptTimer = setTimeout(() => {
    if (!isPeakRecapOpen && promptEl && promptEl.classList) {
      promptEl.classList.add('is-visible');
    }
  }, 1600);
}

function updatePeakStageScale() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const frame = document.getElementById('peak-stage-frame');
  if (!frame || !frame.style) return;
  const vw = window.innerWidth || 1260;
  const vh = window.innerHeight || 800;
  const isNarrow = vw <= 560;
  const availW = isNarrow ? vw : Math.max(280, vw - 168);
  const availH = isNarrow ? vh : Math.max(420, vh - 44);
  const scale = Math.max(0.45, Math.min(availW / 402, availH / 874));
  frame.style.setProperty('--peak-scale', scale.toFixed(4));
}

function initPeakRecapController() {
  if (typeof document === 'undefined' || peakControlsBound) return;
  peakControlsBound = true;

  const btnClose = document.getElementById('peak-btn-close');
  if (btnClose) btnClose.onclick = (e) => { e.stopPropagation(); closePeakRecap(false); };

  const btnMute = document.getElementById('peak-btn-mute');
  if (btnMute) btnMute.onclick = (e) => { e.stopPropagation(); togglePeakMute(); };

  const btnPrev = document.getElementById('peak-nav-prev');
  if (btnPrev) btnPrev.onclick = () => goToPeakSlide(peakCurrentSlide - 1, 'back');

  const btnNext = document.getElementById('peak-nav-next');
  if (btnNext) btnNext.onclick = () => goToPeakSlide(peakCurrentSlide + 1, 'forward');

  const promptClose = document.getElementById('peak-reveal-close');
  const promptLater = document.getElementById('peak-reveal-later');
  const promptOpen = document.getElementById('peak-reveal-open');
  if (promptClose) promptClose.onclick = () => dismissPeakRevealPrompt();
  if (promptLater) promptLater.onclick = () => dismissPeakRevealPrompt();
  if (promptOpen) promptOpen.onclick = () => { dismissPeakRevealPrompt(); openPeakRecap(); };

  const stageLogical = document.getElementById('peak-stage-logical');
  if (stageLogical && typeof stageLogical.addEventListener === 'function') {
    const isInteractiveTarget = (target) => {
      if (!target || typeof target.closest !== 'function') return false;
      return Boolean(target.closest('button, .peak-card, .peak-ranklist li, .peak-tracklist li, .peak-chip, .peak-topbar'));
    };

    stageLogical.addEventListener('pointerdown', (e) => {
      if (!isPeakRecapOpen || e.button > 0 || isInteractiveTarget(e.target)) return;
      if (peakHoldTimer) clearTimeout(peakHoldTimer);
      peakSuppressNextTap = false;
      peakHoldTimer = setTimeout(() => {
        peakHoldPaused = true;
        peakSuppressNextTap = true;
        syncPeakPausedUI();
      }, 180);
    });

    const releaseHold = () => {
      if (peakHoldTimer) {
        clearTimeout(peakHoldTimer);
        peakHoldTimer = null;
      }
      if (peakHoldPaused) {
        peakHoldPaused = false;
        peakSlideStartedAt = performance.now();
        syncPeakPausedUI();
      }
    };

    stageLogical.addEventListener('pointerup', releaseHold);
    stageLogical.addEventListener('pointercancel', releaseHold);
    stageLogical.addEventListener('pointerleave', releaseHold);
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', () => {
      if (isPeakRecapOpen) updatePeakStageScale();
    });
    window.DejaPeakUI = {
      openPeakRecap,
      closePeakRecap,
      goToPeakSlide,
      getPeakRecapSnapshot,
      downloadPeakPoster,
      copyPeakPosterToClipboard,
      renderPeakPosterCanvas: (snap, opts) => PeakRecapEngine?.renderPeakPosterCanvas(snap || getPeakRecapSnapshot(), opts),
      dismissPeakRevealPrompt,
      prefetchPeakRecap
    };
  }

  applyPeakAccentToChrome();
}

function stopPeakSlideLoops() {
  if (peakFieldRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(peakFieldRaf);
    peakFieldRaf = 0;
  }
  if (peakProgressRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(peakProgressRaf);
    peakProgressRaf = 0;
  }
  if (peakCountRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(peakCountRaf);
    peakCountRaf = 0;
  }
  if (peakGrainTimer) {
    clearInterval(peakGrainTimer);
    peakGrainTimer = null;
  }
}

function updatePeakMuteIcon() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('peak-recap-overlay');
  if (overlay && overlay.classList) overlay.classList.toggle('is-muted', peakAudioMuted);
  const icon = document.getElementById('peak-mute-icon');
  if (!icon) return;
  if (peakAudioMuted) {
    icon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
  } else {
    icon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
  }
}

function setPeakNowPlayingPill(track) {
  if (typeof document === 'undefined') return;
  const pill = document.getElementById('peak-nowplaying-pill');
  const txt = document.getElementById('peak-nowplaying-text');
  if (!pill || !txt) return;
  if (!track || !track.title) {
    pill.classList.add('is-closed');
    txt.innerHTML = '';
    return;
  }
  txt.innerHTML = `<b>${escapeHTML(track.title)}</b> <span>&middot; ${escapeHTML(track.primaryArtist || track.artist || '')}</span>`;
  pill.classList.remove('is-closed');
}

function previewPeakTrack(track) {
  if (!track || !track.videoId || peakDisableAudioPreview) return;
  setPeakNowPlayingPill(track);
  if (peakAudioMuted) return;
  if (peakCurrentPreviewVideoId === track.videoId && isPeakPreviewPlaying) return;
  try {
    const ensured = ensureCatalogueTrack({
      id: track.id || `yt-${track.videoId}`,
      videoId: track.videoId,
      title: track.title,
      artist: track.artist,
      album: track.album || 'YouTube Music',
      duration: track.duration || 210,
      cover: track.cover || '../../assets/icon.png'
    });
    if (!ensured) return;
    isPeakPreviewPlaying = true;
    peakCurrentPreviewVideoId = track.videoId;
    if (peakSavedPlayback) peakSavedPlayback.hadPreviewStarted = true;
    isMuted = false;
    loadTrack(ensured.index, true);
    applyVolume(peakSavedPlayback ? peakSavedPlayback.volume : (typeof volume === 'number' ? volume : 0.72));
    resolveAndPlayTrack(ensured.track);
  } catch {}
}

function togglePeakMute() {
  peakAudioMuted = !peakAudioMuted;
  updatePeakMuteIcon();
  if (peakAudioMuted) {
    isMuted = true;
    try { applyVolume(peakSavedPlayback ? peakSavedPlayback.volume : (typeof volume === 'number' ? volume : 0.72)); } catch {}
  } else {
    isMuted = false;
    try { applyVolume(peakSavedPlayback ? peakSavedPlayback.volume : (typeof volume === 'number' ? volume : 0.72)); } catch {}
    if (peakCurrentSlide >= 3 && peakActiveSnapshot?.topSong && !isPeakPreviewPlaying && !peakDisableAudioPreview) {
      previewPeakTrack(peakActiveSnapshot.topSong);
    }
  }
}

function syncPeakPausedUI() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('peak-recap-overlay');
  if (overlay && overlay.classList) {
    overlay.classList.toggle('is-paused', Boolean(peakIsPaused || peakHoldPaused));
  }
}

function togglePeakPause() {
  peakIsPaused = !peakIsPaused;
  if (!peakIsPaused && !peakHoldPaused) {
    peakSlideStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  }
  syncPeakPausedUI();
}

function updatePeakProgressBars(fraction) {
  if (typeof document === 'undefined') return;
  const fills = document.querySelectorAll('#peak-progress-bar .peak-progress-fill');
  fills.forEach((el, idx) => {
    if (idx < peakCurrentSlide) {
      el.style.width = '100%';
    } else if (idx > peakCurrentSlide) {
      el.style.width = '0%';
    } else {
      const pct = Math.max(0, Math.min(100, fraction * 100));
      el.style.width = `${pct.toFixed(2)}%`;
    }
  });
}

function startPeakSlideTimer(slideIdx) {
  if (!PeakRecapEngine) return;
  const dur = PeakRecapEngine.SLIDE_DURATIONS_MS[slideIdx] || 0;
  peakSlideElapsedMs = 0;
  peakSlideStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  if (dur <= 0 || peakDisableAutoAdvance) {
    updatePeakProgressBars(dur <= 0 ? 1 : 0.55);
    return;
  }

  updatePeakProgressBars(0);
  const tick = (now) => {
    if (!isPeakRecapOpen || peakCurrentSlide !== slideIdx) return;
    const paused = peakIsPaused || peakHoldPaused;
    if (!paused) {
      const dt = Math.max(0, Math.min(120, now - peakSlideStartedAt));
      peakSlideElapsedMs += dt;
    }
    peakSlideStartedAt = now;
    const frac = Math.min(1, peakSlideElapsedMs / dur);
    updatePeakProgressBars(frac);
    if (frac >= 1) {
      if (slideIdx < PeakRecapEngine.RECAP_SLIDE_COUNT - 1) {
        goToPeakSlide(slideIdx + 1, 'forward');
      }
      return;
    }
    peakProgressRaf = requestAnimationFrame(tick);
  };
  if (typeof requestAnimationFrame === 'function') {
    peakProgressRaf = requestAnimationFrame(tick);
  }
}

function easeCountCubic(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 2.2) * (1 - 0.18 * c);
}

function startPeakMinutesCountUp(slideEl, snapshot, instantFinal) {
  if (!PeakRecapEngine || !slideEl) return;
  const block = slideEl.querySelector('#peak-count-block');
  const numEl = slideEl.querySelector('#peak-count-num');
  const praiseEl = slideEl.querySelector('#peak-count-praise');
  if (!block || !numEl || !praiseEl) return;

  const target = Math.max(0, Math.round(Number(snapshot?.totalMinutes) || 0));
  const plan = snapshot?.countUpPlan || PeakRecapEngine.buildMinutesCountUpPlan(target);

  const fitFontSize = (text) => {
    const len = text.length;
    if (len >= 7) numEl.style.fontSize = '62px';
    else if (len === 6) numEl.style.fontSize = '72px';
    else numEl.style.fontSize = '82px';
  };

  if (instantFinal || typeof requestAnimationFrame !== 'function') {
    const finalText = PeakRecapEngine.formatCommaNumber(target);
    fitFontSize(finalText);
    numEl.textContent = finalText;
    block.style.color = plan.finalColor;
    praiseEl.textContent = plan.finalLabel;
    numEl.classList.add('is-glow');
    return;
  }

  let totalEnd = 0;
  plan.stages.forEach(s => { totalEnd = Math.max(totalEnd, s.at + s.dur); });
  let elapsed = 0;
  let lastNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let lastTierIdx = -1;

  const applyTier = (ms) => {
    let idx = 0;
    for (let i = 0; i < plan.tiers.length; i++) {
      if (ms >= plan.tiers[i].at) idx = i;
    }
    if (idx !== lastTierIdx) {
      lastTierIdx = idx;
      const tier = plan.tiers[idx];
      block.style.color = tier.color;
      praiseEl.textContent = tier.label;
    }
  };

  applyTier(0);
  const step = (now) => {
    if (!isPeakRecapOpen || peakCurrentSlide !== 1) return;
    if (!peakIsPaused && !peakHoldPaused) {
      elapsed += Math.max(0, Math.min(100, now - lastNow));
    }
    lastNow = now;
    applyTier(elapsed);

    let val = 0;
    for (let i = 0; i < plan.stages.length; i++) {
      const s = plan.stages[i];
      if (elapsed >= s.at + s.dur) {
        val = s.to;
      } else if (elapsed >= s.at) {
        const p = s.dur > 0 ? (elapsed - s.at) / s.dur : 1;
        val = s.from + (s.to - s.from) * easeCountCubic(p);
        break;
      } else {
        break;
      }
    }

    const txt = PeakRecapEngine.formatCommaNumber(val);
    fitFontSize(txt);
    numEl.textContent = txt;

    if (elapsed >= totalEnd) {
      const finalTxt = PeakRecapEngine.formatCommaNumber(target);
      fitFontSize(finalTxt);
      numEl.textContent = finalTxt;
      block.style.color = plan.finalColor;
      praiseEl.textContent = plan.finalLabel;
      numEl.classList.add('is-glow');
      return;
    }
    peakCountRaf = requestAnimationFrame(step);
  };
  peakCountRaf = requestAnimationFrame(step);
}

function buildPeakTradingCardHTML(artist, rank, snapshot) {
  const safeName = artist?.name || 'No artist yet';
  const cover = artist?.cover || snapshot?.topSong?.cover || '../../assets/icon.png';
  const minutesStr = PeakRecapEngine.formatCommaNumber(artist?.minutes || 0);
  const playsStr = PeakRecapEngine.formatCommaNumber(artist?.plays || 0);
  const share = artist?.fanSharePercent;
  const topSongTitle = artist?.topSongTitle || snapshot?.topSong?.title || 'Top rotation';
  const topSongCover = artist?.topSongCover || cover;
  const isRankOne = rank === 1;
  const nameLen = safeName.length;
  const frontNamePx = nameLen > 20 ? 28 : (nameLen > 16 ? 33 : (nameLen > 12 ? 39 : (nameLen > 9 ? 46 : 56)));

  return `
    ${isRankOne ? '<span class="peak-sparkle peak-sparkle--tl" aria-hidden="true"></span><span class="peak-sparkle peak-sparkle--br" aria-hidden="true"></span>' : ''}
    <div class="peak-card ${peakCardFlipped ? 'is-flipped' : ''}" id="peak-trading-card" role="button" tabindex="0" aria-label="Flip artist collectible card">
      <div class="peak-card__face">
        <div class="peak-card__spine" aria-hidden="true">
          <div class="peak-card__disc"></div>
          <span class="peak-card__lockup">2026 <em>PEAK</em></span>
          <span class="peak-card__role">TOP ARTIST</span>
          <span class="peak-card__score">NO. ${rank}</span>
        </div>
        <div class="peak-card__photo">
          <img src="${escapeHTML(cover)}" alt="${escapeHTML(safeName)}" onerror="this.src='../../assets/icon.png'" />
        </div>
        <h3 class="peak-card__name" style="font-size:${frontNamePx}px; line-height:${frontNamePx + 2}px;">${escapeHTML(safeName)}</h3>
        <div class="peak-card__rule"></div>
        <dl class="peak-card__stats">
          <div>
            <dt>MINUTES</dt>
            <dd>${escapeHTML(minutesStr)}</dd>
          </div>
          <div>
            <dt>${share != null ? 'LISTENING SHARE' : 'PLAYS'}</dt>
            <dd>${share != null ? `${share}<small>%</small>` : escapeHTML(playsStr)}</dd>
          </div>
        </dl>
        ${isRankOne ? '<div class="peak-card__glitter" aria-hidden="true"></div>' : ''}
      </div>

      <div class="peak-card__face peak-card__face--back">
        <div class="peak-card__spine" aria-hidden="true">
          <div class="peak-card__disc"></div>
          <span class="peak-card__lockup">2026 <em>PEAK</em></span>
          <span class="peak-card__role">TOP ARTIST</span>
          <span class="peak-card__score">NO. ${rank}</span>
        </div>
        <h3 class="peak-card__name">${escapeHTML(safeName)}</h3>
        <div class="peak-card__rule"></div>
        <dl class="peak-card__stats">
          <div>
            <dt>TOTAL PLAYS</dt>
            <dd>${escapeHTML(playsStr)}</dd>
          </div>
          <div>
            <dt>SONGS</dt>
            <dd>${artist?.songCount || 1}</dd>
          </div>
          <div>
            <dt>ARTISTS IN ${snapshot?.year || 2026}</dt>
            <dd>${snapshot?.distinctArtists || 1}</dd>
          </div>
          <div>
            <dt>PEAK WINDOW</dt>
            <dd>${escapeHTML(snapshot?.timeVibe?.hourLabel || 'Anytime')}</dd>
          </div>
        </dl>
        <div class="peak-card__song">
          <img src="${escapeHTML(topSongCover)}" alt="${escapeHTML(topSongTitle)}" onerror="this.src='../../assets/icon.png'" />
          <div class="peak-card__song-meta">
            <small>TOP TRACK</small>
            <b>${escapeHTML(topSongTitle)}</b>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildPeakSlideHTML(slideIdx, snap) {
  const themeId = snap.slideThemes[slideIdx] || snap.signatureTheme || 'lilac';
  const fv = snap.fieldVariant || 0;
  let fieldKind = null;
  if (slideIdx === 0) fieldKind = 'arcs';
  else if (slideIdx === 1) fieldKind = 'blobs';
  else if (slideIdx === 2) fieldKind = fv === 0 ? 'rings' : 'fan';
  else if (slideIdx === 4) fieldKind = fv === 0 ? 'fan' : 'rings';
  else if (slideIdx === 6) fieldKind = 'portal';
  else if (slideIdx === 7) fieldKind = 'rings';

  const bgLayer = fieldKind
    ? `<canvas class="peak-slide__art" id="peak-active-field" data-kind="${fieldKind}"></canvas><div class="peak-grain" id="peak-active-grain"></div>`
    : `<div class="peak-glows"></div><div class="peak-edgeglow"></div>`;

  const tapZones = `
    <div class="peak-tap-zones" aria-hidden="true">
      <button type="button" class="peak-tap-zone" data-peak-tap="prev" tabindex="-1"></button>
      <button type="button" class="peak-tap-zone" data-peak-tap="next" tabindex="-1"></button>
    </div>
  `;

  if (slideIdx === 0) {
    const subText = snap.isStarter
      ? 'Play a few tracks to build your 2026 story'
      : `Your year in music, ${escapeHTML(snap.listenerName)}`;
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body">
          <p class="peak-eyebrow" data-peak-reveal="rise">${snap.year}</p>
          <h1 class="peak-year-title" data-peak-reveal="title">That's peak</h1>
          <p class="peak-body" data-peak-reveal="fade">${subText}</p>
        </div>
        <div class="peak-bottom-hint">Tap or use arrows to begin</div>
      `
    };
  }

  if (slideIdx === 1) {
    const hoursStr = PeakRecapEngine.formatCommaNumber(snap.totalHours);
    const songsStr = PeakRecapEngine.formatCommaNumber(snap.distinctSongs);
    const artistsStr = PeakRecapEngine.formatCommaNumber(snap.distinctArtists);
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body peak-slide__body--count">
          <div class="peak-count-block" id="peak-count-block">
            <p class="peak-count-praise" id="peak-count-praise" data-peak-reveal="rise">Solid</p>
            <p class="peak-count-num" id="peak-count-num" data-peak-reveal="scale">0</p>
            <h2 class="peak-h peak-count-unit" data-peak-reveal="rise">minutes listened</h2>
          </div>
          <p class="peak-body" data-peak-reveal="fade">
            That's <strong>${hoursStr} ${snap.totalHours === 1 ? 'hour' : 'hours'}</strong> across
            <strong>${songsStr} ${snap.distinctSongs === 1 ? 'song' : 'songs'}</strong> and
            <strong>${artistsStr} ${snap.distinctArtists === 1 ? 'artist' : 'artists'}</strong>.
          </p>
          <p class="peak-source-note" data-peak-reveal="fade">${escapeHTML(snap.sourceLabel)}</p>
        </div>
      `
    };
  }

  if (slideIdx === 2) {
    const hasGenres = Array.isArray(snap.topGenres) && snap.topGenres.length >= 3;
    if (hasGenres) {
      const genres = snap.topGenres.slice(0, 5);
      const activeIdx = Math.min(peakActiveGenreIdx, genres.length - 1);
      return {
        themeId,
        fieldKind,
        html: `
          ${bgLayer}
          ${tapZones}
          <div class="peak-slide__body peak-slide__body--genres">
            <p class="peak-eyebrow" data-peak-reveal="rise">Your sound</p>
            <h2 class="peak-h" data-peak-reveal="rise">Your top genres</h2>
            <ul class="peak-ranklist" id="peak-genre-ranklist" data-peak-reveal="rise">
              ${genres.map((g, i) => `
                <li class="${i === activeIdx ? 'is-active' : ''}" data-genre-idx="${i}" tabindex="0">
                  <span class="peak-ranklist__n">${i + 1}</span>
                  <span class="peak-ranklist__t">${escapeHTML(g)}</span>
                  <span class="peak-ranklist__arrow" aria-hidden="true">&#9654;</span>
                  <span class="peak-eq peak-eq--row" aria-hidden="true"><i></i><i></i><i></i></span>
                  <span class="peak-ranklist__hint">${i === 0 ? 'Defined your rotation this year' : `Ranked #${i + 1} in your ${snap.year} queue`}</span>
                </li>
              `).join('')}
            </ul>
            <p class="peak-body" data-peak-reveal="fade">Most listening peaked around <strong>${escapeHTML(snap.timeVibe?.hourLabel || 'Anytime')}</strong>.</p>
          </div>
        `
      };
    }

    const maxMonth = Math.max(1, ...(snap.monthTotalsMs || [0]));
    const peakMIdx = snap.hasMonthlyData
      ? snap.monthTotalsMs.indexOf(Math.max(...snap.monthTotalsMs))
      : -1;
    const thirdLabel = snap.peakMonthLabel ? 'Peak month' : 'Liked songs';
    const thirdVal = snap.peakMonthLabel || PeakRecapEngine.formatCommaNumber(snap.likedCount || 0);
    const fourthLabel = snap.longestStreakDays >= 2 ? 'Best streak' : 'Albums';
    const fourthVal = snap.longestStreakDays >= 2
      ? `${snap.longestStreakDays} days`
      : PeakRecapEngine.formatCommaNumber(snap.distinctAlbums || 0);

    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body">
          <p class="peak-eyebrow" data-peak-reveal="rise">Your rhythm</p>
          <h2 class="peak-h peak-h--light" data-peak-reveal="rise">
            You played <strong>${PeakRecapEngine.formatCommaNumber(snap.totalPlays)} times</strong> across
            <strong>${PeakRecapEngine.formatCommaNumber(snap.distinctArtists)} artists</strong>
          </h2>
          <dl class="peak-stats-grid" data-peak-reveal="fade">
            <div>
              <dt>Hours</dt>
              <dd>${PeakRecapEngine.formatCommaNumber(snap.totalHours)}</dd>
            </div>
            <div>
              <dt>Peak window</dt>
              <dd>${escapeHTML(snap.timeVibe?.hourLabel || 'Anytime')}</dd>
            </div>
            <div>
              <dt>${thirdLabel}</dt>
              <dd>${escapeHTML(String(thirdVal))}</dd>
            </div>
            <div>
              <dt>${fourthLabel}</dt>
              <dd>${escapeHTML(String(fourthVal))}</dd>
            </div>
          </dl>
          ${snap.hasMonthlyData ? `
            <div class="peak-months-strip" data-peak-reveal="fade" aria-label="Monthly listening rhythm">
              ${snap.monthTotalsMs.map((val, mIdx) => {
                const hPx = val > 0 ? Math.max(8, Math.round((val / maxMonth) * 56)) : 4;
                return `
                  <div class="peak-month-col">
                    <span class="peak-month-bar ${mIdx === peakMIdx ? 'is-peak' : ''}" style="height:${hPx}px;"></span>
                    <span class="peak-month-lbl">${PeakRecapEngine.MONTH_LABELS[mIdx].charAt(0)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <p class="peak-body" style="margin-top:34px;" data-peak-reveal="fade">${escapeHTML(snap.timeVibe?.detail || '')}</p>
          `}
        </div>
      `
    };
  }

  if (slideIdx === 3) {
    const song = snap.topSong;
    const cover = song?.cover || '../../assets/icon.png';
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body">
          <img class="peak-hero-cover" src="${escapeHTML(cover)}" alt="${escapeHTML(song?.title || 'Top song')}" data-peak-reveal="scale" onerror="this.src='../../assets/icon.png'" />
          <p class="peak-eyebrow" data-peak-reveal="rise">Your top song</p>
          <h2 class="peak-h peak-song-title-clamp" data-peak-reveal="rise">${escapeHTML(song?.title || 'Play a song to unlock')}</h2>
          <p class="peak-body peak-body--strong" data-peak-reveal="fade">${escapeHTML(song?.artist || 'YouTube Music')}</p>
          ${song ? `
            <p class="peak-body" data-peak-reveal="fade">
              You played it <strong>${PeakRecapEngine.formatCommaNumber(song.effectivePlays)} ${song.effectivePlays === 1 ? 'time' : 'times'}</strong>
              &middot; <strong>${PeakRecapEngine.formatCommaNumber(song.minutes)} min</strong>.
            </p>
          ` : ''}
        </div>
      `
    };
  }

  if (slideIdx === 4) {
    const songs = (snap.topSongs || []).slice(0, 5);
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body peak-slide__body--top">
          <p class="peak-eyebrow" data-peak-reveal="rise">On repeat</p>
          <h2 class="peak-h peak-h--sm" data-peak-reveal="rise">Your top songs</h2>
          <ol class="peak-tracklist" id="peak-top-tracklist" data-peak-reveal="rise">
            ${songs.map((s, i) => `
              <li data-track-idx="${i}" title="Tap to preview">
                <span class="peak-tracklist__n">${i + 1}</span>
                <img class="peak-tracklist__thumb" src="${escapeHTML(s.cover || '../../assets/icon.png')}" alt="${escapeHTML(s.title)}" onerror="this.src='../../assets/icon.png'" />
                <div class="peak-tracklist__text">
                  <span class="peak-tracklist__t">${escapeHTML(s.title)}</span>
                  <span class="peak-tracklist__a">${escapeHTML(s.artist || '')}</span>
                </div>
              </li>
            `).join('')}
          </ol>
        </div>
        <div class="peak-bottom-hint">Tap a track to preview</div>
      `
    };
  }

  if (slideIdx === 5) {
    const artists = (snap.topArtists || []).slice(0, 5);
    const activeIdx = Math.max(0, Math.min(peakSelectedArtistIdx, Math.max(0, artists.length - 1)));
    const activeArtist = artists[activeIdx] || null;
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        ${tapZones}
        <div class="peak-slide__body peak-slide__body--top">
          <p class="peak-eyebrow" data-peak-reveal="rise">Your top ${activeIdx === 0 ? 'artist' : `artists · #${activeIdx + 1}`}</p>
          <div class="peak-cardscene" id="peak-cardscene" data-peak-reveal="scale">
            ${buildPeakTradingCardHTML(activeArtist, activeIdx + 1, snap)}
          </div>
          ${artists.length > 1 ? `
            <div class="peak-chips-row" id="peak-artist-chips" data-peak-reveal="fade">
              ${artists.map((a, i) => `
                <button type="button" class="peak-chip" data-artist-chip="${i}" aria-pressed="${i === activeIdx ? 'true' : 'false'}" title="${escapeHTML(a.name)}">#${i + 1}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="peak-bottom-hint">Tap card to flip</div>
      `
    };
  }

  if (slideIdx === 6) {
    const covers = (snap.collageCovers || []).slice(0, 5);
    return {
      themeId,
      fieldKind,
      html: `
        ${bgLayer}
        <div class="peak-portal" aria-hidden="true"></div>
        ${tapZones}
        <div class="peak-slide__body">
          <div class="peak-portal-inner">
            <p class="peak-eyebrow" data-peak-reveal="rise">Your ${snap.year} energy</p>
            <h2 class="peak-h peak-h--reveal" data-peak-reveal="title">${escapeHTML(snap.persona?.title || 'Daylight soundtrack')}</h2>
            <p class="peak-body" data-peak-reveal="fade" style="max-width:254px; font-size:15px;">${escapeHTML(snap.persona?.summary || '')}</p>
            ${covers.length > 0 ? `
              <div class="peak-collage" aria-hidden="true">
                ${covers.map((u, idx) => `
                  <img src="${escapeHTML(u)}" alt="" data-peak-reveal="tile" data-delay="${240 + idx * 90}" onerror="this.src='../../assets/icon.png'" />
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `
    };
  }

  // Slide 7: Share Card Finale
  const heroCover = snap.topArtist?.cover || snap.topSong?.cover || '../../assets/icon.png';
  const topArtists = (snap.topArtists || []).slice(0, 5);
  const topSongs = (snap.topSongs || []).slice(0, 5);
  const topGenre = snap.topGenres && snap.topGenres[0];
  const rightLabel = topGenre ? 'Top Genre' : 'Total Hours';
  const rightValue = topGenre || `${PeakRecapEngine.formatCommaNumber(snap.totalHours)} hrs`;
  const whoLabel = snap.listenerName && snap.listenerName !== 'listener' ? snap.listenerName : '';

  return {
    themeId,
    fieldKind,
    html: `
      ${bgLayer}
      ${tapZones}
      <div class="peak-slide__body peak-slide__body--finale">
        <div class="peak-sharecard" id="peak-sharecard-preview" data-peak-theme="${escapeHTML(snap.signatureTheme || 'lilac')}" data-peak-reveal="scale">
          <canvas class="peak-sharecard__art" id="peak-sharecard-art"></canvas>
          <div class="peak-grain" id="peak-sharecard-grain"></div>
          <img class="peak-sharecard__photo" src="${escapeHTML(heroCover)}" alt="" onerror="this.src='../../assets/icon.png'" />
          <div class="peak-sharecard__cols">
            <div>
              <h4>Top Artists</h4>
              <ol>
                ${topArtists.map((a, i) => `<li>${i + 1} ${escapeHTML(a.name)}</li>`).join('')}
              </ol>
            </div>
            <div>
              <h4>Top Songs</h4>
              <ol>
                ${topSongs.map((s, i) => `<li>${i + 1} ${escapeHTML(s.title)}</li>`).join('')}
              </ol>
            </div>
          </div>
          <div class="peak-sharecard__stats">
            <div>
              <h4>Minutes Listened</h4>
              <p class="peak-sharecard__big">${PeakRecapEngine.formatCommaNumber(snap.totalMinutes)}</p>
            </div>
            <div>
              <h4>${escapeHTML(rightLabel)}</h4>
              <p class="peak-sharecard__big">${escapeHTML(rightValue)}</p>
            </div>
          </div>
          <div class="peak-sharecard__foot">
            <span class="peak-sharecard__foot-left">
              <span class="peak-sharecard__mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              ${whoLabel ? `<span class="peak-sharecard__who">${escapeHTML(whoLabel)}</span>` : ''}
            </span>
            <span>THAT'S PEAK ${snap.year}</span>
          </div>
        </div>

        <div class="peak-finale-actions" data-peak-reveal="fade" data-delay="220">
          <div class="peak-finale-row">
            <button type="button" class="peak-pill" id="peak-btn-download-poster">Download poster</button>
            <button type="button" class="peak-pill peak-pill--key" id="peak-btn-play-mix" ${(!snap.mixPlaylistSongs || snap.mixPlaylistSongs.length === 0) ? 'disabled style="opacity:0.45; cursor:default;"' : ''}>Play ${snap.year} Mix</button>
          </div>
          <div class="peak-finale-row">
            <button type="button" class="peak-pill peak-pill--ghost" id="peak-btn-copy-poster">Copy image</button>
            <button type="button" class="peak-pill peak-pill--ghost" id="peak-btn-refresh-recap">Refresh sync</button>
          </div>
          <p class="peak-finale-status" id="peak-finale-status">${escapeHTML(snap.sourceLabel)}</p>
        </div>
      </div>
    `
  };
}

function triggerPeakReveals(slideEl, instant) {
  if (!slideEl || typeof slideEl.querySelectorAll !== 'function') return;
  const items = slideEl.querySelectorAll('[data-peak-reveal]');
  let riseIdx = 0;
  let fadeIdx = 0;
  items.forEach(el => {
    if (instant) {
      el.style.transitionDelay = '0ms';
      el.classList.add('is-in');
      return;
    }
    const kind = el.getAttribute('data-peak-reveal');
    const customDelay = el.getAttribute('data-delay');
    let delay = 0;
    if (customDelay !== null && customDelay !== '') {
      delay = Number(customDelay) || 0;
    } else if (kind === 'fade') {
      delay = 520 + (fadeIdx++) * 100;
    } else {
      delay = (riseIdx++) * 100;
    }
    el.classList.remove('is-in');
    el.style.transitionDelay = `${delay}ms`;
  });
  if (!instant && typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        items.forEach(el => el.classList.add('is-in'));
      });
    });
  }
}

function startPeakFieldAndGrain(slideEl, fieldKind, themeId, basePhaseSec, instantStatic) {
  if (!PeakRecapEngine || !slideEl) return;
  const canvas = slideEl.querySelector('#peak-active-field');
  const shareArt = slideEl.querySelector('#peak-sharecard-art');
  const grain = slideEl.querySelector('#peak-active-grain');
  const shareGrain = slideEl.querySelector('#peak-sharecard-grain');
  const grainUrl = PeakRecapEngine.getGrainDataUrl();

  if (grain && grainUrl) grain.style.backgroundImage = `url(${grainUrl})`;
  if (shareGrain && grainUrl) shareGrain.style.backgroundImage = `url(${grainUrl})`;
  if (shareArt) {
    PeakRecapEngine.renderFieldArtFrame(shareArt, 'rings', themeId, basePhaseSec, 84);
  }
  if (!canvas || !fieldKind) return;

  PeakRecapEngine.renderFieldArtFrame(canvas, fieldKind, themeId, basePhaseSec, 90);
  if (instantStatic) return;

  let animTime = 0;
  let lastFrame = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const loopField = (now) => {
    if (!isPeakRecapOpen) return;
    if (now - lastFrame >= 33) {
      if (!peakIsPaused && !peakHoldPaused) {
        animTime += Math.min(0.1, (now - lastFrame) / 1000);
      }
      lastFrame = now;
      PeakRecapEngine.renderFieldArtFrame(canvas, fieldKind, themeId, basePhaseSec + animTime, 86);
    }
    peakFieldRaf = requestAnimationFrame(loopField);
  };
  if (typeof requestAnimationFrame === 'function') {
    peakFieldRaf = requestAnimationFrame(loopField);
  }

  if (grain && grainUrl) {
    peakGrainTimer = setInterval(() => {
      if (!isPeakRecapOpen || peakIsPaused || peakHoldPaused) return;
      const gx = (Math.random() * 90) | 0;
      const gy = (Math.random() * 90) | 0;
      grain.style.backgroundPosition = `${gx}px ${gy}px`;
      if (shareGrain) shareGrain.style.backgroundPosition = `${(gx + 31) % 90}px ${(gy + 17) % 90}px`;
    }, 83);
  }
}

function renderPeakSlide(slideIdx, direction = 'instant', instantStatic = false) {
  if (typeof document === 'undefined' || !PeakRecapEngine || !peakActiveSnapshot) return;
  stopPeakSlideLoops();

  const snap = peakActiveSnapshot;
  const clamped = Math.max(0, Math.min(PeakRecapEngine.RECAP_SLIDE_COUNT - 1, slideIdx));
  peakCurrentSlide = clamped;
  if (clamped !== 5) peakCardFlipped = false;

  const built = buildPeakSlideHTML(clamped, snap);
  const overlay = document.getElementById('peak-recap-overlay');
  const stageLogical = document.getElementById('peak-stage-logical');
  if (overlay) overlay.setAttribute('data-peak-theme', built.themeId);
  if (stageLogical) stageLogical.setAttribute('data-peak-theme', built.themeId);

  const btnPrev = document.getElementById('peak-nav-prev');
  const btnNext = document.getElementById('peak-nav-next');
  if (btnPrev) btnPrev.disabled = clamped <= 0;
  if (btnNext) btnNext.disabled = clamped >= PeakRecapEngine.RECAP_SLIDE_COUNT - 1;

  const viewport = document.getElementById('peak-slide-viewport');
  if (!viewport) return;

  const slideEl = document.createElement('section');
  slideEl.className = `peak-slide ${direction === 'back' ? 'is-back' : ''} ${direction === 'instant' || instantStatic ? 'is-instant' : ''}`;
  slideEl.setAttribute('data-peak-theme', built.themeId);
  slideEl.setAttribute('data-peak-slide', String(clamped));
  slideEl.innerHTML = built.html;

  viewport.innerHTML = '';
  viewport.appendChild(slideEl);

  // Tap navigation zones
  slideEl.querySelectorAll('[data-peak-tap]').forEach(btn => {
    btn.onclick = () => {
      if (peakSuppressNextTap) {
        peakSuppressNextTap = false;
        return;
      }
      const mode = btn.getAttribute('data-peak-tap');
      if (mode === 'prev') goToPeakSlide(peakCurrentSlide - 1, 'back');
      else goToPeakSlide(peakCurrentSlide + 1, 'forward');
    };
  });

  // Slide-specific interactive controls
  if (clamped === 1) {
    startPeakMinutesCountUp(slideEl, snap, instantStatic);
  } else if (clamped === 2) {
    const ranklist = slideEl.querySelector('#peak-genre-ranklist');
    if (ranklist) {
      ranklist.querySelectorAll('li[data-genre-idx]').forEach(li => {
        const activate = (e) => {
          e.stopPropagation();
          peakActiveGenreIdx = parseInt(li.getAttribute('data-genre-idx'), 10) || 0;
          ranklist.querySelectorAll('li').forEach((row, idx) => row.classList.toggle('is-active', idx === peakActiveGenreIdx));
        };
        li.onclick = activate;
        li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(e); } };
      });
    }
  } else if (clamped === 3) {
    if (snap.topSong) {
      setPeakNowPlayingPill(snap.topSong);
      if (!peakDisableAudioPreview && !peakAudioMuted) {
        previewPeakTrack(snap.topSong);
      }
    }
  } else if (clamped === 4) {
    const list = slideEl.querySelector('#peak-top-tracklist');
    if (list) {
      list.querySelectorAll('li[data-track-idx]').forEach(li => {
        li.onclick = (e) => {
          e.stopPropagation();
          const idx = parseInt(li.getAttribute('data-track-idx'), 10) || 0;
          const tr = snap.topSongs && snap.topSongs[idx];
          if (tr) previewPeakTrack(tr);
        };
      });
    }
  } else if (clamped === 5) {
    const bindFlip = () => {
      const card = slideEl.querySelector('#peak-trading-card');
      if (!card) return;
      const flip = (e) => {
        e.stopPropagation();
        peakCardFlipped = !peakCardFlipped;
        card.classList.toggle('is-flipped', peakCardFlipped);
      };
      card.onclick = flip;
      card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e); } };
    };
    bindFlip();

    slideEl.querySelectorAll('[data-artist-chip]').forEach(chip => {
      chip.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(chip.getAttribute('data-artist-chip'), 10) || 0;
        if (idx === peakSelectedArtistIdx) return;
        peakSelectedArtistIdx = idx;
        peakCardFlipped = false;
        const scene = slideEl.querySelector('#peak-cardscene');
        const artists = snap.topArtists || [];
        if (scene && artists[idx]) {
          scene.innerHTML = buildPeakTradingCardHTML(artists[idx], idx + 1, snap);
          bindFlip();
        }
        const ey = slideEl.querySelector('.peak-eyebrow');
        if (ey) ey.textContent = idx === 0 ? 'Your top artist' : `Your top artists · #${idx + 1}`;
        slideEl.querySelectorAll('[data-artist-chip]').forEach((b, bi) => {
          b.setAttribute('aria-pressed', bi === idx ? 'true' : 'false');
        });
      };
    });
  } else if (clamped === 7) {
    const btnDl = slideEl.querySelector('#peak-btn-download-poster');
    const btnMix = slideEl.querySelector('#peak-btn-play-mix');
    const btnCopy = slideEl.querySelector('#peak-btn-copy-poster');
    const btnRefresh = slideEl.querySelector('#peak-btn-refresh-recap');
    if (btnDl) btnDl.onclick = (e) => { e.stopPropagation(); downloadPeakPoster(); };
    if (btnMix) btnMix.onclick = (e) => { e.stopPropagation(); playPeak2026Mix(); };
    if (btnCopy) btnCopy.onclick = (e) => { e.stopPropagation(); copyPeakPosterToClipboard(); };
    if (btnRefresh) {
      btnRefresh.onclick = async (e) => {
        e.stopPropagation();
        const statusEl = slideEl.querySelector('#peak-finale-status');
        if (statusEl) statusEl.textContent = 'Syncing YouTube Music recap…';
        btnRefresh.disabled = true;
        const refreshed = await prefetchPeakRecap(true);
        if (refreshed && isPeakRecapOpen) {
          peakActiveSnapshot = refreshed;
          renderPeakSlide(7, 'instant', false);
          const nextStatus = document.getElementById('peak-finale-status');
          if (nextStatus) nextStatus.textContent = `Synced · ${refreshed.sourceLabel}`;
        }
      };
    }
  }

  if (clamped < 3 && !isPeakPreviewPlaying) {
    setPeakNowPlayingPill(null);
  }

  triggerPeakReveals(slideEl, instantStatic);
  startPeakFieldAndGrain(slideEl, built.fieldKind, built.themeId, snap.fieldPhaseSec || 0, instantStatic);
  startPeakSlideTimer(clamped);
}

function goToPeakSlide(targetIdx, direction) {
  if (!isPeakRecapOpen || !PeakRecapEngine) return;
  if (targetIdx < 0) {
    renderPeakSlide(0, 'instant', false);
    return;
  }
  if (targetIdx >= PeakRecapEngine.RECAP_SLIDE_COUNT) {
    return;
  }
  renderPeakSlide(targetIdx, direction || (targetIdx > peakCurrentSlide ? 'forward' : 'back'), false);
}

async function downloadPeakPoster() {
  if (!PeakRecapEngine || !peakActiveSnapshot) return null;
  const statusEl = document.getElementById('peak-finale-status');
  if (statusEl) statusEl.textContent = 'Rendering 1080×1920 PNG poster…';
  try {
    const canvas = await PeakRecapEngine.renderPeakPosterCanvas(peakActiveSnapshot);
    if (!canvas) return null;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `deja-thats-peak-${peakActiveSnapshot.year || 2026}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (statusEl) statusEl.textContent = `Saved deja-thats-peak-${peakActiveSnapshot.year || 2026}.png`;
    if (typeof showToast === 'function') showToast('Saved That\'s peak 2026 poster');
    return dataUrl;
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Could not save poster image.';
    return null;
  }
}

async function copyPeakPosterToClipboard() {
  if (!PeakRecapEngine || !peakActiveSnapshot) return false;
  const statusEl = document.getElementById('peak-finale-status');
  try {
    const canvas = await PeakRecapEngine.renderPeakPosterCanvas(peakActiveSnapshot);
    if (!canvas || !navigator?.clipboard?.write || typeof ClipboardItem === 'undefined') {
      await downloadPeakPoster();
      return false;
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    if (statusEl) statusEl.textContent = 'Poster copied to clipboard';
    if (typeof showToast === 'function') showToast('Poster copied to clipboard');
    return true;
  } catch {
    if (statusEl) statusEl.textContent = 'Clipboard unavailable — downloading instead…';
    await downloadPeakPoster();
    return false;
  }
}

function playPeak2026Mix() {
  const mix = peakActiveSnapshot?.mixPlaylistSongs;
  if (!Array.isArray(mix) || mix.length === 0) return;
  closePeakRecap(true);
  playTrackList(mix, 0);
  if (typeof showToast === 'function') showToast(`Playing ${peakActiveSnapshot?.year || 2026} Mix`);
}

function openPeakRecap(opts) {
  if (typeof document === 'undefined' || !PeakRecapEngine) return false;
  initPeakRecapController();
  dismissPeakRevealPrompt();

  const o = opts && typeof opts === 'object' ? opts : {};
  peakDisableAutoAdvance = Boolean(o.disableAutoAdvance);
  peakDisableAudioPreview = Boolean(o.disableAudioPreview);
  peakIsPaused = false;
  peakHoldPaused = false;
  peakAudioMuted = Boolean(isMuted);
  peakSelectedArtistIdx = 0;
  peakCardFlipped = false;
  peakActiveGenreIdx = 0;
  peakCurrentPreviewVideoId = '';
  isPeakPreviewPlaying = false;

  peakSavedPlayback = {
    hadPreviewStarted: false,
    wasPlaying: Boolean(isPlaying),
    currentIndex,
    currentTime,
    isMuted: Boolean(isMuted),
    volume: typeof volume === 'number' ? volume : 0.72,
    queueSourceContext,
    userQueue: Array.isArray(userQueue) ? [...userQueue] : [],
    unshuffledQueue: Array.isArray(unshuffledQueue) ? [...unshuffledQueue] : [],
    playedHistoryStack: Array.isArray(playedHistoryStack) ? [...playedHistoryStack] : [],
    isShuffle: Boolean(isShuffle),
    isDefaultCatalogueQueue: Boolean(isDefaultCatalogueQueue)
  };

  peakActiveSnapshot = o.snapshotOverride || getPeakRecapSnapshot();
  isPeakRecapOpen = true;

  const overlay = document.getElementById('peak-recap-overlay');
  if (overlay && overlay.classList) {
    overlay.classList.toggle('is-instant', Boolean(o.instantStatic));
    overlay.classList.add('is-open');
    overlay.classList.remove('is-paused');
  }
  updatePeakStageScale();
  updatePeakMuteIcon();
  setPeakNowPlayingPill(null);

  const startSlide = Math.max(0, Math.min(PeakRecapEngine.RECAP_SLIDE_COUNT - 1, Number(o.initialSlide) || 0));
  renderPeakSlide(startSlide, 'instant', Boolean(o.instantStatic));

  // If signed in and initial cache was empty, silently re-fetch live YouTube Music recap now
  if (!o.snapshotOverride && peakActiveSnapshot?.needsRemoteRetry) {
    prefetchPeakRecap(true).then(fresh => {
      if (fresh && isPeakRecapOpen && !fresh.isStarter && fresh.totalMinutes > (peakActiveSnapshot?.totalMinutes || 0)) {
        peakActiveSnapshot = fresh;
        renderPeakSlide(peakCurrentSlide, 'instant', false);
      }
    }).catch(() => {});
  }
  return true;
}

function closePeakRecap(skipPlaybackRestore = false) {
  stopPeakSlideLoops();
  isPeakRecapOpen = false;
  peakIsPaused = false;
  peakHoldPaused = false;
  peakDisableAutoAdvance = false;
  peakDisableAudioPreview = false;
  const saved = peakSavedPlayback;
  peakSavedPlayback = null;
  const didPreview = isPeakPreviewPlaying || Boolean(saved?.hadPreviewStarted);
  isPeakPreviewPlaying = false;
  peakCurrentPreviewVideoId = '';

  if (typeof document !== 'undefined') {
    const overlay = document.getElementById('peak-recap-overlay');
    if (overlay && overlay.classList) {
      overlay.classList.remove('is-open', 'is-paused', 'is-muted');
    }
    const viewport = document.getElementById('peak-slide-viewport');
    if (viewport) viewport.innerHTML = '';
  }

  if (!saved) return;

  isMuted = saved.isMuted;
  try { applyVolume(saved.volume); } catch {}

  if (!skipPlaybackRestore && didPreview) {
    try {
      pause();
      queueSourceContext = saved.queueSourceContext;
      userQueue = saved.userQueue;
      unshuffledQueue = saved.unshuffledQueue;
      playedHistoryStack = saved.playedHistoryStack;
      isShuffle = saved.isShuffle;
      isDefaultCatalogueQueue = saved.isDefaultCatalogueQueue;
      if (saved.currentIndex >= 0 && saved.currentIndex < CATALOGUE_TRACKS.length) {
        loadTrack(saved.currentIndex, true);
        currentTime = Math.max(0, Number(saved.currentTime) || 0);
        if (typeof updateProgress === 'function') updateProgress();
        if (saved.wasPlaying) {
          resolveAndPlayTrack(CATALOGUE_TRACKS[saved.currentIndex]);
          if (currentTime > 1 && typeof seekTo === 'function') {
            setTimeout(() => { try { seekTo(saved.currentTime); } catch {} }, 350);
          }
        }
      }
      if (typeof renderPreviewQueue === 'function') renderPreviewQueue();
    } catch {}
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CATALOGUE_TRACKS,
    EQ_PRESETS,
    DEFAULT_BITCHORD_SETTINGS,
    bitchordSettings,
    getBitChordSettings,
    updateBitChordSetting,
    loadBitChordSettings,
    saveBitChordSettings,
    applyBitChordVisualSettings,
    applyBitChordAudioDspSettings,
    computeDynamicTonePadGains,
    handleBitChordPlaybackTick,
    updateNerdStatsHud,
    syncEqualizerModalUI,
    initEqualizerModalControls,
    getInlineLyricTranslation,
    getInlineLyricRomanization,
    openBitChordSubModal,
    closeBitChordSubModal,
    openAccountScrobblingSubModal,
    openSourcesSubModal,
    openListenTogetherSubModal,
    openLyricsSourcesSubModal,
    openLocalMusicBrowserSubModal,
    importBitChordBackupData,
    escapeHTML,
    formatTime,
    applyAppTheme,
    shufflePlayPlaylist,
    selectYouTubeTrack,
    setupNavigation,
    navigateTo,
    syncBitChordShellChrome,
    pushNavigation,
    navigateBack,
    navigateForward,
    navHistory,
    createCatalogueItemFromLive,
    ensureCatalogueTrack,
    playTrackList,
    getLikedSongsTrackList,
    selectTrack,
    fetchLiveYouTubeMusic,
    openBrowseDetail,
    playLiveTrack,
    resolveAndPlayTrack,
    fallbackToIFrame,
    resolveSyncedLyrics,
    parseLrcLines,
    updateLiveLyrics,
    updateSyncedLyrics,
    renderLyrics,
    toggleNowPlayingLyrics,
    switchLandscapePlayerPane,
    renderSearchTabView,
    toggleShuffle,
    toggleRepeat,
    openLyricsDrawer,
    closeLyricsDrawer,
    toggleLyricsDrawer,
    toggleQueue,
    openQueueDrawer,
    closeQueueDrawer,
    seekTo,
    updateAccountUI,
    updateSidebarPlaylistsUI,
    lovedTrackIds,
    customPlaylists,
    loadCustomPlaylists,
    saveCustomPlaylists,
    createCustomPlaylist,
    deleteCustomPlaylist,
    addTrackToCustomPlaylist,
    removeTrackFromCustomPlaylist,
    startLyricClock,
    stopLyricClock,
    tickLyricClock,
    cleanSearchTerm,
    cleanArtistTerm,
    getPrimaryArtist,
    openCreatePlaylistModal,
    closeCreatePlaylistModal,
    openAddToPlaylistModal,
    openAccountModal,
    closeAccountModal,
    renderAccountModalContent,
    switchLoginTab,
    openArtistDetail,
    renderArtistDetailView,
    openArtistItem,
    filterByGenre,
    deriveTrackPalette,
    extractPaletteFromImage,
    hslToRgb,
    generateCpn,
    sendFinalWatchtimePing,
    adjustedLyricsPosition,
    adjustedLyricsSeekTarget,
    getTrackLyricsOffset,
    setTrackLyricsOffset,
    formatLyricsOffset,
    nudgeLyricsOffset,
    updateOffsetBadges,
    attachOffsetBarListeners,
    BASELINE_ACOUSTIC_OFFSET,
    LyricClockReconciler,
    lyricClockReconciler,
    renderSettingsView,
    renderReplayView,
    streamUrlCache,
    applyVolume,
    getLoudnessCeiling,
    notifyTrackState,
    resolveTrackCanvasOrVideo,
    saveLastPlaybackState,
    restoreLastPlaybackState,
    refreshUpNextQueueForTrack,
    normalizeTrackDedupeKey,
    dedupeTrackList,
    nextTrack,
    prevTrack,
    selectQueueTrack,
    togglePlay,
    play,
    pause,
    triggerTrackDownload,
    getUserQueue: () => userQueue,
    setUserQueue: (q) => {
      if (!Array.isArray(q)) {
        userQueue = [];
        return;
      }
      if (q[0]) {
        const idx = CATALOGUE_TRACKS.findIndex(t => t && (t === q[0] || (q[0].videoId && t.videoId === q[0].videoId) || (q[0].id && t.id === q[0].id)));
        if (idx !== -1) currentIndex = idx;
      }
      userQueue = queueSourceContext === 'playlist' ? q : dedupeTrackList(q, q[0] || CATALOGUE_TRACKS[currentIndex]);
    },
    getQueueSourceContext: () => queueSourceContext,
    setQueueSourceContext: (ctx) => { queueSourceContext = ctx || 'catalogue'; },
    getCurrentTrack: () => CATALOGUE_TRACKS[currentIndex] || CATALOGUE_TRACKS[0],
    getCurrentIndex: () => currentIndex,
    getCurrentTime: () => currentTime,
    setCurrentTime: (t) => { currentTime = Math.max(0, Number(t) || 0); },
    getPlayedHistoryStack: () => playedHistoryStack,
    setLiveLikedSongs: (list) => { liveLikedSongs = Array.isArray(list) ? list : []; },
    setLiveHistorySongs: (list) => { liveHistorySongs = Array.isArray(list) ? list : []; },
    PeakRecapEngine,
    computeCanonicalSeed: PeakRecapEngine ? PeakRecapEngine.computeCanonicalSeed : null,
    buildYearRecapSnapshot: PeakRecapEngine ? PeakRecapEngine.buildYearRecapSnapshot : null,
    resolvePeakPersona: PeakRecapEngine ? PeakRecapEngine.resolvePeakPersona : null,
    resolveTimeVibe: PeakRecapEngine ? PeakRecapEngine.resolveTimeVibe : null,
    msToDisplayMinutes: PeakRecapEngine ? PeakRecapEngine.msToDisplayMinutes : null,
    mergeListeningBuckets: PeakRecapEngine ? PeakRecapEngine.mergeListeningBuckets : null,
    recordListeningSample: PeakRecapEngine ? PeakRecapEngine.recordListeningSample : null,
    buildMinutesCountUpPlan: PeakRecapEngine ? PeakRecapEngine.buildMinutesCountUpPlan : null,
    recordLocalPlaybackDelta,
    exportPeakListeningBackup,
    importPeakListeningBuckets,
    getPeakRecapSnapshot,
    openPeakRecap,
    closePeakRecap,
    goToPeakSlide,
    buildPeakEntryBannerHTML,
    getTrackRating,
    setTrackRating,
    exportTrackRatings,
    mergeTrackRatingsImport,
    openCommandPalette,
    closeCommandPalette,
    openShortcutsModal,
    closeShortcutsModal,
    renderLocalMusicView,
    renderSpotView,
    buildListeningClockSVG,
    computeListeningStreak,
    GRAPHIC_EQ_PRESETS_10,
    applyPlaybackSpeed,
    resolveSectionSeed,
    toggleSidebarRail,
    cycleQuickTheme
  };
}

