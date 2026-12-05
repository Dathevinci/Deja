package com.music.bitchord.ui.screens.recap

import android.graphics.Paint as AndroidPaint
import android.graphics.Typeface
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.res.ResourcesCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.music.bitchord.R
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.ROW_ART_PX
import com.music.bitchord.data.model.Song
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.PeakChapterTheme
import com.music.bitchord.data.recap.PeakFieldKind
import com.music.bitchord.data.recap.PeakTokens
import com.music.bitchord.data.recap.RecapArtistStat
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapMonthStat
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.icons.BitChordIcons
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import java.util.Locale
import java.util.Random
import kotlin.math.roundToLong

internal const val RECAP_SLIDE_COUNT = 8

/** Exact per-slide auto-advance duration matching the 8-chapter storyboard. */
internal fun slideDurationMs(slideIndex: Int): Long = when (slideIndex) {
    0 -> 3_500L
    1 -> 6_800L
    2 -> 5_000L
    3 -> 6_000L
    4 -> 5_500L
    5 -> 7_000L
    6 -> 5_500L
    else -> 6_000L
}

/** Dispatches one of the 8 "That's peak" chapters following T0,T0,T1,T1,T2,T2,T1,T0. */
@Composable
internal fun PeakStorySlideContent(
    slideIndex: Int,
    recap: RecapData,
    isActive: Boolean,
    paused: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    activePreviewSongId: String?,
    onPreviewSong: (Song) -> Unit,
    modifier: Modifier = Modifier,
) {
    val theme = recap.visualStyle.themeForSlide(slideIndex)
    val colors = remember(theme) { theme.toPeakColors() }

    when (slideIndex) {
        0 -> PeakIntroTeaserSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
        1 -> PeakMinutesCountUpSlide(
            recap = recap,
            colors = colors,
            isActive = isActive,
            paused = paused,
            modifier = modifier,
        )
        2 -> PeakGenresOrStatsSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
        3 -> PeakTopSongSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
        4 -> PeakTopSongsTrackListSlide(
            recap = recap,
            colors = colors,
            isActive = isActive,
            previewAvailable = previewAvailable,
            isPreviewMuted = isPreviewMuted,
            activePreviewSongId = activePreviewSongId,
            onPreviewSong = onPreviewSong,
            modifier = modifier,
        )
        5 -> PeakArtistTradingCardSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
        6 -> PeakPersonaPortalSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
        else -> PeakShareFinaleSlide(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
    }
}

// ── Slide 0: Intro Teaser (T0, arcs, 3.5s) ──────────────────────────────────

@Composable
private fun PeakIntroTeaserSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val eyebrowAlpha = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s0_eye")
    val titleAlpha = rememberEnterProgress(isActive, delayMs = 100, durationMs = 650, key = "s0_title")
    val bodyAlpha = rememberEnterProgress(isActive, delayMs = 800, durationMs = 770, key = "s0_body")

    Box(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = recap.year.toString(),
                style = PeakType.displayLight(size = 16.sp, lineHeight = 20.sp).copy(
                    fontFeatureSettings = "tnum",
                ),
                color = colors.key,
                textAlign = TextAlign.Center,
                modifier = Modifier.peakRise(eyebrowAlpha, 28.dp),
            )

            Spacer(Modifier.height(14.dp))

            Text(
                text = stringResource(R.string.peak_brand_headline),
                style = PeakType.displayWide(size = 44.sp, lineHeight = 50.sp),
                color = colors.key,
                textAlign = TextAlign.Center,
                maxLines = 2,
                modifier = Modifier.peakRise(titleAlpha, 48.dp),
            )

            Spacer(Modifier.height(22.dp))

            val subtitle = if (recap.isStarterEdition) {
                stringResource(R.string.peak_intro_starter, recap.year)
            } else {
                stringResource(R.string.peak_intro_for_name, recap.listenerName.trim())
            }
            Text(
                text = subtitle,
                style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
                color = colors.key,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.graphicsLayer { alpha = bodyAlpha },
            )
        }

        // Gesture hint uses white-muted chrome strictly at the bottom edge.
        Text(
            text = stringResource(R.string.peak_tap_to_begin),
            style = PeakType.body(size = 13.5.sp, lineHeight = 16.sp),
            color = colors.whiteMuted,
            textAlign = TextAlign.Center,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = 26.dp)
                .graphicsLayer { alpha = bodyAlpha },
        )
    }
}

// ── Slide 1: Minutes CountUp (T0, blobs, 6.8s) ──────────────────────────────

private data class CountStage(
    val atMs: Long,
    val from: Long,
    val to: Long,
    val durMs: Long,
    val easing: CubicBezierEasing,
)

private data class CountTier(
    val atMs: Long,
    val labelRes: Int,
    val colorArgb: Long,
    val glowArgb: Long,
)

private val StageEaseMid = CubicBezierEasing(0.40f, 0.0f, 0.20f, 1.0f)
private val StageEaseLate = CubicBezierEasing(0.30f, 0.0f, 0.46f, 1.0f)
private val StageEaseFinal = CubicBezierEasing(0.30f, 0.0f, 0.40f, 1.0f)

private fun buildMinutesSchedule(totalMinutes: Long): Pair<List<CountStage>, List<CountTier>> {
    val tier1 = PeakTokens.TIER_1_ARGB
    val tier2 = PeakTokens.TIER_2_ARGB
    val tier3 = PeakTokens.TIER_3_LILAC_ARGB
    val tier4 = PeakTokens.TIER_4_LIME_ARGB
    val glow1 = 0x55ABFAF2L
    val glow2 = 0x554FC9C3L
    val glow3 = PeakChapterTheme.LILAC.heroGlowArgb
    val glow4 = PeakChapterTheme.LIME.heroGlowArgb

    return when {
        totalMinutes >= 10_000L -> {
            listOf(
                CountStage(0L, 0L, 500L, 1_690L, StageEaseMid),
                CountStage(2_000L, 500L, 2_000L, 700L, StageEaseMid),
                CountStage(3_000L, 2_000L, 10_000L, 680L, StageEaseLate),
                CountStage(4_000L, 10_000L, totalMinutes, 2_000L, StageEaseFinal),
            ) to listOf(
                CountTier(0L, R.string.peak_tier_solid, tier1, glow1),
                CountTier(1_000L, R.string.peak_tier_well_done, tier2, glow2),
                CountTier(2_000L, R.string.peak_tier_superb, tier3, glow3),
                CountTier(3_000L, R.string.peak_tier_outstanding, tier4, glow4),
            )
        }
        totalMinutes >= 2_000L -> {
            val finishOutstanding = totalMinutes >= 5_000L
            listOf(
                CountStage(0L, 0L, 500L, 1_300L, StageEaseMid),
                CountStage(1_550L, 500L, 2_000L, 900L, StageEaseMid),
                CountStage(2_750L, 2_000L, totalMinutes, 1_850L, StageEaseFinal),
            ) to buildList {
                add(CountTier(0L, R.string.peak_tier_solid, tier1, glow1))
                add(CountTier(900L, R.string.peak_tier_well_done, tier2, glow2))
                add(CountTier(1_550L, R.string.peak_tier_superb, tier3, glow3))
                if (finishOutstanding) {
                    add(CountTier(3_200L, R.string.peak_tier_outstanding, tier4, glow4))
                }
            }
        }
        totalMinutes >= 500L -> {
            listOf(
                CountStage(0L, 0L, 500L, 1_350L, StageEaseMid),
                CountStage(1_700L, 500L, totalMinutes, 1_550L, StageEaseFinal),
            ) to listOf(
                CountTier(0L, R.string.peak_tier_solid, tier1, glow1),
                CountTier(900L, R.string.peak_tier_well_done, tier2, glow2),
                CountTier(1_700L, R.string.peak_tier_superb, tier3, glow3),
            )
        }
        else -> {
            val highUnder500 = totalMinutes >= 180L
            listOf(
                CountStage(0L, 0L, totalMinutes.coerceAtLeast(0L), 1_950L, PeakEaseCount),
            ) to buildList {
                add(CountTier(0L, R.string.peak_tier_solid, tier1, glow1))
                if (highUnder500) {
                    add(CountTier(1_050L, R.string.peak_tier_well_done, tier2, glow2))
                }
            }
        }
    }
}

