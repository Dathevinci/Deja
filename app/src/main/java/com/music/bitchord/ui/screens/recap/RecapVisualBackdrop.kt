package com.music.bitchord.ui.screens.recap

import android.graphics.Bitmap
import android.os.Build
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextGeometricTransform
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.music.bitchord.data.recap.PeakChapterTheme
import com.music.bitchord.data.recap.PeakFieldKind
import com.music.bitchord.data.recap.PeakTokens
import com.music.bitchord.data.recap.RecapVisualStyle
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.theme.SFProDisplay
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext
import java.util.Locale
import java.util.Random
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// ── Motion Curves (zero bounce / zero overshoot / zero spring wobble) ───────

internal val PeakEaseOut = CubicBezierEasing(0.30f, 0.95f, 0.85f, 1.0f)
internal val PeakEasePush = CubicBezierEasing(0.24f, 0.55f, 0.37f, 1.0f)
internal val PeakEaseInOut = CubicBezierEasing(0.65f, 0.0f, 0.35f, 1.0f)
internal val PeakEaseFlip = CubicBezierEasing(0.25f, 0.80f, 0.30f, 1.0f)
internal val PeakEaseCount = CubicBezierEasing(0.45f, 0.0f, 0.40f, 1.0f)

internal val PeakGroundColor = Color(PeakTokens.GROUND_ARGB)
internal val PeakSurfaceColor = Color(PeakTokens.SURFACE_ARGB)
internal val PeakWhiteColor = Color(PeakTokens.WHITE_ARGB)
internal val PeakWhiteMutedColor = Color(PeakTokens.WHITE_MUTED_ARGB)
internal val PeakScrimControlColor = Color(PeakTokens.SCRIM_CONTROL_ARGB)
internal val PeakTrackColor = Color(PeakTokens.TRACK_ARGB)

/** Compose-ready chapter colour tokens derived from [PeakChapterTheme]. */
@Immutable
data class PeakThemeColors(
    val theme: PeakChapterTheme,
    val ground: Color,
    val surface: Color,
    val key: Color,
    val keyGlow: Color,
    val keyGlowRest: Color,
    val heroGlow: Color,
    val onKey: Color,
    val white: Color,
    val whiteMuted: Color,
)

internal fun PeakChapterTheme.toPeakColors(): PeakThemeColors = PeakThemeColors(
    theme = this,
    ground = PeakGroundColor,
    surface = PeakSurfaceColor,
    key = Color(keyArgb),
    keyGlow = Color(keyGlowArgb),
    keyGlowRest = Color(keyGlowRestArgb),
    heroGlow = Color(heroGlowArgb),
    onKey = PeakGroundColor,
    white = PeakWhiteColor,
    whiteMuted = PeakWhiteMutedColor,
)

/**
 * Offline typography helpers mapped from the 402x874 study onto bundled
 * `SFProDisplay` fonts with geometric stretch (`1.20x` extended display,
 * `0.90x` hero numerals, `0.65x` condensed trading-card lockups).
 */
internal object PeakType {
    private val WideTransform = TextGeometricTransform(scaleX = 1.20f)
    private val NumeralTransform = TextGeometricTransform(scaleX = 0.90f)
    private val CondensedTransform = TextGeometricTransform(scaleX = 0.65f)

    fun displayWide(
        size: TextUnit,
        lineHeight: TextUnit,
        letterSpacing: TextUnit = (-0.01f * size.value).sp,
    ): TextStyle = TextStyle(
        fontFamily = SFProDisplay,
        fontWeight = FontWeight.W800,
        fontSize = size,
        lineHeight = lineHeight,
        letterSpacing = letterSpacing,
        textGeometricTransform = WideTransform,
    )

    fun displayLight(
        size: TextUnit,
        lineHeight: TextUnit,
        letterSpacing: TextUnit = (0.05f * size.value).sp,
    ): TextStyle = TextStyle(
        fontFamily = SFProDisplay,
        fontWeight = FontWeight.W400,
        fontSize = size,
        lineHeight = lineHeight,
        letterSpacing = letterSpacing,
        textGeometricTransform = WideTransform,
    )

