package com.music.bitchord.ui.screens.recap

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Headphones
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.music.bitchord.R
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.ROW_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapDataSource
import com.music.bitchord.data.recap.RecapMonthStat
import com.music.bitchord.data.recap.RecapVisualStyle
import com.music.bitchord.data.settings.AppSettings
import kotlinx.coroutines.delay
import java.util.Locale
import kotlin.math.roundToInt
import kotlin.math.roundToLong

internal const val RECAP_SLIDE_COUNT = 7

/** Dispatches one of the 7 Deja Echoes 2026 kinetic story slides. */
@Composable
internal fun EchoesStorySlideContent(
    slideIndex: Int,
    recap: RecapData,
    isActive: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    modifier: Modifier = Modifier,
) {
    when (slideIndex) {
        0 -> EchoesWelcomeSlide(recap = recap, isActive = isActive, modifier = modifier)
        1 -> EchoesMilestonesSlide(recap = recap, isActive = isActive, modifier = modifier)
        2 -> EchoesTopArtistSlide(recap = recap, isActive = isActive, modifier = modifier)
        3 -> EchoesTopSongSlide(
            recap = recap,
            isActive = isActive,
            previewAvailable = previewAvailable,
            isPreviewMuted = isPreviewMuted,
            modifier = modifier,
        )
        4 -> EchoesTopFiveSlide(recap = recap, isActive = isActive, modifier = modifier)
        5 -> EchoesAuraStyleSlide(recap = recap, isActive = isActive, modifier = modifier)
        else -> EchoesSummaryPosterSlide(recap = recap, isActive = isActive, modifier = modifier)
    }
}

// ── Slide 0: Welcome / Reveal Cover ─────────────────────────────────────────

@Composable
private fun EchoesWelcomeSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(0) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "welcome")

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.55f))

        // Collector edition pill + Deja mark
        Row(
            modifier = Modifier
                .staggerEntrance(reveal, 0f)
                .clip(RoundedCornerShape(100.dp))
                .background(Color.White.copy(alpha = 0.12f))
                .border(0.8.dp, colors.borderGlow.copy(alpha = 0.45f), RoundedCornerShape(100.dp))
                .padding(horizontal = 14.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(
                painter = painterResource(R.drawable.ic_logo),
                contentDescription = null,
                tint = Color.Unspecified,
                modifier = Modifier.size(18.dp),
            )
            Text(
                text = "${recap.brandTitle.uppercase(Locale.ROOT)} · ${recap.year}",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.W700,
                letterSpacing = flair.tagLetterSpacing(),
                color = Color.White,
            )
        }

        Spacer(Modifier.height(22.dp))

        // Listener greeting + avatar
        val avatarUrl = recap.listenerAvatarUrl
        if (!avatarUrl.isNullOrBlank()) {
            Box(
                modifier = Modifier
                    .staggerEntrance(reveal, 0.08f)
                    .size(72.dp)
                    .border(
                        width = 2.dp,
                        brush = Brush.linearGradient(listOf(colors.accent, colors.secondaryAccent)),
                        shape = CircleShape,
                    )
                    .padding(4.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.10f)),
            ) {
                AsyncImage(
                    model = avatarUrl.artworkAt(ROW_ART_PX),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            }
            Spacer(Modifier.height(14.dp))
        }

        val greeting = if (recap.listenerName.isNotBlank()) {
            stringResource(R.string.echoes_welcome_greeting, recap.listenerName)
        } else {
            stringResource(R.string.echoes_welcome_greeting_fallback)
        }
        Text(
            text = greeting,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.W600,
            color = Color.White.copy(alpha = 0.84f),
            textAlign = TextAlign.Center,
            modifier = Modifier.staggerEntrance(reveal, 0.12f),
        )

        Spacer(Modifier.height(8.dp))

        // Massive kinetic 2026 numeral
        Text(
            text = recap.year.toString(),
            style = MaterialTheme.typography.displayLarge.copy(
                fontFamily = flair.displayFontFamily(),
                fontSize = 82.sp,
                lineHeight = 84.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = flair.heroLetterSpacing(),
                brush = Brush.linearGradient(
                    colors = listOf(Color.White, colors.accent.copy(alpha = 0.96f), colors.secondaryAccent),
                ),
            ),
            textAlign = TextAlign.Center,
            modifier = Modifier.staggerEntrance(reveal, 0.18f),
        )

        Text(
            text = if (recap.isStarterEdition) {
                stringResource(R.string.echoes_welcome_starter_headline)
            } else {
                stringResource(R.string.echoes_welcome_headline)
            },
            style = MaterialTheme.typography.headlineMedium.copy(
                fontFamily = flair.displayFontFamily(),
                fontWeight = FontWeight.W700,
                letterSpacing = (-0.4).sp,
            ),
            color = Color.White,
            textAlign = TextAlign.Center,
            modifier = Modifier.staggerEntrance(reveal, 0.26f),
        )

        Spacer(Modifier.height(26.dp))

        // Unique personal visual style signature card
        RecapGlassCard(
            style = style,
            slideIndex = 0,
            highlightBorder = true,
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.34f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        tint = colors.accent,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = stringResource(R.string.echoes_your_unique_edition).uppercase(Locale.ROOT),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.W700,
                        letterSpacing = 1.6.sp,
                        color = colors.accent,
                    )
                }
                Spacer(Modifier.height(6.dp))
                Text(
                    text = style.styleName,
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.W800,
                    color = Color.White,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = style.styleTagline,
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.78f),
                    textAlign = TextAlign.Center,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(14.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    PaletteDotStrip(style = style, dotSize = 10.dp)
                    Text(
                        text = "·",
                        color = Color.White.copy(alpha = 0.4f),
                        style = MaterialTheme.typography.labelSmall,
                    )
                    Text(
                        text = style.signatureCode,
                        style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                        color = Color.White.copy(alpha = 0.75f),
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // Source blend badge + subtle cue
        SourcePillBadge(
            label = recap.sourceBadgeLabel,
            accent = colors.accent,
            modifier = Modifier.staggerEntrance(reveal, 0.44f),
        )
        Spacer(Modifier.height(10.dp))
        Text(
            text = stringResource(R.string.echoes_story_gesture_hint),
            style = MaterialTheme.typography.labelSmall,
            color = Color.White.copy(alpha = 0.52f),
            modifier = Modifier
                .padding(bottom = 12.dp)
                .staggerEntrance(reveal, 0.50f),
        )
    }
}

