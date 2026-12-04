package com.music.bitchord.ui.screens.recap

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.music.bitchord.R
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.ROW_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapMonthStat
import com.music.bitchord.data.settings.AppSettings
import com.music.bitchord.ui.player.rememberFullArtworkBlurImage
import java.util.Locale
import kotlin.math.roundToLong

internal const val RECAP_SLIDE_COUNT = 7

/** Dispatches one of the 7 editorial "That's peak" cinema slides. */
@Composable
internal fun PeakStorySlideContent(
    slideIndex: Int,
    recap: RecapData,
    isActive: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    modifier: Modifier = Modifier,
) {
    when (slideIndex) {
        0 -> PeakIntroTitleSlide(recap = recap, isActive = isActive, modifier = modifier)
        1 -> PeakTotalTimeSlide(recap = recap, isActive = isActive, modifier = modifier)
        2 -> PeakTopArtistSlide(recap = recap, isActive = isActive, modifier = modifier)
        3 -> PeakTopSongSlide(
            recap = recap,
            isActive = isActive,
            previewAvailable = previewAvailable,
            isPreviewMuted = isPreviewMuted,
            modifier = modifier,
        )
        4 -> PeakTopSongsSlide(recap = recap, isActive = isActive, modifier = modifier)
        5 -> PeakTopArtistsVibeSlide(recap = recap, isActive = isActive, modifier = modifier)
        else -> PeakShareCardSlide(recap = recap, isActive = isActive, modifier = modifier)
    }
}

// ── Slide 0: Intro Title Card ───────────────────────────────────────────────

@Composable
private fun PeakIntroTitleSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "intro")

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
        horizontalAlignment = Alignment.Start,
    ) {
        Spacer(Modifier.weight(1.15f))

        Text(
            text = recap.year.toString(),
            style = MaterialTheme.typography.labelMedium.copy(
                fontSize = 13.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 4.5.sp,
                fontFeatureSettings = "tnum",
            ),
            color = colors.accent,
            modifier = Modifier.editorialReveal(reveal, 0f),
        )

        Spacer(Modifier.height(14.dp))

        Text(
            text = stringResource(R.string.peak_brand_headline),
            style = MaterialTheme.typography.displayLarge.copy(
                fontSize = 58.sp,
                lineHeight = 60.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = (-1.8).sp,
            ),
            color = colors.primaryInk,
            modifier = Modifier.editorialReveal(reveal, 0.14f),
        )

        Spacer(Modifier.height(14.dp))

        Text(
            text = if (recap.isStarterEdition) {
                stringResource(R.string.peak_starter_subtitle, recap.year)
            } else {
                stringResource(R.string.peak_year_in_music_period)
            },
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 18.sp,
                fontWeight = FontWeight.W500,
                letterSpacing = (-0.2).sp,
            ),
            color = colors.secondaryInk,
            modifier = Modifier.editorialReveal(reveal, 0.28f),
        )

        Spacer(Modifier.weight(1.35f))

        // Quiet bottom editorial signature: listener name + lowercase deja mark.
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 22.dp)
                .editorialReveal(reveal, 0.42f),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = recap.listenerName.trim(),
                style = MaterialTheme.typography.bodyMedium.copy(
                    fontWeight = FontWeight.W500,
                    letterSpacing = 0.2.sp,
                ),
                color = colors.primaryInk.copy(alpha = 0.62f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            Spacer(Modifier.width(12.dp))
            DejaEditorialMark(tintAlpha = 0.78f)
        }
    }
}

// ── Slide 1: Total Time & Monthly Cadence ───────────────────────────────────