    fun displayNumeral(
        size: TextUnit,
        lineHeight: TextUnit,
        letterSpacing: TextUnit = (-0.01f * size.value).sp,
    ): TextStyle = TextStyle(
        fontFamily = SFProDisplay,
        fontWeight = FontWeight.W800,
        fontSize = size,
        lineHeight = lineHeight,
        letterSpacing = letterSpacing,
        fontFeatureSettings = "tnum",
        textGeometricTransform = NumeralTransform,
    )

    fun condensed(
        size: TextUnit,
        lineHeight: TextUnit,
        weight: FontWeight = FontWeight.W700,
        italic: Boolean = false,
        letterSpacing: TextUnit = 0.sp,
    ): TextStyle = TextStyle(
        fontFamily = SFProDisplay,
        fontWeight = weight,
        fontStyle = if (italic) FontStyle.Italic else FontStyle.Normal,
        fontSize = size,
        lineHeight = lineHeight,
        letterSpacing = letterSpacing,
        textGeometricTransform = CondensedTransform,
    )

    fun condensedBrush(
        brush: Brush,
        size: TextUnit,
        lineHeight: TextUnit,
        weight: FontWeight = FontWeight.W700,
    ): TextStyle = TextStyle(
        brush = brush,
        fontFamily = SFProDisplay,
        fontWeight = weight,
        fontSize = size,
        lineHeight = lineHeight,
        textGeometricTransform = CondensedTransform,
    )

    fun body(
        size: TextUnit = 16.sp,
        lineHeight: TextUnit = 22.sp,
        weight: FontWeight = FontWeight.W400,
    ): TextStyle = TextStyle(
        fontFamily = SFProDisplay,
        fontWeight = weight,
        fontSize = size,
        lineHeight = lineHeight,
    )
}

// ── Procedural Thermal LUT FieldArt Engine (shared by Compose & Canvas) ─────

internal object PeakFieldEngine {

    private const val REF_W = 402f
    private const val REF_H = 874f
    private const val TAU = (PI * 2.0).toFloat()

    // Cached 256-entry ARGB thermal LUTs per chapter theme.
    private val lutCache: Map<PeakChapterTheme, IntArray> =
        PeakChapterTheme.entries.associateWith { buildLut(it) }

    // Precomputed ring & blob geometry matching the 402x874 study reference frame.
    private data class RingShape(
        val x: Float,
        val y: Float,
        val r: Float,
        val w: Float,
        val fill: Boolean,
        val ripple: Float,
        val amp: Float,
    )

    private val RING_SHAPES = arrayOf(
        RingShape(40f, -650f, 850f, 105f, fill = false, ripple = 0.10f, amp = 1.0f),
        RingShape(480f, 990f, 400f, 70f, fill = true, ripple = 0.16f, amp = 1.0f),
        RingShape(-40f, 900f, 120f, 90f, fill = true, ripple = 0.0f, amp = 0.2f),
        RingShape(200f, -120f, 110f, 90f, fill = true, ripple = 0.0f, amp = 0.2f),
    )

    private data class BlobShape(
        val x: Float,
        val y: Float,
        val rx: Float,
        val ry: Float,
        val cosR: Float,
        val sinR: Float,
        val amp: Float,
        val phase: Float,
    )

    private fun blob(x: Float, y: Float, rx: Float, ry: Float, rot: Float, amp: Float, index: Int) =
        BlobShape(x, y, rx, ry, cos(rot), sin(rot), amp, index * 1.9f)

    private val BLOB_SHAPES = arrayOf(
        blob(20f, 185f, 300f, 135f, -0.44f, 1.05f, 0),
        blob(205f, 70f, 300f, 115f, -0.38f, 0.90f, 1),
        blob(385f, -10f, 260f, 110f, -0.30f, 0.80f, 2),
        blob(10f, 665f, 300f, 120f, 0.42f, 0.85f, 3),
        blob(185f, 775f, 340f, 135f, 0.46f, 1.10f, 4),
        blob(360f, 868f, 300f, 130f, 0.30f, 1.00f, 5),
        blob(-10f, 890f, 220f, 160f, 0.00f, 0.40f, 6),
    )