// ── Slide 1: Listening Time & Milestones ────────────────────────────────────

@Composable
private fun EchoesMilestonesSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(1) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "milestones")
    val countProgress = rememberCountProgress(isActive, key = "milestonesCount")

    val animatedMinutes = (recap.totalMinutes * countProgress).roundToLong()
    val animatedPlays = (recap.totalPlays * countProgress).roundToInt()
    val animatedSongs = (recap.distinctSongs * countProgress).roundToInt()
    val animatedDays = (recap.activeDays * countProgress).roundToInt()

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        Spacer(Modifier.height(14.dp))

        SlideEyebrow(
            icon = Icons.Rounded.Headphones,
            text = stringResource(R.string.echoes_milestones_kicker),
            accent = colors.accent,
            modifier = Modifier.staggerEntrance(reveal, 0f),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = if (recap.isStarterEdition) {
                stringResource(R.string.echoes_milestones_starter_title)
            } else {
                stringResource(R.string.echoes_milestones_title)
            },
            style = MaterialTheme.typography.headlineLarge.copy(
                fontFamily = flair.displayFontFamily(),
                fontWeight = FontWeight.W800,
                letterSpacing = flair.heroLetterSpacing(),
            ),
            color = Color.White,
            modifier = Modifier.staggerEntrance(reveal, 0.08f),
        )

        Spacer(Modifier.height(20.dp))

        // Main counter card
        RecapGlassCard(
            style = style,
            slideIndex = 1,
            highlightBorder = true,
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.16f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 22.dp, vertical = 22.dp),
            ) {
                if (recap.isStarterEdition) {
                    Text(
                        text = stringResource(R.string.echoes_starter_zero_headline),
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.W800,
                        color = Color.White,
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = stringResource(R.string.echoes_starter_zero_body),
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.78f),
                    )
                } else {
                    Text(
                        text = formatCompactNumber(animatedMinutes),
                        style = MaterialTheme.typography.displayLarge.copy(
                            fontFamily = flair.displayFontFamily(),
                            fontSize = 58.sp,
                            lineHeight = 60.sp,
                            fontWeight = FontWeight.W800,
                            brush = Brush.linearGradient(listOf(Color.White, colors.accent)),
                        ),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        text = stringResource(R.string.echoes_minutes_listened_label),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.W600,
                        color = Color.White.copy(alpha = 0.88f),
                    )
                    if (recap.totalHours > 0L) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = stringResource(
                                R.string.echoes_hours_equivalent,
                                formatCompactNumber(recap.totalHours),
                            ),
                            style = MaterialTheme.typography.bodyMedium,
                            color = colors.accent.copy(alpha = 0.92f),
                        )
                    }
                    if (recap.estimatedFromHistory) {
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = stringResource(R.string.echoes_estimated_from_history_note),
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White.copy(alpha = 0.56f),
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(14.dp))

        // Three crisp milestone tiles
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.26f),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            MilestoneTile(
                style = style,
                slideIndex = 1,
                icon = Icons.Rounded.MusicNote,
                value = formatCompactNumber(animatedPlays.toLong()),
                label = stringResource(R.string.echoes_stat_plays),
                accent = colors.accent,
                modifier = Modifier.weight(1f),
            )
            MilestoneTile(
                style = style,
                slideIndex = 1,
                icon = Icons.Rounded.GraphicEq,
                value = formatCompactNumber(animatedSongs.toLong()),
                label = stringResource(R.string.echoes_stat_tracks),
                accent = colors.secondaryAccent,
                modifier = Modifier.weight(1f),
            )
            MilestoneTile(
                style = style,
                slideIndex = 1,
                icon = Icons.Rounded.CalendarMonth,
                value = if (recap.activeDays > 0) formatCompactNumber(animatedDays.toLong()) else formatCompactNumber(recap.distinctArtists.toLong()),
                label = if (recap.activeDays > 0) {
                    stringResource(R.string.echoes_stat_days_active)
                } else {
                    stringResource(R.string.echoes_stat_artists)
                },
                accent = colors.accent,
                modifier = Modifier.weight(1f),
            )
        }

        // Streak & busiest day highlight row
        val busiestDay = remember(recap.busiestDayIso) { formatBusiestDay(recap.busiestDayIso) }
        val peakMonth = recap.peakMonthLabel
        val hasHighlights = recap.longestStreakDays > 1 || busiestDay != null || !peakMonth.isNullOrBlank()
        if (hasHighlights) {
            Spacer(Modifier.height(14.dp))
            RecapGlassCard(
                style = style,
                slideIndex = 1,
                shape = RoundedCornerShape(20.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .staggerEntrance(reveal, 0.34f),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    if (recap.longestStreakDays > 1) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.LocalFireDepartment,
                                contentDescription = null,
                                tint = colors.accent,
                                modifier = Modifier.size(18.dp),
                            )
                            Column {
                                Text(
                                    text = stringResource(R.string.echoes_streak_days, recap.longestStreakDays),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.W700,
                                    color = Color.White,
                                )
                                Text(
                                    text = stringResource(R.string.echoes_longest_streak),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White.copy(alpha = 0.62f),
                                )
                            }
                        }
                    } else if (!peakMonth.isNullOrBlank()) {
                        Column {
                            Text(
                                text = peakMonth,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.W700,
                                color = Color.White,
                            )
                            Text(
                                text = stringResource(R.string.echoes_peak_month),
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White.copy(alpha = 0.62f),
                            )
                        }
                    }

                    if (busiestDay != null) {
                        Column(horizontalAlignment = Alignment.End) {
                            Text(
                                text = busiestDay,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.W700,
                                color = Color.White,
                            )
                            Text(
                                text = if (recap.busiestDayMinutes > 0L) {
                                    stringResource(
                                        R.string.echoes_busiest_day_minutes,
                                        formatMinutesShort(recap.busiestDayMinutes),
                                    )
                                } else {
                                    stringResource(R.string.echoes_busiest_day)
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White.copy(alpha = 0.62f),
                            )
                        }
                    }
                }
            }
        }

        // Monthly listening cadence sparkline if non-empty
        val hasMonthlyData = remember(recap.monthlyStats) {
            recap.monthlyStats.any { it.minutes > 0L || it.plays > 0 }
        }
        if (hasMonthlyData) {
            Spacer(Modifier.height(14.dp))
            MonthlySparklineCard(
                months = recap.monthlyStats,
                style = style,
                accent = colors.accent,
                secondary = colors.secondaryAccent,
                progress = countProgress,
                modifier = Modifier
                    .fillMaxWidth()
                    .staggerEntrance(reveal, 0.42f),
            )
        }

        Spacer(Modifier.weight(1f))
    }
}