@Composable
private fun PeakTotalTimeSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "time")
    val countProgress = rememberCountProgress(isActive, key = "timeCount")
    val animatedMinutes = (recap.totalMinutes * countProgress).roundToLong()

    val songsStat = if (recap.distinctSongs > 0) {
        stringResource(R.string.peak_stat_songs_count, formatCompactNumber(recap.distinctSongs.toLong()))
    } else {
        null
    }
    val artistsStat = if (recap.distinctArtists > 0) {
        stringResource(R.string.peak_stat_artists_count, formatCompactNumber(recap.distinctArtists.toLong()))
    } else {
        null
    }
    val daysOrPlaysStat = when {
        recap.activeDays > 0 -> stringResource(R.string.peak_stat_days_count, formatCompactNumber(recap.activeDays.toLong()))
        recap.totalPlays > 0 -> stringResource(R.string.peak_stat_plays_count, formatCompactNumber(recap.totalPlays.toLong()))
        else -> null
    }
    val statSegments = listOfNotNull(songsStat, artistsStat, daysOrPlaysStat)

    val streakNote = if (recap.longestStreakDays > 2) {
        stringResource(R.string.peak_streak_note, recap.longestStreakDays)
    } else {
        null
    }
    val busiestDay = remember(recap.busiestDayIso) { formatBusiestDay(recap.busiestDayIso) }
    val busiestDayNote = if (busiestDay != null) {
        stringResource(R.string.peak_busiest_day_note, busiestDay)
    } else {
        null
    }
    val quietFootnote = listOfNotNull(streakNote, busiestDayNote).joinToString(" · ")

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
    ) {
        Spacer(Modifier.height(22.dp))

        Text(
            text = stringResource(R.string.peak_time_kicker).uppercase(Locale.ROOT),
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 11.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 2.6.sp,
            ),
            color = colors.accent,
            modifier = Modifier.editorialReveal(reveal, 0f),
        )

        Spacer(Modifier.weight(0.85f))

        if (recap.isStarterEdition || recap.totalMinutes <= 0L) {
            Text(
                text = stringResource(R.string.peak_starter_time_headline),
                style = MaterialTheme.typography.displayLarge.copy(
                    fontSize = 42.sp,
                    lineHeight = 46.sp,
                    fontWeight = FontWeight.W800,
                    letterSpacing = (-1.2).sp,
                ),
                color = colors.primaryInk,
                modifier = Modifier.editorialReveal(reveal, 0.12f),
            )
            Spacer(Modifier.height(12.dp))
            Text(
                text = stringResource(R.string.peak_starter_time_body, recap.year),
                style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 23.sp),
                color = colors.secondaryInk,
                modifier = Modifier.editorialReveal(reveal, 0.24f),
            )
        } else {
            Text(
                text = formatCompactNumber(animatedMinutes),
                style = MaterialTheme.typography.displayLarge.copy(
                    fontSize = 72.sp,
                    lineHeight = 74.sp,
                    fontWeight = FontWeight.W800,
                    letterSpacing = (-2.4).sp,
                    fontFeatureSettings = "tnum",
                ),
                color = colors.primaryInk,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.editorialReveal(reveal, 0.10f),
            )

            Spacer(Modifier.height(4.dp))

            Text(
                text = stringResource(R.string.peak_minutes_listened),
                style = MaterialTheme.typography.headlineMedium.copy(
                    fontSize = 22.sp,
                    fontWeight = FontWeight.W500,
                    letterSpacing = (-0.3).sp,
                ),
                color = colors.secondaryInk,
                modifier = Modifier.editorialReveal(reveal, 0.18f),
            )

            if (statSegments.isNotEmpty()) {
                Spacer(Modifier.height(20.dp))
                Text(
                    text = statSegments.joinToString(" · "),
                    style = MaterialTheme.typography.bodyLarge.copy(
                        fontSize = 15.sp,
                        fontWeight = FontWeight.W500,
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.primaryInk.copy(alpha = 0.78f),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.editorialReveal(reveal, 0.28f),
                )
            }

            val secondaryNote = when {
                quietFootnote.isNotBlank() -> quietFootnote
                recap.estimatedFromHistory -> stringResource(R.string.peak_estimated_note)
                else -> ""
            }
            if (secondaryNote.isNotBlank()) {
                Spacer(Modifier.height(8.dp))
                Text(
                    text = secondaryNote,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontSize = 13.sp,
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.secondaryInk.copy(alpha = 0.72f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.editorialReveal(reveal, 0.34f),
                )
            }
        }

        Spacer(Modifier.weight(1.1f))

        // Minimalist unboxed 12-month hairline cadence graph.
        val hasMonthlyData = remember(recap.monthlyStats) {
            recap.monthlyStats.any { it.minutes > 0L || it.plays > 0 }
        }
        if (hasMonthlyData) {
            MonthlyHairlineGraph(
                months = recap.monthlyStats,
                accent = colors.accent,
                hairline = colors.hairline,
                progress = countProgress,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 24.dp)
                    .editorialReveal(reveal, 0.38f),
            )
        } else {
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun MonthlyHairlineGraph(
    months: List<RecapMonthStat>,
    accent: Color,
    hairline: Color,
    progress: Float,
    modifier: Modifier = Modifier,
) {
    val normalizedMonths = remember(months) {
        if (months.size >= 12) {
            months.take(12)
        } else {
            val byMonth = months.associateBy { it.monthNumber }
            val labels = listOf("J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D")
            (1..12).map { m ->
                byMonth[m] ?: RecapMonthStat(monthNumber = m, shortLabel = labels[m - 1], minutes = 0L, plays = 0)
            }
        }
    }
    val maxWeight = remember(normalizedMonths) {
        normalizedMonths.maxOfOrNull { if (it.minutes > 0L) it.minutes.toFloat() else it.plays.toFloat() }
            ?.coerceAtLeast(1f)
            ?: 1f
    }

    Column(modifier = modifier) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(82.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom,
        ) {
            normalizedMonths.forEach { stat ->
                val raw = if (stat.minutes > 0L) stat.minutes.toFloat() else stat.plays.toFloat()
                val isPeak = raw > 0f && raw >= maxWeight * 0.99f
                val targetHeightFraction = if (raw <= 0f) {
                    0.06f
                } else {
                    (0.12f + 0.88f * (raw / maxWeight)).coerceIn(0.12f, 1f)
                }
                val animatedFraction = (targetHeightFraction * progress).coerceIn(0.05f, 1f)

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                    contentAlignment = Alignment.BottomCenter,
                ) {
                    Box(
                        modifier = Modifier
                            .width(if (isPeak) 3.5.dp else 2.5.dp)
                            .fillMaxHeight(animatedFraction)
                            .clip(RoundedCornerShape(topStart = 2.dp, topEnd = 2.dp))
                            .background(
                                when {
                                    isPeak -> accent
                                    raw > 0f -> Color.White.copy(alpha = 0.42f)
                                    else -> Color.White.copy(alpha = 0.12f)
                                },
                            ),
                    )
                }
            }
        }

        HorizontalDivider(thickness = 0.5.dp, color = hairline)
        Spacer(Modifier.height(8.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            normalizedMonths.forEach { stat ->
                val raw = if (stat.minutes > 0L) stat.minutes.toFloat() else stat.plays.toFloat()
                val isPeak = raw > 0f && raw >= maxWeight * 0.99f
                Text(
                    text = stat.shortLabel.take(1).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 10.sp,
                        fontWeight = if (isPeak) FontWeight.W700 else FontWeight.W500,
                        fontFeatureSettings = "tnum",
                    ),
                    color = if (isPeak) accent else Color.White.copy(alpha = 0.40f),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

// ── Slide 2: Your #1 Artist ─────────────────────────────────────────────────

@Composable
private fun PeakTopArtistSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "topArtist")

    val artist = recap.topArtist
    val artistName = artist?.name
        ?: recap.topSong?.song?.artist?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.peak_starter_artist_title)

    val artistShare = artist?.fanSharePercent?.takeIf { it > 0 }
    val artistShareFormatted = if (artistShare != null) {
        stringResource(R.string.peak_artist_share, artistShare, recap.year)
    } else {
        null
    }
    val detailLine = if (artist != null) {
        val primaryCount = when {
            artist.plays > 0 -> formatPlaysLabel(artist.plays)
            artist.minutes > 0L -> formatMinutesShort(artist.minutes)
            else -> null
        }
        listOfNotNull(primaryCount, artistShareFormatted).joinToString(" · ")
    } else {
        stringResource(R.string.peak_starter_artist_sub)
    }

    // The full-bleed artist photography lives in RecapCinemaBackdrop(crispArtwork = true);
    // keep the upper stage open so the artist owns the frame and anchor copy in the lower third.
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
        horizontalAlignment = Alignment.Start,
    ) {
        Spacer(Modifier.weight(1f))

        Text(
            text = stringResource(R.string.peak_top_artist_kicker).uppercase(Locale.ROOT),
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 12.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 2.6.sp,
            ),
            color = colors.accent,
            modifier = Modifier.editorialReveal(reveal, 0.06f),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = artistName,
            style = MaterialTheme.typography.displayLarge.copy(
                fontSize = 46.sp,
                lineHeight = 48.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = (-1.4).sp,
            ),
            color = colors.primaryInk,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.editorialReveal(reveal, 0.16f),
        )

        if (detailLine.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(
                text = detailLine,
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 16.sp,
                    fontWeight = FontWeight.W500,
                    fontFeatureSettings = "tnum",
                ),
                color = colors.secondaryInk,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.editorialReveal(reveal, 0.28f),
            )
        }

        Spacer(Modifier.height(34.dp))
    }
}

