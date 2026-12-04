package com.music.bitchord.ui.screens.recap

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.music.bitchord.R
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RECAP_BRAND_NAME
import com.music.bitchord.data.recap.RECAP_YEAR
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.ui.components.PAGE_GUTTER
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import com.music.bitchord.ui.icons.BitChordIcons
import com.music.bitchord.ui.theme.AccentRed

private val DefaultSurface = Color(0xFF101014)
private val SheetFloor = Color(0xFF09090C)
private val EntryCardShape = RoundedCornerShape(18.dp)

/**
 * Clean Deja-native editorial card for the top of [HomeScreen].
 *
 * Dark obsidian surface with subtle top-artwork bleed on the right, crisp year kicker,
 * bold "That's peak" headline, understated subtitle, and minimal chevron.
 */
@Composable
fun RecapHomeHeroBanner(
    recap: RecapData,
    canDismiss: Boolean,
    onOpen: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val haptics = rememberHaptics()
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val heroArt = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val defaultSubtitle = stringResource(R.string.peak_year_in_music)
    val subtitle = remember(recap, defaultSubtitle) {
        if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
            buildString {
                append("${formatCompactNumber(recap.totalMinutes)} min")
                val highlight = recap.topArtist?.name ?: recap.topSong?.song?.title
                if (!highlight.isNullOrBlank()) {
                    append(" · ")
                    append(highlight)
                }
            }
        } else {
            defaultSubtitle
        }
    }

    EditorialEntryCard(
        year = recap.year,
        title = recap.brandTitle,
        subtitle = subtitle,
        artworkUrl = heroArt,
        surface = colors.surface,
        accent = colors.accent,
        artworkSaturation = recap.visualStyle.filmLook.artworkSaturation,
        canDismiss = canDismiss,
        onOpen = {
            haptics.play(Haptic.Expand)
            onOpen()
        },
        onDismiss = {
            haptics.play(Haptic.Tap)
            onDismiss()
        },
        modifier = modifier,
    )
}

/**
 * Always-accessible Deja-native editorial entry card for [LibraryScreen].
 */
@Composable
fun RecapLibraryCard(
    recap: RecapData?,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val haptics = rememberHaptics()
    val colors = remember(recap?.visualStyle) { recap?.visualStyle?.palette?.toCinemaColors() }
    val heroArt = recap?.topArtist?.artworkUrl
        ?: recap?.topSong?.song?.thumbnailUrl
        ?: recap?.heroArtworkUrls?.firstOrNull()

    EditorialEntryCard(
        year = recap?.year ?: RECAP_YEAR,
        title = recap?.brandTitle ?: RECAP_BRAND_NAME,
        subtitle = stringResource(R.string.peak_year_in_music),
        artworkUrl = heroArt,
        surface = colors?.surface ?: DefaultSurface,
        accent = colors?.accent ?: AccentRed,
        artworkSaturation = recap?.visualStyle?.filmLook?.artworkSaturation ?: 0.85f,
        canDismiss = false,
        onOpen = {
            haptics.play(Haptic.Expand)
            onOpen()
        },
        onDismiss = {},
        modifier = modifier,
    )
}

@Composable
private fun EditorialEntryCard(
    year: Int,
    title: String,
    subtitle: String,
    artworkUrl: String?,
    surface: Color,
    accent: Color,
    artworkSaturation: Float,
    canDismiss: Boolean,
    onOpen: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val saturationFilter = remember(artworkSaturation) {
        if (artworkSaturation >= 0.99f) {
            null
        } else {
            ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(artworkSaturation) })
        }
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 6.dp)
            .clip(EntryCardShape)
            .background(surface)
            .border(0.5.dp, Color.White.copy(alpha = 0.09f), EntryCardShape)
            .clickable(onClick = onOpen),
    ) {
        // Subtle real artwork bleed anchored on the right edge, fading smoothly into obsidian.
        if (!artworkUrl.isNullOrBlank()) {
            Box(
                modifier = Modifier
                    .matchParentSize(),
            ) {
                AsyncImage(
                    model = artworkUrl.artworkAt(CARD_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    colorFilter = saturationFilter,
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .fillMaxWidth(0.52f)
                        .fillMaxHeight()
                        .graphicsLayer { alpha = 0.56f },
                )
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .background(
                            Brush.horizontalGradient(
                                0.0f to surface,
                                0.46f to surface.copy(alpha = 0.96f),
                                0.72f to surface.copy(alpha = 0.62f),
                                1.0f to surface.copy(alpha = 0.34f),
                            ),
                        ),
                )
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 18.dp, end = if (canDismiss) 12.dp else 18.dp, top = 16.dp, bottom = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = year.toString(),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 11.sp,
                        fontWeight = FontWeight.W700,
                        letterSpacing = 2.4.sp,
                        fontFeatureSettings = "tnum",
                    ),
                    color = accent,
                )
                Spacer(Modifier.height(3.dp))
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleLarge.copy(
                        fontSize = 21.sp,
                        fontWeight = FontWeight.W800,
                        letterSpacing = (-0.5).sp,
                    ),
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontSize = 13.5.sp,
                        fontFeatureSettings = "tnum",
                    ),
                    color = Color.White.copy(alpha = 0.68f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Spacer(Modifier.width(12.dp))

            if (canDismiss) {
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .clickable(
                            onClickLabel = stringResource(R.string.peak_dismiss_banner),
                            onClick = onDismiss,
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = stringResource(R.string.peak_dismiss_banner),
                        tint = Color.White.copy(alpha = 0.56f),
                        modifier = Modifier.size(16.dp),
                    )
                }
                Spacer(Modifier.width(2.dp))
            }

            Icon(
                imageVector = BitChordIcons.ChevronRight,
                contentDescription = null,
                tint = Color.White.copy(alpha = 0.74f),
                modifier = Modifier.size(16.dp),
            )
        }
    }
}