@Composable
private fun MilestoneTile(
    style: RecapVisualStyle,
    slideIndex: Int,
    icon: ImageVector,
    value: String,
    label: String,
    accent: Color,
    modifier: Modifier = Modifier,
) {
    RecapGlassCard(
        style = style,
        slideIndex = slideIndex,
        shape = RoundedCornerShape(20.dp),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.Start,
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(18.dp),
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.W800,
                color = Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.68f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun MonthlySparklineCard(
    months: List<RecapMonthStat>,
    style: RecapVisualStyle,
    accent: Color,
    secondary: Color,
    progress: Float,
    modifier: Modifier = Modifier,
) {
    val maxWeight = remember(months) {
        months.maxOfOrNull { if (it.minutes > 0L) it.minutes.toFloat() else it.plays.toFloat() }
            ?.coerceAtLeast(1f)
            ?: 1f
    }
    RecapGlassCard(
        style = style,
        slideIndex = 1,
        shape = RoundedCornerShape(20.dp),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
        ) {
            Text(
                text = stringResource(R.string.echoes_yearly_rhythm).uppercase(Locale.ROOT),
                style = MaterialTheme.typography.labelSmall,
                letterSpacing = 1.4.sp,
                color = Color.White.copy(alpha = 0.66f),
            )
            Spacer(Modifier.height(12.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(64.dp),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.Bottom,
            ) {
                months.take(12).forEach { m ->
                    val raw = if (m.minutes > 0L) m.minutes.toFloat() else m.plays.toFloat()
                    val fraction = ((raw / maxWeight).coerceIn(0.08f, 1f)) * progress
                    val isPeak = raw >= maxWeight * 0.99f && raw > 0f
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom,
                    ) {
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth(),
                            contentAlignment = Alignment.BottomCenter,
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(0.76f)
                                    .fillMaxHeight(fraction.coerceIn(0.08f, 1f))
                                    .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                                    .background(
                                        if (isPeak) {
                                            Brush.verticalGradient(listOf(accent, secondary))
                                        } else {
                                            Brush.verticalGradient(
                                                listOf(
                                                    Color.White.copy(alpha = 0.56f),
                                                    Color.White.copy(alpha = 0.18f),
                                                ),
                                            )
                                        },
                                    ),
                            )
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = m.shortLabel.take(1),
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                            color = if (isPeak) accent else Color.White.copy(alpha = 0.52f),
                        )
                    }
                }
            }
        }
    }
}

// ── Slide 2: Top Artist Reveal ──────────────────────────────────────────────