@Composable
private fun PeakMinutesCountUpSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    paused: Boolean,
    modifier: Modifier = Modifier,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val totalMinutes = recap.totalMinutes.coerceAtLeast(0L)
    val (stages, tiers) = remember(totalMinutes) { buildMinutesSchedule(totalMinutes) }
    val endMs = remember(stages) { stages.maxOfOrNull { it.atMs + it.durMs } ?: 1_950L }

    var displayValue by remember(totalMinutes, reduceAnimation) {
        mutableLongStateOf(if (reduceAnimation) totalMinutes else 0L)
    }
    var activeTierIndex by remember(totalMinutes, reduceAnimation) {
        mutableIntStateOf(if (reduceAnimation) tiers.lastIndex.coerceAtLeast(0) else 0)
    }
    var bloomActive by remember(totalMinutes) { mutableStateOf(false) }
    var elapsedMs by remember(totalMinutes, isActive) { mutableLongStateOf(0L) }

    LaunchedEffect(isActive, totalMinutes, reduceAnimation) {
        if (!isActive) return@LaunchedEffect
        if (reduceAnimation || totalMinutes <= 0L) {
            displayValue = totalMinutes
            activeTierIndex = tiers.lastIndex.coerceAtLeast(0)
            bloomActive = totalMinutes > 0L
            return@LaunchedEffect
        }
        elapsedMs = 0L
        displayValue = 0L
        activeTierIndex = 0
        bloomActive = false
    }

    LaunchedEffect(isActive, paused, totalMinutes, reduceAnimation) {
        if (!isActive || paused || reduceAnimation || totalMinutes <= 0L) return@LaunchedEffect
        var lastTick = System.nanoTime()
        while (coroutineContext.isActive && elapsedMs < endMs + 2_600L) {
            delay(16L)
            val now = System.nanoTime()
            val dtMs = ((now - lastTick) / 1_000_000L).coerceIn(0L, 120L)
            lastTick = now
            elapsedMs += dtMs

            var currentVal = 0L
            for (stage in stages) {
                if (elapsedMs < stage.atMs) break
                val rawT = ((elapsedMs - stage.atMs).toFloat() / stage.durMs.coerceAtLeast(1L).toFloat())
                    .coerceIn(0f, 1f)
                val eased = stage.easing.transform(rawT)
                currentVal = (stage.from + (stage.to - stage.from) * eased).roundToLong()
            }
            displayValue = if (elapsedMs >= endMs) totalMinutes else currentVal

            var tierIx = 0
            for (k in tiers.indices) {
                if (elapsedMs >= tiers[k].atMs) tierIx = k
            }
            activeTierIndex = tierIx

            bloomActive = elapsedMs in (endMs + 450L)..(endMs + 2_350L)
        }
        displayValue = totalMinutes
        activeTierIndex = tiers.lastIndex.coerceAtLeast(0)
    }

    val tier = tiers.getOrElse(activeTierIndex) { tiers.first() }
    val tierColor by animateColorAsState(
        targetValue = if (recap.isStarterEdition || totalMinutes <= 0L) colors.key else Color(tier.colorArgb),
        animationSpec = tween<Color>(durationMillis = 280, easing = PeakEaseOut),
        label = "minutesTierColor",
    )
    val bloomRadius by animateFloatAsState(
        targetValue = if (bloomActive) 38f else 0f,
        animationSpec = tween<Float>(durationMillis = if (bloomActive) 1_100 else 1_800, easing = PeakEaseOut),
        label = "minutesBloomRadius",
    )
    val labelScale = remember { Animatable(1f) }
    LaunchedEffect(activeTierIndex, reduceAnimation) {
        if (!reduceAnimation && activeTierIndex > 0) {
            labelScale.snapTo(0.73f)
            labelScale.animateTo(1f, tween<Float>(durationMillis = 300, easing = PeakEaseOut))
        }
    }

    val bodyAlpha = rememberEnterProgress(isActive, delayMs = 800, durationMs = 770, key = "s1_body")

    Box(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        if (recap.isStarterEdition || totalMinutes <= 0L) {
            Column(
                modifier = Modifier
                    .align(Alignment.Center)
                    .fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = stringResource(R.string.peak_starter_time_headline),
                    style = PeakType.displayWide(size = 30.sp, lineHeight = 36.sp),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(14.dp))
                Text(
                    text = stringResource(R.string.peak_starter_time_body, recap.year),
                    style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                )
            }
        } else {
            val formatted = formatCompactNumber(displayValue)
            val heroSizeSp = when {
                formatted.length >= 7 -> 58.sp
                formatted.length == 6 -> 68.sp
                formatted.length == 5 -> 76.sp
                else -> 82.sp
            }
            val lineHeightSp = (heroSizeSp.value + 6f).sp

            Column(
                modifier = Modifier
                    .align(Alignment.Center)
                    .fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = stringResource(tier.labelRes),
                    style = PeakType.displayLight(size = 18.sp, lineHeight = 22.sp),
                    color = tierColor,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.graphicsLayer {
                        scaleX = labelScale.value
                        scaleY = labelScale.value
                    },
                )

                Spacer(Modifier.height(8.dp))

                Text(
                    text = formatted,
                    style = PeakType.displayNumeral(size = heroSizeSp, lineHeight = lineHeightSp).copy(
                        shadow = if (bloomRadius > 0.5f) {
                            Shadow(
                                color = Color(tier.glowArgb),
                                offset = Offset.Zero,
                                blurRadius = bloomRadius,
                            )
                        } else {
                            null
                        },
                    ),
                    color = tierColor,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    softWrap = false,
                )

                Spacer(Modifier.height(4.dp))

                Text(
                    text = stringResource(R.string.peak_minutes_listened),
                    style = PeakType.displayWide(size = 20.sp, lineHeight = 26.sp),
                    color = tierColor,
                    textAlign = TextAlign.Center,
                )

                Spacer(Modifier.height(26.dp))

                val hoursLabel = if (recap.totalHours >= 1L) {
                    val hrUnit = if (recap.totalHours == 1L) "hour" else "hours"
                    "${formatCompactNumber(recap.totalHours)} $hrUnit"
                } else {
                    "${formatCompactNumber(totalMinutes)} min"
                }
                val summaryAnnotated = buildAnnotatedString {
                    append("That's ")
                    withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                        append(hoursLabel)
                    }
                    if (recap.distinctSongs > 0) {
                        append(" across ")
                        withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                            append("${formatCompactNumber(recap.distinctSongs.toLong())} songs")
                        }
                    }
                    if (recap.distinctArtists > 0) {
                        append(if (recap.distinctSongs > 0) " and " else " across ")
                        withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                            append("${formatCompactNumber(recap.distinctArtists.toLong())} artists")
                        }
                    }
                    append(".")
                }
                Text(
                    text = summaryAnnotated,
                    style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
                    color = tierColor,
                    textAlign = TextAlign.Center,
                    modifier = Modifier
                        .widthIn(max = 316.dp)
                        .graphicsLayer { alpha = bodyAlpha },
                )
            }

            // Quiet source label (chrome muted 11sp).
            Text(
                text = recap.sourceLabel,
                style = PeakType.body(size = 11.sp, lineHeight = 14.sp),
                color = colors.whiteMuted,
                textAlign = TextAlign.Center,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 24.dp)
                    .graphicsLayer { alpha = bodyAlpha },
            )
        }
    }
}

// ── Slide 2: Rhythm & Genres (T1, rings/fan, 5.0s) ──────────────────────────

@Composable
private fun PeakGenresOrStatsSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val genres = recap.topGenres.take(5)
    if (genres.size >= 3) {
        PeakTopGenresRankList(recap = recap, genres = genres, colors = colors, isActive = isActive, modifier = modifier)
    } else {
        PeakStatGridFallback(recap = recap, colors = colors, isActive = isActive, modifier = modifier)
    }
}

@Composable
private fun PeakTopGenresRankList(
    recap: RecapData,
    genres: List<String>,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    var activeIndex by remember(genres) { mutableIntStateOf(0) }
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val headerProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s2_g_hdr")
    val bodyProgress = rememberEnterProgress(isActive, delayMs = 800, durationMs = 770, key = "s2_g_body")

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.55f))

        Text(
            text = stringResource(R.string.peak_top_genres_title),
            style = PeakType.displayWide(size = 24.sp, lineHeight = 29.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.peakRise(headerProgress, 36.dp),
        )

        Spacer(Modifier.height(26.dp))

        Column(modifier = Modifier.fillMaxWidth()) {
            genres.forEachIndexed { index, genreName ->
                val isSelected = index == activeIndex
                val rowProgress = rememberEnterProgress(
                    isActive = isActive,
                    delayMs = 100 + index * 100,
                    durationMs = 650,
                    key = "s2_g_$index",
                )
                // Active row uses #FFFFFF per the RankList rule (the one non-chrome white exception).
                val topBorderColor = if (isSelected || index - 1 == activeIndex) colors.white else colors.key
                val rowInk = if (isSelected) colors.white else colors.key

                HorizontalDivider(thickness = 1.dp, color = topBorderColor)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(if (isSelected) 92.dp else 66.dp)
                        .clickable { activeIndex = index }
                        .padding(horizontal = 4.dp, vertical = 12.dp)
                        .peakRise(rowProgress, 24.dp),
                    verticalAlignment = if (isSelected) Alignment.Top else Alignment.CenterVertically,
                ) {
                    Text(
                        text = (index + 1).toString(),
                        style = PeakType.body(size = 22.sp, lineHeight = 28.sp).copy(
                            fontFeatureSettings = "tnum",
                        ),
                        color = rowInk,
                        modifier = Modifier.width(34.dp),
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = genreName,
                            style = PeakType.displayWide(size = 24.sp, lineHeight = 30.sp),
                            color = rowInk,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (isSelected) {
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = stringResource(R.string.peak_genre_active_hint),
                                style = PeakType.body(size = 13.5.sp, lineHeight = 16.sp),
                                color = colors.white,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                    Spacer(Modifier.width(10.dp))
                    if (isSelected) {
                        PeakEqualizerBars(
                            active = isActive && !reduceAnimation,
                            color = colors.white,
                            compact = false,
                        )
                    } else {
                        Icon(
                            imageVector = BitChordIcons.Play,
                            contentDescription = null,
                            tint = colors.key,
                            modifier = Modifier.size(14.dp),
                        )
                    }
                }
            }
            HorizontalDivider(
                thickness = 1.dp,
                color = if (activeIndex == genres.lastIndex) colors.white else colors.key,
            )
        }

        Spacer(Modifier.height(24.dp))

        val rhythmText = if (recap.timeOfDayVibe.peakHour != null) {
            buildAnnotatedString {
                append("Most listening peaked around ")
                withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                    append(recap.timeOfDayVibe.hourLabel)
                }
                append(".")
            }
        } else {
            buildAnnotatedString {
                append("Spanning ")
                withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                    append("${formatCompactNumber(recap.distinctArtists.toLong())} artists")
                }
                append(" across ${recap.year}.")
            }
        }
        Text(
            text = rhythmText,
            style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.graphicsLayer { alpha = bodyProgress },
        )

        Spacer(Modifier.weight(0.75f))
    }
}

