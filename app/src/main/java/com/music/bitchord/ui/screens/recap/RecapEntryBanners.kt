package com.music.bitchord.ui.screens.recap

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.music.bitchord.R
import com.music.bitchord.data.model.ROW_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RECAP_BRAND_NAME
import com.music.bitchord.data.recap.RECAP_YEAR
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.ui.components.PAGE_GUTTER
import com.music.bitchord.ui.haptics.Haptic
import com.music.bitchord.ui.haptics.rememberHaptics
import java.util.Locale

/**
 * Celebratory frosted-glass 2026 Year-in-Review hero banner for the top of [HomeScreen].
 * Styled in the user's own unique [RecapData.visualStyle] palette & motif; dismissible once viewed.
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
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(0) }
    val shape = RoundedCornerShape(24.dp)
    val heroArt = recap.topArtist?.artworkUrl ?: recap.topSong?.song?.thumbnailUrl

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 6.dp)
            .shadow(14.dp, shape, clip = false)
            .clip(shape)
            .border(
                width = 1.dp,
                brush = Brush.linearGradient(
                    listOf(
                        colors.accent.copy(alpha = 0.65f),
                        Color.White.copy(alpha = 0.16f),
                        colors.secondaryAccent.copy(alpha = 0.45f),
                    ),
                ),
                shape = shape,
            )
            .clickable {
                haptics.play(Haptic.Expand)
                onOpen()
            },
    ) {
        // Static backdrop inside scrolling feed so list scrolling stays fluid.
        RecapStyledBackdrop(
            style = style,
            slideIndex = 0,
            animated = false,
            blurRadius = 36.dp,
            motifAlpha = 0.78f,
            modifier = Modifier.matchParentSize(),
        )

        // Subtle frosted veil for crisp text readability.
        Box(
            modifier = Modifier
                .matchParentSize()
                .background(
                    Brush.horizontalGradient(
                        colors = listOf(
                            Color.Black.copy(alpha = 0.42f),
                            Color.Black.copy(alpha = 0.22f),
                        ),
                    ),
                ),
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp, vertical = 16.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(7.dp),
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_logo),
                        contentDescription = null,
                        tint = Color.Unspecified,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = "${recap.brandTitle.uppercase(Locale.ROOT)} '${recap.year % 100}",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.W800,
                        letterSpacing = 1.5.sp,
                        color = colors.accent,
                    )
                    Text(
                        text = "·",
                        color = Color.White.copy(alpha = 0.45f),
                        style = MaterialTheme.typography.labelSmall,
                    )
                    Text(
                        text = style.styleName,
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White.copy(alpha = 0.78f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }

                if (canDismiss) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(Color.Black.copy(alpha = 0.32f))
                            .clickable(
                                onClickLabel = stringResource(R.string.echoes_dismiss_banner),
                                onClick = {
                                    haptics.play(Haptic.Tap)
                                    onDismiss()
                                },
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = stringResource(R.string.echoes_dismiss_banner),
                            tint = Color.White.copy(alpha = 0.80f),
                            modifier = Modifier.size(16.dp),
                        )
                    }
                }
            }

            Spacer(Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = stringResource(R.string.echoes_home_banner_title, recap.year),
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontSize = 21.sp,
                            fontWeight = FontWeight.W800,
                        ),
                        color = Color.White,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.height(4.dp))
                    val teaser = remember(recap) {
                        if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
                            buildString {
                                append("${formatCompactNumber(recap.totalMinutes)} min")
                                recap.topArtist?.name?.let { append(" · $it") }
                                    ?: recap.topSong?.song?.title?.let { append(" · $it") }
                            }
                        } else {
                            "${recap.persona.title} · ${recap.styleOrSourceTeaser()}"
                        }
                    }
                    Text(
                        text = teaser,
                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                        color = Color.White.copy(alpha = 0.80f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }

                if (!heroArt.isNullOrBlank()) {
                    Spacer(Modifier.width(12.dp))
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .border(1.2.dp, colors.accent.copy(alpha = 0.65f), RoundedCornerShape(14.dp))
                            .background(Color.White.copy(alpha = 0.10f)),
                    ) {
                        AsyncImage(
                            model = heroArt.artworkAt(ROW_ART_PX),
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize(),
                        )
                    }
                }
            }

            Spacer(Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(100.dp))
                        .background(
                            Brush.horizontalGradient(listOf(colors.accent, colors.secondaryAccent)),
                        )
                        .padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PlayArrow,
                        contentDescription = null,
                        tint = Color.Black,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = stringResource(R.string.echoes_open_story_cta),
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.W800,
                        color = Color.Black,
                    )
                }

                PaletteDotStrip(style = style, dotSize = 9.dp)
            }
        }
    }
}

/**
 * Always-accessible Deja Echoes 2026 entry card for [LibraryScreen],
 * so users can revisit their personalized story anytime even after dismissing the Home banner.
 */