// ── Slide 3: Your #1 Song ───────────────────────────────────────────────────

@Composable
private fun PeakTopSongSlide(
    recap: RecapData,
    isActive: Boolean,
    previewAvailable: Boolean,
    isPreviewMuted: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "topSong")
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()

    val topSong = recap.topSong ?: recap.topSongs.firstOrNull()
    val artworkUrl = topSong?.song?.thumbnailUrl ?: recap.heroArtworkUrls.firstOrNull()
    val trackTitle = topSong?.song?.title?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.peak_starter_song_title)
    val trackArtist = topSong?.song?.artist?.takeIf { it.isNotBlank() }
        ?: stringResource(R.string.peak_starter_song_sub, recap.year)

    val statLine = when {
        topSong == null -> ""
        topSong.plays > 0 -> formatPlaysLabel(topSong.plays)
        topSong.minutes > 0L -> formatMinutesShort(topSong.minutes)
        topSong.fromYouTubeRecap -> stringResource(R.string.peak_yt_recap_pick)
        else -> ""
    }

    val sleeveShape = RoundedCornerShape(14.dp)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.weight(0.95f))

        // Crisp elevated square sleeve centered on the softly blurred darkroom stage.
        Box(
            modifier = Modifier
                .editorialReveal(reveal, 0.04f)
                .widthIn(max = 264.dp)
                .fillMaxWidth(0.68f)
                .aspectRatio(1f)
                .shadow(28.dp, sleeveShape, clip = false)
                .clip(sleeveShape)
                .background(colors.surface)
                .border(0.5.dp, Color.White.copy(alpha = 0.14f), sleeveShape),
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
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 64.sp),
                    color = colors.primaryInk.copy(alpha = 0.25f),
                )
            }
        }

        Spacer(Modifier.height(34.dp))

        Text(
            text = stringResource(R.string.peak_top_song_kicker).uppercase(Locale.ROOT),
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 11.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 2.4.sp,
            ),
            color = colors.accent,
            textAlign = TextAlign.Center,
            modifier = Modifier.editorialReveal(reveal, 0.16f),
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = trackTitle,
            style = MaterialTheme.typography.headlineLarge.copy(
                fontSize = 28.sp,
                lineHeight = 32.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = (-0.7).sp,
            ),
            color = colors.primaryInk,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.editorialReveal(reveal, 0.24f),
        )

        Spacer(Modifier.height(6.dp))

        Text(
            text = trackArtist,
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 17.sp,
                fontWeight = FontWeight.W500,
            ),
            color = colors.secondaryInk,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.editorialReveal(reveal, 0.30f),
        )

        if (statLine.isNotBlank() || previewAvailable) {
            Spacer(Modifier.height(18.dp))
            Row(
                modifier = Modifier.editorialReveal(reveal, 0.38f),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(9.dp),
            ) {
                QuietAudioWaveIndicator(
                    active = previewAvailable && !isPreviewMuted && isActive && !reduceAnimation,
                    color = if (previewAvailable && !isPreviewMuted) colors.accent else colors.secondaryInk.copy(alpha = 0.6f),
                )
                if (statLine.isNotBlank()) {
                    Text(
                        text = statLine,
                        style = MaterialTheme.typography.bodyMedium.copy(
                            fontSize = 14.sp,
                            fontWeight = FontWeight.W500,
                            fontFeatureSettings = "tnum",
                        ),
                        color = colors.primaryInk.copy(alpha = 0.72f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        Spacer(Modifier.weight(1.1f))
    }
}

@Composable
private fun QuietAudioWaveIndicator(
    active: Boolean,
    color: Color,
) {
    val heights = if (active) {
        val transition = rememberInfiniteTransition(label = "audioWave")
        val b1 by transition.animateFloat(
            initialValue = 0.28f,
            targetValue = 1.0f,
            animationSpec = infiniteRepeatable(tween(480, easing = LinearEasing), RepeatMode.Reverse),
            label = "waveBar1",
        )
        val b2 by transition.animateFloat(
            initialValue = 0.92f,
            targetValue = 0.30f,
            animationSpec = infiniteRepeatable(tween(620, easing = LinearEasing), RepeatMode.Reverse),
            label = "waveBar2",
        )
        val b3 by transition.animateFloat(
            initialValue = 0.42f,
            targetValue = 0.96f,
            animationSpec = infiniteRepeatable(tween(540, easing = LinearEasing), RepeatMode.Reverse),
            label = "waveBar3",
        )
        listOf(b1, b2, b3)
    } else {
        listOf(0.45f, 0.85f, 0.55f)
    }

    Row(
        modifier = Modifier.height(14.dp),
        horizontalArrangement = Arrangement.spacedBy(2.5.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        heights.forEach { frac ->
            Box(
                modifier = Modifier
                    .width(2.5.dp)
                    .fillMaxHeight(frac.coerceIn(0.22f, 1f))
                    .clip(RoundedCornerShape(2.dp))
                    .background(color),
            )
        }
    }
}

// ── Slide 4: Top 5 Songs (Editorial Magazine List) ──────────────────────────

@Composable
private fun PeakTopSongsSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "topSongs")
    val songs = recap.topSongs.take(5)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        Spacer(Modifier.height(22.dp))

        Text(
            text = recap.year.toString(),
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 11.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 2.8.sp,
                fontFeatureSettings = "tnum",
            ),
            color = colors.accent,
            modifier = Modifier.editorialReveal(reveal, 0f),
        )

        Spacer(Modifier.height(6.dp))

        Text(
            text = stringResource(R.string.peak_top_songs_kicker),
            style = MaterialTheme.typography.displayLarge.copy(
                fontSize = 32.sp,
                lineHeight = 36.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = (-0.9).sp,
            ),
            color = colors.primaryInk,
            modifier = Modifier.editorialReveal(reveal, 0.08f),
        )

        Spacer(Modifier.weight(0.55f))

        if (songs.isEmpty()) {
            Text(
                text = stringResource(R.string.peak_top_songs_empty),
                style = MaterialTheme.typography.bodyLarge,
                color = colors.secondaryInk,
                modifier = Modifier.editorialReveal(reveal, 0.16f),
            )
        } else {
            Column(modifier = Modifier.fillMaxWidth()) {
                songs.forEachIndexed { index, stat ->
                    val rankNumber = index + 1
                    val metric = when {
                        stat.plays > 0 -> "${stat.plays}×"
                        stat.minutes > 0L -> "${stat.minutes}m"
                        else -> ""
                    }
                    EditorialRankRow(
                        rank = rankNumber,
                        title = stat.song.title,
                        subtitle = stat.song.artist,
                        artworkUrl = stat.song.thumbnailUrl,
                        trailingMetric = metric,
                        accent = colors.accent,
                        primaryInk = colors.primaryInk,
                        secondaryInk = colors.secondaryInk,
                        surface = colors.surface,
                        artSize = 48.dp,
                        artShape = RoundedCornerShape(8.dp),
                        modifier = Modifier.editorialReveal(reveal, 0.12f + index * 0.06f),
                    )
                    if (index < songs.lastIndex) {
                        HorizontalDivider(
                            thickness = 0.5.dp,
                            color = colors.hairline,
                        )
                    }
                }
            }
        }

        Spacer(Modifier.weight(1f))
    }
}

