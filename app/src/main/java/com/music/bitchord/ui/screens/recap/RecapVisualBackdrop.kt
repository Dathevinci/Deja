package com.music.bitchord.ui.screens.recap

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.layout.ContentScale
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RecapColorPalette
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapFilmLook
import com.music.bitchord.data.recap.RecapVisualStyle
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.player.rememberFullArtworkBlurImage
import java.util.Locale

/** Restrained darkroom cinema tokens mapped from [RecapColorPalette]. */
@Immutable
data class RecapCinemaColors(
    val backdropFloor: Color,
    val dominantTint: Color,
    val ambientGlow: Color,
    val accent: Color,
    val primaryInk: Color,
    val secondaryInk: Color,
    val surface: Color,
    val hairline: Color,
)

fun RecapColorPalette.toCinemaColors(): RecapCinemaColors = RecapCinemaColors(
    backdropFloor = Color(backdropFloorArgb),
    dominantTint = Color(dominantTintArgb),
    ambientGlow = Color(ambientGlowArgb),
    accent = Color(accentArgb),
    primaryInk = Color(primaryInkArgb),
    secondaryInk = Color(secondaryInkArgb),
    surface = Color(surfaceArgb),
    hairline = Color(hairlineArgb),
)

/** Selects the real focal album or artist artwork driving each chapter's darkroom stage. */
internal fun resolveSlideArtworkUrl(recap: RecapData, slideIndex: Int): String? {
    val heroes = recap.heroArtworkUrls
    val fallback = heroes.firstOrNull()
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.topArtist?.artworkUrl
    return when (slideIndex) {
        0 -> heroes.firstOrNull() ?: recap.topArtist?.artworkUrl ?: recap.topSong?.song?.thumbnailUrl
        1 -> heroes.getOrNull(1) ?: recap.topAlbums.firstOrNull()?.artworkUrl ?: fallback
        2 -> recap.topArtist?.artworkUrl ?: heroes.firstOrNull() ?: recap.topSong?.song?.thumbnailUrl
        3 -> recap.topSong?.song?.thumbnailUrl ?: fallback
        4 -> recap.topSongs.getOrNull(1)?.song?.thumbnailUrl ?: recap.topSong?.song?.thumbnailUrl ?: fallback
        5 -> recap.topArtists.getOrNull(1)?.artworkUrl ?: recap.topArtist?.artworkUrl ?: heroes.lastOrNull() ?: fallback
        else -> heroes.firstOrNull() ?: recap.topSong?.song?.thumbnailUrl ?: recap.topArtist?.artworkUrl
    }
}

@Immutable
private data class CinemaStageKey(
    val slideIndex: Int,
    val artworkUrl: String?,
    val crispArtwork: Boolean,
)

/**
 * Full-bleed artwork-first darkroom stage for "That's peak".
 *
 * Crossfades cleanly between each slide's real album/artist artwork, applies slow Ken Burns
 * scale and pan (`1.04f -> 1.12f`, respecting [AppSettings.reduceAnimation] and [paused]),
 * and grades the frame through the listener's restrained [RecapFilmLook] and OLED vignette.
 */
@Composable
fun RecapCinemaBackdrop(
    artworkUrl: String?,
    visualStyle: RecapVisualStyle,
    slideIndex: Int,
    modifier: Modifier = Modifier,
    crispArtwork: Boolean = false,
    animated: Boolean = true,
    paused: Boolean = false,
    kenBurnsDurationMs: Long = 6_500L,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val shouldAnimate = animated && !reduceAnimation
    val colors = remember(visualStyle) { visualStyle.palette.toCinemaColors() }
    val filmLook = visualStyle.filmLook
    val crossfadeSpec: FiniteAnimationSpec<Float> = if (shouldAnimate) {
        tween<Float>(durationMillis = 560, easing = FastOutSlowInEasing)
    } else {
        snap<Float>()
    }

    val stageKey = remember(slideIndex, artworkUrl, crispArtwork) {
        CinemaStageKey(
            slideIndex = slideIndex,
            artworkUrl = artworkUrl,
            crispArtwork = crispArtwork,
        )
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .clipToBounds()
            .background(colors.backdropFloor),
    ) {
        Crossfade(
            targetState = stageKey,
            animationSpec = crossfadeSpec,
            label = "cinemaStageCrossfade",
        ) { stage ->
            CinemaStageFrame(
                stage = stage,
                colors = colors,
                filmLook = filmLook,
                shouldAnimate = shouldAnimate,
                paused = paused,
                kenBurnsDurationMs = kenBurnsDurationMs,
            )
        }
    }
}

