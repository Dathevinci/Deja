package com.music.bitchord.ui.screens.recap

import android.widget.Toast
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.IosShare
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.music.bitchord.R
import com.music.bitchord.data.model.Song
import com.music.bitchord.data.recap.PeakChapterTheme
import com.music.bitchord.data.recap.RECAP_YEAR
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapLoadState
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import com.music.bitchord.ui.icons.BitChordIcons
import com.music.bitchord.ui.theme.SystemBarIcons
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.absoluteValue

private const val LEFT_TAP_ZONE_FRACTION = 0.30f

/**
 * Full-screen 8-chapter "That's peak" 2026 interactive story experience.
 *
 * Strictly anchored on `#1C1C1C` ground with chapter-rotated key colours,
 * procedural false-colour thermal `FieldArt` + 12 fps monochrome `Grain`,
 * fixed white chrome (`4dp` segmented progress, `40dp` scrim controls, morphing
 * `NowPlaying` pill), tap left/right + swipe navigation, hold-to-pause,
 * live song previews, `1080x1920` PNG poster sharing, `Play 2026 Mix`, and
 * on-demand Refresh sync.
 */
@Composable
fun RecapStoryScreen(
    loadState: RecapLoadState,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    previewSong: Song? = null,
    isPreviewPlaying: Boolean = false,
    onTogglePreviewMute: () -> Unit,
    onPreviewSong: (Song) -> Unit = {},
    onRefresh: () -> Unit = {},
    onSlideChanged: (Int) -> Unit,
    onPlayMix: (List<Song>) -> Unit,
    onClose: () -> Unit,
) {
    SystemBarIcons(dark = false)

    when (loadState) {
        is RecapLoadState.Ready -> {
            RecapStoryDeck(
                recap = loadState.recap,
                previewAvailable = previewAvailable,
                isPreviewMuted = isPreviewMuted,
                previewSong = previewSong,
                isPreviewPlaying = isPreviewPlaying,
                onTogglePreviewMute = onTogglePreviewMute,
                onPreviewSong = onPreviewSong,
                onRefresh = onRefresh,
                onSlideChanged = onSlideChanged,
                onPlayMix = onPlayMix,
                onClose = onClose,
            )
        }
        RecapLoadState.Idle,
        RecapLoadState.Loading,
        -> {
            RecapStoryLoadingOverlay(onClose = onClose)
        }
    }
}

@Composable
private fun RecapStoryLoadingOverlay(onClose: () -> Unit) {
    val defaultKey = remember { Color(PeakChapterTheme.LILAC.keyArgb) }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(PeakGroundColor)
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        ScrimCircleButton(
            onClick = onClose,
            contentDescription = stringResource(R.string.close),
            modifier = Modifier
                .align(Alignment.TopStart)
                .padding(horizontal = 16.dp, vertical = 14.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = stringResource(R.string.close),
                tint = PeakWhiteColor,
                modifier = Modifier.size(20.dp),
            )
        }

        Column(
            modifier = Modifier.align(Alignment.Center),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(PeakWhiteColor),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_logo),
                    contentDescription = null,
                    tint = PeakGroundColor,
                    modifier = Modifier.size(24.dp),
                )
            }
            Spacer(Modifier.height(22.dp))
            Text(
                text = stringResource(R.string.peak_brand_headline),
                style = PeakType.displayWide(size = 28.sp, lineHeight = 32.sp),
                color = defaultKey,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = stringResource(R.string.peak_loading_subtitle, RECAP_YEAR),
                style = PeakType.body(size = 15.sp, lineHeight = 20.sp),
                color = defaultKey.copy(alpha = 0.78f),
            )
            Spacer(Modifier.height(22.dp))
            CircularProgressIndicator(
                color = defaultKey,
                strokeWidth = 2.dp,
                modifier = Modifier.size(22.dp),
            )
        }
    }
}