// ── Slide 5: Top Artists & Your 2026 Vibe ───────────────────────────────────

@Composable
private fun PeakTopArtistsVibeSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val reveal = rememberSlideReveal(isActive, key = "topArtistsVibe")
    val artists = recap.topArtists.take(5)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp),
    ) {
        Spacer(Modifier.height(18.dp))

        Text(
            text = recap.year.toString(),
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 11.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = 2.8.sp,
                fontFeatureSettings = "tnum",
            ),
            color = colors.accent,
            modifier = Modifier.editorialReveal(reveal, 0f),
        )

        Spacer(Modifier.height(4.dp))

        Text(
            text = stringResource(R.string.peak_top_artists_kicker),
            style = MaterialTheme.typography.displayLarge.copy(
                fontSize = 30.sp,
                lineHeight = 34.sp,
                fontWeight = FontWeight.W800,
                letterSpacing = (-0.8).sp,
            ),
            color = colors.primaryInk,
            modifier = Modifier.editorialReveal(reveal, 0.08f),
        )

        Spacer(Modifier.height(14.dp))

        if (artists.isEmpty()) {
            Text(
                text = stringResource(R.string.peak_top_artists_empty),
                style = MaterialTheme.typography.bodyLarge,
                color = colors.secondaryInk,
                modifier = Modifier
                    .padding(vertical = 18.dp)
                    .editorialReveal(reveal, 0.16f),
            )
        } else {
            Column(modifier = Modifier.fillMaxWidth()) {
                artists.forEachIndexed { index, artist ->
                    val metric = when {
                        artist.plays > 0 -> "${artist.plays}×"
                        artist.minutes > 0L -> formatMinutesShort(artist.minutes)
                        else -> ""
                    }
                    val shareLine = artist.fanSharePercent?.takeIf { it > 0 }?.let { "$it%" }
                    EditorialRankRow(
                        rank = index + 1,
                        title = artist.name,
                        subtitle = shareLine.orEmpty(),
                        artworkUrl = artist.artworkUrl,
                        trailingMetric = metric,
                        accent = colors.accent,
                        primaryInk = colors.primaryInk,
                        secondaryInk = colors.secondaryInk,
                        surface = colors.surface,
                        artSize = 42.dp,
                        artShape = CircleShape,
                        rowVerticalPadding = 10.dp,
                        modifier = Modifier.editorialReveal(reveal, 0.12f + index * 0.05f),
                    )
                    if (index < artists.lastIndex) {
                        HorizontalDivider(thickness = 0.5.dp, color = colors.hairline)
                    }
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // Minimal editorial vibe & peak hour callout (zero heavy cards, zero tag soup).
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 22.dp)
                .editorialReveal(reveal, 0.42f),
        ) {
            HorizontalDivider(thickness = 0.5.dp, color = colors.hairline)
            Spacer(Modifier.height(16.dp))

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = stringResource(R.string.peak_vibe_kicker, recap.year).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 11.sp,
                        fontWeight = FontWeight.W700,
                        letterSpacing = 2.2.sp,
                    ),
                    color = colors.accent,
                )
                Box(
                    modifier = Modifier
                        .size(5.dp)
                        .clip(CircleShape)
                        .background(colors.accent),
                )
                Text(
                    text = recap.visualStyle.filmLook.label,
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 11.sp,
                        fontWeight = FontWeight.W500,
                    ),
                    color = colors.secondaryInk,
                )
            }

            Spacer(Modifier.height(6.dp))

            Text(
                text = recap.persona.title,
                style = MaterialTheme.typography.headlineMedium.copy(
                    fontSize = 24.sp,
                    fontWeight = FontWeight.W800,
                    letterSpacing = (-0.5).sp,
                ),
                color = colors.primaryInk,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )

            Spacer(Modifier.height(4.dp))

            Text(
                text = recap.persona.summary,
                style = MaterialTheme.typography.bodyMedium.copy(
                    fontSize = 14.sp,
                    lineHeight = 20.sp,
                ),
                color = colors.secondaryInk,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )

            if (recap.timeOfDayVibe.peakHour != null) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "${recap.timeOfDayVibe.title} · ${stringResource(R.string.peak_peaks_around, recap.timeOfDayVibe.hourLabel)}",
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 12.sp,
                        fontWeight = FontWeight.W500,
                        fontFeatureSettings = "tnum",
                    ),
                    color = colors.primaryInk.copy(alpha = 0.50f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

// ── Slide 6: Final Shareable Editorial Card Preview ─────────────────────────

@Composable
private fun PeakShareCardSlide(
    recap: RecapData,
    isActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val colors = remember(recap.visualStyle) { recap.visualStyle.palette.toCinemaColors() }
    val filmLook = recap.visualStyle.filmLook
    val reveal = rememberSlideReveal(isActive, key = "shareCard")

    val heroUrl = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val blurredHero = rememberFullArtworkBlurImage(imageUrl = heroUrl, artPx = CARD_ART_PX, prepare = true)
    val saturationFilter = remember(filmLook.artworkSaturation) {
        if (filmLook.artworkSaturation >= 0.99f) {
            null
        } else {
            ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(filmLook.artworkSaturation) })
        }
    }

    val cardShape = RoundedCornerShape(18.dp)
    val topArtistName = recap.topArtist?.name
        ?: recap.topSong?.song?.artist?.takeIf { it.isNotBlank() }
        ?: recap.persona.title
    val songs = recap.topSongs.take(5)

    // Leaves clean room at the bottom for the Share + Play 2026 Mix pills in RecapStoryScreen.
    Box(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp)
            .padding(top = 8.dp, bottom = 92.dp),
        contentAlignment = Alignment.Center,
    ) {
        Box(
            modifier = Modifier
                .editorialReveal(reveal, 0.04f)
                .widthIn(max = 372.dp)
                .fillMaxWidth()
                .shadow(28.dp, cardShape, clip = false)
                .clip(cardShape)
                .background(colors.backdropFloor)
                .border(0.75.dp, Color.White.copy(alpha = 0.14f), cardShape),
        ) {
            // Subtle darkroom artwork backdrop mirroring the exported 1080x1920 poster.
            blurredHero?.let { bmp ->
                val painter = remember(bmp) { BitmapPainter(bmp) }
                Image(
                    painter = painter,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    colorFilter = saturationFilter,
                    modifier = Modifier
                        .matchParentSize()
                        .graphicsLayer { alpha = 0.44f },
                )
            }

            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.verticalGradient(
                            0.0f to colors.dominantTint.copy(alpha = filmLook.washAlpha * 0.65f),
                            0.45f to colors.backdropFloor.copy(alpha = 0.70f),
                            1.0f to colors.backdropFloor.copy(alpha = 0.94f),
                        ),
                    ),
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 22.dp, vertical = 22.dp),
            ) {
                // Masthead
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(
                        text = stringResource(R.string.peak_brand_headline),
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontSize = 23.sp,
                            fontWeight = FontWeight.W800,
                            letterSpacing = (-0.7).sp,
                        ),
                        color = colors.primaryInk,
                    )
                    Text(
                        text = recap.year.toString(),
                        style = MaterialTheme.typography.labelMedium.copy(
                            fontSize = 12.sp,
                            fontWeight = FontWeight.W700,
                            letterSpacing = 2.4.sp,
                            fontFeatureSettings = "tnum",
                        ),
                        color = colors.accent,
                    )
                }

                Spacer(Modifier.height(18.dp))

                // Hero row: top artwork + #1 Artist + minutes
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    EditorialArtworkTile(
                        url = heroUrl,
                        fallbackLabel = topArtistName,
                        size = 58.dp,
                        shape = RoundedCornerShape(10.dp),
                        surface = colors.surface,
                    )
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = stringResource(
                                if (recap.topArtist != null) R.string.peak_poster_top_artist else R.string.peak_poster_top_song,
                            ).uppercase(Locale.ROOT),
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 10.sp,
                                fontWeight = FontWeight.W700,
                                letterSpacing = 1.8.sp,
                            ),
                            color = colors.accent,
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = topArtistName,
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontSize = 18.sp,
                                fontWeight = FontWeight.W800,
                                letterSpacing = (-0.3).sp,
                            ),
                            color = colors.primaryInk,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val minutesSummary = if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
                            "${formatCompactNumber(recap.totalMinutes)} ${stringResource(R.string.peak_minutes_listened)}"
                        } else if (recap.totalPlays > 0) {
                            formatPlaysLabel(recap.totalPlays)
                        } else {
                            recap.persona.title
                        }
                        Text(
                            text = minutesSummary,
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontSize = 13.sp,
                                fontFeatureSettings = "tnum",
                            ),
                            color = colors.secondaryInk,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                Spacer(Modifier.height(18.dp))
                HorizontalDivider(thickness = 0.5.dp, color = colors.hairline)
                Spacer(Modifier.height(14.dp))

                Text(
                    text = stringResource(R.string.peak_top_songs_kicker).uppercase(Locale.ROOT),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 10.sp,
                        fontWeight = FontWeight.W700,
                        letterSpacing = 2.0.sp,
                    ),
                    color = colors.secondaryInk,
                )

                Spacer(Modifier.height(10.dp))

                if (songs.isEmpty()) {
                    Text(
                        text = stringResource(R.string.peak_poster_starter_line, recap.year),
                        style = MaterialTheme.typography.bodyMedium,
                        color = colors.secondaryInk,
                        modifier = Modifier.padding(vertical = 18.dp),
                    )
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                        songs.forEachIndexed { idx, stat ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = String.format(Locale.ROOT, "%02d", idx + 1),
                                    style = MaterialTheme.typography.labelMedium.copy(
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.W700,
                                        fontFeatureSettings = "tnum",
                                    ),
                                    color = if (idx == 0) colors.accent else colors.primaryInk.copy(alpha = 0.42f),
                                    modifier = Modifier.width(24.dp),
                                )
                                EditorialArtworkTile(
                                    url = stat.song.thumbnailUrl,
                                    fallbackLabel = stat.song.title,
                                    size = 30.dp,
                                    shape = RoundedCornerShape(6.dp),
                                    surface = colors.surface,
                                )
                                Spacer(Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = stat.song.title,
                                        style = MaterialTheme.typography.bodyMedium.copy(
                                            fontSize = 13.5.sp,
                                            fontWeight = FontWeight.W600,
                                        ),
                                        color = colors.primaryInk,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = stat.song.artist,
                                        style = MaterialTheme.typography.labelSmall.copy(
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.W400,
                                        ),
                                        color = colors.secondaryInk,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }
                }

                Spacer(Modifier.height(18.dp))
                HorizontalDivider(thickness = 0.5.dp, color = colors.hairline)
                Spacer(Modifier.height(12.dp))

                // Poster footer signature
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(
                        text = recap.persona.title,
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.W500,
                        ),
                        color = colors.secondaryInk,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    Spacer(Modifier.width(10.dp))
                    DejaEditorialMark(tintAlpha = 0.80f, iconSize = 15.dp)
                }
            }
        }
    }
}