    fun lutFor(theme: PeakChapterTheme): IntArray =
        lutCache[theme] ?: buildLut(theme)

    private fun buildLut(theme: PeakChapterTheme): IntArray {
        val stops = PeakTokens.RAMP_STOPS
        val colors = theme.rampArgb
        val lut = IntArray(256)
        for (i in 0 until 256) {
            val p = i / 255f
            var k = 0
            while (k < stops.size - 2 && p > stops[k + 1]) k++
            val denom = (stops[k + 1] - stops[k]).coerceAtLeast(0.0001f)
            val f = ((p - stops[k]) / denom).coerceIn(0f, 1f)
            val ca = colors[k].toInt()
            val cb = colors[k + 1].toInt()
            val ra = (ca shr 16) and 0xFF
            val ga = (ca shr 8) and 0xFF
            val ba = ca and 0xFF
            val rb = (cb shr 16) and 0xFF
            val gb = (cb shr 8) and 0xFF
            val bb = cb and 0xFF
            val r = (ra + (rb - ra) * f).roundToInt().coerceIn(0, 255)
            val g = (ga + (gb - ga) * f).roundToInt().coerceIn(0, 255)
            val b = (ba + (bb - ba) * f).roundToInt().coerceIn(0, 255)
            lut[i] = (0xFF shl 24) or (r shl 16) or (g shl 8) or b
        }
        return lut
    }

    /** Evaluates the intensity field (`0f..1f`) into [pixels] (`width * height`) and applies a fast soft blur. */
    fun fillFieldPixels(
        kind: PeakFieldKind,
        theme: PeakChapterTheme,
        timeSec: Float,
        width: Int,
        height: Int,
        pixels: IntArray,
        scratch: IntArray,
        softBlurPasses: Int = 1,
    ) {
        val lut = lutFor(theme)
        val sx = REF_W / width.toFloat()
        val sy = REF_H / height.toFloat()
        var idx = 0
        for (py in 0 until height) {
            val y = (py + 0.5f) * sy
            for (px in 0 until width) {
                val x = (px + 0.5f) * sx
                val s = when (kind) {
                    PeakFieldKind.ARCS -> sampleArcs(x, y, timeSec)
                    PeakFieldKind.RINGS -> sampleRings(x, y, timeSec)
                    PeakFieldKind.BLOBS -> sampleBlobs(x, y, timeSec)
                    PeakFieldKind.FAN -> sampleFan(x, y, timeSec)
                    PeakFieldKind.PORTAL -> samplePortal(x, y, timeSec)
                    PeakFieldKind.GLOWS -> 0f
                }
                val lutIndex = when {
                    s <= 0f -> 0
                    s >= 1f -> 255
                    else -> (s * 255f).toInt()
                }
                pixels[idx++] = lut[lutIndex]
            }
        }
        if (softBlurPasses > 0) {
            repeat(softBlurPasses) {
                boxBlur3x3(pixels, scratch, width, height)
            }
        }
    }

    /** Allocates and renders a standalone low-res [Bitmap] (for share poster & static thumbnails). */
    fun renderFieldBitmap(
        kind: PeakFieldKind,
        theme: PeakChapterTheme,
        timeSec: Float,
        width: Int = 100,
        softBlurPasses: Int = 2,
    ): Bitmap {
        val safeW = width.coerceIn(32, 200)
        val safeH = (safeW * REF_H / REF_W).roundToInt().coerceAtLeast(32)
        val pixels = IntArray(safeW * safeH)
        val scratch = IntArray(safeW * safeH)
        fillFieldPixels(kind, theme, timeSec, safeW, safeH, pixels, scratch, softBlurPasses)
        val bmp = Bitmap.createBitmap(safeW, safeH, Bitmap.Config.ARGB_8888)
        bmp.setPixels(pixels, 0, safeW, 0, 0, safeW, safeH)
        return bmp
    }