@Composable
private fun EchoesTopArtistSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(2) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "topArtist")
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()

    val artist = recap.topArtist
    val displayName = artist?.name
        ?: recap.topSong?.song?.artist?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.echoes_starter_artist_placeholder)
    val artworkUrl = artist?.artworkUrl ?: recap.topSong?.song?.thumbnailUrl

    val pulseScale = if (!reduceAnimation && isActive) {
        val t = rememberInfiniteTransition(label = "artistHalo")
        val v by t.animateFloat(
            initialValue = 0.96f,
            targetValue = 1.06f,
            animationSpec = infiniteRepeatable(
                animation = tween(2200, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse,
            ),
            label = "artistHaloScale",
        )
        v
    } else {
        1f
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(14.dp))

        SlideEyebrow(
            icon = Icons.Rounded.Person,
            text = stringResource(R.string.echoes_top_artist_kicker),
            accent = colors.accent,
            modifier = Modifier
                .align(Alignment.Start)
                .staggerEntrance(reveal, 0f),
        )

        Spacer(Modifier.height(8.dp))

        Text(
            text = if (artist != null) {
                stringResource(R.string.echoes_top_artist_lead)
            } else {
                stringResource(R.string.echoes_top_artist_starter_lead)
            },
            style = MaterialTheme.typography.headlineMedium.copy(
                fontFamily = flair.displayFontFamily(),
                fontWeight = FontWeight.W700,
            ),
            color = Color.White.copy(alpha = 0.90f),
            modifier = Modifier
                .align(Alignment.Start)
                .staggerEntrance(reveal, 0.08f),
        )

        Spacer(Modifier.weight(0.6f))

        // Glowing artwork halo frame
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.staggerEntrance(reveal, 0.16f),
        ) {
            Box(
                modifier = Modifier
                    .size(258.dp)
                    .graphicsLayer {
                        scaleX = pulseScale
                        scaleY = pulseScale
                    }
                    .clip(CircleShape)
                    .background(
                        Brush.radialGradient(
                            colors = listOf(
                                colors.accent.copy(alpha = 0.45f),
                                colors.secondaryAccent.copy(alpha = 0.18f),
                                Color.Transparent,
                            ),
                        ),
                    ),
            )
            Box(
                modifier = Modifier
                    .size(220.dp)
                    .shadow(24.dp, CircleShape, clip = false)
                    .border(
                        width = 3.dp,
                        brush = Brush.linearGradient(listOf(colors.accent, Color.White.copy(alpha = 0.7f), colors.secondaryAccent)),
                        shape = CircleShape,
                    )
                    .padding(5.dp)
                    .clip(CircleShape)
                    .background(Color(0xFF141418)),
                contentAlignment = Alignment.Center,
            ) {
                if (!artworkUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = artworkUrl.artworkAt(HEADER_ART_PX),
                        contentDescription = displayName,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                } else {
                    Text(
                        text = displayName.trim().take(1).uppercase(Locale.ROOT).ifEmpty { "♪" },
                        style = MaterialTheme.typography.displayLarge.copy(fontSize = 68.sp),
                        color = colors.accent,
                    )
                }
            }
        }

        Spacer(Modifier.height(26.dp))

        Text(
            text = displayName,
            style = MaterialTheme.typography.displayLarge.copy(
                fontFamily = flair.displayFontFamily(),
                fontSize = 36.sp,
                lineHeight = 40.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = flair.heroLetterSpacing(),
            ),
            color = Color.White,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.staggerEntrance(reveal, 0.26f),
        )

        Spacer(Modifier.height(16.dp))

        // Fan badge + play stats card
        RecapGlassCard(
            style = style,
            slideIndex = 2,
            highlightBorder = true,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.34f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                val fanShare = artist?.fanSharePercent
                val fanBadgeText = when {
                    fanShare != null && fanShare in 1..100 ->
                        stringResource(R.string.echoes_artist_fan_share, fanShare)
                    artist != null ->
                        stringResource(R.string.echoes_artist_number_one_badge, recap.year)
                    else ->
                        stringResource(R.string.echoes_artist_starter_badge)
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        tint = colors.accent,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = fanBadgeText,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.W700,
                        color = colors.accent,
                        textAlign = TextAlign.Center,
                    )
                }
                if (artist != null && (artist.plays > 0 || artist.minutes > 0L)) {
                    Spacer(Modifier.height(6.dp))
                    val statLine = buildString {
                        if (artist.plays > 0) append(formatPlaysLabel(artist.plays))
                        if (artist.minutes > 0L) {
                            if (isNotEmpty()) append(" · ")
                            append(formatMinutesShort(artist.minutes))
                        }
                    }
                    Text(
                        text = statLine,
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.80f),
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))
    }
}

// ── Slide 3: Top Song Spotlight ─────────────────────────────────────────────