// ── Shared Editorial Pieces ─────────────────────────────────────────────────

@Composable
private fun EditorialRankRow(
    rank: Int,
    title: String,
    subtitle: String,
    artworkUrl: String?,
    trailingMetric: String,
    accent: Color,
    primaryInk: Color,
    secondaryInk: Color,
    surface: Color,
    artSize: Dp,
    artShape: Shape,
    modifier: Modifier = Modifier,
    rowVerticalPadding: Dp = 12.dp,
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(vertical = rowVerticalPadding),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = String.format(Locale.ROOT, "%02d", rank),
            style = MaterialTheme.typography.labelMedium.copy(
                fontSize = 13.sp,
                fontWeight = FontWeight.W700,
                fontFeatureSettings = "tnum",
            ),
            color = if (rank == 1) accent else primaryInk.copy(alpha = 0.42f),
            modifier = Modifier.width(28.dp),
        )

        EditorialArtworkTile(
            url = artworkUrl,
            fallbackLabel = title,
            size = artSize,
            shape = artShape,
            surface = surface,
        )

        Spacer(Modifier.width(14.dp))

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 16.sp,
                    fontWeight = FontWeight.W600,
                    letterSpacing = (-0.2).sp,
                ),
                color = primaryInk,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (subtitle.isNotBlank()) {
                Spacer(Modifier.height(1.dp))
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                    color = secondaryInk,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        if (trailingMetric.isNotBlank()) {
            Spacer(Modifier.width(10.dp))
            Text(
                text = trailingMetric,
                style = MaterialTheme.typography.labelMedium.copy(
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.W500,
                    fontFeatureSettings = "tnum",
                ),
                color = primaryInk.copy(alpha = 0.44f),
                maxLines = 1,
            )
        }
    }
}

