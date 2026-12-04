package com.music.bitchord.ui.screens.recap

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.ColorUtils
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.music.bitchord.data.recap.RecapColorPalette
import com.music.bitchord.data.recap.RecapTypographyFlair
import com.music.bitchord.data.recap.RecapVisualMotif
import com.music.bitchord.data.recap.RecapVisualStyle
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.player.MeshGradientBackground
import com.music.bitchord.ui.player.MeshPalette
import com.music.bitchord.ui.theme.SFProDisplay
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

/** Compose-ready colors derived from a user's deterministic [RecapColorPalette]. */
@Immutable
data class RecapComposeColors(
    val mesh: MeshPalette,
    val accent: Color,
    val secondaryAccent: Color,
    val surfaceGlass: Color,
    val borderGlow: Color,
    val baseDark: Color,
)

/** Converts a [RecapColorPalette] for a specific [slideIndex], rotating mesh hues per chapter. */
fun RecapColorPalette.toComposeColors(slideIndex: Int = 0): RecapComposeColors {
    val hueOffset = slideHueOffsets.getOrElse(slideIndex) { 0f }
    val baseMesh = meshColorsArgb.ifEmpty {
        listOf(0xFF4F2B9EL, 0xFFE25D7AL, 0xFF1E6E8CL, 0xFFFF9E6DL)
    }
    val mesh = MeshPalette(
        colors = baseMesh.map { argb -> Color(argb).rotateHue(hueOffset) },
    )
    return RecapComposeColors(
        mesh = mesh,
        accent = Color(accentArgb).rotateHue(hueOffset * 0.45f),
        secondaryAccent = Color(secondaryAccentArgb).rotateHue(hueOffset * 0.45f),
        surfaceGlass = Color(surfaceGlassArgb),
        borderGlow = Color(borderGlowArgb),
        baseDark = Color(baseDarkArgb),
    )
}

internal fun Color.rotateHue(degrees: Float): Color {
    if (degrees == 0f) return this
    val hsl = FloatArray(3)
    ColorUtils.colorToHSL(toArgb(), hsl)
    hsl[0] = ((hsl[0] + degrees) % 360f + 360f) % 360f
    return Color(ColorUtils.HSLToColor(hsl))
}

internal fun RecapTypographyFlair.displayFontFamily(): FontFamily = when (this) {
    RecapTypographyFlair.MONO_STAMP -> FontFamily.Monospace
    RecapTypographyFlair.EDITORIAL,
    RecapTypographyFlair.BOLD_KINETIC,
    RecapTypographyFlair.MINIMAL_SWISS,
    -> SFProDisplay
}

internal fun RecapTypographyFlair.heroLetterSpacing(): TextUnit = when (this) {
    RecapTypographyFlair.EDITORIAL -> (-0.6).sp
    RecapTypographyFlair.BOLD_KINETIC -> (-1.2).sp
    RecapTypographyFlair.MINIMAL_SWISS -> (-0.2).sp
    RecapTypographyFlair.MONO_STAMP -> 0.4.sp
}

internal fun RecapTypographyFlair.tagLetterSpacing(): TextUnit = when (this) {
    RecapTypographyFlair.EDITORIAL -> 1.8.sp
    RecapTypographyFlair.BOLD_KINETIC -> 1.2.sp
    RecapTypographyFlair.MINIMAL_SWISS -> 2.4.sp
    RecapTypographyFlair.MONO_STAMP -> 2.0.sp
}

internal fun RecapVisualMotif.displayLabel(): String = when (this) {
    RecapVisualMotif.VINYL_GROOVES -> "Vinyl Grooves"
    RecapVisualMotif.PRISM_WAVES -> "Prism Waves"
    RecapVisualMotif.STARDUST_GRID -> "Stardust Grid"
    RecapVisualMotif.AURORA_RIBBON -> "Aurora Ribbon"
    RecapVisualMotif.HALFTONE_PULSE -> "Halftone Pulse"
    RecapVisualMotif.LIQUID_GLASS -> "Liquid Glass"
}

