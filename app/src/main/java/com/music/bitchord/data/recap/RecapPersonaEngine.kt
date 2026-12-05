package com.music.bitchord.data.recap

import java.util.Locale

/**
 * Pure, deterministic classification of peak listening window and understated
 * listener identity from real playback signals.
 */
object RecapPersonaEngine {

    fun resolveTimeVibe(hourOfDayMs: List<Long>): RecapTimeVibe {
        if (hourOfDayMs.isEmpty()) {
            return anytimeVibe()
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
            return anytimeVibe()
        }
        val hourLabel = formatHourLabel(peakHour)
        return when (peakHour) {
            in 0..4 -> RecapTimeVibe(
                title = "After midnight",
                detail = "Most of your listening peaked around $hourLabel.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 5..8 -> RecapTimeVibe(
                title = "Early morning",
                detail = "Your day started with music around $hourLabel.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 9..12 -> RecapTimeVibe(
                title = "Late morning",
                detail = "Your busiest listening window hit around $hourLabel.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 13..16 -> RecapTimeVibe(
                title = "Afternoon",
                detail = "Midday sessions peaked around $hourLabel.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            in 17..20 -> RecapTimeVibe(
                title = "Evening",
                detail = "You listened most as the day wound down around $hourLabel.",
                hourLabel = hourLabel,
                peakHour = peakHour,
            )
            else -> RecapTimeVibe(
                title = "Late night",
                detail = "Your listening hit its stride around $hourLabel.",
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
        distinctAlbums: Int = 0,
    ): RecapPersona {
        if (isStarter) {
            return RecapPersona(
                id = "fresh_start",
                title = "Fresh start",
                summary = "Play a few tracks on Deja or sign in to YouTube Music to build your $RECAP_YEAR story.",
            )
        }

        val normalizedGenres = topGenres.map { it.lowercase(Locale.ROOT) }
        val minutesPerSong = if (distinctSongs > 0) totalMinutes.toDouble() / distinctSongs.toDouble() else 0.0
        val resolvedPeakHour = peakHour ?: -1

        // 1. Late-night listener with meaningful volume
        if ((resolvedPeakHour in 0..4 || resolvedPeakHour == 23) && totalMinutes >= 45L) {
            return RecapPersona(
                id = "late_night_listener",
                title = "Late-night listener",
                summary = "Your best sessions happened long after everyone else called it a night.",
            )
        }

        // 2. High loyalty to one favorite artist
        if (topArtistSharePercent != null && topArtistSharePercent >= 26) {
            return RecapPersona(
                id = "front_row_fan",
                title = "Front-row fan",
                summary = "You stayed loyal to one artist at the top of your rotation all year.",
            )
        }

        // 3. Broad explorer across many artists
        if (distinctArtists >= 24 && (topArtistSharePercent == null || topArtistSharePercent < 15)) {
            return RecapPersona(
                id = "wide_horizon",
                title = "Wide horizon",
                summary = "You jumped between dozens of artists without ever staying in one lane.",
            )
        }

        // 4. Repeat-heavy track listener
        if (distinctSongs in 1..45 && (minutesPerSong >= 9.0 || (totalMinutes >= 120L && distinctSongs <= 20))) {
            return RecapPersona(
                id = "on_repeat",
                title = "On repeat",
                summary = "When a track clicked, you ran it back until it defined your year.",
            )
        }

        // 5. Full-album listener
        if (distinctAlbums in 1..18 && distinctSongs >= distinctAlbums * 4 && totalMinutes >= 90L) {
            return RecapPersona(
                id = "album_devotee",
                title = "Album devotee",
                summary = "You kept coming back to full records instead of skipping around singles.",
            )
        }

        // 6. Early-morning starter
        if (resolvedPeakHour in 5..8 && totalMinutes >= 30L) {
            return RecapPersona(
                id = "early_riser",
                title = "Early riser",
                summary = "Your headphones were on before the rest of the day even started.",
            )
        }

        // 7. Evening regular
        if (resolvedPeakHour in 17..20 && totalMinutes >= 45L) {
            return RecapPersona(
                id = "evening_regular",
                title = "Evening regular",
                summary = "Most of your listening landed as the afternoon turned into night.",
            )
        }

        // 8. High-tempo genre lean
        if (normalizedGenres.any { genre -> UPBEAT_GENRES.any { it in genre } }) {
            return RecapPersona(
                id = "always_moving",
                title = "Always moving",
                summary = "High-energy tracks and heavy rhythm carried your queue through $RECAP_YEAR.",
            )
        }

        // 9. Mellow / indie / acoustic genre lean
        if (normalizedGenres.any { genre -> MELLOW_GENRES.any { it in genre } }) {
            return RecapPersona(
                id = "headphone_listener",
                title = "Headphone listener",
                summary = "You leaned toward warm records and tracks built for quiet focus.",
            )
        }

        // 10. High-volume year-round listener
        if (totalMinutes >= 1_500L) {
            return RecapPersona(
                id = "always_playing",
                title = "Always playing",
                summary = "Music stayed on in the background and the foreground all year long.",
            )
        }

        // 11. Clean balanced fallback
        return RecapPersona(
            id = "daylight_soundtrack",
            title = "Daylight soundtrack",
            summary = "A steady mix of trusted favorites and new finds across $RECAP_YEAR.",
        )
    }

    private fun anytimeVibe(): RecapTimeVibe = RecapTimeVibe(
        title = "Around the clock",
        detail = "Your plays spread evenly across the day.",
        hourLabel = "Anytime",
        peakHour = null,
    )

    private fun formatHourLabel(hour: Int): String = when (hour) {
        0 -> "12 AM"
        12 -> "12 PM"
        in 1..11 -> "$hour AM"
        else -> "${hour - 12} PM"
    }

    private val UPBEAT_GENRES = setOf(
        "hip-hop", "hip hop", "rap", "trap", "drill", "phonk", "electronic",
        "edm", "house", "techno", "drum & bass", "dubstep", "reggaeton",
        "afrobeats", "latin", "hyperpop", "dance", "punjabi", "bhangra",
    )

    private val MELLOW_GENRES = setOf(
        "indie", "alternative", "shoegaze", "dream pop", "ambient", "lo-fi",
        "folk", "acoustic", "singer-songwriter", "jazz", "soul", "r&b",
        "downtempo", "chillout", "classical", "post-rock", "psychedelic",
    )
}
