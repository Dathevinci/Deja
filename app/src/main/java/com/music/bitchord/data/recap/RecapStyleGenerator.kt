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
import kotlin.math.sqrt

/**
 * Deterministically assigns a restrained cinema color grade ([RecapFilmLook])
 * and contrast-verified darkroom palette ([RecapColorPalette]) from each
 * listener's top artwork, peak hour, and identity seed.
 *
 * Pure Android/JVM types only (no Compose UI dependency) so both Compose
 * story slides and offscreen Canvas poster rendering consume the exact same
 * color tokens.
 */
object RecapStyleGenerator {

    private const val PALETTE_PX = 128
    private const val SWATCH_COUNT = 24
    private const val MAX_ARTWORK_PROBES = 3
    private const val ARTWORK_TIMEOUT_MS = 2_000L
    private const val CHROMATIC_SAT_MIN = 0.14f
    private const val MIN_ACCENT_CONTRAST = 5.0

    private const val PRIMARY_INK_ARGB = 0xFFFFFFFFL
    private const val SECONDARY_INK_ARGB = 0xFFA6A6AEL
    private const val HAIRLINE_ARGB = 0x24FFFFFFL
    private const val OLED_FLOOR_ARGB = 0xFF050507L
    private const val DEJA_RUBY_ARGB = 0xFFFA2D48L
    private const val DEJA_RUBY_HUE = 352f

    private data class ArtworkColor(
        val hue: Float,
        val saturation: Float,
        val isMonochrome: Boolean,
    )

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

        val artworkColor = extractDominantArtworkColor(context, artworkUrls)
        val primaryHue = resolvePrimaryHue(
            artworkColor = artworkColor,
            seedHash = seedHash,
            peakHour = peakHour,
        )
        val filmLook = resolveFilmLook(
            artworkColor = artworkColor,
            peakHour = peakHour,
            seedHash = seedHash,
            secondaryHash = secondaryHash,
        )
        val palette = buildPalette(
            filmLook = filmLook,
            primaryHue = primaryHue,
            artworkIsMonochrome = artworkColor?.isMonochrome == true,
        )