    /** Builds the deterministic 128x128 monochrome overlay film-grain tile. */
    fun createGrainTileBitmap(size: Int = 128): Bitmap {
        val rng = Random(202608L)
        val pixels = IntArray(size * size)
        for (i in pixels.indices) {
            val tri = rng.nextFloat() + rng.nextFloat() + rng.nextFloat() - 1.5f
            val v = (128f + tri * 13f).roundToInt().coerceIn(0, 255)
            pixels[i] = (0xFF shl 24) or (v shl 16) or (v shl 8) or v
        }
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        bmp.setPixels(pixels, 0, size, 0, 0, size, size)
        return bmp
    }

    private fun smooth(a: Float, b: Float, v: Float): Float {
        val t = ((v - a) / (b - a)).coerceIn(0f, 1f)
        return t * t * (3f - 2f * t)
    }

    private fun sampleArcs(X: Float, Y: Float, t: Float): Float {
        val x = X / REF_W - 0.5f
        val y = Y / REF_H - 0.5f
        val d = abs(y)
        val v = d + 0.67f * x * x
        if (v < 0.18f) return 0f
        val half = 1.2f * v - 0.13f
        val lobe = 1f - smooth(half * 0.55f, half * 1.1f, abs(x))
        val heat = smooth(0.18f, 0.50f, v)
        val wave = 0.5f + 0.5f * cos(TAU * (v / 0.078f - t / 5.4f))
        val haze = smooth(0.43f, 0.52f, d) * 0.3f
        val a = lobe * heat * (0.1f + 0.9f * wave * (0.3f + 0.62f * heat))
        val b = haze * (0.6f + 0.4f * wave)
        return max(a, b).coerceIn(0f, 1f)
    }

    private fun sampleRings(X: Float, Y: Float, t: Float): Float {
        var best = 0f
        val pitch = 72f
        val speed = 24f
        for (s in RING_SHAPES) {
            val dx = X - s.x
            val dy = Y - s.y
            val d = sqrt(dx * dx + dy * dy)
            val u = (d - s.r) / s.w
            var a = if (s.fill) {
                0.86f * (1f - smooth(-1f, 0f, u)) + 0.14f * (1f - smooth(-2.2f, -1f, u))
            } else {
                val au = abs(u)
                if (au > 1f) continue
                0.86f * (1f - smooth(0.5f, 1f, au)) + 0.14f * exp(-u * u * 14f)
            }
            if (s.ripple > 0f) {
                a *= 1f - s.ripple + s.ripple * (0.5f + 0.5f * cos(TAU * ((d - speed * t) / pitch)))
            }
            a *= s.amp
            if (a > best) best = a
        }
        return best.coerceIn(0f, 1f)
    }

    private fun sampleBlobs(X: Float, Y: Float, t: Float): Float {
        var accum = 0f
        val w = TAU * t / 9.2f
        val wx = 20f * sin(Y / 64f + w * 0.5f)
        val wy = 16f * sin(X / 52f - w * 0.4f)
        val sx = X + wx
        val sy = Y + wy
        for (b in BLOB_SHAPES) {
            val ox = 7f * sin(w + b.phase)
            val oy = 5f * cos(w * 0.8f + b.phase)
            val dx = sx - b.x - ox * b.cosR + oy * b.sinR
            val dy = sy - b.y - ox * b.sinR - oy * b.cosR
            val u = (dx * b.cosR + dy * b.sinR) / b.rx
            val q = (-dx * b.sinR + dy * b.cosR) / b.ry
            val e = u * u + q * q
            if (e < 1f) {
                val a = b.amp * (1f - sqrt(e))
                accum += a * a * a
            }
        }
        if (accum <= 0f) return 0f
        val v = Math.cbrt(accum.toDouble()).toFloat().coerceAtMost(1f)
        return v * v * (3f - 2f * v)
    }

