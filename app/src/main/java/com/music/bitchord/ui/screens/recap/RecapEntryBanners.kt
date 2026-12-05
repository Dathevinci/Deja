package com.music.bitchord.ui.screens.recap

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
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
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.PeakChapterTheme
import com.music.bitchord.data.recap.PeakFieldKind
import com.music.bitchord.data.recap.PeakTokens
import com.music.bitchord.data.recap.RECAP_BRAND_NAME
import com.music.bitchord.data.recap.RECAP_YEAR
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.ui.components.PAGE_GUTTER
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import com.music.bitchord.ui.icons.BitChordIcons

private val EntryCardShape = RoundedCornerShape(12.dp)

/**
 * Thermal dark-ground entry banner for the top of [HomeScreen].
 *
 * Uses `#1C1C1C` ground, a subtle corner glow in the user's deterministic signature
 * chapter theme, holographic CardPack foil edge accent, bold extended `That's peak`
 * headline set strictly in `key`, honest listening total, and sharp `0dp` artwork tile.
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
    val theme = recap.visualStyle.signatureTheme
    val heroArt = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val defaultSubtitle = stringResource(R.string.peak_year_in_music)
    val subtitle = remember(recap, defaultSubtitle) {
        if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
            buildString {
                if (recap.totalHours >= 2L) {
                    append("${formatCompactNumber(recap.totalHours)} hrs")
                } else {
                    append("${formatCompactNumber(recap.totalMinutes)} min")
                }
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

    PeakEntryCard(
        year = recap.year,
        title = recap.brandTitle,
        subtitle = subtitle,
        artworkUrl = heroArt,
        theme = theme,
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

/** Always-accessible "That's peak" entry card for [LibraryScreen]. */
@Composable
fun RecapLibraryCard(
    recap: RecapData?,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val haptics = rememberHaptics()
    val theme = recap?.visualStyle?.signatureTheme ?: PeakChapterTheme.LILAC
    val heroArt = recap?.topArtist?.artworkUrl
        ?: recap?.topSong?.song?.thumbnailUrl
        ?: recap?.heroArtworkUrls?.firstOrNull()
    val defaultSubtitle = stringResource(R.string.peak_year_in_music)
    val subtitle = remember(recap, defaultSubtitle) {
        if (recap != null && !recap.isStarterEdition && recap.totalMinutes > 0L) {
            if (recap.totalHours >= 2L) {
                "${formatCompactNumber(recap.totalHours)} hrs listened"
            } else {
                "${formatCompactNumber(recap.totalMinutes)} min listened"
            }
        } else {
            defaultSubtitle
        }
    }

    PeakEntryCard(
        year = recap?.year ?: RECAP_YEAR,
        title = recap?.brandTitle ?: RECAP_BRAND_NAME,
        subtitle = subtitle,
        artworkUrl = heroArt,
        theme = theme,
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
private fun PeakEntryCard(
    year: Int,
    title: String,
    subtitle: String,
    artworkUrl: String?,
    theme: PeakChapterTheme,
    canDismiss: Boolean,
    onOpen: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = remember(theme) { theme.toPeakColors() }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 6.dp)
            .clip(EntryCardShape)
            .background(PeakGroundColor)
            .border(1.dp, Color(PeakTokens.CARD_STROKE_ARGB), EntryCardShape)
            .clickable(onClick = onOpen),
    ) {
        // Subtle corner thermal glow + sharp 5dp CardPack foil vertical accent strip.
        Canvas(modifier = Modifier.matchParentSize()) {
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(colors.keyGlow.copy(alpha = 0.65f), Color.Transparent),
                    center = Offset(size.width * 0.94f, size.height * 0.85f),
                    radius = size.width * 0.52f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(colors.keyGlowRest.copy(alpha = 0.55f), Color.Transparent),
                    center = Offset(size.width * 0.12f, 0f),
                    radius = size.width * 0.36f,
                ),
            )
            drawRect(
                brush = Brush.verticalGradient(
                    0.00f to Color(PeakTokens.FOIL_SILVER_ARGB),
                    0.28f to Color(PeakTokens.FOIL_MINT_ARGB),
                    0.50f to Color(PeakTokens.FOIL_TEAL_ARGB),
                    0.74f to Color(PeakTokens.FOIL_ORCHID_ARGB),
                    1.00f to Color(PeakTokens.FOIL_LAVENDER_ARGB),
                ),
                topLeft = Offset.Zero,
                size = androidx.compose.ui.geometry.Size(5.dp.toPx(), size.height),
            )
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 18.dp, end = if (canDismiss) 10.dp else 16.dp, top = 14.dp, bottom = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (!artworkUrl.isNullOrBlank()) {
                // Sharp 0dp-radius cover tile (zero border radius per study tokens).
                Box(
                    modifier = Modifier
                        .size(54.dp)
                        .clip(RectangleShape)
                        .background(PeakSurfaceColor),
                ) {
                    AsyncImage(
                        model = artworkUrl.artworkAt(CARD_ART_PX),
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                }
                Spacer(Modifier.width(14.dp))
            }

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = year.toString(),
                    style = PeakType.displayLight(size = 11.sp, lineHeight = 14.sp).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.key,
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = title,
                    style = PeakType.displayWide(size = 19.sp, lineHeight = 23.sp),
                    color = colors.key,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = subtitle,
                    style = PeakType.body(size = 13.5.sp, lineHeight = 17.sp).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.key.copy(alpha = 0.78f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Spacer(Modifier.width(10.dp))

            if (canDismiss) {
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .background(PeakScrimControlColor)
                        .clickable(
                            onClickLabel = stringResource(R.string.peak_dismiss_banner),
                            onClick = onDismiss,
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = stringResource(R.string.peak_dismiss_banner),
                        tint = PeakWhiteColor,
                        modifier = Modifier.size(15.dp),
                    )
                }
                Spacer(Modifier.width(6.dp))
            }

            Icon(
                imageVector = BitChordIcons.ChevronRight,
                contentDescription = null,
                tint = PeakWhiteColor,
                modifier = Modifier.size(16.dp),
            )
        }
    }
}

