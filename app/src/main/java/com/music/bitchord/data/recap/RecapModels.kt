package com.music.bitchord.data.recap

import com.music.bitchord.data.model.Song

const val RECAP_YEAR: Int = 2026
const val RECAP_BRAND_NAME: String = "That's peak"
const val RECAP_SHORT_NAME: String = "That's peak"

/** Which backing source(s) supplied a listener's 2026 story. */
enum class RecapDataSource {
    HYBRID_YT_AND_LOCAL,
    LOCAL_DEJA,
    YOUTUBE_MUSIC,
    STARTER_PREVIEW,
}

/**
 * Restrained cinema color grade assigned deterministically per listener
 * from their top artwork palette, peak listening hour, and identity seed.
 */
enum class RecapFilmLook(
    val label: String,
    val artworkSaturation: Float,
    val washAlpha: Float,
    val vignetteStrength: Float,
) {
    /** Deep OLED black with a subtle artwork spotlight and ruby/white editorial accents. */
    NOIR_SPOTLIGHT(
        label = "Noir",
        artworkSaturation = 0.72f,
        washAlpha = 0.28f,
        vignetteStrength = 0.88f,
    ),

    /** Subtle warm amber/copper darkroom wash over blurred artwork. */
    DARKROOM_WARM(
        label = "Darkroom",
        artworkSaturation = 0.86f,
        washAlpha = 0.34f,
        vignetteStrength = 0.80f,
    ),

    /** Rich deep artwork-extracted full-bleed color wash with soft dark vignette. */
    VELVET_BLOOM(
        label = "Bloom",
        artworkSaturation = 1.00f,
        washAlpha = 0.40f,
        vignetteStrength = 0.76f,
    ),

    /** Stark monochrome cinema print with one vivid accent from the listener's top artwork. */
    EDITORIAL_MONO(
        label = "Mono",
        artworkSaturation = 0.08f,
        washAlpha = 0.22f,
        vignetteStrength = 0.86f,
    ),

    /** Cool deep sapphire/slate cinema grade tuned to the listener's artwork. */
    MIDNIGHT_TINT(
        label = "Midnight",
        artworkSaturation = 0.80f,
        washAlpha = 0.36f,
        vignetteStrength = 0.82f,
    ),
}

/**
 * Restrained, contrast-verified cinema palette shared by Compose story slides
 * (`Color(argb)`) and offscreen Canvas poster export (`argb.toInt()`).
 */
data class RecapColorPalette(
    /** Deep darkroom backdrop floor (#050507-range). */
    val backdropFloorArgb: Long,
    /** Single subtle dominant tint derived from artwork and film look. */
    val dominantTintArgb: Long,
    /** Atmospheric radial spotlight glow layered softly behind hero artwork. */
    val ambientGlowArgb: Long,
    /** Single crisp high-contrast editorial accent. */
    val accentArgb: Long,
    /** High-contrast pure white primary ink (#FFFFFFFF). */
    val primaryInkArgb: Long,
    /** Clean muted editorial secondary ink. */
    val secondaryInkArgb: Long,
    /** Subtle dark obsidian card/banner surface fill. */
    val surfaceArgb: Long,
    /** Low-alpha hairline divider stroke. */
    val hairlineArgb: Long,
)

/** Per-user deterministic cinematic identity derived from artwork and listening signals. */
data class RecapVisualStyle(
    val filmLook: RecapFilmLook,
    val palette: RecapColorPalette,
    val primaryHue: Float,
    val seedHash: Long,
)

/** Grounded listener identity derived from real playback patterns. */
data class RecapPersona(
    val id: String,
    val title: String,
    val summary: String,
)

/** Peak hour-of-day listening window. */
data class RecapTimeVibe(
    val title: String,
    val detail: String,
    val hourLabel: String,
    val peakHour: Int?,
)

/** Ranked song highlight carrying the full playable [Song] for previews and mixes. */
data class RecapSongStat(
    val rank: Int,
    val song: Song,
    val plays: Int,
    val minutes: Long,
    val fromYouTubeRecap: Boolean = false,
)

/** Ranked artist highlight with honest share of the listener's own listening. */
data class RecapArtistStat(
    val rank: Int,
    val name: String,
    val artworkUrl: String?,
    val browseId: String?,
    val plays: Int,
    val minutes: Long,
    val fanSharePercent: Int?,
)

/** Ranked album highlight. */
data class RecapAlbumStat(
    val rank: Int,
    val title: String,
    val artist: String?,
    val artworkUrl: String?,
    val browseId: String?,
    val plays: Int,
    val minutes: Long,
)

/** Calendar month activity entry (1 = Jan .. 12 = Dec). */
data class RecapMonthStat(
    val monthNumber: Int,
    val shortLabel: String,
    val minutes: Long,
    val plays: Int,
)

/** Complete 2026 "That's peak" story payload for UI slides and share poster rendering. */
data class RecapData(
    val year: Int = RECAP_YEAR,
    val brandTitle: String = RECAP_BRAND_NAME,
    val listenerName: String,
    val listenerAvatarUrl: String?,
    val dataSource: RecapDataSource,
    val sourceLabel: String,
    val isStarterEdition: Boolean,
    val estimatedFromHistory: Boolean,
    val hasYouTubeRecapData: Boolean,
    val totalMinutes: Long,
    val totalHours: Long,
    val totalPlays: Int,
    val distinctSongs: Int,
    val distinctArtists: Int,
    val distinctAlbums: Int,
    val activeDays: Int,
    val longestStreakDays: Int,
    val busiestDayIso: String?,
    val busiestDayMinutes: Long,
    val peakMonthLabel: String?,
    val monthlyStats: List<RecapMonthStat>,
    val topSong: RecapSongStat?,
    val topSongs: List<RecapSongStat>,
    val topArtist: RecapArtistStat?,
    val topArtists: List<RecapArtistStat>,
    val topAlbums: List<RecapAlbumStat>,
    val topGenres: List<String>,
    val mixPlaylistSongs: List<Song>,
    val heroArtworkUrls: List<String>,
    val timeOfDayVibe: RecapTimeVibe,
    val persona: RecapPersona,
    val visualStyle: RecapVisualStyle,
    val generatedAtEpochMs: Long,
)

/** Reactive loading envelope exposed by [RecapRepository]. */
sealed interface RecapLoadState {
    data object Idle : RecapLoadState
    data object Loading : RecapLoadState
    data class Ready(val recap: RecapData) : RecapLoadState
}