@Composable
private fun EchoesTopSongSlide(
    recap: RecapData,
    isActive: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(3) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "topSong")
    val topSong = recap.topSong ?: recap.topSongs.firstOrNull()
    val artworkUrl = topSong?.song?.thumbnailUrl

    Box(modifier = modifier.fillMaxSize()) {
        // Full-bleed blurred sleeve atmospheric layer
        if (!artworkUrl.isNullOrBlank()) {
            AsyncImage(
                model = artworkUrl.artworkAt(HEADER_ART_PX),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxSize()
                    .blur(32.dp)
                    .alpha(0.30f),
            )
            Box(
                Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color.Black.copy(alpha = 0.36f),
                                Color.Black.copy(alpha = 0.24f),
                                colors.baseDark.copy(alpha = 0.72f),
                            ),
                        ),
                    ),
            )
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Spacer(Modifier.height(14.dp))

            SlideEyebrow(
                icon = Icons.Rounded.MusicNote,
                text = stringResource(R.string.echoes_top_song_kicker),
                accent = colors.accent,
                modifier = Modifier
                    .align(Alignment.Start)
                    .staggerEntrance(reveal, 0f),
            )

            Spacer(Modifier.height(8.dp))

            Text(
                text = if (topSong != null) {
                    stringResource(R.string.echoes_top_song_lead)
                } else {
                    stringResource(R.string.echoes_top_song_starter_lead)
                },
                style = MaterialTheme.typography.headlineMedium.copy(
                    fontFamily = flair.displayFontFamily(),
                    fontWeight = FontWeight.W700,
                ),
                color = Color.White.copy(alpha = 0.90f),
                modifier = Modifier
                    .align(Alignment.Start)
                    .staggerEntrance(reveal, 0.08f),
            )

            Spacer(Modifier.weight(0.55f))

            // Elevated sleeve card
            Box(
                modifier = Modifier
                    .staggerEntrance(reveal, 0.16f)
                    .size(232.dp)
                    .shadow(28.dp, RoundedCornerShape(28.dp), clip = false)
                    .border(
                        width = 1.6.dp,
                        brush = Brush.linearGradient(
                            listOf(
                                colors.accent.copy(alpha = 0.85f),
                                Color.White.copy(alpha = 0.30f),
                                colors.secondaryAccent.copy(alpha = 0.75f),
                            ),
                        ),
                        shape = RoundedCornerShape(28.dp),
                    )
                    .clip(RoundedCornerShape(28.dp))
                    .background(Color(0xFF16161B)),
                contentAlignment = Alignment.Center,
            ) {
                if (!artworkUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = artworkUrl.artworkAt(HEADER_ART_PX),
                        contentDescription = topSong?.song?.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                } else {
                    Icon(
                        imageVector = Icons.Rounded.MusicNote,
                        contentDescription = null,
                        tint = colors.accent,
                        modifier = Modifier.size(64.dp),
                    )
                }
            }

            Spacer(Modifier.height(22.dp))

            // Animated equalizer bars
            AnimatedEqualizerBars(
                active = isActive && (!isPreviewMuted || !previewAvailable),
                accent = colors.accent,
                secondary = colors.secondaryAccent,
                modifier = Modifier.staggerEntrance(reveal, 0.24f),
            )

            Spacer(Modifier.height(14.dp))

            Text(
                text = topSong?.song?.title ?: stringResource(R.string.echoes_starter_song_placeholder),
                style = MaterialTheme.typography.headlineLarge.copy(
                    fontFamily = flair.displayFontFamily(),
                    fontSize = 30.sp,
                    lineHeight = 34.sp,
                    fontWeight = FontWeight.W800,
                    letterSpacing = flair.heroLetterSpacing(),
                ),
                color = Color.White,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.staggerEntrance(reveal, 0.28f),
            )

            val songArtist = topSong?.song?.artist.orEmpty()
            if (songArtist.isNotBlank()) {
                Spacer(Modifier.height(4.dp))
                Text(
                    text = songArtist,
                    style = MaterialTheme.typography.titleMedium,
                    color = Color.White.copy(alpha = 0.76f),
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.staggerEntrance(reveal, 0.34f),
                )
            }

            Spacer(Modifier.height(16.dp))

            // Replay count + preview status pill
            RecapGlassCard(
                style = style,
                slideIndex = 3,
                highlightBorder = true,
                shape = RoundedCornerShape(20.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .staggerEntrance(reveal, 0.40f),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = when {
                                topSong != null && topSong.plays > 0 ->
                                    stringResource(R.string.echoes_replayed_count, topSong.plays)
                                topSong != null && topSong.fromYouTubeRecap ->
                                    stringResource(R.string.echoes_yt_recap_top_pick)
                                else ->
                                    stringResource(R.string.echoes_ready_to_spin)
                            },
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.W700,
                            color = Color.White,
                        )
                        val detail = when {
                            topSong != null && topSong.minutes > 0L ->
                                stringResource(
                                    R.string.echoes_track_minutes_total,
                                    formatMinutesShort(topSong.minutes),
                                )
                            previewAvailable && !isPreviewMuted ->
                                stringResource(R.string.echoes_preview_playing)
                            previewAvailable ->
                                stringResource(R.string.echoes_preview_muted_hint)
                            else ->
                                stringResource(R.string.echoes_number_one_anthem, recap.year)
                        }
                        Text(
                            text = detail,
                            style = MaterialTheme.typography.labelMedium,
                            color = colors.accent.copy(alpha = 0.92f),
                        )
                    }
                    Text(
                        text = "#1",
                        style = MaterialTheme.typography.headlineMedium.copy(
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.W800,
                        ),
                        color = colors.accent,
                    )
                }
            }

            Spacer(Modifier.weight(1f))
        }
    }
}