    private fun sampleFan(X: Float, Y: Float, t: Float): Float {
        val h = ((Y - (690f - 0.17f * X)) / 175f).coerceIn(0f, 1f)
        if (h <= 0f) return 0f
        val u = X + 0.5f * (REF_H - Y)
        val stripe = 0.5f + 0.5f * cos(TAU * (u / 112f - t / 5.4f))
        val v = h.pow(0.8f) * (0.16f + 0.84f * stripe) - (1f - stripe) * 0.25f * (1f - h)
        return v.coerceIn(0f, 1f)
    }

    private fun samplePortal(X: Float, Y: Float, t: Float): Float {
        val cx = 203.9f
        val cy = 444.35f
        val r = 157.6f
        val hh = 146.05f
        val qx = abs(X - cx)
        val qy = max(abs(Y - cy) - hh, 0f)
        val d = sqrt(qx * qx + qy * qy) - r
        if (d < 0f) return 0f
        val wave = 0.5f + 0.5f * cos(TAU * (Y / REF_H * 0.9f - t / 4.4f))
        val inner = smooth(0f, 10f, d)
        val outer = 1f - smooth(18f, 150f, d)
        return (inner * outer * (0.5f + 0.34f * wave + 0.16f * cos(d / 22f))).coerceIn(0f, 1f)
    }

    private fun boxBlur3x3(pixels: IntArray, temp: IntArray, w: Int, h: Int) {
        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val xm = if (x > 0) x - 1 else 0
                val xp = if (x + 1 < w) x + 1 else w - 1
                val p0 = pixels[row + xm]
                val p1 = pixels[row + x]
                val p2 = pixels[row + xp]
                val r = (((p0 shr 16) and 0xFF) + ((p1 shr 16) and 0xFF) * 2 + ((p2 shr 16) and 0xFF)) ushr 2
                val g = (((p0 shr 8) and 0xFF) + ((p1 shr 8) and 0xFF) * 2 + ((p2 shr 8) and 0xFF)) ushr 2
                val b = ((p0 and 0xFF) + (p1 and 0xFF) * 2 + (p2 and 0xFF)) ushr 2
                temp[row + x] = (0xFF shl 24) or (r shl 16) or (g shl 8) or b
            }
        }
        for (y in 0 until h) {
            val ym = (if (y > 0) y - 1 else 0) * w
            val yc = y * w
            val yp = (if (y + 1 < h) y + 1 else h - 1) * w
            for (x in 0 until w) {
                val p0 = temp[ym + x]
                val p1 = temp[yc + x]
                val p2 = temp[yp + x]
                val r = (((p0 shr 16) and 0xFF) + ((p1 shr 16) and 0xFF) * 2 + ((p2 shr 16) and 0xFF)) ushr 2
                val g = (((p0 shr 8) and 0xFF) + ((p1 shr 8) and 0xFF) * 2 + ((p2 shr 8) and 0xFF)) ushr 2
                val b = ((p0 and 0xFF) + (p1 and 0xFF) * 2 + (p2 and 0xFF)) ushr 2
                pixels[yc + x] = (0xFF shl 24) or (r shl 16) or (g shl 8) or b
            }
        }
    }
}

@Immutable
private data class PeakStageKey(
    val theme: PeakChapterTheme,
    val fieldKind: PeakFieldKind,
)

/**
 * Full-bleed `#1C1C1C` ground + animated low-res false-colour thermal [PeakFieldKind]
 * (or tinted corner glows) + 12 fps monochrome overlay film grain strictly behind all
 * covers, portraits, typography, and chrome.
 */