/**
 * One-time launch spotlight sheet shown once on v1.8.0 when a user's
 * 2026 "That's peak" story is ready.
 */
@Composable
fun RecapLaunchSpotlightContent(
    recap: RecapData,
    onExperience: () -> Unit,
    onDismiss: () -> Unit,
) {
    val haptics = rememberHaptics()
    val theme = recap.visualStyle.signatureTheme
    val colors = remember(theme) { theme.toPeakColors() }
    val stageShape = RoundedCornerShape(12.dp)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(PeakGroundColor)
            .navigationBarsPadding()
            .padding(horizontal = 24.dp)
            .padding(top = 6.dp, bottom = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // Signature thermal arcs preview stage with monochrome grain.
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(252.dp)
                .clip(stageShape)
                .background(PeakGroundColor)
                .border(1.dp, Color(PeakTokens.CARD_STROKE_ARGB), stageShape),
        ) {
            PeakFieldArtLayer(
                kind = PeakFieldKind.ARCS,
                theme = theme,
                initialPhaseSec = recap.visualStyle.fieldPhaseSec.toFloat(),
                animated = true,
                showGrain = true,
                resolutionWidth = 64,
                modifier = Modifier.fillMaxSize(),
            )

            Column(
                modifier = Modifier
                    .align(Alignment.Center)
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = recap.year.toString(),
                    style = PeakType.displayLight(size = 14.sp, lineHeight = 18.sp).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    text = stringResource(R.string.peak_brand_headline),
                    style = PeakType.displayWide(size = 34.sp, lineHeight = 38.sp),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(10.dp))
                val readyLine = if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
                    "${formatCompactNumber(recap.totalMinutes)} ${stringResource(R.string.peak_minutes_listened)}"
                } else {
                    stringResource(R.string.peak_launch_body, recap.year)
                }
                Text(
                    text = readyLine,
                    style = PeakType.body(size = 15.sp, lineHeight = 20.sp, weight = FontWeight.W700).copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.key,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        Spacer(Modifier.height(20.dp))

        // Primary CTA: crisp solid white "Watch" pill (#FFFFFF, ink #1C1C1C).
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .clip(CircleShape)
                .background(PeakWhiteColor)
                .clickable {
                    haptics.play(Haptic.Expand)
                    onExperience()
                },
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = stringResource(R.string.peak_launch_watch),
                style = PeakType.body(size = 16.sp, lineHeight = 20.sp, weight = FontWeight.W700),
                color = PeakGroundColor,
                textAlign = TextAlign.Center,
            )
        }

        Spacer(Modifier.height(8.dp))

        // Secondary: understated "Not now" muted white chrome action.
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
                style = PeakType.body(size = 15.sp, lineHeight = 20.sp, weight = FontWeight.W500),
                color = PeakWhiteMutedColor,
                textAlign = TextAlign.Center,
            )
        }
    }
}