@Composable
private fun AnimatedEqualizerBars(
    active: Boolean,
    accent: Color,
    secondary: Color,
    modifier: Modifier = Modifier,
) {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val running = active && !reduceAnimation
    val barCount = 5
    val phases = listOf(0.35f, 0.85f, 0.55f, 0.95f, 0.45f)
    val transition = if (running) rememberInfiniteTransition(label = "eqBars") else null

    Row(
        modifier = modifier.height(24.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        for (i in 0 until barCount) {
            val heightFraction = if (transition != null) {
                val animated by transition.animateFloat(
                    initialValue = 0.22f,
                    targetValue = 1f,
                    animationSpec = infiniteRepeatable(
                        animation = tween(
                            durationMillis = 420 + i * 110,
                            easing = FastOutSlowInEasing,
                        ),
                        repeatMode = RepeatMode.Reverse,
                    ),
                    label = "eqBar$i",
                )
                animated
            } else {
                if (active) phases[i] else 0.25f
            }
            Box(
                modifier = Modifier
                    .width(4.dp)
                    .fillMaxHeight(heightFraction.coerceIn(0.2f, 1f))
                    .clip(RoundedCornerShape(100.dp))
                    .background(
                        Brush.verticalGradient(
                            colors = if (i % 2 == 0) listOf(accent, Color.White) else listOf(secondary, accent),
                        ),
                    ),
            )
        }
    }
}

// ── Slide 4: Top 5 Songs & Top 5 Artists Ranked Deck ────────────────────────

@Composable
private fun EchoesTopFiveSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(4) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "topFive")

    val songs = recap.topSongs.take(5)
    val artists = recap.topArtists.take(5)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
    ) {
        Spacer(Modifier.height(10.dp))

        SlideEyebrow(
            icon = Icons.Rounded.GraphicEq,
            text = stringResource(R.string.echoes_top_five_kicker),
            accent = colors.accent,
            modifier = Modifier.staggerEntrance(reveal, 0f),
        )

        Spacer(Modifier.height(6.dp))

        Text(
            text = stringResource(R.string.echoes_top_five_title),
            style = MaterialTheme.typography.headlineMedium.copy(
                fontFamily = flair.displayFontFamily(),
                fontSize = 26.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = flair.heroLetterSpacing(),
            ),
            color = Color.White,
            modifier = Modifier.staggerEntrance(reveal, 0.06f),
        )

        Spacer(Modifier.height(14.dp))

        // Top 5 Songs frosted glass deck
        RecapGlassCard(
            style = style,
            slideIndex = 4,
            highlightBorder = true,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.12f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = stringResource(R.string.echoes_top_songs_heading).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall,
                    letterSpacing = 1.6.sp,
                    color = colors.accent,
                )
                if (songs.isEmpty()) {
                    Text(
                        text = stringResource(R.string.echoes_top_songs_empty_hint),
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.72f),
                        modifier = Modifier.padding(vertical = 8.dp),
                    )
                } else {
                    songs.forEachIndexed { idx, stat ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .staggerEntrance(reveal, 0.16f + idx * 0.06f),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = String.format(Locale.ROOT, "%02d", idx + 1),
                                style = MaterialTheme.typography.labelMedium.copy(
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.W800,
                                ),
                                color = if (idx == 0) colors.accent else Color.White.copy(alpha = 0.56f),
                                modifier = Modifier.width(24.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Box(
                                modifier = Modifier
                                    .size(42.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color.White.copy(alpha = 0.10f)),
                                contentAlignment = Alignment.Center,
                            ) {
                                if (!stat.song.thumbnailUrl.isNullOrBlank()) {
                                    AsyncImage(
                                        model = stat.song.thumbnailUrl.artworkAt(ROW_ART_PX),
                                        contentDescription = stat.song.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.fillMaxSize(),
                                    )
                                } else {
                                    Icon(
                                        imageVector = Icons.Rounded.MusicNote,
                                        contentDescription = null,
                                        tint = colors.accent,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }
                            Spacer(Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = stat.song.title,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.W700,
                                    color = Color.White,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = stat.song.artist,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White.copy(alpha = 0.66f),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            val statBadge = when {
                                stat.plays > 0 -> "${stat.plays}×"
                                stat.minutes > 0L -> "${stat.minutes}m"
                                else -> null
                            }
                            if (statBadge != null) {
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = statBadge,
                                    style = MaterialTheme.typography.labelSmall.copy(
                                        fontFamily = FontFamily.Monospace,
                                    ),
                                    color = Color.White.copy(alpha = 0.72f),
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(14.dp))

        // Top 5 Artists frosted glass podium strip
        RecapGlassCard(
            style = style,
            slideIndex = 4,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.46f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 14.dp),
            ) {
                Text(
                    text = stringResource(R.string.echoes_top_artists_heading).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall,
                    letterSpacing = 1.6.sp,
                    color = colors.secondaryAccent,
                )
                Spacer(Modifier.height(12.dp))
                if (artists.isEmpty()) {
                    Text(
                        text = stringResource(R.string.echoes_top_artists_empty_hint),
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.72f),
                    )
                } else {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        artists.forEachIndexed { idx, artist ->
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .staggerEntrance(reveal, 0.50f + idx * 0.05f),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Box(contentAlignment = Alignment.BottomEnd) {
                                    Box(
                                        modifier = Modifier
                                            .size(48.dp)
                                            .border(
                                                width = if (idx == 0) 2.dp else 1.dp,
                                                color = if (idx == 0) colors.accent else Color.White.copy(alpha = 0.24f),
                                                shape = CircleShape,
                                            )
                                            .padding(2.dp)
                                            .clip(CircleShape)
                                            .background(Color.White.copy(alpha = 0.12f)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        if (!artist.artworkUrl.isNullOrBlank()) {
                                            AsyncImage(
                                                model = artist.artworkUrl.artworkAt(ROW_ART_PX),
                                                contentDescription = artist.name,
                                                contentScale = ContentScale.Crop,
                                                modifier = Modifier.fillMaxSize(),
                                            )
                                        } else {
                                            Text(
                                                text = artist.name.trim().take(1).uppercase(Locale.ROOT).ifEmpty { "♪" },
                                                style = MaterialTheme.typography.titleMedium,
                                                fontWeight = FontWeight.W800,
                                                color = colors.accent,
                                            )
                                        }
                                    }
                                    Box(
                                        modifier = Modifier
                                            .size(18.dp)
                                            .clip(CircleShape)
                                            .background(if (idx == 0) colors.accent else Color(0xFF1A1A22))
                                            .border(1.dp, Color.White.copy(alpha = 0.35f), CircleShape),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(
                                            text = "${idx + 1}",
                                            style = MaterialTheme.typography.labelSmall.copy(
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.W800,
                                            ),
                                            color = if (idx == 0) Color.Black else Color.White,
                                        )
                                    }
                                }
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    text = artist.name,
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    color = Color.White.copy(alpha = if (idx == 0) 0.96f else 0.78f),
                                    fontWeight = if (idx == 0) FontWeight.W700 else FontWeight.W500,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    textAlign = TextAlign.Center,
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.weight(1f))
    }
}

// ── Slide 5: Listening Aura, Sonic Archetype & Visual Signature ─────────────

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun EchoesAuraStyleSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(5) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "aura")

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        Spacer(Modifier.height(12.dp))

        SlideEyebrow(
            icon = Icons.Rounded.AutoAwesome,
            text = stringResource(R.string.echoes_aura_kicker),
            accent = colors.accent,
            modifier = Modifier.staggerEntrance(reveal, 0f),
        )

        Spacer(Modifier.height(8.dp))

        Text(
            text = recap.persona.title,
            style = MaterialTheme.typography.displayLarge.copy(
                fontFamily = flair.displayFontFamily(),
                fontSize = 36.sp,
                lineHeight = 40.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = flair.heroLetterSpacing(),
                brush = Brush.linearGradient(listOf(Color.White, colors.accent)),
            ),
            modifier = Modifier.staggerEntrance(reveal, 0.08f),
        )

        Spacer(Modifier.height(4.dp))

        Text(
            text = recap.persona.subtitle,
            style = MaterialTheme.typography.titleMedium,
            color = Color.White.copy(alpha = 0.82f),
            modifier = Modifier.staggerEntrance(reveal, 0.14f),
        )

        Spacer(Modifier.height(16.dp))

        // Sonic Archetype narrative card + trait chips
        RecapGlassCard(
            style = style,
            slideIndex = 5,
            highlightBorder = true,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.20f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 16.dp),
            ) {
                Text(
                    text = recap.persona.description,
                    style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 20.sp),
                    color = Color.White.copy(alpha = 0.88f),
                )
                if (recap.persona.traitTags.isNotEmpty()) {
                    Spacer(Modifier.height(14.dp))
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        recap.persona.traitTags.take(3).forEach { tag ->
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(100.dp))
                                    .background(colors.accent.copy(alpha = 0.18f))
                                    .border(0.8.dp, colors.accent.copy(alpha = 0.45f), RoundedCornerShape(100.dp))
                                    .padding(horizontal = 12.dp, vertical = 5.dp),
                            ) {
                                Text(
                                    text = tag,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.W700,
                                    color = Color.White,
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        // Peak Listening Hour Vibe
        RecapGlassCard(
            style = style,
            slideIndex = 5,
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.30f),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 15.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(colors.accent.copy(alpha = 0.18f))
                        .border(1.dp, colors.accent.copy(alpha = 0.42f), CircleShape),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Schedule,
                        contentDescription = null,
                        tint = colors.accent,
                        modifier = Modifier.size(20.dp),
                    )
                }
                Spacer(Modifier.width(14.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = recap.timeOfDayVibe.title,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.W700,
                        color = Color.White,
                    )
                    Text(
                        text = recap.timeOfDayVibe.subtitle,
                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                        color = Color.White.copy(alpha = 0.72f),
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Spacer(Modifier.width(8.dp))
                Text(
                    text = recap.timeOfDayVibe.hourLabel,
                    style = MaterialTheme.typography.labelMedium.copy(fontFamily = FontFamily.Monospace),
                    fontWeight = FontWeight.W700,
                    color = colors.accent,
                )
            }
        }

        Spacer(Modifier.height(12.dp))

        // Unique Visual Signature + Palette & Motif Stamp
        RecapGlassCard(
            style = style,
            slideIndex = 5,
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier
                .fillMaxWidth()
                .staggerEntrance(reveal, 0.40f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 14.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(
                        text = stringResource(R.string.echoes_visual_signature_kicker).uppercase(Locale.ROOT),
                        style = MaterialTheme.typography.labelSmall,
                        letterSpacing = 1.4.sp,
                        color = Color.White.copy(alpha = 0.64f),
                    )
                    Text(
                        text = style.signatureCode,
                        style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                        color = colors.accent,
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = style.styleName,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.W700,
                            color = Color.White,
                        )
                        Text(
                            text = style.motif.displayLabel(),
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White.copy(alpha = 0.70f),
                        )
                    }
                    PaletteDotStrip(style = style, dotSize = 14.dp)
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // YouTube Music Recap + Deja blend badge
        val blendLabel = when (recap.dataSource) {
            RecapDataSource.HYBRID_YT_AND_LOCAL ->
                stringResource(R.string.echoes_blend_badge_hybrid)
            RecapDataSource.YOUTUBE_MUSIC ->
                stringResource(R.string.echoes_blend_badge_yt)
            RecapDataSource.LOCAL_DEJA ->
                stringResource(R.string.echoes_blend_badge_local)
            RecapDataSource.STARTER_PREVIEW ->
                recap.sourceBadgeLabel
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 12.dp)
                .staggerEntrance(reveal, 0.48f),
            contentAlignment = Alignment.Center,
        ) {
            SourcePillBadge(label = blendLabel, accent = colors.accent)
        }
    }
}

// ── Slide 6: Final Shareable Editorial Poster Card Preview ──────────────────

@Composable
private fun EchoesSummaryPosterSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val style = recap.visualStyle
    val colors = remember(style) { style.palette.toComposeColors(6) }
    val flair = style.typographyFlair
    val reveal = rememberSlideReveal(isActive, key = "summary")
    val heroArt = recap.topArtist?.artworkUrl ?: recap.topSong?.song?.thumbnailUrl

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(6.dp))

        // Editorial vertical poster card
        RecapGlassCard(
            style = style,
            slideIndex = 6,
            highlightBorder = true,
            shape = RoundedCornerShape(26.dp),
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .staggerEntrance(reveal, 0.06f),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 18.dp, vertical = 16.dp),
            ) {
                // Poster Header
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
                            letterSpacing = 1.6.sp,
                            color = colors.accent,
                        )
                    }
                    Text(
                        text = style.signatureCode,
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.sp,
                        ),
                        color = Color.White.copy(alpha = 0.68f),
                    )
                }

                Spacer(Modifier.height(12.dp))

                // Top Artist + Minutes Hero Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .border(1.dp, colors.borderGlow.copy(alpha = 0.55f), RoundedCornerShape(16.dp))
                            .background(Color.White.copy(alpha = 0.10f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (!heroArt.isNullOrBlank()) {
                            AsyncImage(
                                model = heroArt.artworkAt(ROW_ART_PX),
                                contentDescription = null,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize(),
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.Headphones,
                                contentDescription = null,
                                tint = colors.accent,
                                modifier = Modifier.size(30.dp),
                            )
                        }
                    }
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = stringResource(R.string.echoes_top_artist_kicker).uppercase(Locale.ROOT),
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                            letterSpacing = 1.2.sp,
                            color = Color.White.copy(alpha = 0.62f),
                        )
                        Text(
                            text = recap.topArtist?.name
                                ?: recap.topSong?.song?.artist
                                ?: recap.persona.title,
                            style = MaterialTheme.typography.titleLarge.copy(
                                fontFamily = flair.displayFontFamily(),
                                fontWeight = FontWeight.W800,
                            ),
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Spacer(Modifier.height(2.dp))
                        val minutesSummary = if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
                            "${formatCompactNumber(recap.totalMinutes)} min · ${recap.persona.title}"
                        } else {
                            "${recap.persona.title} · ${recap.timeOfDayVibe.title}"
                        }
                        Text(
                            text = minutesSummary,
                            style = MaterialTheme.typography.labelMedium,
                            color = colors.accent,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                Spacer(Modifier.height(14.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(0.8.dp)
                        .background(Color.White.copy(alpha = 0.14f)),
                )
                Spacer(Modifier.height(12.dp))

                // Top 5 Songs list inside the editorial poster card
                Text(
                    text = stringResource(R.string.echoes_top_songs_heading).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                    letterSpacing = 1.5.sp,
                    color = Color.White.copy(alpha = 0.64f),
                )
                Spacer(Modifier.height(8.dp))

                val topFive = recap.topSongs.take(5)
                if (topFive.isEmpty()) {
                    Text(
                        text = stringResource(R.string.echoes_starter_poster_line1),
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.80f),
                        modifier = Modifier.padding(vertical = 8.dp),
                    )
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                        topFive.forEachIndexed { idx, stat ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = "${idx + 1}",
                                    style = MaterialTheme.typography.labelMedium.copy(
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.W800,
                                    ),
                                    color = if (idx == 0) colors.accent else Color.White.copy(alpha = 0.56f),
                                    modifier = Modifier.width(18.dp),
                                )
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(RoundedCornerShape(7.dp))
                                        .background(Color.White.copy(alpha = 0.10f)),
                                ) {
                                    if (!stat.song.thumbnailUrl.isNullOrBlank()) {
                                        AsyncImage(
                                            model = stat.song.thumbnailUrl.artworkAt(ROW_ART_PX),
                                            contentDescription = null,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier.fillMaxSize(),
                                        )
                                    }
                                }
                                Spacer(Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = stat.song.title,
                                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                                        fontWeight = FontWeight.W700,
                                        color = Color.White,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = stat.song.artist,
                                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                                        color = Color.White.copy(alpha = 0.62f),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }
                }

                Spacer(Modifier.weight(1f))

                // Poster stamp footer
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(0.8.dp)
                        .background(Color.White.copy(alpha = 0.14f)),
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
                    ) {
                        PaletteDotStrip(style = style, dotSize = 9.dp)
                        Text(
                            text = style.styleName,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.W700,
                            color = Color.White.copy(alpha = 0.85f),
                        )
                    }
                    Text(
                        text = recap.sourceBadgeLabel,
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                        color = Color.White.copy(alpha = 0.60f),
                    )
                }
            }
        }

        // Room reserved for the interactive Share Card + Play My 2026 Mix dock rendered by RecapStoryScreen.
        Spacer(Modifier.height(132.dp))
    }
}

