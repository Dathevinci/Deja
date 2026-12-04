package com.music.bitchord.ui.screens.recap

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.net.Uri
import androidx.core.content.FileProvider
import androidx.core.content.res.ResourcesCompat
import coil3.SingletonImageLoader
import coil3.request.ImageRequest
import coil3.request.SuccessResult
import coil3.request.allowHardware
import coil3.toBitmap
import com.music.bitchord.R
import com.music.bitchord.data.model.CARD_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapTypographyFlair
import com.music.bitchord.data.recap.RecapVisualMotif
import com.music.bitchord.data.recap.RecapVisualStyle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.util.Locale
import kotlin.math.PI
import kotlin.math.sin
import kotlin.math.sqrt

private const val POSTER_W = 1080
private const val POSTER_H = 1920
private const val MARGIN = 72f
private const val CONTENT_W = POSTER_W - MARGIN * 2f
private const val SHARE_FOLDER = "shared"
private const val SHARE_FILENAME = "deja-echoes-2026.png"

/**
 * Renders the user's personalized Deja Echoes 2026 summary poster card to a
 * 1080×1920 PNG-ready [Bitmap] using their unique [RecapVisualStyle].
 */
suspend fun renderRecapPoster(
    context: Context,
    recap: RecapData,
): Bitmap = coroutineScope {
    val songUrls = recap.topSongs.take(5).mapNotNull { it.song.thumbnailUrl }
    val heroUrl = recap.topArtist?.artworkUrl ?: recap.topSong?.song?.thumbnailUrl
    val allUrls = (listOfNotNull(heroUrl) + songUrls).distinct()

    val loadedBitmaps: Map<String, Bitmap?> = allUrls
        .associateWith { url ->
            async(Dispatchers.IO) { loadPosterBitmap(context, url.artworkAt(CARD_ART_PX) ?: url) }
        }
        .mapValues { it.value.await() }

    withContext(Dispatchers.Default) {
        val bitmap = Bitmap.createBitmap(POSTER_W, POSTER_H, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val fonts = PosterFonts(context, recap.visualStyle.typographyFlair)

        drawPosterBackdrop(canvas, recap.visualStyle)
        drawPosterMotif(canvas, recap.visualStyle)
        drawPosterScrim(canvas, recap.visualStyle)

        val accent = recap.visualStyle.palette.accentArgb.toInt()
        val secondary = recap.visualStyle.palette.secondaryAccentArgb.toInt()
        val borderGlow = recap.visualStyle.palette.borderGlowArgb.toInt()
        val glassTint = recap.visualStyle.palette.surfaceGlassArgb.toInt()

        // ── Top editorial header ─────────────────────────────────────────────
        var y = 114f
        val eyebrowPaint = fonts.label(28f, withAlpha(accent, 0.95f)).apply {
            letterSpacing = 0.14f
        }
        canvas.drawText(
            "${recap.brandTitle.uppercase(Locale.ROOT)} · ${recap.year}",
            MARGIN,
            y,
            eyebrowPaint,
        )

        val stampPaint = fonts.mono(24f, withAlpha(Color.WHITE, 0.68f)).apply {
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(recap.visualStyle.signatureCode, POSTER_W - MARGIN, y, stampPaint)

        y += 58f
        val holderPaint = fonts.heading(56f, Color.WHITE)
        val headerTitle = if (recap.listenerName.isNotBlank()) {
            "${recap.listenerName}'s ${recap.year}"
        } else {
            context.getString(R.string.echoes_poster_default_title, recap.year)
        }
        canvas.drawText(ellipsizeText(headerTitle, holderPaint, CONTENT_W), MARGIN, y, holderPaint)

        y += 38f
        val subtitlePaint = fonts.body(30f, withAlpha(Color.WHITE, 0.72f))
        canvas.drawText(
            ellipsizeText("${recap.visualStyle.styleName} · ${recap.persona.title}", subtitlePaint, CONTENT_W),
            MARGIN,
            y,
            subtitlePaint,
        )

        // ── Hero card: Top Artist + Listening Volume ─────────────────────────
        y += 44f
        val heroHeight = 356f
        val heroRect = RectF(MARGIN, y, POSTER_W - MARGIN, y + heroHeight)
        drawGlassPanel(canvas, heroRect, 40f, glassTint, borderGlow)

        val artSize = 264f
        val artX = heroRect.left + 44f
        val artY = heroRect.top + (heroHeight - artSize) / 2f
        val heroArt = heroUrl?.let { loadedBitmaps[it] }
        drawRoundedArtwork(
            canvas = canvas,
            bitmap = heroArt,
            fallbackLabel = recap.topArtist?.name ?: recap.topSong?.song?.title ?: "26",
            left = artX,
            top = artY,
            size = artSize,
            cornerRadius = 36f,
            accentColor = accent,
            secondaryColor = secondary,
            fonts = fonts,
        )

        val textLeft = artX + artSize + 38f
        val textMaxW = heroRect.right - 40f - textLeft
        var infoY = artY + 42f

        val heroTagPaint = fonts.label(24f, withAlpha(accent, 0.92f)).apply { letterSpacing = 0.12f }
        val topEntityLabel = when {
            recap.topArtist != null -> context.getString(R.string.echoes_top_artist_kicker).uppercase(Locale.ROOT)
            recap.topSong != null -> context.getString(R.string.echoes_top_song_kicker).uppercase(Locale.ROOT)
            else -> context.getString(R.string.echoes_edition_label).uppercase(Locale.ROOT)
        }
        canvas.drawText(topEntityLabel, textLeft, infoY, heroTagPaint)

        infoY += 62f
        val heroValuePaint = fonts.heading(52f, Color.WHITE)
        val heroPrimaryName = recap.topArtist?.name
            ?: recap.topSong?.song?.title
            ?: recap.persona.title
        canvas.drawText(ellipsizeText(heroPrimaryName, heroValuePaint, textMaxW), textLeft, infoY, heroValuePaint)

        infoY += 56f
        val metricValuePaint = fonts.heading(42f, withAlpha(Color.WHITE, 0.96f))
        val metricSubPaint = fonts.body(26f, withAlpha(Color.WHITE, 0.68f))
        if (recap.isStarterEdition || recap.totalMinutes <= 0L) {
            val countText = if (recap.totalPlays > 0) {
                formatPlaysLabel(recap.totalPlays)
            } else {
                context.getString(R.string.echoes_starter_ready_stat)
            }
            canvas.drawText(ellipsizeText(countText, metricValuePaint, textMaxW), textLeft, infoY, metricValuePaint)
            infoY += 40f
            canvas.drawText(
                ellipsizeText(recap.timeOfDayVibe.title, metricSubPaint, textMaxW),
                textLeft,
                infoY,
                metricSubPaint,
            )
        } else {
            val minText = "${formatCompactNumber(recap.totalMinutes)} min"
            canvas.drawText(ellipsizeText(minText, metricValuePaint, textMaxW), textLeft, infoY, metricValuePaint)
            infoY += 40f
            val subStats = buildString {
                if (recap.totalPlays > 0) append(formatPlaysLabel(recap.totalPlays))
                if (recap.activeDays > 0) {
                    if (isNotEmpty()) append(" · ")
                    append("${recap.activeDays} days")
                }
            }.ifBlank { recap.timeOfDayVibe.title }
            canvas.drawText(ellipsizeText(subStats, metricSubPaint, textMaxW), textLeft, infoY, metricSubPaint)
        }

        // ── Top 5 Songs Editorial Panel ──────────────────────────────────────
        y = heroRect.bottom + 34f
        val songs = recap.topSongs.take(5)
        val songsPanelHeight = 760f
        val songsRect = RectF(MARGIN, y, POSTER_W - MARGIN, y + songsPanelHeight)
        drawGlassPanel(canvas, songsRect, 40f, glassTint, borderGlow)

        val sectionPaint = fonts.label(26f, withAlpha(Color.WHITE, 0.72f)).apply { letterSpacing = 0.14f }
        val songsHeader = if (songs.isNotEmpty()) {
            context.getString(R.string.echoes_top_songs_heading).uppercase(Locale.ROOT)
        } else {
            context.getString(R.string.echoes_soundtrack_heading).uppercase(Locale.ROOT)
        }
        canvas.drawText(songsHeader, songsRect.left + 44f, songsRect.top + 66f, sectionPaint)

        if (songs.isNotEmpty()) {
            var rowY = songsRect.top + 112f
            val rowSpacing = 124f
            val thumbSize = 96f
            val rankPaint = fonts.mono(30f, withAlpha(accent, 0.90f))
            val titlePaint = fonts.bodyBold(36f, Color.WHITE)
            val artistPaint = fonts.body(28f, withAlpha(Color.WHITE, 0.68f))
            val playsPaint = fonts.mono(25f, withAlpha(Color.WHITE, 0.56f)).apply {
                textAlign = Paint.Align.RIGHT
            }

            songs.forEachIndexed { idx, stat ->
                val rankStr = String.format(Locale.ROOT, "%02d", idx + 1)
                canvas.drawText(rankStr, songsRect.left + 44f, rowY + 60f, rankPaint)

                val thumbX = songsRect.left + 110f
                drawRoundedArtwork(
                    canvas = canvas,
                    bitmap = stat.song.thumbnailUrl?.let { loadedBitmaps[it] },
                    fallbackLabel = stat.song.title,
                    left = thumbX,
                    top = rowY,
                    size = thumbSize,
                    cornerRadius = 20f,
                    accentColor = accent,
                    secondaryColor = secondary,
                    fonts = fonts,
                )

                val rightStat = when {
                    stat.plays > 0 -> "${stat.plays}×"
                    stat.minutes > 0L -> "${stat.minutes}m"
                    else -> ""
                }
                val rightStatW = if (rightStat.isNotEmpty()) playsPaint.measureText(rightStat) + 24f else 0f
                val songTextX = thumbX + thumbSize + 28f
                val songMaxW = (songsRect.right - 44f - rightStatW - songTextX).coerceAtLeast(160f)

                canvas.drawText(
                    ellipsizeText(stat.song.title, titlePaint, songMaxW),
                    songTextX,
                    rowY + 42f,
                    titlePaint,
                )
                canvas.drawText(
                    ellipsizeText(stat.song.artist, artistPaint, songMaxW),
                    songTextX,
                    rowY + 80f,
                    artistPaint,
                )
                if (rightStat.isNotEmpty()) {
                    canvas.drawText(rightStat, songsRect.right - 44f, rowY + 58f, playsPaint)
                }
                rowY += rowSpacing
            }
        } else {
            val emptyTitle = fonts.heading(42f, Color.WHITE)
            val emptySub = fonts.body(30f, withAlpha(Color.WHITE, 0.72f))
            canvas.drawText(
                context.getString(R.string.echoes_starter_poster_line1),
                songsRect.left + 44f,
                songsRect.top + 310f,
                emptyTitle,
            )
            canvas.drawText(
                context.getString(R.string.echoes_starter_poster_line2),
                songsRect.left + 44f,
                songsRect.top + 372f,
                emptySub,
            )
        }

        // ── Bottom Aura & Archetype Strip ────────────────────────────────────
        y = songsRect.bottom + 34f
        val auraHeight = 270f
        val auraRect = RectF(MARGIN, y, POSTER_W - MARGIN, y + auraHeight)
        drawGlassPanel(canvas, auraRect, 40f, glassTint, borderGlow)

        val colW = (auraRect.width() - 88f - 32f) / 2f
        val leftColX = auraRect.left + 44f
        val rightColX = leftColX + colW + 32f
        val colLabelPaint = fonts.label(22f, withAlpha(accent, 0.90f)).apply { letterSpacing = 0.12f }
        val colValPaint = fonts.heading(36f, Color.WHITE)
        val colSubPaint = fonts.body(25f, withAlpha(Color.WHITE, 0.68f))

        canvas.drawText(
            context.getString(R.string.echoes_persona_kicker).uppercase(Locale.ROOT),
            leftColX,
            auraRect.top + 66f,
            colLabelPaint,
        )
        canvas.drawText(
            ellipsizeText(recap.persona.title, colValPaint, colW),
            leftColX,
            auraRect.top + 118f,
            colValPaint,
        )
        val tagsLine = recap.persona.traitTags.take(3).joinToString(" · ")
        canvas.drawText(
            ellipsizeText(tagsLine, colSubPaint, colW),
            leftColX,
            auraRect.top + 162f,
            colSubPaint,
        )

        canvas.drawText(
            context.getString(R.string.echoes_time_vibe_kicker).uppercase(Locale.ROOT),
            rightColX,
            auraRect.top + 66f,
            colLabelPaint,
        )
        canvas.drawText(
            ellipsizeText(recap.timeOfDayVibe.title, colValPaint, colW),
            rightColX,
            auraRect.top + 118f,
            colValPaint,
        )
        canvas.drawText(
            ellipsizeText(recap.timeOfDayVibe.hourLabel, colSubPaint, colW),
            rightColX,
            auraRect.top + 162f,
            colSubPaint,
        )

        // Swatch dots + Style signature inside bottom of aura panel
        val swatchY = auraRect.bottom - 52f
        var dotX = leftColX + 14f
        recap.visualStyle.palette.meshColorsArgb.take(4).forEach { argb ->
            val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = argb.toInt() }
            val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = withAlpha(Color.WHITE, 0.55f)
                style = Paint.Style.STROKE
                strokeWidth = 2.5f
            }
            canvas.drawCircle(dotX, swatchY, 13f, dotPaint)
            canvas.drawCircle(dotX, swatchY, 13f, ringPaint)
            dotX += 36f
        }
        val styleFooterPaint = fonts.mono(23f, withAlpha(Color.WHITE, 0.72f))
        canvas.drawText(
            ellipsizeText("${recap.visualStyle.styleName} · ${recap.visualStyle.motif.displayLabel()}", styleFooterPaint, auraRect.right - dotX - 44f),
            dotX + 12f,
            swatchY + 8f,
            styleFooterPaint,
        )

        // ── Poster Footer ────────────────────────────────────────────────────
        val footerY = POSTER_H - 76f
        val footerLeftPaint = fonts.bodyBold(28f, withAlpha(Color.WHITE, 0.86f))
        canvas.drawText("${recap.brandTitle} ${recap.year}", MARGIN, footerY, footerLeftPaint)

        val footerRightPaint = fonts.body(24f, withAlpha(Color.WHITE, 0.58f)).apply {
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(recap.sourceBadgeLabel, POSTER_W - MARGIN, footerY, footerRightPaint)

        bitmap
    }
}

/**
 * Renders the Deja Echoes 2026 poster card, writes it to `cache/shared/deja-echoes-2026.png`,
 * and launches Android's native share chooser via the app's `FileProvider`.
 */
suspend fun shareRecapPoster(
    context: Context,
    recap: RecapData,
): Boolean {
    val bitmap = runCatching { renderRecapPoster(context, recap) }.getOrNull() ?: return false
    val uri = writePosterToShareCache(context, bitmap) ?: return false
    val shareTitle = context.getString(R.string.echoes_share_chooser_title)
    val shareText = context.getString(
        R.string.echoes_share_caption,
        recap.brandTitle,
        recap.year,
        recap.persona.title,
    )
    val sendIntent = Intent(Intent.ACTION_SEND).apply {
        type = "image/png"
        putExtra(Intent.EXTRA_STREAM, uri)
        putExtra(Intent.EXTRA_TEXT, shareText)
        clipData = ClipData.newRawUri(shareTitle, uri)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    val chooser = Intent.createChooser(sendIntent, shareTitle).apply {
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    return withContext(Dispatchers.Main) {
        runCatching {
            context.startActivity(chooser)
            true
        }.getOrDefault(false)
    }
}

private suspend fun writePosterToShareCache(context: Context, bitmap: Bitmap): Uri? =
    withContext(Dispatchers.IO) {
        runCatching {
            val folder = File(context.cacheDir, SHARE_FOLDER).apply { mkdirs() }
            val file = File(folder, SHARE_FILENAME)
            FileOutputStream(file).use { out ->
                bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
            }
            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        }.getOrNull()
    }

private suspend fun loadPosterBitmap(context: Context, url: String): Bitmap? =
    runCatching {
        val request = ImageRequest.Builder(context)
            .data(url)
            .size(480)
            .allowHardware(false)
            .build()
        (SingletonImageLoader.get(context).execute(request) as? SuccessResult)
            ?.image
            ?.toBitmap()
    }.getOrNull()

// ── Canvas drawing helpers ──────────────────────────────────────────────────

private fun drawPosterBackdrop(canvas: Canvas, style: RecapVisualStyle) {
    val palette = style.palette
    canvas.drawColor(palette.baseDarkArgb.toInt())
    val mesh = palette.meshColorsArgb.ifEmpty {
        listOf(0xFF4F2B9EL, 0xFFE25D7AL, 0xFF1E6E8CL, 0xFFFF9E6DL)
    }
    val anchors = listOf(
        0.18f to 0.16f,
        0.86f to 0.24f,
        0.78f to 0.68f,
        0.16f to 0.80f,
    )
    val radius = POSTER_H * 0.56f
    mesh.take(4).forEachIndexed { idx, argb ->
        val (ax, ay) = anchors[idx]
        val cx = POSTER_W * ax
        val cy = POSTER_H * ay
        val colorInt = argb.toInt()
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                cx,
                cy,
                radius,
                intArrayOf(withAlpha(colorInt, 0.85f), withAlpha(colorInt, 0f)),
                floatArrayOf(0f, 1f),
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawCircle(cx, cy, radius, paint)
    }
}

private fun drawPosterMotif(canvas: Canvas, visualStyle: RecapVisualStyle) {
    val accent = visualStyle.palette.accentArgb.toInt()
    val secondary = visualStyle.palette.secondaryAccentArgb.toInt()
    val seed = visualStyle.seedHash
    when (visualStyle.motif) {
        RecapVisualMotif.VINYL_GROOVES -> {
            val cx = POSTER_W * (0.28f + 0.44f * posterSeedUnit(seed, 1))
            val cy = POSTER_H * (0.24f + 0.32f * posterSeedUnit(seed, 2))
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
            }
            for (i in 1..20) {
                val r = POSTER_H * (0.10f + 0.042f * i)
                paint.strokeWidth = if (i % 4 == 0) 3.5f else 1.8f
                paint.color = withAlpha(if (i % 3 == 0) accent else Color.WHITE, 0.10f)
                canvas.drawCircle(cx, cy, r, paint)
            }
        }
        RecapVisualMotif.PRISM_WAVES -> {
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeCap = Paint.Cap.ROUND
            }
            for (band in 0 until 6) {
                val baseY = POSTER_H * (0.16f + band * 0.13f)
                val path = Path()
                for (s in 0..36) {
                    val u = s / 36f
                    val x = u * POSTER_W
                    val y = baseY + 72f * sin(u * PI * 2.2 + band * 0.9).toFloat()
                    if (s == 0) path.moveTo(x, y) else path.lineTo(x, y)
                }
                paint.strokeWidth = 4f + band * 1.4f
                paint.color = withAlpha(if (band % 2 == 0) accent else secondary, 0.24f)
                canvas.drawPath(path, paint)
            }
        }
        RecapVisualMotif.STARDUST_GRID -> {
            val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG)
            val cols = 9
            val rows = 15
            val cellW = POSTER_W.toFloat() / cols
            val cellH = POSTER_H.toFloat() / rows
            for (r in 0..rows) {
                for (c in 0..cols) {
                    val h = posterSeedUnit(seed, r * 31 + c * 17)
                    val x = c * cellW + cellW * 0.5f
                    val y = r * cellH + cellH * 0.5f
                    val isStar = h > 0.80f
                    dotPaint.color = withAlpha(
                        if (h > 0.90f) accent else if (h > 0.80f) secondary else Color.WHITE,
                        if (isStar) 0.36f else 0.11f,
                    )
                    canvas.drawCircle(x, y, if (isStar) 6.5f else 2.5f, dotPaint)
                }
            }
        }
        RecapVisualMotif.AURORA_RIBBON -> {
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeCap = Paint.Cap.ROUND
            }
            for (i in 0 until 3) {
                val y0 = POSTER_H * (0.18f + i * 0.26f)
                val path = Path().apply {
                    moveTo(-80f, y0)
                    cubicTo(
                        POSTER_W * 0.30f,
                        y0 - 240f,
                        POSTER_W * 0.70f,
                        y0 + 240f,
                        POSTER_W + 80f,
                        y0 - 60f,
                    )
                }
                paint.strokeWidth = 84f + i * 28f
                paint.color = withAlpha(if (i % 2 == 0) accent else secondary, 0.18f)
                canvas.drawPath(path, paint)
            }
        }
        RecapVisualMotif.HALFTONE_PULSE -> {
            val ox = POSTER_W * 0.5f
            val oy = POSTER_H * 0.38f
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val step = 92f
            var py = step * 0.5f
            while (py < POSTER_H) {
                var px = step * 0.5f
                while (px < POSTER_W) {
                    val dist = sqrt((px - ox) * (px - ox) + (py - oy) * (py - oy))
                    val norm = (dist / (POSTER_H * 0.7f)).coerceIn(0f, 1f)
                    val wave = 0.5f + 0.5f * sin(norm * 14f)
                    paint.color = withAlpha(if (wave > 0.6f) accent else secondary, 0.16f * (1f - norm * 0.5f))
                    canvas.drawCircle(px, py, 3f + 8f * wave * (1f - norm * 0.5f), paint)
                    px += step
                }
                py += step
            }
        }
        RecapVisualMotif.LIQUID_GLASS -> {
            val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 3f
            }
            val fill = Paint(Paint.ANTI_ALIAS_FLAG)
            for (i in 0 until 5) {
                val cx = POSTER_W * (0.15f + 0.70f * posterSeedUnit(seed, 60 + i))
                val cy = POSTER_H * (0.14f + 0.70f * posterSeedUnit(seed, 90 + i))
                val r = POSTER_W * (0.16f + 0.15f * posterSeedUnit(seed, 120 + i))
                val c = if (i % 2 == 0) accent else secondary
                fill.color = withAlpha(c, 0.08f)
                stroke.color = withAlpha(Color.WHITE, 0.22f)
                canvas.drawCircle(cx, cy, r, fill)
                canvas.drawCircle(cx, cy, r, stroke)
            }
        }
    }
}

