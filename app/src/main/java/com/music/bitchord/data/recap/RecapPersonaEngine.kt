package com.music.bitchord.data.recap

import java.util.Locale

/**
 * Pure, deterministic classification of time-of-day rhythm and listener
 * archetype from real listening signals.
 */
object RecapPersonaEngine {

    fun resolveTimeVibe(hourOfDayMs: List<Long>): RecapTimeVibe {
        if (hourOfDayMs.isEmpty()) {
            return openHorizonVibe()
        }
        val limit = minOf(hourOfDayMs.size, 24)
        var peakHour = -1
        var peakMs = 0L
        for (hour in 0 until limit) {
            val ms = hourOfDayMs[hour]
            if (ms > peakMs) {
                peakMs = ms
                peakHour = hour
            }
        }
        if (peakHour < 0 || peakMs <= 0L) {
            return openHorizonVibe()
        }
        val hourLabel = formatHourLabel(peakHour)
        return when (peakHour) {
            in 0..4 -> RecapTimeVibe(
                title = "After-Hours Drift",
                subtitle = "Your sharpest listening happened long after midnight, when the noise faded out.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 5..8 -> RecapTimeVibe(
                title = "Dawn Chaser",
                subtitle = "You greeted first light with headphones on and momentum already building.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 9..12 -> RecapTimeVibe(
                title = "Morning Current",
                subtitle = "Bright morning sessions carried steady energy through the start of your days.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 13..16 -> RecapTimeVibe(
                title = "Daylight Pulse",
                subtitle = "Afternoon queues kept your focus dialed in and your tempo moving.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 17..20 -> RecapTimeVibe(
                title = "Golden Hour",
                subtitle = "Your soundtrack peaked as the sun dipped and the evening opened up.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            else -> RecapTimeVibe(
                title = "Neon Nocturne",
                subtitle = "Late-evening replays set the atmosphere as the night settled in.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
        }
    }

    fun resolvePersona(
        totalMinutes: Long,
        distinctArtists: Int,
        distinctSongs: Int,
        topArtistSharePercent: Int?,
        peakHour: Int?,
        topGenres: List<String>,
        isStarter: Boolean,
    ): RecapPersona {
        if (isStarter) {
            return RecapPersona(
                id = "sound_voyager",
                title = "Sound Voyager",
                subtitle = "Ready for First Spin",
                description = "Your 2026 canvas is fresh and tuned to your style. Play your favorite records on Deja or sign in to YouTube Music to watch your Echoes evolve.",
                traitTags = listOf("Fresh Canvas", "First Chapter", "Open Ears"),
            )
        }

        val normalizedGenres = topGenres.map { it.lowercase(Locale.ROOT) }
        val minutesPerSong = if (distinctSongs > 0) totalMinutes.toFloat() / distinctSongs else 0f
        val resolvedPeakHour = peakHour ?: -1

        // 1. Nocturnal curator with meaningful volume
        if ((resolvedPeakHour in 0..4 || resolvedPeakHour == 23) && totalMinutes >= 45L) {
            return RecapPersona(
                id = "midnight_architect",
                title = "Midnight Architect",
                subtitle = "After-Hours Sound Curator",
                description = "When the rest of the world clocks out, you press play. Your 2026 soundtrack thrived in quiet, glowing late-night hours.",
                traitTags = listOf("Night Owl", "Deep Focus", "Late Replays"),
            )
        }

        // 2. High devotion to a single favorite artist
        if (topArtistSharePercent != null && topArtistSharePercent >= 26) {
            return RecapPersona(
                id = "velvet_devotee",
                title = "Velvet Devotee",
                subtitle = "Unshakable Loyal Listener",
                description = "You know exactly who moves you. Rather than skimming the surface, you lived inside your favorite artist's world all year.",
                traitTags = listOf("Deep Loyalty", "Signature Sound", "True Devotee"),
            )
        }

        // 3. Broad explorer across many artists with low concentration
        if (distinctArtists >= 24 && (topArtistSharePercent == null || topArtistSharePercent < 15)) {
            return RecapPersona(
                id = "sonic_cartographer",
                title = "Sonic Cartographer",
                subtitle = "Borderless Music Explorer",
                description = "No single lane could hold your curiosity in 2026. You charted new voices, left-field cuts, and wide-ranging catalogs every month.",
                traitTags = listOf("Wide Range", "Curious Ears", "Genre Hopper"),
            )
        }

        // 4. Repeat-heavy anthem listener
        if (distinctSongs in 1..45 && (minutesPerSong >= 9f || totalMinutes >= 120L && distinctSongs <= 20)) {
            return RecapPersona(
                id = "loop_alchemist",
                title = "Loop Alchemist",
                subtitle = "Anthem Replay Specialist",
                description = "When a track hits right, you run it back until every detail feels permanent. You turned a tight inner circle of songs into 2026 classics.",
                traitTags = listOf("Repeat Master", "Tight Rotation", "Instant Classics"),
            )
        }

        // 5. Dawn starter
        if (resolvedPeakHour in 5..8 && totalMinutes >= 30L) {
            return RecapPersona(
                id = "dawn_catalyst",
                title = "Dawn Catalyst",
                subtitle = "First-Light Tone Setter",
                description = "You set the pace early. Before the day got loud, your headphones were already spinning the energy you wanted to carry.",
                traitTags = listOf("Early Riser", "Bright Start", "Steady Rhythm"),
            )
        }

        // 6. Golden hour twilight listener
        if (resolvedPeakHour in 17..20 && totalMinutes >= 45L) {
            return RecapPersona(
                id = "golden_hour_drifter",
                title = "Golden Hour Drifter",
                subtitle = "Sunset Soundtrack Maker",
                description = "Your listening came alive as daylight softened into evening — blending warm melodies, unwind grooves, and cinematic hooks.",
                traitTags = listOf("Sunset Mood", "Warm Cadence", "Evening Flow"),
            )
        }

        // 7. High-energy / rhythmic genre lean
        if (normalizedGenres.any { genre -> KINETIC_GENRES.any { it in genre } }) {
            return RecapPersona(
                id = "kinetic_pulse",
                title = "Kinetic Pulse",
                subtitle = "High-Voltage Rhythm Seeker",
                description = "Groove, bass, and forward motion defined your 2026 rotation. Your queue stayed wired for momentum from track one.",
                traitTags = listOf("High Energy", "Bass Forward", "Rhythm Driven"),
            )
        }

        // 8. Atmospheric / indie / mellow genre lean
        if (normalizedGenres.any { genre -> ATMOSPHERIC_GENRES.any { it in genre } }) {
            return RecapPersona(
                id = "velvet_dreamer",
                title = "Velvet Dreamer",
                subtitle = "Atmosphere & Texture Collector",
                description = "You gravitated toward songs with space, warmth, and feeling — building a 2026 soundtrack made for slow drifts and clear headphones.",
                traitTags = listOf("Rich Texture", "Mood Forward", "Headphone Cinema"),
            )
        }

        // 9. High-volume marathon listener
        if (totalMinutes >= 1_500L) {
            return RecapPersona(
                id = "endless_frequency",
                title = "Endless Frequency",
                subtitle = "Always-On Soundtrack",
                description = "Music wasn't background noise in 2026 — it was the through-line. You stayed tuned in across long stretches and shifting seasons.",
                traitTags = listOf("Always Playing", "Long Sessions", "Deep Catalog"),
            )
        }

        // 10. Balanced tasteful curator fallback
        return RecapPersona(
            id = "echo_curator",
            title = "Echo Curator",
            subtitle = "Intentional Taste Maker",
            description = "Balanced, deliberate, and unmistakably yours — your 2026 listening blended reliable favorites with fresh turns right on cue.",
            traitTags = listOf("Curated Taste", "Balanced Flow", "Pure Signal"),
        )
    }

    private fun openHorizonVibe(): RecapTimeVibe = RecapTimeVibe(
        title = "Open Horizon",
        subtitle = "Your listening moves across the clock whenever the right track calls.",
        hourLabel = "Anytime",
        peakHour = null,
    )

    private fun formatHourLabel(hour: Int): String = when (hour) {
        0 -> "12 AM"
        12 -> "12 PM"
        in 1..11 -> "$hour AM"
        else -> "${hour - 12} PM"
    }

    private val KINETIC_GENRES = setOf(
        "hip-hop", "hip hop", "rap", "trap", "drill", "phonk", "electronic",
        "edm", "house", "techno", "drum & bass", "dubstep", "reggaeton",
        "afrobeats", "latin", "hyperpop", "dance", "punjabi", "bhangra",
    )

    private val ATMOSPHERIC_GENRES = setOf(
        "indie", "alternative", "shoegaze", "dream pop", "ambient", "lo-fi",
        "folk", "acoustic", "singer-songwriter", "jazz", "soul", "r&b",
        "downtempo", "chillout", "classical", "post-rock", "psychedelic",
    )
}