// ── Shared Slide Primitives & Motion Helpers ────────────────────────────────

@Composable
private fun SlideEyebrow(
    icon: ImageVector,
    text: String,
    accent: Color,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = accent,
            modifier = Modifier.size(16.dp),
        )
        Text(
            text = text.uppercase(Locale.ROOT),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.W800,
            letterSpacing = 1.8.sp,
            color = accent,
        )
    }
}

@Composable
private fun SourcePillBadge(
    label: String,
    accent: Color,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(100.dp))
            .background(Color.Black.copy(alpha = 0.34f))
            .border(0.8.dp, Color.White.copy(alpha = 0.18f), RoundedCornerShape(100.dp))
            .padding(horizontal = 14.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(
            modifier = Modifier
                .size(7.dp)
                .clip(CircleShape)
                .background(accent),
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.W600,
            color = Color.White.copy(alpha = 0.84f),
        )
    }
}

@Composable
internal fun PaletteDotStrip(
    style: RecapVisualStyle,
    dotSize: Dp,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        style.palette.meshColorsArgb.take(4).forEach { argb ->
            Box(
                modifier = Modifier
                    .size(dotSize)
                    .clip(CircleShape)
                    .background(Color(argb))
                    .border(0.8.dp, Color.White.copy(alpha = 0.50f), CircleShape),
            )
        }
    }
}