@Composable
fun PeakThermalBackdrop(
    visualStyle: RecapVisualStyle,
    slideIndex: Int,
    modifier: Modifier = Modifier,
    animated: Boolean = true,
    paused: Boolean = false,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val shouldAnimate = animated && !reduceAnimation
    val theme = visualStyle.themeForSlide(slideIndex)
    val fieldKind = visualStyle.fieldForSlide(slideIndex)
    val stageKey = remember(theme, fieldKind) { PeakStageKey(theme, fieldKind) }

    val crossfadeSpec: FiniteAnimationSpec<Float> = if (shouldAnimate) {
        tween<Float>(durationMillis = 380, easing = PeakEasePush)
    } else {
        snap<Float>()
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .clipToBounds()
            .background(PeakGroundColor),
    ) {
        Crossfade(
            targetState = stageKey,
            animationSpec = crossfadeSpec,
            label = "peakFieldCrossfade",
        ) { stage ->
            if (stage.fieldKind == PeakFieldKind.GLOWS) {
                PeakCornerGlowsLayer(
                    theme = stage.theme,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                PeakFieldArtLayer(
                    kind = stage.fieldKind,
                    theme = stage.theme,
                    initialPhaseSec = visualStyle.fieldPhaseSec.toFloat(),
                    animated = shouldAnimate && !paused,
                    showGrain = true,
                    showPortalStroke = stage.fieldKind == PeakFieldKind.PORTAL,
                    modifier = Modifier.fillMaxSize(),
                )
            }
        }
    }
}

/** Tinted corner ambient glows matching `.w26-glows` (used on #1 Song & Artist TradingCard slides). */
@Composable
internal fun PeakCornerGlowsLayer(
    theme: PeakChapterTheme,
    modifier: Modifier = Modifier,
) {
    val glow = remember(theme) { Color(theme.keyGlowArgb) }
    val glowRest = remember(theme) { Color(theme.keyGlowRestArgb) }
    Canvas(
        modifier = modifier
            .fillMaxSize()
            .background(PeakGroundColor),
    ) {
        val topRadius = size.width * 0.56f
        val brRadius = size.width * 0.64f
        val blRadius = size.width * 0.56f
        drawRect(
            brush = Brush.radialGradient(
                colors = listOf(glowRest, Color.Transparent),
                center = Offset(0f, 0f),
                radius = topRadius,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = listOf(glow, Color.Transparent),
                center = Offset(size.width, size.height),
                radius = brRadius,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = listOf(glowRest, Color.Transparent),
                center = Offset(0f, size.height),
                radius = blRadius,
            ),
        )
    }
}

/**
 * Animated low-res (`84x183`) double-buffered false-colour thermal field stretched to `108%`
 * (`-4%` inset) with soft `6dp` blur (`RenderEffect` on API 31+ plus fast `3x3` pass on all APIs)
 * and optional 12 fps monochrome overlay `Grain`.
 */
@Composable
internal fun PeakFieldArtLayer(
    kind: PeakFieldKind,
    theme: PeakChapterTheme,
    initialPhaseSec: Float,
    animated: Boolean,
    showGrain: Boolean,
    showPortalStroke: Boolean = false,
    resolutionWidth: Int = 84,
    modifier: Modifier = Modifier,
) {
    val bufW = resolutionWidth.coerceIn(48, 120)
    val bufH = (bufW * 874f / 402f).roundToInt().coerceAtLeast(48)

    val bitmapA = remember(bufW, bufH) { Bitmap.createBitmap(bufW, bufH, Bitmap.Config.ARGB_8888) }
    val bitmapB = remember(bufW, bufH) { Bitmap.createBitmap(bufW, bufH, Bitmap.Config.ARGB_8888) }
    val pixels = remember(bufW, bufH) { IntArray(bufW * bufH) }
    val scratch = remember(bufW, bufH) { IntArray(bufW * bufH) }

    var activeImage by remember(kind, theme, bufW, bufH) {
        PeakFieldEngine.fillFieldPixels(
            kind = kind,
            theme = theme,
            timeSec = initialPhaseSec,
            width = bufW,
            height = bufH,
            pixels = pixels,
            scratch = scratch,
            softBlurPasses = 1,
        )
        bitmapA.setPixels(pixels, 0, bufW, 0, 0, bufW, bufH)
        mutableStateOf<ImageBitmap>(bitmapA.asImageBitmap())
    }

    // Do NOT manually call Bitmap.recycle() in DisposableEffect.onDispose:
    // Compose's RenderThread may still draw the previous frame asynchronously,
    // causing `Canvas: trying to use a recycled bitmap`. On API 26+ (our minSdk),
    // Android's NativeAllocationRegistry reclaims native bitmap memory safely on GC.

    LaunchedEffect(kind, theme, animated, initialPhaseSec) {
        if (!animated) return@LaunchedEffect
        var elapsedSec = 0f
        var useB = true
        var lastTickNanos = System.nanoTime()
        while (isActive) {
            delay(50L) // ~20 fps smooth ambient thermal wave
            val now = System.nanoTime()
            val dt = ((now - lastTickNanos) / 1_000_000_000f).coerceIn(0f, 0.25f)
            lastTickNanos = now
            elapsedSec += dt
            val t = initialPhaseSec + elapsedSec
            withContext(Dispatchers.Default) {
                PeakFieldEngine.fillFieldPixels(
                    kind = kind,
                    theme = theme,
                    timeSec = t,
                    width = bufW,
                    height = bufH,
                    pixels = pixels,
                    scratch = scratch,
                    softBlurPasses = 1,
                )
            }
            val target = if (useB) bitmapB else bitmapA
            if (isActive && !target.isRecycled) {
                target.setPixels(pixels, 0, bufW, 0, 0, bufW, bufH)
                activeImage = target.asImageBitmap()
                useB = !useB
            }
        }
    }

    val blurModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        Modifier.blur(radius = 6.dp, edgeTreatment = BlurredEdgeTreatment.Unbounded)
    } else {
        Modifier
    }

    Box(
        modifier = modifier
            .clipToBounds()
            .background(PeakGroundColor),
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .then(blurModifier),
        ) {
            val bleedW = (size.width * 1.08f).roundToInt().coerceAtLeast(1)
            val bleedH = (size.height * 1.08f).roundToInt().coerceAtLeast(1)
            val offX = -(size.width * 0.04f).roundToInt()
            val offY = -(size.height * 0.04f).roundToInt()
            drawImage(
                image = activeImage,
                dstOffset = IntOffset(offX, offY),
                dstSize = IntSize(bleedW, bleedH),
                filterQuality = FilterQuality.High,
            )
        }

        if (showGrain) {
            PeakGrainOverlay(
                animated = animated,
                modifier = Modifier.fillMaxSize(),
            )
        }

        if (showPortalStroke) {
            PeakPortalCapsuleFrame(modifier = Modifier.fillMaxSize())
        }
    }
}