private fun drawPosterScrim(canvas: Canvas, style: RecapVisualStyle) {
    val baseDark = style.palette.baseDarkArgb.toInt()
    val scrim = Paint().apply {
        shader = LinearGradient(
            0f,
            0f,
            0f,
            POSTER_H.toFloat(),
            intArrayOf(
                withAlpha(Color.BLACK, 0.26f),
                withAlpha(Color.BLACK, 0.18f),
                withAlpha(baseDark, 0.72f),
            ),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), scrim)
}

private fun drawGlassPanel(
    canvas: Canvas,
    rect: RectF,
    radius: Float,
    glassTint: Int,
    borderGlow: Int,
) {
    val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = LinearGradient(
            rect.left,
            rect.top,
            rect.right,
            rect.bottom,
            intArrayOf(withAlpha(glassTint, 0.28f), withAlpha(0xFF0A0A0E.toInt(), 0.56f)),
            null,
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRoundRect(rect, radius, radius, fillPaint)

    val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 2.5f
        shader = LinearGradient(
            rect.left,
            rect.top,
            rect.right,
            rect.bottom,
            intArrayOf(withAlpha(borderGlow, 0.62f), withAlpha(Color.WHITE, 0.16f)),
            null,
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRoundRect(rect, radius, radius, borderPaint)
}

private fun drawRoundedArtwork(
    canvas: Canvas,
    bitmap: Bitmap?,
    fallbackLabel: String,
    left: Float,
    top: Float,
    size: Float,
    cornerRadius: Float,
    accentColor: Int,
    secondaryColor: Int,
    fonts: PosterFonts,
) {
    val rect = RectF(left, top, left + size, top + size)
    if (bitmap != null && bitmap.width > 0 && bitmap.height > 0) {
        val shader = BitmapShader(bitmap, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
        val scale = maxOf(size / bitmap.width.toFloat(), size / bitmap.height.toFloat())
        val dx = left + (size - bitmap.width * scale) / 2f
        val dy = top + (size - bitmap.height * scale) / 2f
        val matrix = Matrix().apply {
            setScale(scale, scale)
            postTranslate(dx, dy)
        }
        shader.setLocalMatrix(matrix)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.shader = shader
            isFilterBitmap = true
        }
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, paint)
    } else {
        val fallbackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                left,
                top,
                left + size,
                top + size,
                accentColor,
                secondaryColor,
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, fallbackPaint)
        val initial = fallbackLabel.trim().take(1).uppercase(Locale.ROOT).ifEmpty { "♪" }
        val textPaint = fonts.heading(size * 0.40f, Color.WHITE).apply {
            textAlign = Paint.Align.CENTER
        }
        val baseline = top + size * 0.63f
        canvas.drawText(initial, left + size * 0.5f, baseline, textPaint)
    }

    val rim = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 2f
        color = withAlpha(Color.WHITE, 0.24f)
    }
    canvas.drawRoundRect(rect, cornerRadius, cornerRadius, rim)
}