@Composable
fun RecapLibraryCard(
    recap: RecapData?,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val haptics = rememberHaptics()
    val shape = RoundedCornerShape(20.dp)
    val style = recap?.visualStyle
    val colors = remember(style) { style?.palette?.toComposeColors(0) }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 6.dp)
            .clip(shape)
            .border(
                width = 0.9.dp,
                color = (colors?.accent ?: Color(0xFF9C7CFF)).copy(alpha = 0.45f),
                shape = shape,
            )
            .clickable {
                haptics.play(Haptic.Expand)
                onOpen()
            },
    ) {
        if (style != null) {
            RecapStyledBackdrop(
                style = style,
                slideIndex = 0,
                animated = false,
                blurRadius = 28.dp,
                motifAlpha = 0.65f,
                modifier = Modifier.matchParentSize(),
            )
        } else {
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF281948), Color(0xFF151824), Color(0xFF2B1B36)),
                        ),
                    ),
            )
        }

        Box(
            modifier = Modifier
                .matchParentSize()
                .background(Color.Black.copy(alpha = 0.30f)),
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(13.dp))
                    .background(
                        (colors?.accent ?: Color(0xFF9C7CFF)).copy(alpha = 0.20f),
                    )
                    .border(
                        1.dp,
                        (colors?.accent ?: Color(0xFF9C7CFF)).copy(alpha = 0.50f),
                        RoundedCornerShape(13.dp),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Rounded.AutoAwesome,
                    contentDescription = null,
                    tint = colors?.accent ?: Color(0xFFCBB8FF),
                    modifier = Modifier.size(22.dp),
                )
            }

            Spacer(Modifier.width(14.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "${recap?.brandTitle ?: RECAP_BRAND_NAME} ${recap?.year ?: RECAP_YEAR}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.W800,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(2.dp))
                val subtitle = recap?.let {
                    "${it.visualStyle.styleName} · ${it.persona.title}"
                } ?: stringResource(R.string.echoes_library_card_subtitle)
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                    color = Color.White.copy(alpha = 0.76f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Spacer(Modifier.width(8.dp))

            Icon(
                imageVector = Icons.Rounded.ChevronRight,
                contentDescription = null,
                tint = Color.White.copy(alpha = 0.80f),
                modifier = Modifier.size(22.dp),
            )
        }
    }
}

/**
 * One-time launch celebration sheet shown the first time a user's 2026 Echoes is ready.
 * Dismissing marks [AppSettings.recap2026Seen] so it never interrupts more than once.
 */
@Composable
fun RecapLaunchSpotlightContent(
    recap: RecapData,
    onExperience: () -> Unit,
    onDismiss: () -> Unit,
) {
    val haptics = rememberHaptics()
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(0) }
    val cardShape = RoundedCornerShape(26.dp)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp)
            .padding(bottom = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(cardShape)
                .border(
                    width = 1.2.dp,
                    brush = Brush.linearGradient(listOf(colors.accent, colors.secondaryAccent)),
                    shape = cardShape,
                ),
        ) {
            RecapStyledBackdrop(
                style = style,
                slideIndex = 0,
                animated = true,
                blurRadius = 42.dp,
                modifier = Modifier.matchParentSize(),
            )
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 22.dp, vertical = 26.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_logo),
                        contentDescription = null,
                        tint = Color.Unspecified,
                        modifier = Modifier.size(22.dp),
                    )
                    Text(
                        text = "${recap.brandTitle.uppercase(Locale.ROOT)} · ${recap.year}",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.W800,
                        letterSpacing = 1.8.sp,
                        color = colors.accent,
                    )
                }

                Spacer(Modifier.height(14.dp))

                Text(
                    text = stringResource(R.string.echoes_launch_prompt_title, recap.year),
                    style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.W800),
                    color = Color.White,
                    textAlign = TextAlign.Center,
                )

                Spacer(Modifier.height(8.dp))

                Text(
                    text = stringResource(
                        R.string.echoes_launch_prompt_body,
                        style.styleName,
                        recap.persona.title,
                    ),
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.84f),
                    textAlign = TextAlign.Center,
                )

                Spacer(Modifier.height(16.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    PaletteDotStrip(style = style, dotSize = 11.dp)
                    Text(
                        text = style.signatureCode,
                        style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                        color = Color.White.copy(alpha = 0.78f),
                    )
                }
            }
        }

        Spacer(Modifier.height(18.dp))

        // Primary CTA
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Brush.horizontalGradient(listOf(colors.accent, colors.secondaryAccent)))
                .clickable {
                    haptics.play(Haptic.Expand)
                    onExperience()
                }
                .padding(vertical = 15.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = stringResource(R.string.echoes_launch_prompt_cta, recap.year),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.W800,
                color = Color.Black,
            )
        }

        Spacer(Modifier.height(10.dp))

        // Secondary dismiss
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .clickable {
                    haptics.play(Haptic.Tap)
                    onDismiss()
                }
                .padding(vertical = 12.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = stringResource(R.string.later),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.W600,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

private fun RecapData.styleOrSourceTeaser(): String =
    sourceBadgeLabel.ifBlank { visualStyle.styleName }