@Composable
private fun CinemaStageFrame(
    stage: CinemaStageKey,
    colors: RecapCinemaColors,
    filmLook: RecapFilmLook,
    shouldAnimate: Boolean,
    paused: Boolean,
    kenBurnsDurationMs: Long,
) {
    val kenBurns = remember(stage.slideIndex, stage.artworkUrl) {
        Animatable(if (shouldAnimate) 0f else 0.35f)
    }
    LaunchedEffect(stage.slideIndex, stage.artworkUrl, shouldAnimate, paused) {
        if (!shouldAnimate) {
            kenBurns.snapTo(0.35f)
            return@LaunchedEffect
        }
        if (paused) return@LaunchedEffect
        val remaining = ((1f - kenBurns.value) * kenBurnsDurationMs).toInt().coerceAtLeast(1)
        kenBurns.animateTo(
            targetValue = 1f,
            animationSpec = tween(durationMillis = remaining, easing = LinearEasing),
        )
    }

    val saturationFilter = remember(filmLook.artworkSaturation) {
        if (filmLook.artworkSaturation >= 0.99f) {
            null
        } else {
            val matrix = ColorMatrix().apply { setToSaturation(filmLook.artworkSaturation) }
            ColorFilter.colorMatrix(matrix)
        }
    }

    val dirX = if (stage.slideIndex % 2 == 0) 1f else -1f
    val dirY = if (stage.slideIndex % 3 == 0) -1f else 1f
    val kenBurnsModifier = Modifier
        .fillMaxSize()
        .graphicsLayer {
            val p = kenBurns.value
            val scale = 1.04f + 0.08f * p
            scaleX = scale
            scaleY = scale
            translationX = (p - 0.5f) * size.width * 0.026f * dirX
            translationY = (p - 0.5f) * size.height * 0.016f * dirY
        }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(colors.backdropFloor),
    ) {
        // Soft darkroom spotlight glow behind artwork so every frame has subtle depth.
        Canvas(modifier = Modifier.fillMaxSize()) {
            val glowCenter = when (stage.slideIndex) {
                2 -> Offset(size.width * 0.50f, size.height * 0.34f)
                3 -> Offset(size.width * 0.50f, size.height * 0.42f)
                else -> Offset(
                    size.width * if (stage.slideIndex % 2 == 0) 0.54f else 0.46f,
                    size.height * 0.28f,
                )
            }
            val glowAlpha = when (filmLook) {
                RecapFilmLook.EDITORIAL_MONO -> 0.22f
                RecapFilmLook.NOIR_SPOTLIGHT -> 0.30f
                else -> 0.38f
            }
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(
                        colors.ambientGlow.copy(alpha = glowAlpha),
                        colors.dominantTint.copy(alpha = glowAlpha * 0.45f),
                        Color.Transparent,
                    ),
                    center = glowCenter,
                    radius = size.maxDimension * 0.72f,
                ),
            )
        }

        // Real full-bleed album or artist artwork layer.
        val url = stage.artworkUrl
        if (!url.isNullOrBlank()) {
            if (stage.crispArtwork) {
                AsyncImage(
                    model = url.artworkAt(HEADER_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    colorFilter = saturationFilter,
                    modifier = kenBurnsModifier,
                )
            } else {
                val blurred = rememberFullArtworkBlurImage(
                    imageUrl = url,
                    artPx = CARD_ART_PX,
                    prepare = true,
                )
                val targetAlpha = when (filmLook) {
                    RecapFilmLook.VELVET_BLOOM -> 0.78f
                    RecapFilmLook.DARKROOM_WARM -> 0.70f
                    RecapFilmLook.MIDNIGHT_TINT -> 0.68f
                    RecapFilmLook.NOIR_SPOTLIGHT -> 0.56f
                    RecapFilmLook.EDITORIAL_MONO -> 0.54f
                }
                val artworkAlphaSpec: FiniteAnimationSpec<Float> = if (shouldAnimate) {
                    tween<Float>(durationMillis = 360, easing = FastOutSlowInEasing)
                } else {
                    snap<Float>()
                }
                val artworkAlpha by animateFloatAsState(
                    targetValue = if (blurred != null) targetAlpha else 0f,
                    animationSpec = artworkAlphaSpec,
                    label = "blurredArtworkAlpha",
                )
                blurred?.let { bitmap ->
                    val painter = remember(bitmap) { BitmapPainter(bitmap) }
                    Image(
                        painter = painter,
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        colorFilter = saturationFilter,
                        modifier = kenBurnsModifier.graphicsLayer { alpha = artworkAlpha },
                    )
                }
            }
        }

        // Film-look color wash + deep darkroom vignette for crisp editorial contrast.
        Canvas(modifier = Modifier.fillMaxSize()) {
            val vignette = filmLook.vignetteStrength
            val wash = if (stage.crispArtwork) filmLook.washAlpha * 0.55f else filmLook.washAlpha

            drawRect(
                brush = Brush.verticalGradient(
                    0.0f to colors.dominantTint.copy(alpha = wash * 0.70f),
                    0.45f to colors.dominantTint.copy(alpha = wash * 0.32f),
                    1.0f to colors.backdropFloor.copy(alpha = (0.35f + wash * 0.55f).coerceAtMost(0.75f)),
                ),
            )

            if (stage.crispArtwork) {
                // Editorial portrait fade: keep the artist visible above, dissolve cleanly to OLED black below.
                drawRect(
                    brush = Brush.verticalGradient(
                        0.0f to colors.backdropFloor.copy(alpha = 0.58f),
                        0.22f to colors.backdropFloor.copy(alpha = 0.14f),
                        0.50f to colors.backdropFloor.copy(alpha = 0.24f),
                        0.74f to colors.backdropFloor.copy(alpha = 0.84f),
                        1.0f to colors.backdropFloor.copy(alpha = 0.97f),
                    ),
                )
            } else {
                drawRect(
                    brush = Brush.verticalGradient(
                        0.0f to colors.backdropFloor.copy(alpha = 0.64f * vignette),
                        0.32f to colors.backdropFloor.copy(alpha = 0.28f * vignette),
                        0.68f to colors.backdropFloor.copy(alpha = 0.52f * vignette),
                        1.0f to colors.backdropFloor.copy(alpha = (0.86f * vignette).coerceAtLeast(0.72f)),
                    ),
                )
            }

            // Soft edge vignette framing the 9:16 cinema canvas.
            drawRect(
                brush = Brush.radialGradient(
                    0.0f to Color.Transparent,
                    0.58f to Color.Transparent,
                    1.0f to colors.backdropFloor.copy(alpha = 0.56f * vignette),
                    center = Offset(size.width * 0.5f, size.height * 0.44f),
                    radius = size.maxDimension * 0.72f,
                ),
            )
        }
    }
}

/** Formats large integers with locale grouping (e.g. 14,280). */
internal fun formatCompactNumber(value: Long): String =
    String.format(Locale.getDefault(), "%,d", value)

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