        return RecapVisualStyle(
            filmLook = filmLook,
            palette = palette,
            primaryHue = primaryHue,
            seedHash = seedHash,
        )
    }

    private suspend fun extractDominantArtworkColor(
        context: Context,
        artworkUrls: List<String>,
    ): ArtworkColor? {
        val candidates = artworkUrls
            .asSequence()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .distinct()
            .take(MAX_ARTWORK_PROBES)
            .toList()
        if (candidates.isEmpty()) return null

        var fallbackMonochrome: ArtworkColor? = null
        for (url in candidates) {
            val bitmap = withTimeoutOrNull(ARTWORK_TIMEOUT_MS) {
                withContext(Dispatchers.IO) {
                    runCatching {
                        val request = ImageRequest.Builder(context)
                            .data(url.artworkAt(CARD_ART_PX) ?: url)
                            .size(PALETTE_PX)
                            .allowHardware(false)
                            .build()
                        val result = SingletonImageLoader.get(context).execute(request)
                        (result as? SuccessResult)?.image?.toBitmap()
                    }.getOrNull()
                }
            } ?: continue

            val sampled = withContext(Dispatchers.Default) {
                runCatching { analyzeArtworkColor(bitmap) }.getOrNull()
            } ?: continue

            if (!sampled.isMonochrome) {
                return sampled
            }
            if (fallbackMonochrome == null) {
                fallbackMonochrome = sampled
            }
        }
        return fallbackMonochrome
    }

    private fun analyzeArtworkColor(bitmap: Bitmap): ArtworkColor? {
        val filtered = Palette.from(bitmap).maximumColorCount(SWATCH_COUNT).generate().swatches
        val swatches = filtered.ifEmpty {
            Palette.from(bitmap).clearFilters().maximumColorCount(SWATCH_COUNT).generate().swatches
        }
        if (swatches.isEmpty()) return null

        val hsl = FloatArray(3)
        var bestHue = DEJA_RUBY_HUE
        var bestSat = 0f
        var bestScore = -1f
        var maxSat = 0f

        for (swatch in swatches) {
            ColorUtils.colorToHSL(swatch.rgb, hsl)
            val saturation = hsl[1]
            if (saturation > maxSat) maxSat = saturation
            if (saturation < CHROMATIC_SAT_MIN) continue
            val score = saturation * sqrt(swatch.population.toFloat().coerceAtLeast(1f))
            if (score > bestScore) {
                bestScore = score
                bestHue = hsl[0]
                bestSat = saturation
            }
        }

        if (bestScore < 0f) {
            return ArtworkColor(hue = DEJA_RUBY_HUE, saturation = maxSat, isMonochrome = true)
        }
        return ArtworkColor(
            hue = normalizeHue(bestHue),
            saturation = bestSat,
            isMonochrome = maxSat < CHROMATIC_SAT_MIN,
        )
    }

    private fun resolvePrimaryHue(
        artworkColor: ArtworkColor?,
        seedHash: Long,
        peakHour: Int?,
    ): Float {
        if (artworkColor != null && !artworkColor.isMonochrome) {
            // Stay true to the #1 sleeve's real hue with a tiny deterministic shift.
            val microShift = (unitFloat(seedHash, shift = 4) - 0.5f) * 10f
            return normalizeHue(artworkColor.hue + microShift)
        }
        val rawHue = unitFloat(seedHash, shift = 0) * 360f
        val hourAnchor = when (peakHour ?: -1) {
            in 0..4, 22, 23 -> 222f // Cool midnight sapphire
            in 5..8 -> 34f          // Warm early-morning amber
            in 17..20 -> 24f        // Warm darkroom copper
            else -> DEJA_RUBY_HUE
        }
        return normalizeHue(rawHue + shortestArc(rawHue, hourAnchor) * 0.35f)
    }

    private fun resolveFilmLook(
        artworkColor: ArtworkColor?,
        peakHour: Int?,
        seedHash: Long,
        secondaryHash: Long,
    ): RecapFilmLook {
        if (artworkColor == null && peakHour == null) {
            val entries = RecapFilmLook.entries
            return entries[positiveMod(seedHash ushr 12, entries.size)]
        }

        val candidates = mutableListOf<RecapFilmLook>()

        when {
            artworkColor?.isMonochrome == true -> {
                candidates += RecapFilmLook.EDITORIAL_MONO
                candidates += RecapFilmLook.NOIR_SPOTLIGHT
                candidates += RecapFilmLook.EDITORIAL_MONO
            }
            artworkColor != null -> {
                val hue = artworkColor.hue
                val isWarm = hue < 58f || hue >= 332f
                val isCool = hue in 175f..280f
                when {
                    isWarm -> {
                        candidates += RecapFilmLook.DARKROOM_WARM
                        candidates += RecapFilmLook.NOIR_SPOTLIGHT
                        candidates += RecapFilmLook.VELVET_BLOOM
                    }
                    isCool -> {
                        candidates += RecapFilmLook.MIDNIGHT_TINT
                        candidates += RecapFilmLook.VELVET_BLOOM
                        candidates += RecapFilmLook.EDITORIAL_MONO
                    }
                    else -> {
                        candidates += RecapFilmLook.VELVET_BLOOM
                        candidates += RecapFilmLook.NOIR_SPOTLIGHT
                        candidates += RecapFilmLook.EDITORIAL_MONO
                    }
                }
                if (artworkColor.saturation >= 0.55f) {
                    candidates += RecapFilmLook.VELVET_BLOOM
                }
            }
        }

        when (peakHour ?: -1) {
            in 0..4, 22, 23 -> {
                candidates += RecapFilmLook.MIDNIGHT_TINT
                candidates += RecapFilmLook.NOIR_SPOTLIGHT
            }
            in 5..8, in 17..20 -> {
                candidates += RecapFilmLook.DARKROOM_WARM
                candidates += RecapFilmLook.VELVET_BLOOM
            }
            in 9..16 -> {
                candidates += RecapFilmLook.NOIR_SPOTLIGHT
                candidates += RecapFilmLook.EDITORIAL_MONO
            }
        }

        val pool: List<RecapFilmLook> = if (candidates.isEmpty()) RecapFilmLook.entries else candidates
        val index = positiveMod((seedHash ushr 12) xor (secondaryHash ushr 20), pool.size)
        return pool[index]
    }

    private fun buildPalette(
        filmLook: RecapFilmLook,
        primaryHue: Float,
        artworkIsMonochrome: Boolean,
    ): RecapColorPalette = when (filmLook) {
        RecapFilmLook.NOIR_SPOTLIGHT -> {
            val floorInt = OLED_FLOOR_ARGB.toInt()
            val tintInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.28f, 0.13f))
            val glowInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.46f, 0.24f))
            val accentInt = ensureColorContrast(DEJA_RUBY_ARGB.toInt(), floorInt)
            RecapColorPalette(
                backdropFloorArgb = floorInt.toArgbLong(),
                dominantTintArgb = tintInt.toArgbLong(),
                ambientGlowArgb = glowInt.toArgbLong(),
                accentArgb = accentInt.toArgbLong(),
                primaryInkArgb = PRIMARY_INK_ARGB,
                secondaryInkArgb = SECONDARY_INK_ARGB,
                surfaceArgb = 0xFF0F0F12L,
                hairlineArgb = HAIRLINE_ARGB,
            )
        }

        RecapFilmLook.DARKROOM_WARM -> {
            // Restrained copper/amber darkroom grade gently shifted toward user artwork.
            val warmHue = normalizeHue(28f + shortestArc(28f, primaryHue).coerceIn(-12f, 14f))
            val floorInt = ColorUtils.HSLToColor(floatArrayOf(warmHue, 0.24f, 0.028f))
            val tintInt = ColorUtils.HSLToColor(floatArrayOf(warmHue, 0.46f, 0.16f))
            val glowInt = ColorUtils.HSLToColor(floatArrayOf(normalizeHue(warmHue + 6f), 0.56f, 0.27f))
            val accentInt = ensureContrast(
                hue = normalizeHue(warmHue + 8f),
                saturation = 0.78f,
                initialLightness = 0.68f,
                backgroundRgb = floorInt,
            )
            val surfaceInt = ColorUtils.HSLToColor(floatArrayOf(warmHue, 0.16f, 0.075f))
            RecapColorPalette(
                backdropFloorArgb = floorInt.toArgbLong(),
                dominantTintArgb = tintInt.toArgbLong(),
                ambientGlowArgb = glowInt.toArgbLong(),
                accentArgb = accentInt.toArgbLong(),
                primaryInkArgb = PRIMARY_INK_ARGB,
                secondaryInkArgb = SECONDARY_INK_ARGB,
                surfaceArgb = surfaceInt.toArgbLong(),
                hairlineArgb = HAIRLINE_ARGB,
            )
        }

        RecapFilmLook.VELVET_BLOOM -> {
            val floorInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.30f, 0.030f))
            val tintInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.54f, 0.19f))
            val glowInt = ColorUtils.HSLToColor(floatArrayOf(normalizeHue(primaryHue + 10f), 0.60f, 0.30f))
            val accentInt = ensureContrast(
                hue = primaryHue,
                saturation = 0.76f,
                initialLightness = 0.70f,
                backgroundRgb = floorInt,
            )
            val surfaceInt = ColorUtils.HSLToColor(floatArrayOf(primaryHue, 0.22f, 0.080f))
            RecapColorPalette(
                backdropFloorArgb = floorInt.toArgbLong(),
                dominantTintArgb = tintInt.toArgbLong(),
                ambientGlowArgb = glowInt.toArgbLong(),
                accentArgb = accentInt.toArgbLong(),
                primaryInkArgb = PRIMARY_INK_ARGB,
                secondaryInkArgb = SECONDARY_INK_ARGB,
                surfaceArgb = surfaceInt.toArgbLong(),
                hairlineArgb = HAIRLINE_ARGB,
            )
        }

        RecapFilmLook.EDITORIAL_MONO -> {
            val floorInt = OLED_FLOOR_ARGB.toInt()
            val accentInt = if (artworkIsMonochrome) {
                ensureColorContrast(DEJA_RUBY_ARGB.toInt(), floorInt)
            } else {
                ensureContrast(
                    hue = primaryHue,
                    saturation = 0.84f,
                    initialLightness = 0.64f,
                    backgroundRgb = floorInt,
                )
            }
            RecapColorPalette(
                backdropFloorArgb = floorInt.toArgbLong(),
                dominantTintArgb = 0xFF16161AL,
                ambientGlowArgb = 0xFF28282EL,
                accentArgb = accentInt.toArgbLong(),
                primaryInkArgb = PRIMARY_INK_ARGB,
                secondaryInkArgb = SECONDARY_INK_ARGB,
                surfaceArgb = 0xFF101013L,
                hairlineArgb = HAIRLINE_ARGB,
            )
        }

        RecapFilmLook.MIDNIGHT_TINT -> {
            val coolHue = normalizeHue(220f + shortestArc(220f, primaryHue).coerceIn(-20f, 22f))
            val floorInt = ColorUtils.HSLToColor(floatArrayOf(coolHue, 0.32f, 0.030f))
            val tintInt = ColorUtils.HSLToColor(floatArrayOf(coolHue, 0.48f, 0.17f))
            val glowInt = ColorUtils.HSLToColor(floatArrayOf(normalizeHue(coolHue - 8f), 0.56f, 0.28f))
            val accentInt = ensureContrast(
                hue = normalizeHue(coolHue - 10f),
                saturation = 0.78f,
                initialLightness = 0.70f,
                backgroundRgb = floorInt,
            )
            val surfaceInt = ColorUtils.HSLToColor(floatArrayOf(coolHue, 0.20f, 0.080f))
            RecapColorPalette(
                backdropFloorArgb = floorInt.toArgbLong(),
                dominantTintArgb = tintInt.toArgbLong(),
                ambientGlowArgb = glowInt.toArgbLong(),
                accentArgb = accentInt.toArgbLong(),
                primaryInkArgb = PRIMARY_INK_ARGB,
                secondaryInkArgb = SECONDARY_INK_ARGB,
                surfaceArgb = surfaceInt.toArgbLong(),
                hairlineArgb = HAIRLINE_ARGB,
            )
        }
    }

    private fun ensureColorContrast(colorInt: Int, backgroundRgb: Int): Int {
        if (ColorUtils.calculateContrast(colorInt, backgroundRgb) >= MIN_ACCENT_CONTRAST) {
            return colorInt
        }
        val hsl = FloatArray(3)
        ColorUtils.colorToHSL(colorInt, hsl)
        return ensureContrast(
            hue = hsl[0],
            saturation = hsl[1],
            initialLightness = hsl[2],
            backgroundRgb = backgroundRgb,
        )
    }

    private fun ensureContrast(
        hue: Float,
        saturation: Float,
        initialLightness: Float,
        backgroundRgb: Int,
    ): Int {
        var lightness = initialLightness.coerceIn(0.56f, 0.88f)
        var sat = saturation.coerceIn(0.45f, 0.88f)
        var color = ColorUtils.HSLToColor(floatArrayOf(normalizeHue(hue), sat, lightness))
        var attempts = 0
        while (ColorUtils.calculateContrast(color, backgroundRgb) < MIN_ACCENT_CONTRAST && attempts < 7) {
            lightness = (lightness + 0.045f).coerceAtMost(0.92f)
            sat = (sat * 0.96f).coerceAtLeast(0.52f)
            color = ColorUtils.HSLToColor(floatArrayOf(normalizeHue(hue), sat, lightness))
            attempts++
        }
        return color
    }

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