@Composable
private fun EditorialArtworkTile(
    url: String?,
    fallbackLabel: String,
    size: Dp,
    shape: Shape,
    surface: Color,
) {
    Box(
        modifier = Modifier
            .size(size)
            .clip(shape)
            .background(surface)
            .border(0.5.dp, Color.White.copy(alpha = 0.10f), shape),
        contentAlignment = Alignment.Center,
    ) {
        if (!url.isNullOrBlank()) {
            AsyncImage(
                model = url.artworkAt(ROW_ART_PX),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
        } else {
            Text(
                text = fallbackLabel.trim().take(1).uppercase(Locale.ROOT).ifEmpty { "♪" },
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.W700),
                color = Color.White.copy(alpha = 0.45f),
            )
        }
    }
}

@Composable
internal fun DejaEditorialMark(
    tintAlpha: Float = 0.78f,
    iconSize: Dp = 17.dp,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(
            painter = painterResource(R.drawable.ic_logo),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(iconSize),
        )
        Text(
            text = "deja",
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 14.sp,
                fontWeight = FontWeight.W700,
                letterSpacing = (-0.3).sp,
            ),
            color = Color.White.copy(alpha = tintAlpha),
        )
    }
}

// ── Motion Helpers (restrained, reduceAnimation-aware) ──────────────────────

@Composable
private fun rememberSlideReveal(isActive: Boolean, key: String): Float {
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val anim = remember(key) { Animatable(if (reduceAnimation) 1f else 0f) }
    LaunchedEffect(isActive, reduceAnimation) {
        if (reduceAnimation) {
            anim.snapTo(1f)
        } else if (isActive) {
            anim.snapTo(0f)
            anim.animateTo(1f, tween(durationMillis = 720, easing = FastOutSlowInEasing))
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
            anim.animateTo(1f, tween(durationMillis = 1_050, easing = FastOutSlowInEasing))
        }
    }
    return anim.value
}

private fun Modifier.editorialReveal(progress: Float, startAt: Float): Modifier = graphicsLayer {
    val window = (1f - startAt).coerceAtLeast(0.20f)
    val t = ((progress - startAt) / window).coerceIn(0f, 1f)
    alpha = t
    translationY = (1f - t) * 18.dp.toPx()
}