/**
 * Full-bleed personalized backdrop combining Deja's animated [MeshGradientBackground]
 * with each user's unique [RecapVisualMotif] drawn procedurally from [RecapVisualStyle.seedHash].
 */
@Composable
fun RecapStyledBackdrop(
    style: RecapVisualStyle,
    slideIndex: Int,
    modifier: Modifier = Modifier,
    animated: Boolean = true,
    blurRadius: Dp = 64.dp,
    motifAlpha: Float = 1f,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val shouldAnimate = animated && !reduceAnimation
    val colors = remember(style, slideIndex) { style.palette.toComposeColors(slideIndex) }
    val colorSpec: AnimationSpec<Color> = if (shouldAnimate) tween(900) else snap()
    val accent by animateColorAsState(colors.accent, colorSpec, label = "recapAccent")
    val secondary by animateColorAsState(colors.secondaryAccent, colorSpec, label = "recapSecondary")

    val phase = if (shouldAnimate) {
        val transition = rememberInfiniteTransition(label = "recapMotifMotion")
        val value by transition.animateFloat(
            initialValue = 0f,
            targetValue = (2.0 * PI).toFloat(),
            animationSpec = infiniteRepeatable(
                animation = tween(durationMillis = 16_000, easing = LinearEasing),
                repeatMode = RepeatMode.Restart,
            ),
            label = "recapMotifPhase",
        )
        value
    } else {
        0.85f
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(colors.baseDark),
    ) {
        MeshGradientBackground(
            palette = colors.mesh,
            trackKey = "${style.signatureCode}:$slideIndex",
            driftMillis = 7_500,
            continuous = false,
            blurRadius = blurRadius,
            animated = shouldAnimate,
            modifier = Modifier.fillMaxSize(),
        )

        Canvas(modifier = Modifier.fillMaxSize()) {
            when (style.motif) {
                RecapVisualMotif.VINYL_GROOVES ->
                    drawVinylGrooves(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
                RecapVisualMotif.PRISM_WAVES ->
                    drawPrismWaves(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
                RecapVisualMotif.STARDUST_GRID ->
                    drawStardustGrid(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
                RecapVisualMotif.AURORA_RIBBON ->
                    drawAuroraRibbon(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
                RecapVisualMotif.HALFTONE_PULSE ->
                    drawHalftonePulse(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
                RecapVisualMotif.LIQUID_GLASS ->
                    drawLiquidGlass(style.seedHash, slideIndex, phase, accent, secondary, motifAlpha)
            }

            // Editorial contrast vignette so typography and glass cards stay legible on every palette.
            drawRect(
                brush = Brush.verticalGradient(
                    0.0f to Color.Black.copy(alpha = 0.28f),
                    0.35f to Color.Black.copy(alpha = 0.14f),
                    0.72f to Color.Black.copy(alpha = 0.26f),
                    1.0f to colors.baseDark.copy(alpha = 0.68f),
                ),
            )
        }
    }
}

/** Frosted Deja editorial glass container tinted in the user's own Echoes palette. */
@Composable
fun RecapGlassCard(
    style: RecapVisualStyle,
    slideIndex: Int = 0,
    shape: Shape = RoundedCornerShape(24.dp),
    modifier: Modifier = Modifier,
    highlightBorder: Boolean = false,
    content: @Composable BoxScope.() -> Unit,
) {
    val colors = remember(style, slideIndex) { style.palette.toComposeColors(slideIndex) }
    val fillBrush = remember(colors, highlightBorder) {
        Brush.linearGradient(
            colors = listOf(
                colors.surfaceGlass.copy(alpha = if (highlightBorder) 0.30f else 0.22f),
                Color(0xFF0C0C10).copy(alpha = 0.44f),
            ),
        )
    }
    val borderBrush = remember(colors, highlightBorder) {
        Brush.linearGradient(
            colors = listOf(
                if (highlightBorder) colors.accent.copy(alpha = 0.68f) else colors.borderGlow.copy(alpha = 0.42f),
                Color.White.copy(alpha = 0.14f),
                colors.secondaryAccent.copy(alpha = if (highlightBorder) 0.48f else 0.24f),
            ),
        )
    }
    Box(
        modifier = modifier
            .clip(shape)
            .background(fillBrush)
            .border(width = if (highlightBorder) 1.25.dp else 0.85.dp, brush = borderBrush, shape = shape),
        content = content,
    )
}

// ── Procedural Canvas Motifs (one distinct generative signature per RecapVisualMotif) ──

private fun seedUnit(seedHash: Long, salt: Int): Float {
    var x = seedHash xor (salt.toLong() * -7046029254386353131L)
    x = (x xor (x ushr 30)) * -4658895280553007687L
    x = (x xor (x ushr 27)) * -7723592293110705685L
    x = x xor (x ushr 31)
    return ((x ushr 11) and 0x1FFFFFL).toFloat() / 0x1FFFFFL.toFloat()
}

private fun DrawScope.drawVinylGrooves(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val cxFrac = 0.22f + 0.56f * seedUnit(seedHash, 1 + slideIndex)
    val cyFrac = 0.28f + 0.36f * seedUnit(seedHash, 17 + slideIndex)
    val center = Offset(size.width * cxFrac, size.height * cyFrac)
    val maxRadius = size.maxDimension * 0.88f
    val ringCount = 22
    for (i in 1..ringCount) {
        val t = i.toFloat() / ringCount
        val radius = maxRadius * (0.14f + 0.86f * t)
        val shimmer = 0.5f + 0.5f * sin(phase + i * 0.45f)
        val ringColor = if (i % 3 == 0) accent else Color.White
        drawCircle(
            color = ringColor.copy(alpha = (0.045f + 0.055f * shimmer) * (1f - t * 0.45f) * alphaScale),
            radius = radius,
            center = center,
            style = Stroke(width = if (i % 4 == 0) 1.8.dp.toPx() else 0.9.dp.toPx()),
        )
    }
    // Specular vinyl light sweep rotating smoothly around the spindle.
    val sweepAngle = phase * 0.5f + seedUnit(seedHash, 33) * 6.28f
    val glintEnd = Offset(
        center.x + cos(sweepAngle) * maxRadius * 0.78f,
        center.y + sin(sweepAngle) * maxRadius * 0.78f,
    )
    drawLine(
        brush = Brush.linearGradient(
            colors = listOf(Color.Transparent, secondary.copy(alpha = 0.20f * alphaScale), Color.Transparent),
            start = center,
            end = glintEnd,
        ),
        start = center,
        end = glintEnd,
        strokeWidth = 34.dp.toPx(),
        cap = StrokeCap.Round,
    )
}

private fun DrawScope.drawPrismWaves(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val bands = 6
    val steps = 42
    val freqBase = 1.6f + seedUnit(seedHash, 3) * 1.4f
    for (band in 0 until bands) {
        val ratio = band.toFloat() / (bands - 1).coerceAtLeast(1)
        val baseY = size.height * (0.18f + 0.64f * ratio)
        val amp = size.height * (0.035f + 0.025f * seedUnit(seedHash, 10 + band))
        val path = Path()
        for (s in 0..steps) {
            val u = s.toFloat() / steps
            val x = u * size.width
            val wave1 = sin(u * PI.toFloat() * freqBase + phase + band * 0.85f + slideIndex * 0.5f)
            val wave2 = cos(u * PI.toFloat() * (freqBase * 1.7f) - phase * 0.7f + band)
            val y = baseY + amp * (0.7f * wave1 + 0.3f * wave2)
            if (s == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        val strokeColor = if (band % 2 == 0) accent else secondary
        drawPath(
            path = path,
            brush = Brush.horizontalGradient(
                colors = listOf(
                    Color.Transparent,
                    strokeColor.copy(alpha = (0.20f + 0.10f * ratio) * alphaScale),
                    Color.White.copy(alpha = 0.18f * alphaScale),
                    Color.Transparent,
                ),
            ),
            style = Stroke(width = (1.6f + band * 0.45f).dp.toPx(), cap = StrokeCap.Round),
        )
    }
}

private fun DrawScope.drawStardustGrid(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val cols = 9
    val rows = 15
    val cellW = size.width / cols
    val cellH = size.height / rows
    for (r in 0..rows) {
        for (c in 0..cols) {
            val idx = r * 31 + c * 17 + slideIndex * 7
            val hash = seedUnit(seedHash, idx)
            val x = c * cellW + cellW * 0.5f
            val y = r * cellH + cellH * 0.5f
            val twinkle = 0.5f + 0.5f * sin(phase * 1.3f + hash * 12.56f)
            val isStar = hash > 0.80f
            val radius = if (isStar) (2.0f + 2.2f * twinkle).dp.toPx() else 1.1.dp.toPx()
            val dotColor = when {
                hash > 0.91f -> accent
                hash > 0.82f -> secondary
                else -> Color.White
            }
            val dotAlpha = if (isStar) (0.16f + 0.26f * twinkle) else 0.08f
            drawCircle(
                color = dotColor.copy(alpha = dotAlpha * alphaScale),
                radius = radius,
                center = Offset(x, y),
            )
            if (hash > 0.93f) {
                val arm = (6f + 4f * twinkle).dp.toPx()
                val crossAlpha = 0.24f * twinkle * alphaScale
                drawLine(
                    color = dotColor.copy(alpha = crossAlpha),
                    start = Offset(x - arm, y),
                    end = Offset(x + arm, y),
                    strokeWidth = 1.dp.toPx(),
                )
                drawLine(
                    color = dotColor.copy(alpha = crossAlpha),
                    start = Offset(x, y - arm),
                    end = Offset(x, y + arm),
                    strokeWidth = 1.dp.toPx(),
                )
            }
        }
    }
}

private fun DrawScope.drawAuroraRibbon(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val ribbons = 3
    for (i in 0 until ribbons) {
        val offset = seedUnit(seedHash, 40 + i + slideIndex)
        val driftX = sin(phase * 0.6f + i * 2.1f) * size.width * 0.10f
        val yStart = size.height * (0.12f + 0.26f * i + 0.08f * offset)
        val path = Path().apply {
            moveTo(-size.width * 0.1f, yStart)
            cubicTo(
                size.width * 0.28f + driftX,
                yStart - size.height * 0.16f,
                size.width * 0.68f - driftX,
                yStart + size.height * 0.18f,
                size.width * 1.12f,
                yStart - size.height * 0.06f,
            )
        }
        val colorA = if (i % 2 == 0) accent else secondary
        val colorB = if (i % 2 == 0) secondary else Color.White
        drawPath(
            path = path,
            brush = Brush.linearGradient(
                colors = listOf(
                    Color.Transparent,
                    colorA.copy(alpha = 0.22f * alphaScale),
                    colorB.copy(alpha = 0.16f * alphaScale),
                    Color.Transparent,
                ),
            ),
            style = Stroke(width = (36f + i * 16f).dp.toPx(), cap = StrokeCap.Round),
        )
    }
}

private fun DrawScope.drawHalftonePulse(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val origin = Offset(
        size.width * (0.28f + 0.44f * seedUnit(seedHash, 5 + slideIndex)),
        size.height * (0.26f + 0.34f * seedUnit(seedHash, 21 + slideIndex)),
    )
    val step = min(size.width, size.height) / 11f
    val maxDist = size.maxDimension * 0.85f
    var y = step * 0.5f
    while (y < size.height) {
        var x = step * 0.5f
        while (x < size.width) {
            val dx = x - origin.x
            val dy = y - origin.y
            val dist = kotlin.math.sqrt(dx * dx + dy * dy)
            val norm = (dist / maxDist).coerceIn(0f, 1f)
            val wave = 0.5f + 0.5f * sin(norm * 14f - phase * 1.5f)
            val radius = (1.1f + 3.4f * wave * (1f - norm * 0.65f)).dp.toPx()
            val tint = if (wave > 0.62f) accent else secondary
            drawCircle(
                color = tint.copy(alpha = (0.05f + 0.13f * wave) * (1f - norm * 0.5f) * alphaScale),
                radius = radius,
                center = Offset(x, y),
            )
            x += step
        }
        y += step
    }
}

private fun DrawScope.drawLiquidGlass(
    seedHash: Long,
    slideIndex: Int,
    phase: Float,
    accent: Color,
    secondary: Color,
    alphaScale: Float,
) {
    val orbCount = 5
    for (i in 0 until orbCount) {
        val baseX = seedUnit(seedHash, 60 + i * 3 + slideIndex)
        val baseY = seedUnit(seedHash, 90 + i * 5 + slideIndex)
        val cx = size.width * (0.12f + 0.76f * baseX) + cos(phase + i * 1.4f) * size.width * 0.04f
        val cy = size.height * (0.14f + 0.72f * baseY) + sin(phase * 0.8f + i * 1.9f) * size.height * 0.04f
        val radius = size.minDimension * (0.16f + 0.18f * seedUnit(seedHash, 120 + i))
        val tint = if (i % 2 == 0) accent else secondary
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color.White.copy(alpha = 0.11f * alphaScale),
                    tint.copy(alpha = 0.07f * alphaScale),
                    Color.Transparent,
                ),
                center = Offset(cx - radius * 0.25f, cy - radius * 0.25f),
                radius = radius,
            ),
            radius = radius,
            center = Offset(cx, cy),
        )
        drawCircle(
            brush = Brush.sweepGradient(
                colors = listOf(
                    Color.White.copy(alpha = 0.26f * alphaScale),
                    Color.Transparent,
                    tint.copy(alpha = 0.22f * alphaScale),
                    Color.Transparent,
                    Color.White.copy(alpha = 0.26f * alphaScale),
                ),
                center = Offset(cx, cy),
            ),
            radius = radius,
            center = Offset(cx, cy),
            style = Stroke(width = 1.25.dp.toPx()),
        )
    }
}

/** Formats large integers with locale grouping (e.g. 12,480). */
internal fun formatCompactNumber(value: Long): String =
    String.format(java.util.Locale.getDefault(), "%,d", value)

/** Ensures crisp positive percentage / plural formatting without hardcoding awkward grammar. */
internal fun formatPlaysLabel(plays: Int): String =
    if (plays == 1) "1 play" else "${formatCompactNumber(plays.toLong())} plays"

internal fun formatMinutesShort(minutes: Long): String = when {
    minutes <= 0L -> "<1 min"
    minutes < 60L -> "${formatCompactNumber(minutes)} min"
    else -> {
        val h = minutes / 60L
        val m = minutes % 60L
        if (m == 0L) "${formatCompactNumber(h)} hr" else "${formatCompactNumber(h)}h ${m}m"
    }
}

/** Formats an ISO date `YYYY-MM-DD` cleanly like `Oct 14` (falls back gracefully). */
internal fun formatBusiestDay(iso: String?): String? {
    if (iso.isNullOrBlank()) return null
    val parts = iso.split('-')
    if (parts.size != 3) return iso
    val monthIdx = parts[1].toIntOrNull()?.minus(1) ?: return iso
    val day = parts[2].toIntOrNull() ?: return iso
    val months = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
    val month = months.getOrNull(monthIdx) ?: return iso
    return "$month $day"
}
