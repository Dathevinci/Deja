package com.music.bitchord.data.recap

import android.content.Context
import android.graphics.Bitmap
import androidx.core.graphics.ColorUtils
import androidx.palette.graphics.Palette
import coil3.SingletonImageLoader
import coil3.request.ImageRequest
import coil3.request.SuccessResult
import coil3.request.allowHardware
import coil3.toBitmap
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.artworkAt
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.nio.ByteBuffer
import java.security.MessageDigest
import java.util.Locale
import kotlin.math.abs
import kotlin.math.sqrt

/**
 * Deterministically builds a bespoke per-user visual style ([RecapVisualStyle])
 * from the listener's identity seed, top artwork hues, persona, and peak hour.
 *
 * Pure Android/JVM types only (no Compose UI dependency) so both Compose
 * story slides and offscreen Canvas poster rendering consume the exact same
 * contrast-verified ARGB palette.
 */
object RecapStyleGenerator {

    private const val PALETTE_PX = 128
    private const val SWATCH_COUNT = 24
    private const val MAX_ARTWORK_PROBES = 3
    private const val ARTWORK_TIMEOUT_MS = 2_000L
    private const val CHROMATIC_SAT_MIN = 0.14f
    private const val MIN_ACCENT_CONTRAST = 4.6

    suspend fun generate(
        context: Context,
        seedKey: String,
        artworkUrls: List<String>,
        personaId: String,
        peakHour: Int?,
    ): RecapVisualStyle {
        val canonicalSeed = "$RECAP_YEAR|${seedKey.trim()}|${personaId.trim()}|${peakHour ?: -1}"
        val digest = sha256(canonicalSeed)
        val seedHash = readLong(digest, 0)
        val secondaryHash = readLong(digest, 8)
        val tertiaryHash = readLong(digest, 16)

        val artworkHues = extractArtworkHues(context, artworkUrls)

        val primaryHue = resolvePrimaryHue(
            artworkHues = artworkHues,
            seedHash = seedHash,
            peakHour = peakHour,
        )
        val secondaryHue = resolveSecondaryHue(
            primaryHue = primaryHue,
            artworkHues = artworkHues,
            secondaryHash = secondaryHash,
        )
        val bridgeHue = normalizeHue(primaryHue + ((shortestArc(primaryHue, secondaryHue)) * 0.52f) + 26f)
        val deepHue = normalizeHue(primaryHue - 24f + ((tertiaryHash and 0x0F).toFloat() - 7.5f))

        val satBoost = 0.08f * unitFloat(secondaryHash, shift = 16)
        val mesh0 = hslToOpaqueArgb(primaryHue, (0.68f + satBoost).coerceAtMost(0.86f), 0.30f)
        val mesh1 = hslToOpaqueArgb(secondaryHue, (0.72f + satBoost).coerceAtMost(0.90f), 0.40f)
        val mesh2 = hslToOpaqueArgb(bridgeHue, (0.64f + satBoost).coerceAtMost(0.84f), 0.27f)
        val mesh3 = hslToOpaqueArgb(deepHue, (0.50f + satBoost * 0.6f).coerceAtMost(0.70f), 0.16f)

        val baseDarkInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.42f, 0.085f))
        val accentInt = ensureContrast(
            hue = secondaryHue,
            saturation = 0.86f,
            initialLightness = 0.68f,
            backgroundRgb = baseDarkInt,
        )
        val secondaryAccentInt = ensureContrast(
            hue = primaryHue,
            saturation = 0.80f,
            initialLightness = 0.72f,
            backgroundRgb = baseDarkInt,
        )
        val surfaceGlassBase = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.36f, 0.24f))
        val borderGlowBase = ColorUtils.HSLToColor(floatArrayOf(secondaryHue, 0.78f, 0.76f))

        val palette = RecapColorPalette(
            meshColorsArgb = listOf(mesh0, mesh1, mesh2, mesh3),
            slideHueOffsets = buildSlideHueOffsets(tertiaryHash),
            accentArgb = accentInt.toArgbLong(),
            secondaryAccentArgb = secondaryAccentInt.toArgbLong(),
            surfaceGlassArgb = withAlpha(surfaceGlassBase, 0x3A),
            borderGlowArgb = withAlpha(borderGlowBase, 0x6E),
            baseDarkArgb = baseDarkInt.toArgbLong(),
        )

        val motifEntries = RecapVisualMotif.entries
        val motif = motifEntries[positiveMod(seedHash ushr 12, motifEntries.size)]

        val flairEntries = RecapTypographyFlair.entries
        val typographyFlair = flairEntries[positiveMod(secondaryHash ushr 24, flairEntries.size)]

        val (styleName, styleTagline) = describeStyle(
            primaryHue = primaryHue,
            motif = motif,
            peakHour = peakHour,
            variantBits = tertiaryHash,
        )

        val hex4 = ((seedHash xor (secondaryHash ushr 17)) and 0xFFFFL)
            .toString(16)
            .uppercase(Locale.ROOT)
            .padStart(4, '0')
        val signatureCode = "ECHO-${RECAP_YEAR % 100} · #$hex4"

        return RecapVisualStyle(
            styleName = styleName,
            styleTagline = styleTagline,
            signatureCode = signatureCode,
            motif = motif,
            typographyFlair = typographyFlair,
            palette = palette,
            seedHash = seedHash,
        )
    }

    private suspend fun extractArtworkHues(
        context: Context,
        artworkUrls: List<String>,
    ): List<Float> {
        val candidates = artworkUrls
            .asSequence()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .distinct()
            .take(MAX_ARTWORK_PROBES)
            .toList()
        if (candidates.isEmpty()) return emptyList()

        val hues = mutableListOf<Float>()
        for (url in candidates) {
            val bitmap = withTimeoutOrNull(ARTWORK_TIMEOUT_MS) {
                withContext(Dispatchers.IO) {
                    runCatching {
                        val request = ImageRequest.Builder(context)
                            .data(url.artworkAt(CARD_ART_PX))
                            .size(PALETTE_PX)
                            .allowHardware(false)
                            .build()
                        val result = SingletonImageLoader.get(context).execute(request)
                        (result as? SuccessResult)?.image?.toBitmap()
                    }.getOrNull()
                }
            } ?: continue

            val hue = withContext(Dispatchers.Default) {
                runCatching { vibrantHueOf(bitmap) }.getOrNull()
            }
            if (hue != null) {
                hues += hue
            }
        }
        return hues
    }

    private fun vibrantHueOf(bitmap: Bitmap): Float? {
        val filtered = Palette.from(bitmap).maximumColorCount(SWATCH_COUNT).generate().swatches
        val swatches = filtered.ifEmpty {
            Palette.from(bitmap).clearFilters().maximumColorCount(SWATCH_COUNT).generate().swatches
        }
        if (swatches.isEmpty()) return null

        val hsl = FloatArray(3)
        var bestHue: Float? = null
        var bestScore = -1f
        for (swatch in swatches) {
            ColorUtils.colorToHSL(swatch.rgb, hsl)
            val saturation = hsl[1]
            if (saturation < CHROMATIC_SAT_MIN) continue
            val score = saturation * sqrt(swatch.population.toFloat().coerceAtLeast(1f))
            if (score > bestScore) {
                bestScore = score
                bestHue = hsl[0]
            }
        }
        return bestHue
    }

    private fun resolvePrimaryHue(
        artworkHues: List<Float>,
        seedHash: Long,
        peakHour: Int?,
    ): Float {
        val topArtworkHue = artworkHues.firstOrNull()
        if (topArtworkHue != null) {
            // Preserve the artwork's real hue while adding a subtle deterministic micro-shift
            // so two listeners with the same #1 sleeve still receive distinct personal tints.
            val microShift = (unitFloat(seedHash, shift = 4) - 0.5f) * 16f
            return normalizeHue(topArtworkHue + microShift)
        }
        // Full-spectrum deterministic fallback gently biased by listening time-of-day mood.
        val rawHue = unitFloat(seedHash, shift = 0) * 360f
        val moodAnchor = when (peakHour ?: -1) {
            in 0..4, 22, 23 -> 252f // Indigo / ultraviolet midnight
            in 5..8 -> 38f          // Dawn gold / peach
            in 9..12 -> 196f        // Crisp cerulean morning
            in 13..16 -> 162f       // Electric teal / emerald daylight
            in 17..20 -> 14f        // Sunset coral / amber
            else -> rawHue
        }
        return normalizeHue(rawHue + shortestArc(rawHue, moodAnchor) * 0.28f)
    }

    private fun resolveSecondaryHue(
        primaryHue: Float,
        artworkHues: List<Float>,
        secondaryHash: Long,
    ): Float {
        val secondDistinct = artworkHues.drop(1).firstOrNull { candidate ->
            abs(shortestArc(primaryHue, candidate)) >= 24f
        }
        if (secondDistinct != null) {
            return normalizeHue(secondDistinct)
        }
        val direction = if ((secondaryHash and 1L) == 0L) 1f else -1f
        val splitDegrees = 48f + unitFloat(secondaryHash, shift = 8) * 102f
        return normalizeHue(primaryHue + direction * splitDegrees)
    }

    private fun buildSlideHueOffsets(hash: Long): List<Float> {
        val baseSteps = floatArrayOf(0f, 36f, 82f, 134f, 192f, 248f, 308f)
        val direction = if ((hash and 1L) == 0L) 1f else -1f
        return List(baseSteps.size) { index ->
            if (index == 0) {
                0f
            } else {
                val jitter = (unitFloat(hash, shift = (index * 7) % 48) - 0.5f) * 16f
                normalizeHue(direction * (baseSteps[index] + jitter))
            }
        }
    }

    private fun ensureContrast(
        hue: Float,
        saturation: Float,
        initialLightness: Float,
        backgroundRgb: Int,
    ): Int {
        var lightness = initialLightness.coerceIn(0.58f, 0.88f)
        var color = ColorUtils.HSLToColor(floatArrayOf(hue, saturation, lightness))
        var attempts = 0
        while (ColorUtils.calculateContrast(color, backgroundRgb) < MIN_ACCENT_CONTRAST && attempts < 6) {
            lightness = (lightness + 0.045f).coerceAtMost(0.92f)
            color = ColorUtils.HSLToColor(floatArrayOf(hue, (saturation * 0.96f).coerceAtLeast(0.55f), lightness))
            attempts++
        }
        return color
    }

    private fun describeStyle(
        primaryHue: Float,
        motif: RecapVisualMotif,
        peakHour: Int?,
        variantBits: Long,
    ): Pair<String, String> {
        val hueAdjectives = when {
            primaryHue < 22f || primaryHue >= 342f -> listOf("Crimson", "Scarlet", "Velvet")
            primaryHue < 52f -> listOf("Solar", "Amber", "Gilded")
            primaryHue < 86f -> listOf("Citrine", "Sunlit", "Ochre")
            primaryHue < 156f -> listOf("Emerald", "Verdant", "Jade")
            primaryHue < 204f -> listOf("Cyan", "Glacier", "Tidal")
            primaryHue < 252f -> listOf("Cobalt", "Sapphire", "Midnight")
            primaryHue < 296f -> listOf("Ultraviolet", "Iris", "Amethyst")
            else -> listOf("Magenta", "Rose", "Fuchsia")
        }
        val adj = hueAdjectives[positiveMod(variantBits, hueAdjectives.size)]
        val motifNoun = when (motif) {
            RecapVisualMotif.VINYL_GROOVES -> "Vinyl"
            RecapVisualMotif.PRISM_WAVES -> "Prism"
            RecapVisualMotif.STARDUST_GRID -> "Stardust"
            RecapVisualMotif.AURORA_RIBBON -> "Aurora"
            RecapVisualMotif.HALFTONE_PULSE -> "Pulse"
            RecapVisualMotif.LIQUID_GLASS -> "Glass"
        }
        val name = "$adj $motifNoun"

        val tempoNote = when (peakHour ?: -1) {
            in 0..4, 22, 23 -> "tuned for after-hours depth"
            in 5..8 -> "lit with first-light clarity"
            in 17..20 -> "washed in twilight warmth"
            else -> "shaped by your signature sleeves"
        }
        val motifNote = when (motif) {
            RecapVisualMotif.VINYL_GROOVES -> "Analog ridges and deep studio color"
            RecapVisualMotif.PRISM_WAVES -> "Refracted harmonics across layered light"
            RecapVisualMotif.STARDUST_GRID -> "Celestial geometry over nocturnal glow"
            RecapVisualMotif.AURORA_RIBBON -> "Flowing ribbons of spectral atmosphere"
            RecapVisualMotif.HALFTONE_PULSE -> "Rhythmic print texture with high-contrast sheen"
            RecapVisualMotif.LIQUID_GLASS -> "Fluid specular reflections and frosted sheen"
        }
        return name to "$motifNote, $tempoNote."
    }

    private fun hslToOpaqueArgb(hue: Float, saturation: Float, lightness: Float): Long =
        ColorUtils.HSLToColor(
            floatArrayOf(
                normalizeHue(hue),
                saturation.coerceIn(0f, 1f),
                lightness.coerceIn(0f, 1f),
            ),
        ).toArgbLong()

    private fun withAlpha(rgb: Int, alpha: Int): Long =
        ColorUtils.setAlphaComponent(rgb, alpha.coerceIn(0, 255)).toArgbLong()

    private fun Int.toArgbLong(): Long = this.toLong() and 0xFFFFFFFFL

    private fun normalizeHue(hue: Float): Float {
        val mod = hue % 360f
        return if (mod < 0f) mod + 360f else mod
    }

    private fun shortestArc(from: Float, to: Float): Float {
        val diff = ((to - from + 540f) % 360f) - 180f
        return if (diff < -180f) diff + 360f else diff
    }

    private fun sha256(input: String): ByteArray =
        MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))

    private fun readLong(bytes: ByteArray, offset: Int): Long =
        ByteBuffer.wrap(bytes, offset, 8).long

    private fun unitFloat(bits: Long, shift: Int): Float =
        (((bits ushr shift) and 0xFFFFL).toFloat() / 65535f).coerceIn(0f, 1f)

    private fun positiveMod(value: Long, modulus: Int): Int {
        val rem = (value % modulus).toInt()
        return if (rem < 0) rem + modulus else rem
    }
}
