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

/** Procedural low-res thermal false-colour backdrop kind for each story chapter. */
enum class PeakFieldKind {
    ARCS,
    RINGS,
    BLOBS,
    FAN,
    PORTAL,
    GLOWS,
}

/** Fixed base, chrome, tier, and special object ARGB tokens shared by Compose and Canvas. */
object PeakTokens {
    // Base & Chrome
    const val GROUND_ARGB: Long = 0xFF1C1C1CL
    const val SURFACE_ARGB: Long = 0xFF232323L
    const val ON_KEY_ARGB: Long = 0xFF1C1C1CL
    const val WHITE_ARGB: Long = 0xFFFFFFFFL
    const val ON_WHITE_ARGB: Long = 0xFF1C1C1CL
    const val WHITE_MUTED_ARGB: Long = 0x9EFFFFFFL
    const val SCRIM_CONTROL_ARGB: Long = 0xA61C1C1CL
    const val TRACK_ARGB: Long = 0x26FFFFFFL
    const val PILL_DONE_ARGB: Long = 0x45FFFFFFL
    const val DOT_OFF_ARGB: Long = 0x4DFFFFFFL
    const val CARD_STROKE_ARGB: Long = 0x12FFFFFFL

    // Minutes CountUp 4-stage tier colours
    const val TIER_1_ARGB: Long = 0xFFABFAF2L
    const val TIER_2_ARGB: Long = 0xFF4FC9C3L
    const val TIER_3_LILAC_ARGB: Long = 0xFF968EF1L
    const val TIER_4_LIME_ARGB: Long = 0xFFC9F56CL

    // Portal capsule double stroke
    const val PORTAL_INNER_ARGB: Long = 0xFF7B61E2L
    const val PORTAL_OUTER_ARGB: Long = 0xFFE03639L

    // Fixed iridescent TradingCard object palette (never re-themed)
    const val CARD_GOLD_ARGB: Long = 0xFFE9C572L
    const val CARD_MINT_ARGB: Long = 0xFFD0E5D1L
    const val CARD_SKY_ARGB: Long = 0xFF89B6EDL
    const val CARD_PERIWINKLE_ARGB: Long = 0xFF646FBDL
    const val CARD_INDIGO_ARGB: Long = 0xFF362286L
    const val CARD_VIOLET_ARGB: Long = 0xFF5B48C3L
    const val CARD_TEAL_ARGB: Long = 0xFF5E9281L
    const val CARD_TEXT_ARGB: Long = 0xFFDDFAE8L
    const val CARD_NAME_FROM_ARGB: Long = 0xFFD8F8F5L
    const val CARD_NAME_TO_ARGB: Long = 0xFFE8DBF7L
    const val CARD_RULE_ARGB: Long = 0xFFE1DFFFL
    const val CARD_INK_ARGB: Long = 0xFF101214L
    const val CARD_SPINE_ARGB: Long = 0x38FFFFFFL
    const val CARD_LOCKED_ARGB: Long = 0xFF121212L
    const val CARD_BACK_GREEN_ARGB: Long = 0xFF8AB669L
    const val CARD_BACK_NAME_ARGB: Long = 0xFFEBF0F6L
    const val CARD_TAG_BG_ARGB: Long = 0xFFD8F9DAL

    // Fixed CardPack foil accent palette
    const val FOIL_SILVER_ARGB: Long = 0xFFE0E7E7L
    const val FOIL_MINT_ARGB: Long = 0xFFB0F8EEL
    const val FOIL_TEAL_ARGB: Long = 0xFF78C1CAL
    const val FOIL_LAVENDER_ARGB: Long = 0xFFD0C7D3L
    const val FOIL_ORCHID_ARGB: Long = 0xFFC578C8L
    const val FOIL_INK_ARGB: Long = 0xFF080808L

    // LUT stops matching the 8-stop thermal false-colour ramp (stop 0 = ground #1C1C1C)
    val RAMP_STOPS: FloatArray = floatArrayOf(
        0.00f, 0.10f, 0.24f, 0.38f, 0.48f, 0.58f, 0.72f, 0.88f, 1.00f,
    )
}

/**
 * Three chapter colour identities with their 8-stop false-colour thermal LUT ramps
 * (stop 0 is always `#1C1C1C` ground). Exact cross-platform parity with Windows.
 */
enum class PeakChapterTheme(
    val id: String,
    val label: String,
    val keyArgb: Long,
    val keyGlowArgb: Long,
    val keyGlowRestArgb: Long,
    val heroGlowArgb: Long,
    val rampArgb: List<Long>,
) {
    LILAC(
        id = "lilac",
        label = "Lilac",
        keyArgb = 0xFF968EF1L,
        keyGlowArgb = 0xFF422E8EL,
        keyGlowRestArgb = 0xFF2E2454L,
        heroGlowArgb = 0x735A4BE6L,
        rampArgb = listOf(
            0xFF1C1C1CL,
            0xFF2B234BL,
            0xFF5138C7L,
            0xFF6A82DFL,
            0xFF6BA584L,
            0xFF568320L,
            0xFF6F9B41L,
            0xFFBDEFE8L,
            0xFFE3C976L,
        ),
    ),
    CORAL(
        id = "coral",
        label = "Coral",
        keyArgb = 0xFFEB7D81L,
        keyGlowArgb = 0xFF8F3842L,
        keyGlowRestArgb = 0xFF382124L,
        heroGlowArgb = 0x59EB5A64L,
        rampArgb = listOf(
            0xFF1C1C1CL,
            0xFF4F262AL,
            0xFFA03936L,
            0xFFB76038L,
            0xFF849B3DL,
            0xFF3AD457L,
            0xFF2EAF9BL,
            0xFF4891EEL,
            0xFFA9FFFAL,
        ),
    ),
    LIME(
        id = "lime",
        label = "Lime",
        keyArgb = 0xFFC9F56CL,
        keyGlowArgb = 0xFF526527L,
        keyGlowRestArgb = 0xFF303621L,
        heroGlowArgb = 0x47B4F52AL,
        rampArgb = listOf(
            0xFF1C1C1CL,
            0xFF2C4423L,
            0xFF4E792AL,
            0xFF856A3DL,
            0xFFC34D5FL,
            0xFFA85597L,
            0xFF7E69F0L,
            0xFFA1BCF8L,
            0xFFB5E4FBL,
        ),
    ),
}

