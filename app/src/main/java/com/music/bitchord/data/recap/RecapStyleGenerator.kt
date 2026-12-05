package com.music.bitchord.data.recap

import java.nio.ByteBuffer
import java.security.MessageDigest
import java.util.Locale

/**
 * Pure, pixel-independent cross-platform visual style generator.
 *
 * Computes SHA-256 over the canonical UTF-8 seed string:
 * `"2026|<identity>|<topArtistLower>|<topSongLower>"`
 * so Android and Windows signed into the same YouTube Music account derive
 * byte-for-byte identical [RecapVisualStyle.seedHex], signature [PeakChapterTheme],
 * chapter rotation order, field variant, and starting thermal field phase.
 */
object RecapStyleGenerator {

    private const val HEX_DIGITS = "0123456789abcdef"
    private const val FIELD_CYCLE_MS = 5_400L

    /**
     * Resolves canonical account identity in exact cross-platform order:
     * `email` -> `handle` -> `name` (trimmed & lowercased), else [fallbackInstallSeed].
     */
    fun canonicalIdentity(
        email: String?,
        handle: String?,
        name: String?,
        fallbackInstallSeed: String,
    ): String {
        val chosen = firstNonBlank(email, handle, name)
            ?: fallbackInstallSeed.trim().ifEmpty { "deja-listener-$RECAP_YEAR" }
        return chosen.trim().lowercase(Locale.ROOT)
    }

    /** Formats the canonical UTF-8 SHA-256 input shared identically with Windows PC. */
    fun buildCanonicalSeed(
        identity: String,
        topArtistName: String?,
        topSongTitle: String?,
        year: Int = RECAP_YEAR,
    ): String {
        val cleanId = identity.trim().lowercase(Locale.ROOT)
        val cleanArtist = topArtistName?.trim()?.lowercase(Locale.ROOT).orEmpty()
        val cleanSong = topSongTitle?.trim()?.lowercase(Locale.ROOT).orEmpty()
        return "$year|$cleanId|$cleanArtist|$cleanSong"
    }

    /**
     * Deterministically builds the listener's [RecapVisualStyle] from their
     * canonical identity and top track/artist signals.
     */
    fun generate(
        identity: String,
        topArtistName: String?,
        topSongTitle: String?,
        year: Int = RECAP_YEAR,
    ): RecapVisualStyle {
        val canonicalSeed = buildCanonicalSeed(
            identity = identity,
            topArtistName = topArtistName,
            topSongTitle = topSongTitle,
            year = year,
        )
        return fromCanonicalSeed(canonicalSeed)
    }

    /** Derives [RecapVisualStyle] directly from a pre-formatted [canonicalSeed]. */
    fun fromCanonicalSeed(canonicalSeed: String): RecapVisualStyle {
        val digest = sha256(canonicalSeed)
        val seedHex = formatHexPrefix(digest, byteCount = 8)
        val seedHash = ByteBuffer.wrap(digest, 0, 8).long

        // Unsigned 32-bit big-endian ints matching JS `>>> 0`.
        val u32: Long =
            ((digest[0].toLong() and 0xFFL) shl 24) or
                ((digest[1].toLong() and 0xFFL) shl 16) or
                ((digest[2].toLong() and 0xFFL) shl 8) or
                (digest[3].toLong() and 0xFFL)
        val u32b: Long =
            ((digest[4].toLong() and 0xFFL) shl 24) or
                ((digest[5].toLong() and 0xFFL) shl 16) or
                ((digest[6].toLong() and 0xFFL) shl 8) or
                (digest[7].toLong() and 0xFFL)

        val themeIndex = (u32 % 3L).toInt()
        val chapterOrder = when (themeIndex) {
            0 -> listOf(PeakChapterTheme.LILAC, PeakChapterTheme.CORAL, PeakChapterTheme.LIME)
            1 -> listOf(PeakChapterTheme.CORAL, PeakChapterTheme.LIME, PeakChapterTheme.LILAC)
            else -> listOf(PeakChapterTheme.LIME, PeakChapterTheme.LILAC, PeakChapterTheme.CORAL)
        }
        val signatureTheme = chapterOrder[0]
        val fieldVariant = ((u32 / 3L) % 2L).toInt()
        val fieldPhaseSec = (u32b % FIELD_CYCLE_MS).toDouble() / 1_000.0

        return RecapVisualStyle(
            signatureTheme = signatureTheme,
            chapterOrder = chapterOrder,
            fieldVariant = fieldVariant,
            fieldPhaseSec = fieldPhaseSec,
            palette = RecapColorPalette.fromTheme(signatureTheme),
            seedHex = seedHex,
            seedHash = seedHash,
        )
    }

    private fun firstNonBlank(vararg values: String?): String? =
        values.firstOrNull { !it.isNullOrBlank() }?.trim()

    private fun sha256(input: String): ByteArray =
        MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))

    private fun formatHexPrefix(bytes: ByteArray, byteCount: Int): String {
        val count = minOf(bytes.size, byteCount)
        return buildString(count * 2) {
            for (i in 0 until count) {
                val b = bytes[i].toInt() and 0xFF
                append(HEX_DIGITS[b ushr 4])
                append(HEX_DIGITS[b and 0x0F])
            }
        }
    }
}