/**
 * 12 fps monochrome film grain (`128x128` tiled overlay). Applied strictly above
 * thermal `FieldArt` and NEVER over album covers, artist portraits, or chrome.
 */
@Composable
internal fun PeakGrainOverlay(
    animated: Boolean,
    modifier: Modifier = Modifier,
) {
    val tileBmp = remember { PeakFieldEngine.createGrainTileBitmap(128) }
    val tileImage = remember(tileBmp) { tileBmp.asImageBitmap() }
    var jitterX by remember { mutableIntStateOf(0) }
    var jitterY by remember { mutableIntStateOf(0) }

    // Leave tileBmp reclamation to GC / NativeAllocationRegistry (API 26+) so
    // RenderThread never touches a recycled bitmap during AnimatedContent/sheet exit.

    LaunchedEffect(animated) {
        if (!animated) return@LaunchedEffect
        val rng = Random(2026L)
        while (isActive) {
            delay(83L) // 12 fps film-grain tick
            jitterX = rng.nextInt(90)
            jitterY = rng.nextInt(90)
        }
    }

    Canvas(modifier = modifier.clipToBounds()) {
        val tileSize = (96.dp.toPx()).roundToInt().coerceAtLeast(64)
        val totalW = size.width.roundToInt()
        val totalH = size.height.roundToInt()
        val startX = -(jitterX % tileSize)
        val startY = -(jitterY % tileSize)
        var y = startY
        while (y < totalH) {
            var x = startX
            while (x < totalW) {
                drawImage(
                    image = tileImage,
                    dstOffset = IntOffset(x, y),
                    dstSize = IntSize(tileSize, tileSize),
                    blendMode = BlendMode.Overlay,
                )
                x += tileSize
            }
            y += tileSize
        }
    }
}