@Composable
private fun PeakStatGridFallback(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val headerProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s2_s_hdr")
    val gridProgress = rememberEnterProgress(isActive, delayMs = 200, durationMs = 650, key = "s2_s_grid")
    val barProgress = rememberEnterProgress(isActive, delayMs = 450, durationMs = 800, key = "s2_s_bar")

    val sentence = if (recap.totalPlays > 0 || recap.distinctArtists > 0) {
        buildAnnotatedString {
            withStyle(SpanStyle(fontWeight = FontWeight.W400, letterSpacing = 0.8.sp)) {
                append("You played ")
            }
            withStyle(SpanStyle(fontWeight = FontWeight.W800, letterSpacing = (-0.2).sp)) {
                append("${formatCompactNumber(recap.totalPlays.toLong())} times")
            }
            withStyle(SpanStyle(fontWeight = FontWeight.W400, letterSpacing = 0.8.sp)) {
                append(" across ")
            }
            withStyle(SpanStyle(fontWeight = FontWeight.W800, letterSpacing = (-0.2).sp)) {
                append("${formatCompactNumber(recap.distinctArtists.toLong())} artists")
            }
        }
    } else {
        buildAnnotatedString {
            append(stringResource(R.string.peak_starter_time_headline))
        }
    }

    val cell1Label = stringResource(R.string.peak_stat_hours_label)
    val cell1Val = if (recap.totalHours >= 1L) {
        "${formatCompactNumber(recap.totalHours)} hrs"
    } else {
        "${formatCompactNumber(recap.totalMinutes)} min"
    }
    val cell2Label = stringResource(R.string.peak_stat_peak_window_label)
    val cell2Val = if (recap.timeOfDayVibe.peakHour != null) {
        recap.timeOfDayVibe.hourLabel
    } else {
        recap.timeOfDayVibe.title
    }
    val cell3Label = if (recap.peakMonthLabel != null) {
        stringResource(R.string.peak_stat_peak_month_label)
    } else {
        stringResource(R.string.peak_stat_liked_label)
    }
    val cell3Val = recap.peakMonthLabel ?: formatCompactNumber(recap.likedCount.toLong())
    val cell4Label = if (recap.longestStreakDays > 1) {
        stringResource(R.string.peak_stat_streak_label)
    } else {
        stringResource(R.string.peak_stat_albums_label)
    }
    val cell4Val = if (recap.longestStreakDays > 1) {
        stringResource(R.string.peak_stat_days_unit, recap.longestStreakDays)
    } else {
        formatCompactNumber(recap.distinctAlbums.toLong())
    }

    val hasMonthly = remember(recap.monthlyStats) {
        recap.monthlyStats.any { it.minutes > 0L || it.plays > 0 }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.75f))

        Text(
            text = sentence,
            style = PeakType.displayLight(size = 21.sp, lineHeight = 28.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.peakRise(headerProgress, 40.dp),
        )

        Spacer(Modifier.height(40.dp))

        // Unboxed 2x2 StatGrid (label over value, zero boxes or strokes).
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .peakRise(gridProgress, 32.dp),
            verticalArrangement = Arrangement.spacedBy(26.dp),
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                StatGridCell(label = cell1Label, value = cell1Val, keyColor = colors.key, modifier = Modifier.weight(1f))
                StatGridCell(label = cell2Label, value = cell2Val, keyColor = colors.key, modifier = Modifier.weight(1f))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                StatGridCell(label = cell3Label, value = cell3Val, keyColor = colors.key, modifier = Modifier.weight(1f))
                StatGridCell(label = cell4Label, value = cell4Val, keyColor = colors.key, modifier = Modifier.weight(1f))
            }
        }

        if (hasMonthly) {
            Spacer(Modifier.height(38.dp))
            MonthlyHairlineStrip(
                months = recap.monthlyStats,
                keyColor = colors.key,
                progress = barProgress,
                modifier = Modifier.fillMaxWidth(),
            )
        }

        Spacer(Modifier.weight(0.95f))
    }
}

@Composable
private fun StatGridCell(
    label: String,
    value: String,
    keyColor: Color,
    modifier: Modifier = Modifier,
) {
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = label,
            style = PeakType.body(size = 15.sp, lineHeight = 19.sp),
            color = keyColor.copy(alpha = 0.80f),
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Spacer(Modifier.height(5.dp))
        Text(
            text = value,
            style = PeakType.displayWide(size = 16.sp, lineHeight = 20.sp).copy(
                fontFeatureSettings = "tnum",
            ),
            color = keyColor,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun MonthlyHairlineStrip(
    months: List<RecapMonthStat>,
    keyColor: Color,
    progress: Float,
    modifier: Modifier = Modifier,
) {
    val maxWeight = remember(months) {
        months.maxOfOrNull { if (it.minutes > 0L) it.minutes.toFloat() else it.plays.toFloat() }
            ?.coerceAtLeast(1f)
            ?: 1f
    }

    Column(modifier = modifier) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom,
        ) {
            months.take(12).forEach { stat ->
                val raw = if (stat.minutes > 0L) stat.minutes.toFloat() else stat.plays.toFloat()
                val isPeak = raw > 0f && raw >= maxWeight * 0.99f
                val target = if (raw <= 0f) 0.06f else (0.14f + 0.86f * (raw / maxWeight)).coerceIn(0.14f, 1f)
                val heightFrac = (target * progress).coerceIn(0.05f, 1f)
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                    contentAlignment = Alignment.BottomCenter,
                ) {
                    Box(
                        modifier = Modifier
                            .width(if (isPeak) 4.dp else 2.5.dp)
                            .fillMaxHeight(heightFrac)
                            .background(
                                when {
                                    isPeak -> keyColor
                                    raw > 0f -> keyColor.copy(alpha = 0.48f)
                                    else -> keyColor.copy(alpha = 0.16f)
                                },
                            ),
                    )
                }
            }
        }
        HorizontalDivider(thickness = 1.dp, color = keyColor.copy(alpha = 0.45f))
        Spacer(Modifier.height(6.dp))
        Row(modifier = Modifier.fillMaxWidth()) {
            months.take(12).forEach { stat ->
                val raw = if (stat.minutes > 0L) stat.minutes.toFloat() else stat.plays.toFloat()
                val isPeak = raw > 0f && raw >= maxWeight * 0.99f
                Text(
                    text = stat.shortLabel.take(1).uppercase(Locale.ROOT),
                    style = PeakType.body(
                        size = 10.sp,
                        lineHeight = 12.sp,
                        weight = if (isPeak) FontWeight.W800 else FontWeight.W400,
                    ),
                    color = if (isPeak) keyColor else keyColor.copy(alpha = 0.50f),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

// ── Slide 3: #1 Song SongCard (T1, corner glows, 6.0s) ──────────────────────

@Composable
private fun PeakTopSongSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val coverProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s3_cover")
    val metaProgress = rememberEnterProgress(isActive, delayMs = 180, durationMs = 650, key = "s3_meta")
    val bodyProgress = rememberEnterProgress(isActive, delayMs = 800, durationMs = 770, key = "s3_body")

    val topSong = recap.topSong ?: recap.topSongs.firstOrNull()
    val artworkUrl = topSong?.song?.thumbnailUrl ?: recap.heroArtworkUrls.firstOrNull()
    val trackTitle = topSong?.song?.title?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.peak_starter_song_title)
    val trackArtist = topSong?.song?.artist?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.peak_starter_song_sub, recap.year)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.65f))

        // Sharp 0dp-radius square hero cover (84% width, zero border, zero shadow, zero grain).
        Box(
            modifier = Modifier
                .graphicsLayer {
                    val s = 0.80f + 0.20f * coverProgress
                    scaleX = s
                    scaleY = s
                    alpha = coverProgress
                }
                .widthIn(max = 338.dp)
                .fillMaxWidth(0.84f)
                .aspectRatio(1f)
                .clip(RectangleShape)
                .background(colors.surface),
            contentAlignment = Alignment.Center,
        ) {
            if (!artworkUrl.isNullOrBlank()) {
                AsyncImage(
                    model = artworkUrl.artworkAt(HEADER_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                Text(
                    text = trackTitle.take(1).uppercase(Locale.ROOT),
                    style = PeakType.displayWide(size = 64.sp, lineHeight = 68.sp),
                    color = colors.key.copy(alpha = 0.30f),
                )
            }
        }

        Spacer(Modifier.height(30.dp))

        Text(
            text = stringResource(R.string.peak_top_song_eyebrow),
            style = PeakType.displayLight(size = 16.sp, lineHeight = 20.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.peakRise(metaProgress, 28.dp),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = trackTitle,
            style = PeakType.displayWide(size = 22.sp, lineHeight = 27.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
                .fillMaxWidth(0.92f)
                .peakRise(metaProgress, 36.dp),
        )

        Spacer(Modifier.height(8.dp))

        Text(
            text = trackArtist,
            style = PeakType.body(size = 17.sp, lineHeight = 22.sp, weight = FontWeight.W700),
            color = colors.key,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.peakRise(metaProgress, 24.dp),
        )

        Spacer(Modifier.height(20.dp))

        if (topSong != null) {
            val statsLine = when {
                topSong.plays > 0 && topSong.minutes > 0L -> buildAnnotatedString {
                    append("You played it ")
                    withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                        append(if (topSong.plays == 1) "1 time" else "${formatCompactNumber(topSong.plays.toLong())} times")
                    }
                    append(" · ")
                    withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                        append("${formatCompactNumber(topSong.minutes)} min")
                    }
                    append(".")
                }
                topSong.plays > 0 -> buildAnnotatedString {
                    append("You played it ")
                    withStyle(SpanStyle(fontWeight = FontWeight.W800)) {
                        append(if (topSong.plays == 1) "1 time" else "${formatCompactNumber(topSong.plays.toLong())} times")
                    }
                    append(".")
                }
                topSong.fromYouTubeRecap -> buildAnnotatedString {
                    append(stringResource(R.string.peak_yt_recap_pick))
                }
                else -> buildAnnotatedString {}
            }
            if (statsLine.isNotEmpty()) {
                Text(
                    text = statsLine,
                    style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.graphicsLayer { alpha = bodyProgress },
                )
            }
        }

        Spacer(Modifier.weight(0.85f))
    }
}

