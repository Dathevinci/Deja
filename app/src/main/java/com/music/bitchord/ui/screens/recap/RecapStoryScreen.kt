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
import androidx.compose.foundation.border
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
import androidx.compose.material.icons.rounded.PlayArrow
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.music.bitchord.R
import com.music.bitchord.data.model.Song
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapLoadState
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import com.music.bitchord.ui.theme.SystemBarIcons
import kotlinx.coroutines.launch

private const val SLIDE_DURATION_MS = 6_500L
private const val LEFT_TAP_ZONE_FRACTION = 0.30f

/**
 * Full-screen immersive Deja Echoes 2026 story experience.
 *
 * Supports segmented auto-advancing progress bars, hold-anywhere to pause,
 * tap left 30% / right 70% or horizontal swipe navigation, live audio preview
 * mute/unmute, high-res shareable poster export, and one-tap "Play My 2026 Mix".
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
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF14111E), Color(0xFF0A0A0E)),
                ),
            )
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        IconButtonCircle(
            onClick = onClose,
            contentDescription = stringResource(R.string.close),
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(16.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = stringResource(R.string.close),
                tint = Color.White,
                modifier = Modifier.size(20.dp),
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
                modifier = Modifier.size(48.dp),
            )
            Spacer(Modifier.height(20.dp))
            CircularProgressIndicator(
                color = Color.White,
                strokeWidth = 2.5.dp,
                modifier = Modifier.size(28.dp),
            )
            Spacer(Modifier.height(16.dp))
            Text(
                text = stringResource(R.string.echoes_loading_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.W700,
                color = Color.White,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = stringResource(R.string.echoes_loading_subtitle),
                style = MaterialTheme.typography.bodyMedium,
                color = Color.White.copy(alpha = 0.68f),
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

    val colors = remember(recap.visualStyle, current) {
        recap.visualStyle.palette.toComposeColors(current)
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
            // Rewind the opening slide cleanly on left tap.
            scope.launch { progress.snapTo(0f) }
        }
    }

    LaunchedEffect(current, held, sharing) {
        if (held || sharing) return@LaunchedEffect
        val remaining = ((1f - progress.value) * SLIDE_DURATION_MS).toInt().coerceAtLeast(0)
        if (current == RECAP_SLIDE_COUNT - 1) {
            // Final slide animates to full and stays open for Share Card / Play Mix.
            progress.animateTo(1f, tween(remaining, easing = LinearEasing))
            return@LaunchedEffect
        }
        progress.animateTo(1f, tween(remaining, easing = LinearEasing))
        goTo(current + 1, animate = true)
    }

    val chapterNames = listOf(
        stringResource(R.string.echoes_chapter_welcome),
        stringResource(R.string.echoes_chapter_milestones),
        stringResource(R.string.echoes_chapter_top_artist),
        stringResource(R.string.echoes_chapter_top_song),
        stringResource(R.string.echoes_chapter_top_five),
        stringResource(R.string.echoes_chapter_aura),
        stringResource(R.string.echoes_chapter_poster),
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black),
    ) {
        // Personalized animated mesh + generative Canvas motif behind all slides.
        RecapStyledBackdrop(
            style = recap.visualStyle,
            slideIndex = current,
            animated = true,
            modifier = Modifier.fillMaxSize(),
        )

        // Tap (30% left / 70% right) + Hold-to-Pause + Horizontal Swipe Pager.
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
                    .padding(top = 74.dp, bottom = 12.dp),
            ) { pageIndex ->
                EchoesStorySlideContent(
                    slideIndex = pageIndex,
                    recap = recap,
                    isActive = pageIndex == current,
                    previewAvailable = previewAvailable,
                    isPreviewMuted = isPreviewMuted,
                )
            }
        }

        // Top Segmented Progress Bars + Chrome (above tap layer so buttons never flip slides).
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(horizontal = 14.dp, vertical = 10.dp),
        ) {
            SegmentedStoryProgress(
                totalSegments = RECAP_SLIDE_COUNT,
                currentIndex = current,
                activeProgress = progress.value,
                accent = colors.accent,
            )

            Spacer(Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_logo),
                        contentDescription = null,
                        tint = Color.Unspecified,
                        modifier = Modifier.size(20.dp),
                    )
                    Column {
                        Text(
                            text = "${recap.brandTitle} ${recap.year}",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.W800,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = chapterNames.getOrElse(current) { "" },
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White.copy(alpha = 0.68f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    if (previewAvailable) {
                        IconButtonCircle(
                            onClick = {
                                haptics.play(if (isPreviewMuted) Haptic.ToggleOn else Haptic.ToggleOff)
                                onTogglePreviewMute()
                            },
                            contentDescription = stringResource(
                                if (isPreviewMuted) R.string.echoes_unmute_preview else R.string.echoes_mute_preview,
                            ),
                        ) {
                            Icon(
                                imageVector = if (isPreviewMuted) Icons.Rounded.VolumeOff else Icons.Rounded.VolumeUp,
                                contentDescription = stringResource(
                                    if (isPreviewMuted) R.string.echoes_unmute_preview else R.string.echoes_mute_preview,
                                ),
                                tint = if (isPreviewMuted) Color.White.copy(alpha = 0.78f) else colors.accent,
                                modifier = Modifier.size(19.dp),
                            )
                        }
                    }

                    IconButtonCircle(
                        onClick = {
                            haptics.play(Haptic.Tap)
                            onClose()
                        },
                        contentDescription = stringResource(R.string.close),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = stringResource(R.string.close),
                            tint = Color.White,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }

        // Slide 6 Interactive Dock (Share Card + Play My 2026 Mix), cleanly isolated from tap navigation.
        AnimatedVisibility(
            visible = current == RECAP_SLIDE_COUNT - 1,
            enter = fadeIn(tween(260)) + slideInVertically(tween(300)) { it / 3 },
            exit = fadeOut(tween(180)) + slideOutVertically(tween(200)) { it / 3 },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 16.dp),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                val hasMixSongs = recap.mixPlaylistSongs.isNotEmpty()
                // Primary CTA: Play My 2026 Mix
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(
                            if (hasMixSongs) {
                                Brush.horizontalGradient(listOf(colors.accent, colors.secondaryAccent))
                            } else {
                                Brush.horizontalGradient(
                                    listOf(Color.White.copy(alpha = 0.18f), Color.White.copy(alpha = 0.14f)),
                                )
                            },
                        )
                        .clickable(enabled = hasMixSongs) {
                            haptics.play(Haptic.Resume)
                            onPlayMix(recap.mixPlaylistSongs)
                        }
                        .padding(vertical = 15.dp, horizontal = 20.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.PlayArrow,
                            contentDescription = null,
                            tint = if (hasMixSongs) Color.Black else Color.White.copy(alpha = 0.55f),
                            modifier = Modifier.size(22.dp),
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.echoes_play_my_mix, recap.year),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.W800,
                            color = if (hasMixSongs) Color.Black else Color.White.copy(alpha = 0.55f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Secondary CTA: Share Card (high-res Bitmap -> PNG -> FileProvider ACTION_SEND)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White.copy(alpha = 0.14f))
                        .border(1.dp, Color.White.copy(alpha = 0.28f), RoundedCornerShape(16.dp))
                        .clickable(enabled = !sharing) {
                            haptics.play(Haptic.Select)
                            sharing = true
                            scope.launch {
                                val ok = shareRecapPoster(context, recap)
                                sharing = false
                                if (!ok) {
                                    Toast.makeText(
                                        context,
                                        context.getString(R.string.echoes_share_failed),
                                        Toast.LENGTH_SHORT,
                                    ).show()
                                }
                            }
                        }
                        .padding(vertical = 14.dp, horizontal = 20.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        if (sharing) {
                            CircularProgressIndicator(
                                color = Color.White,
                                strokeWidth = 2.dp,
                                modifier = Modifier.size(18.dp),
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.IosShare,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(19.dp),
                            )
                        }
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = stringResource(
                                if (sharing) R.string.echoes_sharing_card else R.string.echoes_share_card,
                            ),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.W700,
                            color = Color.White,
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
private fun SegmentedStoryProgress(
    totalSegments: Int,
    currentIndex: Int,
    activeProgress: Float,
    accent: Color,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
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
                    .height(3.dp)
                    .clip(RoundedCornerShape(100.dp))
                    .background(Color.White.copy(alpha = 0.24f)),
            ) {
                if (fill > 0f) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fill)
                            .clip(RoundedCornerShape(100.dp))
                            .background(
                                if (i == currentIndex) {
                                    Brush.horizontalGradient(listOf(Color.White, accent))
                                } else {
                                    Brush.horizontalGradient(listOf(Color.White, Color.White))
                                },
                            ),
                    )
                }
            }
        }
    }
}

@Composable
private fun IconButtonCircle(
    onClick: () -> Unit,
    contentDescription: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    Box(
        modifier = modifier
            .size(36.dp)
            .clip(CircleShape)
            .background(Color.Black.copy(alpha = 0.36f))
            .border(0.8.dp, Color.White.copy(alpha = 0.20f), CircleShape)
            .clickable(onClickLabel = contentDescription, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        content()
    }
}
