package com.music.bitchord.data.recap

import com.music.bitchord.data.model.Song

const val RECAP_YEAR: Int = 2026
const val RECAP_BRAND_NAME: String = "Deja Echoes"
const val RECAP_SHORT_NAME: String = "Echoes"

/** Which backing source(s) supplied a listener's 2026 Deja Echoes story. */
enum class RecapDataSource {
    HYBRID_YT_AND_LOCAL,
    LOCAL_DEJA,
    YOUTUBE_MUSIC,
    STARTER_PREVIEW,
}

/** Procedural Canvas backdrop motif deterministically assigned per listener. */
enum class RecapVisualMotif {
    VINYL_GROOVES,
    PRISM_WAVES,
    STARDUST_GRID,
    AURORA_RIBBON,
    HALFTONE_PULSE,
    LIQUID_GLASS,
}

/** Typographic personality paired with the listener's bespoke visual style. */
enum class RecapTypographyFlair {
    EDITORIAL,
    BOLD_KINETIC,
    MINIMAL_SWISS,
    MONO_STAMP,
}

/**
 * Contrast-tuned color palette rendered by both Compose slides (`Color(argb)`)
 * and Canvas poster export (`argb.toInt()`).
 */
data class RecapColorPalette(
    val meshColorsArgb: List<Long>,
    val slideHueOffsets: List<Float>,
    val accentArgb: Long,
    val secondaryAccentArgb: Long,
    val surfaceGlassArgb: Long,
    val borderGlowArgb: Long,
    val baseDarkArgb: Long,
)

/** Per-user deterministic visual identity derived from listening fingerprint and artwork. */
data class RecapVisualStyle(
    val styleName: String,
    val styleTagline: String,
    val signatureCode: String,
    val motif: RecapVisualMotif,
    val typographyFlair: RecapTypographyFlair,
    val palette: RecapColorPalette,
    val seedHash: Long,
)

/** Listener archetype derived from genuine listening traits. */
data class RecapPersona(
    val id: String,
    val title: String,
    val subtitle: String,
    val description: String,
    val traitTags: List<String>,
)

/** Peak hour-of-day listening rhythm. */
data class RecapTimeVibe(
    val title: String,
    val subtitle: String,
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

/** Ranked artist highlight with honest share of the user's own listening. */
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

/** Complete 2026 Deja Echoes story payload ready for UI slides and share card rendering. */
data class RecapData(
    val year: Int = RECAP_YEAR,
    val brandTitle: String = RECAP_BRAND_NAME,
    val listenerName: String,
    val listenerAvatarUrl: String?,
    val dataSource: RecapDataSource,
    val sourceBadgeLabel: String,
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