// ── Slide 4: Top 5 Songs Stepped TrackList (T2, fan/rings, 5.5s) ────────────

@Composable
private fun PeakTopSongsTrackListSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    activePreviewSongId: String?,
    onPreviewSong: (Song) -> Unit,
    modifier: Modifier = Modifier,
) {
    val headerProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s4_hdr")
    val songs = recap.topSongs.take(5)
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()

    // Flush-stacked squares shrinking 100% -> 90% -> 80% -> 70% -> 60% with ZERO gaps.
    val stepScales = remember { listOf(1.00f, 0.90f, 0.80f, 0.70f, 0.60f) }

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        // Fit all 5 flush squares cleanly inside viewport height (sum of ratios = 4.0).
        val availableForList = (maxHeight - 132.dp).coerceAtLeast(240.dp)
        val baseThumb = (availableForList / 4.0f).coerceIn(66.dp, 114.dp)

        Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Spacer(Modifier.height(14.dp))

            Text(
                text = stringResource(R.string.peak_top_songs_title),
                style = PeakType.displayWide(size = 20.sp, lineHeight = 24.sp),
                color = colors.key,
                textAlign = TextAlign.Center,
                modifier = Modifier.peakRise(headerProgress, 32.dp),
            )

            Spacer(Modifier.weight(0.35f))

            if (songs.isEmpty()) {
                Text(
                    text = stringResource(R.string.peak_top_songs_empty),
                    style = PeakType.body(size = 16.sp, lineHeight = 22.sp),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                )
            } else {
                Column(modifier = Modifier.fillMaxWidth()) {
                    songs.forEachIndexed { index, stat ->
                        val ratio = stepScales.getOrElse(index) { 0.60f }
                        val thumbSize = baseThumb * ratio
                        val rowProgress = rememberEnterProgress(
                            isActive = isActive,
                            delayMs = 100 + index * 100,
                            durationMs = 650,
                            key = "s4_row_$index",
                        )
                        val isPlayingRow = previewAvailable &&
                            !isPreviewMuted &&
                            activePreviewSongId == stat.song.videoId

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(thumbSize)
                                .clickable(enabled = stat.song.videoId.isNotBlank()) {
                                    onPreviewSong(stat.song)
                                }
                                .peakRise(rowProgress, 24.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = (index + 1).toString(),
                                style = PeakType.body(size = 18.sp, lineHeight = 22.sp).copy(
                                    fontFeatureSettings = "tnum",
                                ),
                                color = colors.key,
                                modifier = Modifier.width(26.dp),
                            )

                            // Sharp 0dp-radius cover, zero border, zero gap to adjacent row.
                            Box(
                                modifier = Modifier
                                    .size(thumbSize)
                                    .clip(RectangleShape)
                                    .background(colors.surface),
                                contentAlignment = Alignment.Center,
                            ) {
                                val thumbUrl = stat.song.thumbnailUrl
                                if (!thumbUrl.isNullOrBlank()) {
                                    AsyncImage(
                                        model = thumbUrl.artworkAt(CARD_ART_PX),
                                        contentDescription = null,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.fillMaxSize(),
                                    )
                                } else {
                                    Text(
                                        text = stat.song.title.take(1).uppercase(Locale.ROOT),
                                        style = PeakType.displayWide(size = 20.sp, lineHeight = 22.sp),
                                        color = colors.key.copy(alpha = 0.4f),
                                    )
                                }
                            }

                            Spacer(Modifier.width(14.dp))

                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = stat.song.title,
                                    style = PeakType.displayWide(size = 16.sp, lineHeight = 20.sp),
                                    color = colors.key,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Spacer(Modifier.height(2.dp))
                                Text(
                                    text = stat.song.artist,
                                    style = PeakType.body(size = 14.5.sp, lineHeight = 18.sp),
                                    color = colors.key.copy(alpha = 0.82f),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }

                            if (isPlayingRow) {
                                Spacer(Modifier.width(8.dp))
                                PeakEqualizerBars(
                                    active = isActive && !reduceAnimation,
                                    color = colors.key,
                                    compact = true,
                                )
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.weight(0.55f))

            if (songs.isNotEmpty() && previewAvailable) {
                Text(
                    text = stringResource(R.string.peak_tap_row_preview),
                    style = PeakType.body(size = 13.sp, lineHeight = 16.sp),
                    color = colors.whiteMuted,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(bottom = 18.dp),
                )
            }
        }
    }
}

// ── Slide 5: #1 Artist Collectible TradingCard (T2, corner glows, 7.0s) ─────

@Composable
private fun PeakArtistTradingCardSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val artists = recap.topArtists.take(5)
    var selectedIdx by remember(artists) { mutableIntStateOf(0) }
    var flipped by remember(selectedIdx) { mutableStateOf(false) }

    val enterProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s5_card")
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()

    val flipAngle by animateFloatAsState(
        targetValue = if (flipped) 180f else 0f,
        animationSpec = tween<Float>(
            durationMillis = if (reduceAnimation) 1 else 320,
            easing = PeakEaseFlip,
        ),
        label = "tradingCardFlip",
    )

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.35f))

        Text(
            text = stringResource(R.string.peak_card_eyebrow),
            style = PeakType.displayLight(size = 15.sp, lineHeight = 19.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.peakRise(enterProgress, 24.dp),
        )

        Spacer(Modifier.height(14.dp))

        val currentArtist = artists.getOrNull(selectedIdx)
        if (currentArtist == null) {
            Box(
                modifier = Modifier
                    .widthIn(max = 310.dp)
                    .fillMaxWidth(0.82f)
                    .aspectRatio(325f / 455f)
                    .clip(RoundedCornerShape(topStart = 96.dp, topEnd = 12.dp, bottomEnd = 12.dp, bottomStart = 12.dp))
                    .background(Color(PeakTokens.CARD_LOCKED_ARGB)),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    modifier = Modifier.padding(28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = stringResource(R.string.peak_card_starter_title),
                        style = PeakType.displayWide(size = 20.sp, lineHeight = 24.sp),
                        color = colors.key,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = stringResource(R.string.peak_card_starter_sub),
                        style = PeakType.body(size = 14.sp, lineHeight = 20.sp),
                        color = colors.whiteMuted,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        } else {
            val density = LocalDensity.current.density
            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f, fill = false),
                contentAlignment = Alignment.Center,
            ) {
                val maxCardW = minOf(maxWidth * 0.88f, 325.dp)
                val maxCardH = (maxHeight * 0.92f).coerceAtLeast(310.dp)
                val fittedW = minOf(maxCardW, maxCardH * (325f / 455f))
                val fittedH = fittedW * (455f / 325f)

                Box(
                    modifier = Modifier
                        .size(width = fittedW, height = fittedH)
                        .graphicsLayer {
                            alpha = enterProgress
                            val sc = 0.86f + 0.14f * enterProgress
                            scaleX = sc
                            scaleY = sc
                            rotationY = -flipAngle
                            cameraDistance = 24f * density
                        }
                        .clickable { flipped = !flipped },
                ) {
                    if (flipAngle <= 90f) {
                        IridescentTradingCardFront(
                            artist = currentArtist,
                            year = recap.year,
                            isNumberOne = selectedIdx == 0,
                            cardWidth = fittedW,
                        )
                    } else {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer { rotationY = 180f },
                        ) {
                            IridescentTradingCardBack(
                                artist = currentArtist,
                                recap = recap,
                                cardWidth = fittedW,
                            )
                        }
                    }

                    // Chromatic 4-point sparkles exclusively on the #1 artist front card.
                    if (selectedIdx == 0 && flipAngle <= 45f) {
                        TradingCardSparkle(
                            modifier = Modifier
                                .align(Alignment.CenterStart)
                                .offset(x = (-12).dp, y = (-42).dp)
                                .size(fittedW * 0.14f),
                        )
                        TradingCardSparkle(
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .offset(x = 10.dp, y = (-58).dp)
                                .size(fittedW * 0.105f),
                        )
                    }
                }
            }

            Spacer(Modifier.height(14.dp))

            // Selector chips for browsing all #1-#5 artist collectible cards.
            if (artists.size > 1) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    artists.forEachIndexed { idx, _ ->
                        val active = idx == selectedIdx
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(if (active) colors.key else PeakScrimControlColor)
                                .clickable { selectedIdx = idx }
                                .padding(horizontal = 13.dp, vertical = 6.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = "#${idx + 1}",
                                style = PeakType.displayWide(size = 12.sp, lineHeight = 14.sp).copy(
                                    fontFeatureSettings = "tnum",
                                ),
                                color = if (active) colors.onKey else colors.white,
                            )
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
            }

            Text(
                text = stringResource(R.string.peak_card_flip_hint),
                style = PeakType.body(size = 13.sp, lineHeight = 16.sp),
                color = colors.whiteMuted,
                textAlign = TextAlign.Center,
            )
        }

        Spacer(Modifier.weight(0.45f))
    }
}

