package com.music.bitchord.ui.screens.recap

import android.widget.Toast
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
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
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.IosShare
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.music.bitchord.R
import com.music.bitchord.data.model.Song
import com.music.bitchord.data.recap.RECAP_YEAR
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapLoadState
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import com.music.bitchord.ui.icons.BitChordIcons
import com.music.bitchord.ui.theme.SystemBarIcons
import kotlinx.coroutines.launch
import kotlin.math.absoluteValue

private const val SLIDE_DURATION_MS = 6_500L
private const val LEFT_TAP_ZONE_FRACTION = 0.30f
private val OledFloor = Color(0xFF050507)

/**
 * Full-screen cinematic "That's peak" 2026 story experience.
 *
 * Features ultra-thin top progress bars, icon-only chrome, artwork-first crossfade
 * darkroom backdrop with slow Ken Burns motion, tap left/right and swipe navigation,
 * hold-anywhere to pause, live #1 song preview, editorial 1080×1920 share export,
 * and one-tap "Play 2026 Mix".
 */
@Composable
fun RecapStoryScreen(
    loadState: RecapLoadState,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    onTogglePreviewMute: () -> Unit,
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
                onTogglePreviewMute = onTogglePreviewMute,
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
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(OledFloor)
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        MinimalChromeIconButton(
            onClick = onClose,
            contentDescription = stringResource(R.string.close),
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(horizontal = 12.dp, vertical = 12.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = stringResource(R.string.close),
                tint = Color.White,
                modifier = Modifier.size(22.dp),
            )
        }

        Column(
            modifier = Modifier.align(Alignment.Center),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Icon(
                painter = painterResource(R.drawable.ic_logo),
                contentDescription = null,
                tint = Color.Unspecified,
                modifier = Modifier.size(40.dp),
            )
            Spacer(Modifier.height(22.dp))
            Text(
                text = stringResource(R.string.peak_brand_headline),
                style = MaterialTheme.typography.headlineMedium.copy(
                    fontWeight = FontWeight.W800,
                    letterSpacing = (-0.6).sp,
                ),
                color = Color.White,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = stringResource(R.string.peak_loading_subtitle, RECAP_YEAR),
                style = MaterialTheme.typography.bodyMedium,
                color = Color.White.copy(alpha = 0.56f),
            )
            Spacer(Modifier.height(22.dp))
            CircularProgressIndicator(
                color = Color.White.copy(alpha = 0.80f),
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
    onTogglePreviewMute: () -> Unit,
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

    LaunchedEffect(current) {
        onSlideChanged(current)
        progress.snapTo(0f)
    }

    fun goTo(target: Int, animate: Boolean) {
        val next = target.coerceIn(0, RECAP_SLIDE_COUNT - 1)
        scope.launch {
            progress.snapTo(0f)
            if (animate) {
                pagerState.animateScrollToPage(next)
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
            goTo(target, animate = false)
        } else if (!forward && from == 0) {
            scope.launch { progress.snapTo(0f) }
        }
    }

    LaunchedEffect(current, held, sharing) {
        if (held || sharing) return@LaunchedEffect
        val remaining = ((1f - progress.value) * SLIDE_DURATION_MS).toInt().coerceAtLeast(0)
        if (current == RECAP_SLIDE_COUNT - 1) {
            // Final slide animates to full and rests open for Share / Play 2026 Mix.
            progress.animateTo(1f, tween(remaining, easing = LinearEasing))
            return@LaunchedEffect
        }
        progress.animateTo(1f, tween(remaining, easing = LinearEasing))
        goTo(current + 1, animate = true)
    }

    val stageArtworkUrl = remember(recap, current) { resolveSlideArtworkUrl(recap, current) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(OledFloor),
    ) {
        // Full-bleed artwork-first darkroom stage with slow Ken Burns motion & smooth crossfades.
        RecapCinemaBackdrop(
            artworkUrl = stageArtworkUrl,
            visualStyle = recap.visualStyle,
            slideIndex = current,
            crispArtwork = current == 2,
            animated = true,
            paused = held || sharing,
            kenBurnsDurationMs = SLIDE_DURATION_MS,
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
                    .padding(top = 56.dp, bottom = 8.dp),
            ) { pageIndex ->
                val pageOffset = (
                    (pagerState.currentPage - pageIndex) + pagerState.currentPageOffsetFraction
                ).absoluteValue.coerceIn(0f, 1f)
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            alpha = 1f - pageOffset * 0.65f
                            val scale = 1f - pageOffset * 0.03f
                            scaleX = scale
                            scaleY = scale
                        },
                ) {
                    PeakStorySlideContent(
                        slideIndex = pageIndex,
                        recap = recap,
                        isActive = pageIndex == current,
                        previewAvailable = previewAvailable,
                        isPreviewMuted = isPreviewMuted,
                    )
                }
            }
        }

        // Minimal top chrome: ultra-thin 2dp progress bars + icon-only Mute & Close.
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 10.dp),
        ) {
            SegmentedCinemaProgress(
                totalSegments = RECAP_SLIDE_COUNT,
                currentIndex = current,
                activeProgress = progress.value,
            )

            Spacer(Modifier.height(6.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                if (current in 1..5) {
                    Text(
                        text = recap.brandTitle,
                        style = MaterialTheme.typography.labelMedium.copy(
                            fontSize = 13.sp,
                            fontWeight = FontWeight.W700,
                            letterSpacing = (-0.2).sp,
                        ),
                        color = Color.White.copy(alpha = 0.72f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.padding(start = 4.dp),
                    )
                } else {
                    Spacer(Modifier.width(1.dp))
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    if (previewAvailable) {
                        val muteDesc = stringResource(
                            if (isPreviewMuted) R.string.peak_unmute_preview else R.string.peak_mute_preview,
                        )
                        MinimalChromeIconButton(
                            onClick = {
                                haptics.play(if (isPreviewMuted) Haptic.ToggleOn else Haptic.ToggleOff)
                                onTogglePreviewMute()
                            },
                            contentDescription = muteDesc,
                        ) {
                            Icon(
                                imageVector = if (isPreviewMuted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                                contentDescription = muteDesc,
                                tint = Color.White.copy(alpha = if (isPreviewMuted) 0.62f else 0.94f),
                                modifier = Modifier.size(20.dp),
                            )
                        }
                    }

                    MinimalChromeIconButton(
                        onClick = {
                            haptics.play(Haptic.Tap)
                            onClose()
                        },
                        contentDescription = stringResource(R.string.close),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = stringResource(R.string.close),
                            tint = Color.White.copy(alpha = 0.94f),
                            modifier = Modifier.size(21.dp),
                        )
                    }
                }
            }
        }

        // Slide 6 Action Bar: crisp solid white "Share" pill + subtle translucent "Play 2026 Mix" pill.
        AnimatedVisibility(
            visible = current == RECAP_SLIDE_COUNT - 1,
            enter = fadeIn(tween(240)) + slideInVertically(tween(280)) { it / 4 },
            exit = fadeOut(tween(160)) + slideOutVertically(tween(180)) { it / 4 },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = 18.dp),
        ) {
            val hasMixSongs = recap.mixPlaylistSongs.isNotEmpty()
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                // Primary: Share (solid crisp white pill with dark ink)
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(50.dp)
                        .clip(CircleShape)
                        .background(Color.White)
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
                        .padding(horizontal = 16.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        if (sharing) {
                            CircularProgressIndicator(
                                color = OledFloor,
                                strokeWidth = 2.dp,
                                modifier = Modifier.size(16.dp),
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.IosShare,
                                contentDescription = null,
                                tint = OledFloor,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                        Spacer(Modifier.width(7.dp))
                        Text(
                            text = stringResource(
                                if (sharing) R.string.peak_sharing_cta else R.string.peak_share_cta,
                            ),
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontSize = 15.sp,
                                fontWeight = FontWeight.W700,
                            ),
                            color = OledFloor,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Secondary: Play 2026 Mix (subtle translucent obsidian pill)
                Box(
                    modifier = Modifier
                        .weight(1.25f)
                        .height(50.dp)
                        .clip(CircleShape)
                        .background(
                            Color.White.copy(alpha = if (hasMixSongs) 0.14f else 0.08f),
                        )
                        .clickable(enabled = hasMixSongs) {
                            haptics.play(Haptic.Resume)
                            onPlayMix(recap.mixPlaylistSongs)
                        }
                        .padding(horizontal = 16.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        Icon(
                            imageVector = BitChordIcons.Play,
                            contentDescription = null,
                            tint = Color.White.copy(alpha = if (hasMixSongs) 0.96f else 0.40f),
                            modifier = Modifier.size(15.dp),
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.peak_play_mix_cta, recap.year),
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontSize = 15.sp,
                                fontWeight = FontWeight.W600,
                            ),
                            color = Color.White.copy(alpha = if (hasMixSongs) 0.96f else 0.40f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SegmentedCinemaProgress(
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
                    .height(2.dp)
                    .clip(RoundedCornerShape(100.dp))
                    .background(Color.White.copy(alpha = 0.22f)),
            ) {
                if (fill > 0f) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fill)
                            .background(Color.White),
                    )
                }
            }
        }
    }
}

@Composable
private fun MinimalChromeIconButton(
    onClick: () -> Unit,
    contentDescription: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    Box(
        modifier = modifier
            .size(40.dp)
            .clip(CircleShape)
            .clickable(onClickLabel = contentDescription, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        content()
    }
}