/**
 * Pure ARGB colour palette shared by Compose story slides (`Color(argb)`),
 * notifications, entry banners, and the offscreen `1080x1920` Canvas poster.
 */
data class RecapColorPalette(
    val groundArgb: Long,
    val surfaceArgb: Long,
    val keyArgb: Long,
    val keyGlowArgb: Long,
    val keyGlowRestArgb: Long,
    val heroGlowArgb: Long,
    val onKeyArgb: Long,
    /** Primary high-contrast accent (equals [keyArgb]). */
    val accentArgb: Long,
    val whiteArgb: Long,
    val whiteMutedArgb: Long,
    val scrimControlArgb: Long,
    val trackArgb: Long,
    val hairlineArgb: Long,
) {
    companion object {
        fun fromTheme(theme: PeakChapterTheme): RecapColorPalette = RecapColorPalette(
            groundArgb = PeakTokens.GROUND_ARGB,
            surfaceArgb = PeakTokens.SURFACE_ARGB,
            keyArgb = theme.keyArgb,
            keyGlowArgb = theme.keyGlowArgb,
            keyGlowRestArgb = theme.keyGlowRestArgb,
            heroGlowArgb = theme.heroGlowArgb,
            onKeyArgb = PeakTokens.ON_KEY_ARGB,
            accentArgb = theme.keyArgb,
            whiteArgb = PeakTokens.WHITE_ARGB,
            whiteMutedArgb = PeakTokens.WHITE_MUTED_ARGB,
            scrimControlArgb = PeakTokens.SCRIM_CONTROL_ARGB,
            trackArgb = PeakTokens.TRACK_ARGB,
            hairlineArgb = theme.keyArgb,
        )
    }
}

/**
 * Per-user deterministic visual identity computed strictly from SHA-256 of the
 * canonical account seed so Android and Windows always render the identical
 * signature theme, chapter rotation, field variant, and starting phase.
 */
data class RecapVisualStyle(
    val signatureTheme: PeakChapterTheme,
    val chapterOrder: List<PeakChapterTheme>,
    val fieldVariant: Int,
    val fieldPhaseSec: Double,
    val palette: RecapColorPalette,
    /** First 8 bytes of SHA-256(canonicalSeed) formatted as 16 lowercase hex chars. */
    val seedHex: String,
    /** Big-endian signed 64-bit integer read from SHA-256(canonicalSeed)[0..7]. */
    val seedHash: Long,
) {
    /** Exact 8-slide chapter sequence: T0, T0, T1, T1, T2, T2, T1, T0. */
    fun themeForSlide(slideIndex: Int): PeakChapterTheme {
        val t0 = chapterOrder.getOrElse(0) { signatureTheme }
        val t1 = chapterOrder.getOrElse(1) { PeakChapterTheme.CORAL }
        val t2 = chapterOrder.getOrElse(2) { PeakChapterTheme.LIME }
        return when (slideIndex) {
            0, 1, 7 -> t0
            2, 3, 6 -> t1
            4, 5 -> t2
            else -> t0
        }
    }

    /** Exact 8-slide procedural FieldArt mapping with zero consecutive repeats. */
    fun fieldForSlide(slideIndex: Int): PeakFieldKind = when (slideIndex) {
        0 -> PeakFieldKind.ARCS
        1 -> PeakFieldKind.BLOBS
        2 -> if (fieldVariant == 0) PeakFieldKind.RINGS else PeakFieldKind.FAN
        3 -> PeakFieldKind.GLOWS
        4 -> if (fieldVariant == 0) PeakFieldKind.FAN else PeakFieldKind.RINGS
        5 -> PeakFieldKind.GLOWS
        6 -> PeakFieldKind.PORTAL
        else -> PeakFieldKind.RINGS
    }
}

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
    val topSongTitle: String? = null,
    val topSongArtworkUrl: String? = null,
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
    val usedOfficialRecapMinutes: Boolean = false,
    val officialRecapMinutes: Long? = null,
    val usedAllTimeLocalFallback: Boolean = false,
    val hasYouTubeRecapData: Boolean,
    val needsRemoteRetry: Boolean = false,
    val totalMinutes: Long,
    val totalHours: Long,
    val totalPlays: Int,
    val distinctSongs: Int,
    val distinctArtists: Int,
    val distinctAlbums: Int,
    val likedCount: Int = 0,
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