/**
 * Fixed iridescent 5:7 collectible artist card front (NEVER restyled per chapter theme).
 * Uses exact 325x455 proportions: arched top-left corner `120`, right S-curve vertical spine,
 * conic metallic portrait ring, condensed gradient artist name, and bottom stats.
 */
@Composable
private fun IridescentTradingCardFront(
    artist: RecapArtistStat,
    year: Int,
    isNumberOne: Boolean,
    cardWidth: Dp,
) {
    val scale = cardWidth.value / 325f
    val archRadius = (120f * scale).dp
    val cornerRadius = (12f * scale).dp
    val shape = RoundedCornerShape(
        topStart = archRadius,
        topEnd = cornerRadius,
        bottomEnd = cornerRadius,
        bottomStart = cornerRadius,
    )
    val context = LocalContext.current
    val heavyTypeface = remember(context) {
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_heavy) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    }
    val italicBoldTypeface = remember(heavyTypeface) {
        Typeface.create(heavyTypeface, Typeface.BOLD_ITALIC)
    }

    val cardText = Color(PeakTokens.CARD_TEXT_ARGB)
    val nameBrush = remember {
        Brush.horizontalGradient(
            listOf(Color(PeakTokens.CARD_NAME_FROM_ARGB), Color(PeakTokens.CARD_NAME_TO_ARGB)),
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .shadow(10.dp, shape, clip = false)
            .clip(shape),
    ) {
        // Multi-stop fixed iridescent gradient + glitter (when #1).
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawRect(
                brush = Brush.verticalGradient(
                    0.00f to Color(PeakTokens.CARD_SKY_ARGB),
                    0.26f to Color(PeakTokens.CARD_SKY_ARGB),
                    0.44f to Color(PeakTokens.CARD_PERIWINKLE_ARGB),
                    0.60f to Color(PeakTokens.CARD_INDIGO_ARGB),
                    0.78f to Color(PeakTokens.CARD_INDIGO_ARGB),
                    1.00f to Color(PeakTokens.CARD_VIOLET_ARGB),
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color(PeakTokens.CARD_MINT_ARGB), Color.Transparent),
                    center = Offset(size.width * 0.92f, size.height * 0.04f),
                    radius = size.width * 0.62f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color(PeakTokens.CARD_GOLD_ARGB), Color.Transparent),
                    center = Offset(size.width * 0.22f, 0f),
                    radius = size.width * 0.72f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color(PeakTokens.CARD_VIOLET_ARGB), Color.Transparent),
                    center = Offset(size.width * 0.40f, size.height * 0.88f),
                    radius = size.width * 0.78f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color(PeakTokens.CARD_TEAL_ARGB), Color.Transparent),
                    center = Offset(size.width, size.height),
                    radius = size.width * 0.48f,
                ),
            )

            if (isNumberOne) {
                val dots = listOf(
                    Triple(0.78f, 0.09f, true),
                    Triple(0.70f, 0.17f, false),
                    Triple(0.62f, 0.26f, true),
                    Triple(0.55f, 0.33f, false),
                    Triple(0.46f, 0.41f, true),
                    Triple(0.40f, 0.52f, true),
                    Triple(0.31f, 0.60f, false),
                    Triple(0.24f, 0.71f, true),
                    Triple(0.15f, 0.80f, true),
                    Triple(0.66f, 0.30f, true),
                    Triple(0.36f, 0.47f, false),
                    Triple(0.20f, 0.64f, true),
                )
                dots.forEach { (fx, fy, isWhite) ->
                    drawCircle(
                        color = if (isWhite) Color.White.copy(alpha = 0.85f) else Color(PeakTokens.CARD_GOLD_ARGB).copy(alpha = 0.85f),
                        radius = (size.width / 325f) * (if (isWhite) 1.5f else 1.2f),
                        center = Offset(size.width * fx, size.height * fy),
                    )
                }
            }

            // Right S-curve vertical spine (`M265.3 0 H325 V455 H285.6 V205 C285.6 187 265.3 188 265.3 170 Z`).
            drawTradingCardSpine(
                isBack = false,
                year = year,
                rank = artist.rank,
                heavyTypeface = heavyTypeface,
                italicBoldTypeface = italicBoldTypeface,
            )
        }

        // Circular artist portrait framed inside 3.5pt conic metallic chrome ring.
        val photoLeft = (21.6f * scale).dp
        val photoTop = (21.4f * scale).dp
        val photoSize = (225f * scale).dp
        val ringPad = (3.5f * scale).dp
        Box(
            modifier = Modifier
                .offset(x = photoLeft, y = photoTop)
                .size(photoSize)
                .clip(CircleShape)
                .background(
                    Brush.sweepGradient(
                        0.00f to Color(0xFFF9F8F6),
                        0.25f to Color(0xFF3B3C3D),
                        0.50f to Color(0xFFF9F8F6),
                        0.75f to Color(0xFF7E726C),
                        1.00f to Color(0xFFF9F8F6),
                    ),
                )
                .padding(ringPad)
                .clip(CircleShape)
                .background(Color(PeakTokens.CARD_LOCKED_ARGB)),
            contentAlignment = Alignment.Center,
        ) {
            val photoUrl = artist.artworkUrl
            if (!photoUrl.isNullOrBlank()) {
                AsyncImage(
                    model = photoUrl.artworkAt(HEADER_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                Text(
                    text = artist.name.take(1).uppercase(Locale.ROOT),
                    style = PeakType.condensed(size = (64f * scale).sp, lineHeight = (64f * scale).sp),
                    color = cardText.copy(alpha = 0.45f),
                )
            }
        }

        // Condensed gradient artist name auto-shrunk to fit cleanly on 1 line.
        val nameLen = artist.name.length
        val baseNamePt = when {
            nameLen <= 10 -> 58f
            nameLen <= 14 -> 48f
            nameLen <= 19 -> 38f
            else -> 31f
        }
        Text(
            text = artist.name,
            style = PeakType.condensedBrush(
                brush = nameBrush,
                size = (baseNamePt * scale).sp,
                lineHeight = ((baseNamePt + 2f) * scale).sp,
                weight = FontWeight.W700,
            ),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
                .offset(x = (17.9f * scale).dp, y = (279f * scale).dp)
                .width((256f * scale).dp),
        )

        // Hairline rule `#E1DFFF`.
        Box(
            modifier = Modifier
                .offset(x = (16.6f * scale).dp, y = (370.9f * scale).dp)
                .width((252.7f * scale).dp)
                .height(1.dp)
                .background(Color(PeakTokens.CARD_RULE_ARGB)),
        )

        // Bottom 2-column condensed stats (`MINUTES` | `TOP FAN` or `PLAYS`).
        Row(
            modifier = Modifier
                .offset(x = (16.9f * scale).dp, y = (384.2f * scale).dp)
                .width((252f * scale).dp),
        ) {
            Column(modifier = Modifier.width((118f * scale).dp)) {
                Text(
                    text = stringResource(R.string.peak_card_minutes),
                    style = PeakType.displayWide(size = (8.5f * scale).sp, lineHeight = (10f * scale).sp),
                    color = cardText,
                )
                Spacer(Modifier.height((5f * scale).dp))
                Text(
                    text = formatCompactNumber(artist.minutes.coerceAtLeast(if (artist.plays > 0) 1L else 0L)),
                    style = PeakType.condensed(size = (29f * scale).sp, lineHeight = (30f * scale).sp).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = cardText,
                    maxLines = 1,
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                val share = artist.fanSharePercent?.takeIf { it > 0 }
                Text(
                    text = stringResource(if (share != null) R.string.peak_card_top_fan else R.string.peak_card_plays),
                    style = PeakType.displayWide(size = (8.5f * scale).sp, lineHeight = (10f * scale).sp),
                    color = cardText,
                )
                Spacer(Modifier.height((5f * scale).dp))
                Text(
                    text = if (share != null) "$share%" else formatCompactNumber(artist.plays.toLong()),
                    style = PeakType.condensed(size = (29f * scale).sp, lineHeight = (30f * scale).sp).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = cardText,
                    maxLines = 1,
                )
            }
        }
    }
}

/** Mirrored back face of the fixed iridescent 5:7 collectible card. */
@Composable
private fun IridescentTradingCardBack(
    artist: RecapArtistStat,
    recap: RecapData,
    cardWidth: Dp,
) {
    val scale = cardWidth.value / 325f
    val archRadius = (120f * scale).dp
    val cornerRadius = (12f * scale).dp
    val shape = RoundedCornerShape(
        topStart = cornerRadius,
        topEnd = archRadius,
        bottomEnd = cornerRadius,
        bottomStart = cornerRadius,
    )
    val context = LocalContext.current
    val heavyTypeface = remember(context) {
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_heavy) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    }
    val italicBoldTypeface = remember(heavyTypeface) {
        Typeface.create(heavyTypeface, Typeface.BOLD_ITALIC)
    }
    val cardText = Color(PeakTokens.CARD_TEXT_ARGB)
    val backName = Color(PeakTokens.CARD_BACK_NAME_ARGB)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .shadow(10.dp, shape, clip = false)
            .clip(shape),
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawRect(
                brush = Brush.verticalGradient(
                    0.00f to Color(PeakTokens.CARD_PERIWINKLE_ARGB),
                    0.45f to Color(PeakTokens.CARD_INDIGO_ARGB),
                    1.00f to Color(PeakTokens.CARD_VIOLET_ARGB),
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color(PeakTokens.CARD_BACK_GREEN_ARGB), Color.Transparent),
                    center = Offset(0f, size.height),
                    radius = size.width * 0.56f,
                ),
            )
            drawTradingCardSpine(
                isBack = true,
                year = recap.year,
                rank = artist.rank,
                heavyTypeface = heavyTypeface,
                italicBoldTypeface = italicBoldTypeface,
            )
        }

        // Artist name (left-aligned past left mirrored spine).
        Text(
            text = artist.name,
            style = PeakType.condensed(
                size = (46f * scale).sp,
                lineHeight = (46f * scale).sp,
                weight = FontWeight.W700,
            ),
            color = backName,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
                .offset(x = (74f * scale).dp, y = (48f * scale).dp)
                .width((226f * scale).dp),
        )

        // Hairline rule
        Box(
            modifier = Modifier
                .offset(x = (59.6f * scale).dp, y = (198.6f * scale).dp)
                .width((249.3f * scale).dp)
                .height(1.dp)
                .background(Color(PeakTokens.CARD_RULE_ARGB)),
        )

        // Back 2x2 fact grid (`PLAYS` | `SHARE`, `ARTISTS` | `PEAK TIME`).
        Column(
            modifier = Modifier
                .offset(x = (59.6f * scale).dp, y = (218.6f * scale).dp)
                .width((249f * scale).dp),
            verticalArrangement = Arrangement.spacedBy((22f * scale).dp),
        ) {
            Row(modifier = Modifier.fillMaxWidth()) {
                BackStatCell(
                    label = stringResource(R.string.peak_card_plays),
                    value = formatCompactNumber(artist.plays.toLong()),
                    textColor = cardText,
                    scale = scale,
                    modifier = Modifier.weight(1f),
                )
                BackStatCell(
                    label = stringResource(R.string.peak_card_share),
                    value = artist.fanSharePercent?.let { "$it%" } ?: "—",
                    textColor = cardText,
                    scale = scale,
                    modifier = Modifier.weight(1f),
                )
            }
            Row(modifier = Modifier.fillMaxWidth()) {
                BackStatCell(
                    label = stringResource(R.string.peak_card_artists),
                    value = formatCompactNumber(recap.distinctArtists.toLong()),
                    textColor = cardText,
                    scale = scale,
                    modifier = Modifier.weight(1f),
                )
                BackStatCell(
                    label = stringResource(R.string.peak_card_peak_time),
                    value = recap.timeOfDayVibe.hourLabel,
                    textColor = cardText,
                    scale = scale,
                    modifier = Modifier.weight(1f),
                )
            }
        }

        // Bottom artist top-track mini-square (`0dp` radius!).
        val trackName = artist.topSongTitle ?: recap.topSong?.song?.title
        val trackArt = artist.topSongArtworkUrl ?: artist.artworkUrl
        if (!trackName.isNullOrBlank()) {
            Row(
                modifier = Modifier
                    .offset(x = (60.3f * scale).dp, y = (380.9f * scale).dp)
                    .width((248f * scale).dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size((55f * scale).dp)
                        .clip(RectangleShape)
                        .background(PeakSurfaceColor),
                ) {
                    if (!trackArt.isNullOrBlank()) {
                        AsyncImage(
                            model = trackArt.artworkAt(ROW_ART_PX),
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize(),
                        )
                    }
                }
                Spacer(Modifier.width((13f * scale).dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = stringResource(R.string.peak_card_top_track),
                        style = PeakType.displayWide(size = (7.5f * scale).sp, lineHeight = (9f * scale).sp),
                        color = cardText,
                    )
                    Spacer(Modifier.height((4f * scale).dp))
                    Text(
                        text = trackName,
                        style = PeakType.condensed(size = (17f * scale).sp, lineHeight = (19f * scale).sp),
                        color = backName,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }
    }
}

@Composable
private fun BackStatCell(
    label: String,
    value: String,
    textColor: Color,
    scale: Float,
    modifier: Modifier = Modifier,
) {
    Column(modifier = modifier) {
        Text(
            text = label,
            style = PeakType.displayWide(size = (8.5f * scale).sp, lineHeight = (10f * scale).sp),
            color = textColor,
        )
        Spacer(Modifier.height((6f * scale).dp))
        Text(
            text = value,
            style = PeakType.condensed(size = (25f * scale).sp, lineHeight = (27f * scale).sp).copy(
                fontFeatureSettings = "tnum",
            ),
            color = textColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/** Draws the exact S-curve translucent spine & vertical rotated `2026 PEAK` (outlined) lockup. */
private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawTradingCardSpine(
    isBack: Boolean,
    year: Int,
    rank: Int,
    heavyTypeface: Typeface,
    italicBoldTypeface: Typeface,
) {
    val sx = size.width / 325f
    val sy = size.height / 455f

    val spinePath = Path().apply {
        if (!isBack) {
            moveTo(265.3f * sx, 0f)
            lineTo(325f * sx, 0f)
            lineTo(325f * sx, 455f * sy)
            lineTo(285.6f * sx, 455f * sy)
            lineTo(285.6f * sx, 205f * sy)
            cubicTo(
                285.6f * sx, 187f * sy,
                265.3f * sx, 188f * sy,
                265.3f * sx, 170f * sy,
            )
            close()
        } else {
            moveTo(59.6f * sx, 0f)
            lineTo(0f, 0f)
            lineTo(0f, 455f * sy)
            lineTo(39.3f * sx, 455f * sy)
            lineTo(39.3f * sx, 205f * sy)
            cubicTo(
                39.3f * sx, 187f * sy,
                59.6f * sx, 188f * sy,
                59.6f * sx, 170f * sy,
            )
            close()
        }
    }
    drawPath(spinePath, color = Color(PeakTokens.CARD_SPINE_ARGB))

    val ink = PeakTokens.CARD_INK_ARGB.toInt()
    // Deja dark disc at top of spine.
    val discX = (if (isBack) 27.7f else 296.7f) * sx
    val discY = 28.4f * sy
    drawCircle(color = Color(PeakTokens.CARD_INK_ARGB), radius = 11.8f * sx, center = Offset(discX, discY))

    val native = drawContext.canvas.nativeCanvas

    // Vertical condensed italic `2026 ` (filled) + `PEAK` (outlined stroke).
    val fillLockup = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
        typeface = italicBoldTypeface
        textSize = 31f * sx
        textScaleX = 0.65f
        color = ink
        style = AndroidPaint.Style.FILL
    }
    val strokeLockup = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
        typeface = italicBoldTypeface
        textSize = 31f * sx
        textScaleX = 0.65f
        color = ink
        style = AndroidPaint.Style.STROKE
        strokeWidth = 1.4f * sx
    }
    val metaPaint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
        typeface = heavyTypeface
        textSize = 9.2f * sx
        textScaleX = 1.15f
        letterSpacing = 0.04f
        color = ink
    }

    val lockupX = (if (isBack) 18f else 286f) * sx
    native.save()
    native.translate(lockupX, 50f * sy)
    native.rotate(90f)
    val yearStr = "$year "
    native.drawText(yearStr, 0f, 0f, fillLockup)
    val yearW = fillLockup.measureText(yearStr)
    native.drawText("PEAK", yearW, 0f, strokeLockup)
    native.restore()

    val roleX = (if (isBack) 16.5f else 302.5f) * sx
    native.save()
    native.translate(roleX, 232f * sy)
    native.rotate(90f)
    native.drawText("TOP ARTIST", 0f, 0f, metaPaint)
    native.restore()

    native.save()
    native.translate(roleX, 400f * sy)
    native.rotate(90f)
    native.drawText("NO. $rank", 0f, 0f, metaPaint)
    native.restore()
}

/** 4-point chromatic sparkle star shown exclusively on the #1 artist collectible card. */
@Composable
private fun TradingCardSparkle(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val path = Path().apply {
            moveTo(w * 0.50f, 0f)
            lineTo(w * 0.58f, h * 0.40f)
            lineTo(w, h * 0.50f)
            lineTo(w * 0.58f, h * 0.60f)
            lineTo(w * 0.50f, h)
            lineTo(w * 0.42f, h * 0.60f)
            lineTo(0f, h * 0.50f)
            lineTo(w * 0.42f, h * 0.40f)
            close()
        }
        drawPath(
            path = path,
            brush = Brush.verticalGradient(
                0.00f to Color(0xFFE08040),
                0.30f to Color(0xFFFFFFFF),
                0.46f to Color(0xFF40D0F0),
                0.52f to Color(0xFF1030C0),
                0.58f to Color(0xFF40D0F0),
                0.72f to Color(0xFFFFFFFF),
                1.00f to Color(0xFFE08040),
            ),
        )
    }
}