private fun ellipsizeText(text: String, paint: Paint, maxWidth: Float): String {
    if (text.isEmpty() || paint.measureText(text) <= maxWidth) return text
    val ellipsis = "…"
    val ellipsisW = paint.measureText(ellipsis)
    var end = text.length
    while (end > 1 && paint.measureText(text, 0, end) + ellipsisW > maxWidth) {
        end--
    }
    return text.substring(0, end).trimEnd() + ellipsis
}

private fun withAlpha(color: Int, alpha: Float): Int {
    val a = (alpha.coerceIn(0f, 1f) * 255f).toInt()
    return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color))
}

private fun posterSeedUnit(seedHash: Long, salt: Int): Float {
    var x = seedHash xor (salt.toLong() * -7046029254386353131L)
    x = (x xor (x ushr 30)) * -4658895280553007687L
    x = (x xor (x ushr 27)) * -7723592293110705685L
    x = x xor (x ushr 31)
    return ((x ushr 11) and 0x1FFFFFL).toFloat() / 0x1FFFFFL.toFloat()
}

private class PosterFonts(context: Context, flair: RecapTypographyFlair) {
    private val heavy: Typeface =
        if (flair == RecapTypographyFlair.MONO_STAMP) {
            Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
        } else {
            runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_heavy) }.getOrNull()
                ?: Typeface.DEFAULT_BOLD
        }
    private val bold: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_bold) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    private val semibold: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_semibold) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    private val regular: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_regular) }.getOrNull()
            ?: Typeface.DEFAULT
    private val monoType: Typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)

    fun heading(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = heavy
        textSize = sizePx
        color = colorInt
        letterSpacing = -0.02f
    }

    fun bodyBold(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = bold
        textSize = sizePx
        color = colorInt
    }

    fun body(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = regular
        textSize = sizePx
        color = colorInt
    }

    fun label(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = semibold
        textSize = sizePx
        color = colorInt
    }

    fun mono(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = monoType
        textSize = sizePx
        color = colorInt
    }
}