@Composable
private fun rememberSlideReveal(isActive: Boolean, key: String): Float {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val anim = remember(key) { Animatable(if (reduceAnimation) 1f else 0f) }
    LaunchedEffect(isActive, reduceAnimation) {
        if (reduceAnimation) {
            anim.snapTo(1f)
        } else if (isActive) {
            anim.snapTo(0f)
            anim.animateTo(
                targetValue = 1f,
                animationSpec = tween(durationMillis = 720, easing = FastOutSlowInEasing),
            )
        }
    }
    return anim.value
}

@Composable
private fun rememberCountProgress(isActive: Boolean, key: String): Float {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val anim = remember(key) { Animatable(if (reduceAnimation) 1f else 0f) }
    LaunchedEffect(isActive, reduceAnimation) {
        if (reduceAnimation) {
            anim.snapTo(1f)
        } else if (isActive) {
            anim.snapTo(0f)
            delay(140)
            anim.animateTo(
                targetValue = 1f,
                animationSpec = tween(durationMillis = 1250, easing = FastOutSlowInEasing),
            )
        }
    }
    return anim.value
}

private fun Modifier.staggerEntrance(reveal: Float, delayFraction: Float): Modifier {
    val local = ((reveal - delayFraction) / (1f - delayFraction).coerceAtLeast(0.15f)).coerceIn(0f, 1f)
    return graphicsLayer {
        alpha = local
        translationY = (1f - local) * 28f
    }
}