// ── Slide 6: Persona Portal & 5-Cover Tilted Collage (T1, portal, 5.5s) ─────

private data class CollageTileSpec(
    val sizePt: Float,
    val tilt: Float,
    val leftPt: Float,
    val topPt: Float,
)

private val COLLAGE_TILE_SPECS = listOf(
    CollageTileSpec(160f, 0.5f, 18f, 12f),
    CollageTileSpec(150f, 5.7f, 172f, 4f),
    CollageTileSpec(121f, -3.0f, 226f, 138f),
    CollageTileSpec(97.5f, -1.6f, 44f, 164f),
    CollageTileSpec(96.5f, 2.7f, 136f, 188f),
)

@Composable
private fun PeakPersonaPortalSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val eyeProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s6_eye")
    val titleProgress = rememberEnterProgress(isActive, delayMs = 100, durationMs = 650, key = "s6_title")
    val collageProgress = rememberEnterProgress(isActive, delayMs = 220, durationMs = 700, key = "s6_col")
    val bodyProgress = rememberEnterProgress(isActive, delayMs = 800, durationMs = 770, key = "s6_body")

    // Exact 5 tilted square covers matching `.w26-collage--tilt` (`0dp` radius, no borders/shadows).
    val covers = remember(recap) {
        buildList {
            recap.topAlbums.mapNotNullTo(this) { it.artworkUrl }
            recap.topSongs.mapNotNullTo(this) { it.song.thumbnailUrl }
            addAll(recap.heroArtworkUrls)
        }.distinct().take(5)
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            // Keep all text comfortably centered inside the portal stadium capsule (78.4% width).
            .padding(horizontal = 56.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.85f))

        Text(
            text = stringResource(R.string.peak_energy_eyebrow, recap.year),
            style = PeakType.displayLight(size = 14.sp, lineHeight = 18.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            modifier = Modifier.peakRise(eyeProgress, 24.dp),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = recap.persona.title,
            style = PeakType.displayWide(size = 24.sp, lineHeight = 29.sp),
            color = colors.key,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.peakRise(titleProgress, 34.dp),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = recap.persona.summary,
            style = PeakType.body(size = 14.sp, lineHeight = 20.sp),
            color = colors.key.copy(alpha = 0.88f),
            textAlign = TextAlign.Center,
            maxLines = 3,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.graphicsLayer { alpha = bodyProgress },
        )

        if (covers.isNotEmpty()) {
            Spacer(Modifier.height(22.dp))
            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(204.dp)
                    .graphicsLayer {
                        val sc = 0.84f + 0.16f * collageProgress
                        scaleX = sc
                        scaleY = sc
                        alpha = collageProgress
                    },
                contentAlignment = Alignment.Center,
            ) {
                val baseW = maxWidth
                val s = baseW.value / 354f
                Box(modifier = Modifier.size(width = (354f * s).dp, height = (300f * s).dp)) {
                    COLLAGE_TILE_SPECS.forEachIndexed { idx, spec ->
                        val url = covers.getOrNull(idx % covers.size) ?: return@forEachIndexed
                        Box(
                            modifier = Modifier
                                .offset(x = (spec.leftPt * s).dp, y = (spec.topPt * s).dp)
                                .size((spec.sizePt * s).dp)
                                .rotate(spec.tilt)
                                .clip(RectangleShape)
                                .background(colors.surface),
                        ) {
                            AsyncImage(
                                model = url.artworkAt(CARD_ART_PX),
                                contentDescription = null,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize(),
                            )
                        }
                    }
                }
            }
        }

        if (recap.timeOfDayVibe.peakHour != null) {
            Spacer(Modifier.height(14.dp))
            Text(
                text = "${recap.timeOfDayVibe.title} · ${recap.timeOfDayVibe.hourLabel}",
                style = PeakType.body(size = 13.sp, lineHeight = 16.sp, weight = FontWeight.W700),
                color = colors.key.copy(alpha = 0.80f),
                textAlign = TextAlign.Center,
                modifier = Modifier.graphicsLayer { alpha = bodyProgress },
            )
        }

        Spacer(Modifier.weight(0.95f))
    }
}