@Composable
private fun RecapStoryDeck(
    recap: RecapData,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    previewSong: Song?,
    isPreviewPlaying: Boolean,
    onTogglePreviewMute: () -> Unit,
    onPreviewSong: (Song) -> Unit,
    onRefresh: () -> Unit,
    onSlideChanged: (Int) -> Unit,
    onPlayMix: (List<Song>) -> Unit,
    onClose: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val haptics = rememberHaptics()
    val pagerState = rememberPagerState(initialPage = 0, pageCount = { RECAP_SLIDE_COUNT })
    val current by remember { derivedStateOf { pagerState.settledPage } }
    val progress = remember { Animatable(0f) }

    var held by remember { mutableStateOf(false) }
    var sharing by remember { mutableStateOf(false) }
    var refreshing by remember { mutableStateOf(false) }

    val signatureKey = remember(recap.visualStyle.signatureTheme) {
        Color(recap.visualStyle.signatureTheme.keyArgb)
    }

    LaunchedEffect(recap.generatedAtEpochMs) {
        refreshing = false
    }

    LaunchedEffect(current) {
        onSlideChanged(current)
        progress.snapTo(0f)
    }

    fun goTo(target: Int, animate: Boolean) {
        val next = target.coerceIn(0, RECAP_SLIDE_COUNT - 1)
        scope.launch {
            progress.snapTo(0f)
            if (animate) {
                pagerState.animateScrollToPage(
                    page = next,
                    animationSpec = tween<Float>(durationMillis = 380, easing = PeakEasePush),
                )
            } else {
                pagerState.scrollToPage(next)
            }
        }
    }

    fun step(forward: Boolean) {
        val from = pagerState.settledPage
        val target = from + if (forward) 1 else -1
        if (target in 0 until RECAP_SLIDE_COUNT) {
            haptics.play(Haptic.Tick)
            goTo(target, animate = true)
        } else if (!forward && from == 0) {
            scope.launch { progress.snapTo(0f) }
        }
    }

    LaunchedEffect(current, held, sharing) {
        if (held || sharing) return@LaunchedEffect
        val totalMs = slideDurationMs(current)
        val remaining = ((1f - progress.value) * totalMs).toInt().coerceAtLeast(0)
        if (current == RECAP_SLIDE_COUNT - 1) {
            // Final slide fills smoothly and stays open for Share poster / Play 2026 Mix / Refresh.
            progress.animateTo(1f, tween<Float>(remaining, easing = LinearEasing))
            return@LaunchedEffect
        }
        progress.animateTo(1f, tween<Float>(remaining, easing = LinearEasing))
        goTo(current + 1, animate = true)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(PeakGroundColor),
    ) {
        // Thermal false-colour FieldArt + 12 fps monochrome Grain (strictly behind covers & chrome).
        PeakThermalBackdrop(
            visualStyle = recap.visualStyle,
            slideIndex = current,
            animated = true,
            paused = held || sharing,
            modifier = Modifier.fillMaxSize(),
        )

        // Tap (30% left / 70% right), hold-to-pause, and horizontal swipe pager.
        Box(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .pointerInput(Unit) {
                    detectTapGestures(
                        onPress = {
                            held = true
                            tryAwaitRelease()
                            held = false
                        },
                        // Empty onLongPress prevents releasing a hold-to-pause from firing onTap.
                        onLongPress = {},
                        onTap = { offset ->
                            val isLeft = offset.x < size.width * LEFT_TAP_ZONE_FRACTION
                            step(forward = !isLeft)
                        },
                    )
                },
        ) {
            HorizontalPager(
                state = pagerState,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 66.dp, bottom = 6.dp),
            ) { pageIndex ->
                val pageOffset = (
                    (pagerState.currentPage - pageIndex) + pagerState.currentPageOffsetFraction
                ).absoluteValue.coerceIn(0f, 1f)
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            alpha = 1f - pageOffset * 0.70f
                        },
                ) {
                    PeakStorySlideContent(
                        slideIndex = pageIndex,
                        recap = recap,
                        isActive = pageIndex == current,
                        paused = held || sharing,
                        previewAvailable = previewAvailable,
                        isPreviewMuted = isPreviewMuted,
                        activePreviewSongId = if (isPreviewPlaying) previewSong?.videoId else null,
                        onPreviewSong = onPreviewSong,
                    )
                }
            }
        }

        // Fixed Top Bar chrome (never slides on page push!): 8 segmented 4dp bars + Back / NowPlaying / Mute.
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 10.dp),
        ) {
            SegmentedPeakProgress(
                totalSegments = RECAP_SLIDE_COUNT,
                currentIndex = current,
                activeProgress = progress.value,
            )

            Spacer(Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                ScrimCircleButton(
                    onClick = {
                        haptics.play(Haptic.Tap)
                        onClose()
                    },
                    contentDescription = stringResource(R.string.close),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.ChevronLeft,
                        contentDescription = stringResource(R.string.close),
                        tint = PeakWhiteColor,
                        modifier = Modifier.size(24.dp),
                    )
                }

                // Center slot: 32dp white Deja disc morphing into NowPlaying pill when audio preview plays.
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .padding(horizontal = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    val showNowPlaying = previewAvailable && isPreviewPlaying && previewSong != null
                    MorphingNowPlayingDisc(
                        expanded = showNowPlaying,
                        song = previewSong,
                        isMuted = isPreviewMuted,
                    )
                }

                if (previewAvailable) {
                    val muteDesc = stringResource(
                        if (isPreviewMuted) R.string.peak_unmute_preview else R.string.peak_mute_preview,
                    )
                    ScrimCircleButton(
                        onClick = {
                            haptics.play(if (isPreviewMuted) Haptic.ToggleOn else Haptic.ToggleOff)
                            onTogglePreviewMute()
                        },
                        contentDescription = muteDesc,
                    ) {
                        Icon(
                            imageVector = if (isPreviewMuted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                            contentDescription = muteDesc,
                            tint = PeakWhiteColor,
                            modifier = Modifier.size(19.dp),
                        )
                    }
                } else {
                    Spacer(Modifier.size(40.dp))
                }
            }
        }

        // Slide 7 Action Bar: white Share poster pill + key-color Play 2026 Mix pill + Refresh button.
        AnimatedVisibility(
            visible = current == RECAP_SLIDE_COUNT - 1,
            enter = fadeIn(tween<Float>(250, easing = PeakEaseOut)) +
                slideInVertically(tween<IntOffset>(280, easing = PeakEaseOut)) { it / 4 },
            exit = fadeOut(tween<Float>(160)) + slideOutVertically(tween<IntOffset>(180)) { it / 4 },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 16.dp),
        ) {
            val hasMixSongs = recap.mixPlaylistSongs.isNotEmpty()
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                // White Share poster pill (#FFFFFF, ink #1C1C1C).
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(50.dp)
                        .clip(CircleShape)
                        .background(PeakWhiteColor)
                        .clickable(enabled = !sharing) {
                            haptics.play(Haptic.Select)
                            sharing = true
                            scope.launch {
                                val ok = shareRecapPoster(context, recap)
                                sharing = false
                                if (!ok) {
                                    Toast.makeText(
                                        context,
                                        context.getString(R.string.peak_share_failed),
                                        Toast.LENGTH_SHORT,
                                    ).show()
                                }
                            }
                        }
                        .padding(horizontal = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        if (sharing) {
                            CircularProgressIndicator(
                                color = PeakGroundColor,
                                strokeWidth = 2.dp,
                                modifier = Modifier.size(16.dp),
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.IosShare,
                                contentDescription = null,
                                tint = PeakGroundColor,
                                modifier = Modifier.size(17.dp),
                            )
                        }
                        Spacer(Modifier.width(7.dp))
                        Text(
                            text = stringResource(
                                if (sharing) R.string.peak_sharing_cta else R.string.peak_share_cta,
                            ),
                            style = PeakType.body(size = 15.sp, lineHeight = 19.sp, weight = FontWeight.W700),
                            color = PeakGroundColor,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Key-colour Play 2026 Mix pill (--key, ink #1C1C1C).
                Box(
                    modifier = Modifier
                        .weight(1.1f)
                        .height(50.dp)
                        .clip(CircleShape)
                        .background(
                            if (hasMixSongs) signatureKey else signatureKey.copy(alpha = 0.35f),
                        )
                        .clickable(enabled = hasMixSongs) {
                            haptics.play(Haptic.Resume)
                            onPlayMix(recap.mixPlaylistSongs)
                        }
                        .padding(horizontal = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        Icon(
                            imageVector = BitChordIcons.Play,
                            contentDescription = null,
                            tint = PeakGroundColor,
                            modifier = Modifier.size(14.dp),
                        )
                        Spacer(Modifier.width(7.dp))
                        Text(
                            text = stringResource(R.string.peak_play_mix_cta, recap.year),
                            style = PeakType.body(size = 15.sp, lineHeight = 19.sp, weight = FontWeight.W700),
                            color = PeakGroundColor,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Compact Refresh sync button (re-fetches live YouTube Music history & recap on demand).
                Box(
                    modifier = Modifier
                        .size(50.dp)
                        .clip(CircleShape)
                        .background(PeakScrimControlColor)
                        .clickable(
                            enabled = !refreshing,
                            onClickLabel = stringResource(R.string.peak_refresh_cta),
                        ) {
                            haptics.play(Haptic.Tap)
                            refreshing = true
                            onRefresh()
                            scope.launch {
                                delay(12_000L)
                                refreshing = false
                            }
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    if (refreshing) {
                        CircularProgressIndicator(
                            color = PeakWhiteColor,
                            strokeWidth = 2.dp,
                            modifier = Modifier.size(18.dp),
                        )
                    } else {
                        Icon(
                            imageVector = Icons.Rounded.Refresh,
                            contentDescription = stringResource(R.string.peak_refresh_cta),
                            tint = PeakWhiteColor,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }
    }
}

/** 32dp white Deja disc that morphs (`250ms`) into the translucent `NowPlaying` pill on preview. */
@Composable
private fun MorphingNowPlayingDisc(
    expanded: Boolean,
    song: Song?,
    isMuted: Boolean,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    Box(
        modifier = Modifier
            .animateContentSize(animationSpec = tween<IntSize>(durationMillis = if (reduceAnimation) 1 else 250, easing = PeakEaseOut))
            .widthIn(min = 32.dp, max = 230.dp)
            .height(32.dp)
            .clip(CircleShape)
            .background(if (expanded) PeakScrimControlColor else PeakWhiteColor),
        contentAlignment = Alignment.Center,
    ) {
        AnimatedContent(
            targetState = expanded && song != null,
            transitionSpec = {
                fadeIn(tween<Float>(200)) togetherWith fadeOut(tween<Float>(150))
            },
            label = "nowPlayingMorph",
        ) { isOpen ->
            if (isOpen && song != null) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    PeakEqualizerBars(
                        active = !isMuted && !reduceAnimation,
                        color = PeakWhiteColor,
                        compact = true,
                    )
                    val label = buildAnnotatedString {
                        withStyle(SpanStyle(color = PeakWhiteColor, fontWeight = FontWeight.W700)) {
                            append(song.title)
                        }
                        if (song.artist.isNotBlank()) {
                            withStyle(SpanStyle(color = PeakWhiteMutedColor, fontWeight = FontWeight.W400)) {
                                append(" · ")
                                append(song.artist)
                            }
                        }
                    }
                    Text(
                        text = label,
                        style = PeakType.body(size = 13.sp, lineHeight = 16.sp),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            } else {
                Icon(
                    painter = painterResource(R.drawable.ic_logo),
                    contentDescription = null,
                    tint = PeakGroundColor,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}

@Composable
private fun SegmentedPeakProgress(
    totalSegments: Int,
    currentIndex: Int,
    activeProgress: Float,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        for (i in 0 until totalSegments) {
            val fill = when {
                i < currentIndex -> 1f
                i == currentIndex -> activeProgress.coerceIn(0f, 1f)
                else -> 0f
            }
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(4.dp)
                    .clip(RoundedCornerShape(999.dp))
                    .background(PeakTrackColor),
            ) {
                if (fill > 0f) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fill)
                            .clip(RoundedCornerShape(999.dp))
                            .background(PeakWhiteColor),
                    )
                }
            }
        }
    }
}

/** 40dp flat scrim control (`rgba(28,28,28,0.65)`, no blur, no stroke). */
@Composable
private fun ScrimCircleButton(
    onClick: () -> Unit,
    contentDescription: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    Box(
        modifier = modifier
            .size(40.dp)
            .clip(CircleShape)
            .background(PeakScrimControlColor)
            .clickable(onClickLabel = contentDescription, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        content()
    }
}