/** Double-stroke neon stadium capsule matching `.w26-portal` (`#7B61E2` inner + `#E03639` outer glow). */
@Composable
private fun PeakPortalCapsuleFrame(modifier: Modifier = Modifier) {
    val innerColor = remember { Color(PeakTokens.PORTAL_INNER_ARGB) }
    val outerColor = remember { Color(PeakTokens.PORTAL_OUTER_ARGB) }

    Canvas(modifier = modifier) {
        val sx = size.width / 402f
        val sy = size.height / 874f
        val left = 46.3f * sx
        val top = 140.7f * sy
        val width = 315.2f * sx
        val height = 607.3f * sy
        val radius = width / 2f
        val topLeft = Offset(left, top)
        val boxSize = Size(width, height)
        val corner = CornerRadius(radius, radius)

        // Soft hardware-accelerated outer red glow (replaces CSS box-shadow 0 0 10px 7px #E03639).
        val glowSteps = listOf(
            26f to 0.14f,
            19f to 0.24f,
            13f to 0.42f,
        )
        for ((extraPt, alpha) in glowSteps) {
            val strokePx = extraPt * sx
            drawRoundRect(
                color = outerColor.copy(alpha = alpha),
                topLeft = Offset(left - 3f * sx, top - 3f * sx),
                size = Size(width + 6f * sx, height + 6f * sx),
                cornerRadius = CornerRadius(radius + 3f * sx, radius + 3f * sx),
                style = Stroke(width = strokePx),
            )
        }

        // Solid #1C1C1C interior keeps persona typography cleanly grounded.
        drawRoundRect(
            color = PeakGroundColor,
            topLeft = topLeft,
            size = boxSize,
            cornerRadius = corner,
        )

        // Outer 6pt red stroke (#E03639).
        val outerW = 6f * sx
        drawRoundRect(
            color = outerColor,
            topLeft = Offset(left - outerW * 0.5f, top - outerW * 0.5f),
            size = Size(width + outerW, height + outerW),
            cornerRadius = CornerRadius(radius + outerW * 0.5f, radius + outerW * 0.5f),
            style = Stroke(width = outerW),
        )

        // Inner 4pt violet stroke (#7B61E2) + subtle inset sheen.
        val innerW = 4f * sx
        drawRoundRect(
            color = innerColor,
            topLeft = Offset(left + innerW * 0.5f, top + innerW * 0.5f),
            size = Size(width - innerW, height - innerW),
            cornerRadius = CornerRadius((radius - innerW * 0.5f).coerceAtLeast(1f)),
            style = Stroke(width = innerW),
        )
    }
}

// ── Shared Formatting Helpers ───────────────────────────────────────────────

/** Formats whole integers with comma separators (`14,280` — never `14.3K`!). */
internal fun formatCompactNumber(value: Long): String =
    String.format(Locale.US, "%,d", value)

/** Formats play counts naturally (`1 play` / `148 plays`). */
internal fun formatPlaysLabel(plays: Int): String =
    if (plays == 1) "1 play" else "${formatCompactNumber(plays.toLong())} plays"

/** Formats durations cleanly (`42 min`, `3 hr`, `2h 15m`). */
internal fun formatMinutesShort(minutes: Long): String = when {
    minutes <= 0L -> "<1 min"
    minutes < 60L -> "${formatCompactNumber(minutes)} min"
    else -> {
        val h = minutes / 60L
        val m = minutes % 60L
        if (m == 0L) "${formatCompactNumber(h)} hr" else "${formatCompactNumber(h)}h ${m}m"
    }
}

/** Formats an ISO date `YYYY-MM-DD` cleanly like `Oct 14`. */
internal fun formatBusiestDay(iso: String?): String? {
    if (iso.isNullOrBlank()) return null
    val parts = iso.split('-')
    if (parts.size != 3) return null
    val monthIdx = parts[1].toIntOrNull()?.minus(1) ?: return iso
    val day = parts[2].toIntOrNull() ?: return iso
    val months = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
    val month = months.getOrNull(monthIdx) ?: return iso
    return "$month $day"
}