// ── Slide 7: Share Card & Mix Finale (T0, rings, holds open) ────────────────

@Composable
private fun PeakShareFinaleSlide(
    recap: RecapData,
    colors: PeakThemeColors,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val cardProgress = rememberEnterProgress(isActive, delayMs = 0, durationMs = 650, key = "s7_share")

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp)
            .padding(top = 6.dp, bottom = 92.dp),
        contentAlignment = Alignment.Center,
    ) {
        val ratio = 293.4f / 521.3f
        val cardH = minOf(maxHeight, 524.dp)
        val cardW = minOf(maxWidth, cardH * ratio)
        val finalH = cardW / ratio

        PeakShareCardPreview(
            recap = recap,
            colors = colors,
            cardWidth = cardW,
            modifier = Modifier
                .size(width = cardW, height = finalH)
                .graphicsLayer {
                    alpha = cardProgress
                    val sc = 0.88f + 0.12f * cardProgress
                    scaleX = sc
                    scaleY = sc
                },
        )
    }
}

/**
 * 1:1 Compose preview of the `1080x1920` PNG poster (`293.4x521.3` proportions,
 * sharp `0dp` corners, signature `T0` thermal `rings` + grain behind photo only).
 */
@Composable
private fun PeakShareCardPreview(
    recap: RecapData,
    colors: PeakThemeColors,
    cardWidth: Dp,
    modifier: Modifier = Modifier,
) {
    val scale = cardWidth.value / 293.4f
    val heroUrl = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val artists = recap.topArtists.take(5)
    val songs = recap.topSongs.take(5)
    val topGenre = recap.topGenres.firstOrNull()?.takeIf { it.isNotBlank() }

    Box(
        modifier = modifier
            .clip(RectangleShape)
            .background(PeakGroundColor)
            .border(0.75.dp, Color(PeakTokens.CARD_STROKE_ARGB), RectangleShape)
            .clipToBounds(),
    ) {
        // Thermal rings backdrop + grain strictly under the hero photo and copy.
        PeakFieldArtLayer(
            kind = PeakFieldKind.RINGS,
            theme = recap.visualStyle.signatureTheme,
            initialPhaseSec = recap.visualStyle.fieldPhaseSec.toFloat(),
            animated = false,
            showGrain = true,
            resolutionWidth = 68,
            modifier = Modifier.fillMaxSize(),
        )

        // Centered sharp square hero cover (`630x630` on `1080x1920` = `171.2` on `293.4`, y=`44`).
        val photoSize = (171.2f * scale).dp
        Box(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = (44f * scale).dp)
                .size(photoSize)
                .clip(RectangleShape)
                .background(PeakSurfaceColor),
            contentAlignment = Alignment.Center,
        ) {
            if (!heroUrl.isNullOrBlank()) {
                AsyncImage(
                    model = heroUrl.artworkAt(CARD_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                Text(
                    text = recap.year.toString().takeLast(2),
                    style = PeakType.displayWide(size = (42f * scale).sp, lineHeight = (44f * scale).sp),
                    color = colors.key.copy(alpha = 0.45f),
                )
            }
        }

        // Two ranked columns at y = 262 (`965` on `1080x1920`).
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(
                    start = (22f * scale).dp,
                    end = (14f * scale).dp,
                    top = (262f * scale).dp,
                ),
            horizontalArrangement = Arrangement.spacedBy((10f * scale).dp),
        ) {
            Column(modifier = Modifier.weight(1.08f)) {
                Text(
                    text = stringResource(R.string.peak_poster_top_artists),
                    style = PeakType.body(size = (12.8f * scale).sp, lineHeight = (15f * scale).sp),
                    color = colors.key,
                    maxLines = 1,
                )
                Spacer(Modifier.height((5f * scale).dp))
                if (artists.isEmpty()) {
                    Text(
                        text = stringResource(R.string.peak_poster_starter_line, recap.year),
                        style = PeakType.body(size = (11.5f * scale).sp, lineHeight = (14f * scale).sp, weight = FontWeight.W700),
                        color = colors.key,
                        maxLines = 2,
                    )
                } else {
                    artists.forEachIndexed { idx, a ->
                        Text(
                            text = "${idx + 1} ${a.name}",
                            style = PeakType.body(
                                size = (12.6f * scale).sp,
                                lineHeight = (15.6f * scale).sp,
                                weight = FontWeight.W700,
                            ),
                            color = colors.key,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stringResource(R.string.peak_poster_top_songs),
                    style = PeakType.body(size = (12.8f * scale).sp, lineHeight = (15f * scale).sp),
                    color = colors.key,
                    maxLines = 1,
                )
                Spacer(Modifier.height((5f * scale).dp))
                songs.forEachIndexed { idx, s ->
                    Text(
                        text = "${idx + 1} ${s.song.title}",
                        style = PeakType.body(
                            size = (12.6f * scale).sp,
                            lineHeight = (15.6f * scale).sp,
                            weight = FontWeight.W700,
                        ),
                        color = colors.key,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        // Two headline totals at y = 400 (`1472` on `1080x1920`).
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(
                    start = (22f * scale).dp,
                    end = (14f * scale).dp,
                    top = (398f * scale).dp,
                ),
            horizontalArrangement = Arrangement.spacedBy((10f * scale).dp),
        ) {
            Column(modifier = Modifier.weight(1.08f)) {
                Text(
                    text = stringResource(R.string.peak_poster_minutes_listened),
                    style = PeakType.body(size = (12.8f * scale).sp, lineHeight = (15f * scale).sp),
                    color = colors.key,
                    maxLines = 1,
                )
                Spacer(Modifier.height((3f * scale).dp))
                Text(
                    text = formatCompactNumber(recap.totalMinutes),
                    style = PeakType.body(
                        size = (21f * scale).sp,
                        lineHeight = (25f * scale).sp,
                        weight = FontWeight.W800,
                    ).copy(fontFeatureSettings = "tnum"),
                    color = colors.key,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stringResource(
                        if (topGenre != null) R.string.peak_poster_top_genre else R.string.peak_poster_total_hours,
                    ),
                    style = PeakType.body(size = (12.8f * scale).sp, lineHeight = (15f * scale).sp),
                    color = colors.key,
                    maxLines = 1,
                )
                Spacer(Modifier.height((3f * scale).dp))
                val rightVal = topGenre ?: if (recap.totalHours >= 1L) {
                    "${formatCompactNumber(recap.totalHours)} hrs"
                } else {
                    "${formatCompactNumber(recap.totalMinutes)} min"
                }
                val rightFontPt = if (rightVal.length > 10) 16.5f else 21f
                Text(
                    text = rightVal,
                    style = PeakType.body(
                        size = (rightFontPt * scale).sp,
                        lineHeight = (25f * scale).sp,
                        weight = FontWeight.W800,
                    ),
                    color = colors.key,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        // Footer at bottom (`1810` on `1080x1920`): key circle mark + `THAT'S PEAK 2026`.
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .padding(horizontal = (22f * scale).dp, vertical = (16f * scale).dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Box(
                modifier = Modifier
                    .size((18f * scale).dp)
                    .clip(CircleShape)
                    .background(colors.key),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_logo),
                    contentDescription = null,
                    tint = colors.onKey,
                    modifier = Modifier.size((11f * scale).dp),
                )
            }
            Text(
                text = stringResource(R.string.peak_poster_footer_brand, recap.year),
                style = PeakType.displayWide(
                    size = (9.5f * scale).sp,
                    lineHeight = (12f * scale).sp,
                    letterSpacing = (0.3f * scale).sp,
                ),
                color = colors.key,
                maxLines = 1,
            )
        }
    }
}

// ── Shared 3-Bar Equaliser & Once-Only Entrance Helpers ─────────────────────

/**
 * 3-bar equaliser matching the study spec:
 * - `compact = true` (NowPlaying pill): smooth random `3..14dp` ramps every `267ms`.
 * - `compact = false` (RankList active row): stepped `4, 10, 16, 22dp` every `250ms`.
 */
@Composable
internal fun PeakEqualizerBars(
    active: Boolean,
    color: Color,
    compact: Boolean,
    modifier: Modifier = Modifier,
) {
    val maxH = if (compact) 14.dp else 22.dp
    val barW = if (compact) 2.5.dp else 3.dp
    val tickMs = if (compact) 267 else 250

    var target0 by remember { mutableFloatStateOf(0.45f) }
    var target1 by remember { mutableFloatStateOf(0.85f) }
    var target2 by remember { mutableFloatStateOf(0.55f) }

    LaunchedEffect(active, compact) {
        if (!active) {
            target0 = 0.45f
            target1 = 0.85f
            target2 = 0.55f
            return@LaunchedEffect
        }
        val steps = floatArrayOf(4f / 22f, 10f / 22f, 16f / 22f, 1f)
        val rng = Random(2026L)
        var n = 0
        while (isActive) {
            if (compact) {
                target0 = (3f + rng.nextFloat() * 11f) / 14f
                target1 = (3f + rng.nextFloat() * 11f) / 14f
                target2 = (3f + rng.nextFloat() * 11f) / 14f
            } else {
                target0 = steps[n % 4]
                target1 = steps[(n * 2 + 2) % 4]
                target2 = steps[(n * 3 + 4) % 4]
                n++
            }
            delay(tickMs.toLong())
        }
    }

    val h0 by animateFloatAsState(target0, tween<Float>(tickMs, easing = LinearEasing), label = "eq0")
    val h1 by animateFloatAsState(target1, tween<Float>(tickMs, easing = LinearEasing), label = "eq1")
    val h2 by animateFloatAsState(target2, tween<Float>(tickMs, easing = LinearEasing), label = "eq2")

    Row(
        modifier = modifier.height(maxH),
        horizontalArrangement = Arrangement.spacedBy(if (compact) 2.dp else 3.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        listOf(h0, h1, h2).forEach { frac ->
            Box(
                modifier = Modifier
                    .width(barW)
                    .fillMaxHeight(frac.coerceIn(0.18f, 1f))
                    .background(color),
            )
        }
    }
}

@Composable
private fun rememberEnterProgress(
    isActive: Boolean,
    delayMs: Int,
    durationMs: Int,
    key: String,
): Float {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val anim = remember(key) { Animatable(if (reduceAnimation) 1f else 0f) }
    LaunchedEffect(isActive, reduceAnimation) {
        if (reduceAnimation) {
            anim.snapTo(1f)
        } else if (isActive) {
            anim.snapTo(0f)
            if (delayMs > 0) delay(delayMs.toLong())
            anim.animateTo(1f, tween<Float>(durationMillis = durationMs, easing = PeakEaseOut))
        } else {
            anim.snapTo(0f)
        }
    }
    return anim.value
}

private fun Modifier.peakRise(progress: Float, distance: Dp): Modifier = graphicsLayer {
    val t = progress.coerceIn(0f, 1f)
    alpha = t
    translationY = (1f - t) * distance.toPx()
}