/**
 * Clean dark cinema launch sheet shown once when a user's 2026 "That's peak" is ready.
 */
@Composable
fun RecapLaunchSpotlightContent(
    recap: RecapData,
    onExperience: () -> Unit,
    onDismiss: () -> Unit,
) {
    val haptics = rememberHaptics()
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val heroArt = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val saturationFilter = remember(recap.visualStyle.filmLook.artworkSaturation) {
        val sat = recap.visualStyle.filmLook.artworkSaturation
        if (sat >= 0.99f) null else ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(sat) })
    }
    val stageShape = RoundedCornerShape(20.dp)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(SheetFloor)
            .navigationBarsPadding()
            .padding(horizontal = 24.dp)
            .padding(top = 6.dp, bottom = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // Dark cinema artwork preview window.
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(236.dp)
                .clip(stageShape)
                .background(colors.backdropFloor)
                .border(0.5.dp, Color.White.copy(alpha = 0.10f), stageShape),
        ) {
            if (!heroArt.isNullOrBlank()) {
                AsyncImage(
                    model = heroArt.artworkAt(HEADER_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    colorFilter = saturationFilter,
                    modifier = Modifier.fillMaxSize(),
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            0.0f to colors.backdropFloor.copy(alpha = 0.34f),
                            0.48f to colors.backdropFloor.copy(alpha = 0.52f),
                            1.0f to colors.backdropFloor.copy(alpha = 0.96f),
                        ),
                    ),
            )

            Column(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .fillMaxWidth()
                    .padding(horizontal = 22.dp, vertical = 22.dp),
            ) {
                Text(
                    text = recap.year.toString(),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 11.sp,
                        fontWeight = FontWeight.W700,
                        letterSpacing = 3.2.sp,
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.accent,
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = stringResource(R.string.peak_brand_headline),
                    style = MaterialTheme.typography.displayLarge.copy(
                        fontSize = 36.sp,
                        lineHeight = 38.sp,
                        fontWeight = FontWeight.W800,
                        letterSpacing = (-1.1).sp,
                    ),
                    color = Color.White,
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = stringResource(R.string.peak_launch_body, recap.year),
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp),
                    color = Color.White.copy(alpha = 0.72f),
                )
            }
        }

        Spacer(Modifier.height(20.dp))

        // Primary CTA: crisp solid white "Watch" pill
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .clip(CircleShape)
                .background(Color.White)
                .clickable {
                    haptics.play(Haptic.Expand)
                    onExperience()
                },
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = stringResource(R.string.peak_launch_watch),
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 16.sp,
                    fontWeight = FontWeight.W700,
                ),
                color = SheetFloor,
                textAlign = TextAlign.Center,
            )
        }

        Spacer(Modifier.height(8.dp))

        // Secondary: understated "Not now" text action
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(44.dp)
                .clip(CircleShape)
                .clickable {
                    haptics.play(Haptic.Tap)
                    onDismiss()
                },
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = stringResource(R.string.peak_launch_not_now),
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 15.sp,
                    fontWeight = FontWeight.W500,
                ),
                color = Color.White.copy(alpha = 0.62f),
                textAlign = TextAlign.Center,
            )
        }
    }
}
