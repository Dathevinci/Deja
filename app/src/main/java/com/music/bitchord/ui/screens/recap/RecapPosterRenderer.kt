package com.music.bitchord.ui.screens.recap

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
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
import com.music.bitchord.data.recap.RecapFilmLook
import com.music.bitchord.data.recap.RecapVisualStyle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.util.Locale

private const val POSTER_W = 1080
private const val POSTER_H = 1920
private const val MARGIN = 80f
private const val CONTENT_W = POSTER_W - MARGIN * 2f
private const val SHARE_FOLDER = "shared"
private const val SHARE_FILENAME = "deja-peak-2026.png"

/**
 * Renders the listener's 2026 "That's peak" editorial share poster as a crisp
 * 1080×1920 PNG-ready [Bitmap] matching the cinema darkroom story aesthetic.
 */
suspend fun renderRecapPoster(
    context: Context,
    recap: RecapData,
): Bitmap = coroutineScope {
    val songUrls = recap.topSongs.take(5).mapNotNull { it.song.thumbnailUrl }
    val heroUrl = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()
    val allUrls = (listOfNotNull(heroUrl) + songUrls).distinct()

    val loadedBitmaps: Map<String, Bitmap?> = allUrls
        .associateWith { url ->
            async(Dispatchers.IO) { loadPosterBitmap(context, url.artworkAt(CARD_ART_PX) ?: url) }
        }
        .mapValues { it.value.await() }

    withContext(Dispatchers.Default) {
        val bitmap = Bitmap.createBitmap(POSTER_W, POSTER_H, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val fonts = PosterFonts(context)
        val visualStyle = recap.visualStyle
        val palette = visualStyle.palette

        val accent = palette.accentArgb.toInt()
        val primaryInk = palette.primaryInkArgb.toInt()
        val secondaryInk = palette.secondaryInkArgb.toInt()
        val surface = palette.surfaceArgb.toInt()
        val hairline = palette.hairlineArgb.toInt()

        val heroArt = heroUrl?.let { loadedBitmaps[it] }

        drawCinemaBackdrop(canvas, heroArt, visualStyle)

        // ── Masthead ─────────────────────────────────────────────────────────
        val yearPaint = fonts.label(28f, accent).apply {
            letterSpacing = 0.24f
        }
        canvas.drawText(recap.year.toString(), MARGIN, 140f, yearPaint)

        val mastheadPaint = fonts.heading(104f, primaryInk).apply {
            letterSpacing = -0.03f
        }
        canvas.drawText(context.getString(R.string.peak_brand_headline), MARGIN, 248f, mastheadPaint)

        val subtitleText = recap.listenerName.trim().ifBlank {
            context.getString(R.string.peak_year_in_music)
        }
        val subtitlePaint = fonts.body(32f, secondaryInk)
        canvas.drawText(ellipsizeText(subtitleText, subtitlePaint, CONTENT_W), MARGIN, 306f, subtitlePaint)

        drawHairline(canvas, 358f, hairline)

        // ── Hero Block: Framed Artwork + Top Artist + Listening Time ────────
        val heroTop = 404f
        val artSize = 264f
        drawFramedArtwork(
            canvas = canvas,
            bitmap = heroArt,
            fallbackLabel = recap.topArtist?.name ?: recap.topSong?.song?.title ?: "26",
            left = MARGIN,
            top = heroTop,
            size = artSize,
            cornerRadius = 24f,
            surfaceColor = surface,
            fonts = fonts,
            withShadow = true,
        )

        val textLeft = MARGIN + artSize + 44f
        val textMaxW = POSTER_W - MARGIN - textLeft
        var infoY = heroTop + 44f

        val heroKickerPaint = fonts.label(24f, accent).apply { letterSpacing = 0.16f }
        val topLabel = context.getString(
            if (recap.topArtist != null) R.string.peak_poster_top_artist else R.string.peak_poster_top_song,
        ).uppercase(Locale.ROOT)
        canvas.drawText(topLabel, textLeft, infoY, heroKickerPaint)

        infoY += 66f
        val heroNamePaint = fonts.heading(54f, primaryInk)
        val heroName = recap.topArtist?.name
            ?: recap.topSong?.song?.title
            ?: recap.persona.title
        canvas.drawText(ellipsizeText(heroName, heroNamePaint, textMaxW), textLeft, infoY, heroNamePaint)

        infoY += 64f
        val metricPaint = fonts.bodyBold(40f, primaryInk)
        val subStatPaint = fonts.body(28f, secondaryInk)
        if (!recap.isStarterEdition && recap.totalMinutes > 0L) {
            val minutesLabel = "${formatCompactNumber(recap.totalMinutes)} min"
            canvas.drawText(ellipsizeText(minutesLabel, metricPaint, textMaxW), textLeft, infoY, metricPaint)
            infoY += 42f
            val statParts = mutableListOf<String>()
            if (recap.distinctSongs > 0) {
                statParts += context.getString(R.string.peak_stat_songs_count, formatCompactNumber(recap.distinctSongs.toLong()))
            }
            if (recap.distinctArtists > 0) {
                statParts += context.getString(R.string.peak_stat_artists_count, formatCompactNumber(recap.distinctArtists.toLong()))
            }
            val statLine = statParts.joinToString(" · ").ifBlank { recap.persona.title }
            canvas.drawText(ellipsizeText(statLine, subStatPaint, textMaxW), textLeft, infoY, subStatPaint)
        } else {
            val countText = if (recap.totalPlays > 0) {
                formatPlaysLabel(recap.totalPlays)
            } else {
                recap.persona.title
            }
            canvas.drawText(ellipsizeText(countText, metricPaint, textMaxW), textLeft, infoY, metricPaint)
            infoY += 42f
            canvas.drawText(
                ellipsizeText(recap.timeOfDayVibe.title, subStatPaint, textMaxW),
                textLeft,
                infoY,
                subStatPaint,
            )
        }

        drawHairline(canvas, 722f, hairline)

        // ── Editorial Top 5 Songs List ───────────────────────────────────────
        val sectionKickerPaint = fonts.label(24f, secondaryInk).apply { letterSpacing = 0.18f }
        canvas.drawText(
            context.getString(R.string.peak_top_songs_kicker).uppercase(Locale.ROOT),
            MARGIN,
            786f,
            sectionKickerPaint,
        )

        val songs = recap.topSongs.take(5)
        if (songs.isNotEmpty()) {
            var rowY = 832f
            val rowSpacing = 156f
            val thumbSize = 96f
            val titlePaint = fonts.bodyBold(36f, primaryInk)
            val artistPaint = fonts.body(28f, secondaryInk)
            val metricRightPaint = fonts.body(26f, withAlpha(primaryInk, 0.44f)).apply {
                textAlign = Paint.Align.RIGHT
            }

            songs.forEachIndexed { idx, stat ->
                val rankColor = if (idx == 0) accent else withAlpha(primaryInk, 0.42f)
                val rankPaint = fonts.bodyBold(30f, rankColor)
                val rankStr = String.format(Locale.ROOT, "%02d", idx + 1)
                canvas.drawText(rankStr, MARGIN, rowY + 60f, rankPaint)

                val thumbX = MARGIN + 68f
                drawFramedArtwork(
                    canvas = canvas,
                    bitmap = stat.song.thumbnailUrl?.let { loadedBitmaps[it] },
                    fallbackLabel = stat.song.title,
                    left = thumbX,
                    top = rowY,
                    size = thumbSize,
                    cornerRadius = 14f,
                    surfaceColor = surface,
                    fonts = fonts,
                    withShadow = false,
                )

                val rightStat = when {
                    stat.plays > 0 -> "${stat.plays}×"
                    stat.minutes > 0L -> "${stat.minutes}m"
                    else -> ""
                }
                val rightStatW = if (rightStat.isNotEmpty()) metricRightPaint.measureText(rightStat) + 28f else 0f
                val songTextX = thumbX + thumbSize + 30f
                val songMaxW = (POSTER_W - MARGIN - rightStatW - songTextX).coerceAtLeast(160f)

                canvas.drawText(
                    ellipsizeText(stat.song.title, titlePaint, songMaxW),
                    songTextX,
                    rowY + 42f,
                    titlePaint,
                )
                canvas.drawText(
                    ellipsizeText(stat.song.artist, artistPaint, songMaxW),
                    songTextX,
                    rowY + 82f,
                    artistPaint,
                )
                if (rightStat.isNotEmpty()) {
                    canvas.drawText(rightStat, POSTER_W - MARGIN, rowY + 58f, metricRightPaint)
                }

                if (idx < songs.lastIndex) {
                    drawHairline(canvas, rowY + thumbSize + 30f, withAlpha(Color.WHITE, 0.11f))
                }
                rowY += rowSpacing
            }
        } else {
            val emptyPaint = fonts.body(36f, secondaryInk)
            canvas.drawText(
                context.getString(R.string.peak_poster_starter_line, recap.year),
                MARGIN,
                960f,
                emptyPaint,
            )
        }

        // ── Bottom Editorial Signature ───────────────────────────────────────
        drawHairline(canvas, 1700f, hairline)

        val personaPaint = fonts.bodyBold(34f, primaryInk)
        canvas.drawText(
            ellipsizeText(recap.persona.title, personaPaint, CONTENT_W * 0.65f),
            MARGIN,
            1778f,
            personaPaint,
        )

        val vibeLine = if (recap.timeOfDayVibe.peakHour != null) {
            "${recap.timeOfDayVibe.title} · ${recap.timeOfDayVibe.hourLabel}"
        } else {
            visualStyle.filmLook.label
        }
        val vibePaint = fonts.body(26f, secondaryInk)
        canvas.drawText(
            ellipsizeText(vibeLine, vibePaint, CONTENT_W * 0.65f),
            MARGIN,
            1820f,
            vibePaint,
        )

        val brandPaint = fonts.bodyBold(40f, withAlpha(primaryInk, 0.88f)).apply {
            textAlign = Paint.Align.RIGHT
            letterSpacing = -0.02f
        }
        val brandBaseline = 1806f
        canvas.drawText("deja", POSTER_W - MARGIN, brandBaseline, brandPaint)
        val wordWidth = brandPaint.measureText("deja")
        drawDejaLogo(canvas, context, POSTER_W - MARGIN - wordWidth - 16f, brandBaseline)

        bitmap
    }
}

/**
 * Renders the 2026 "That's peak" poster card, writes it to `cache/shared/deja-peak-2026.png`,
 * and opens Android's native share chooser through the app's `FileProvider`.
 */
suspend fun shareRecapPoster(
    context: Context,
    recap: RecapData,
): Boolean {
    val bitmap = runCatching { renderRecapPoster(context, recap) }.getOrNull() ?: return false
    val uri = writePosterToShareCache(context, bitmap) ?: return false
    val shareTitle = context.getString(R.string.peak_share_chooser_title, recap.year)
    val shareText = context.getString(R.string.peak_share_caption, recap.year)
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
            .size(512)
            .allowHardware(false)
            .build()
        (SingletonImageLoader.get(context).execute(request) as? SuccessResult)
            ?.image
            ?.toBitmap()
    }.getOrNull()

// ── Cinema Darkroom Canvas Helpers ──────────────────────────────────────────

private fun drawCinemaBackdrop(
    canvas: Canvas,
    heroArtwork: Bitmap?,
    visualStyle: RecapVisualStyle,
) {
    val palette = visualStyle.palette
    val filmLook = visualStyle.filmLook
    val floor = palette.backdropFloorArgb.toInt()
    val tint = palette.dominantTintArgb.toInt()
    val glow = palette.ambientGlowArgb.toInt()

    canvas.drawColor(floor)

    // Subtle darkroom radial spotlight behind upper half.
    val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = RadialGradient(
            POSTER_W * 0.52f,
            POSTER_H * 0.28f,
            POSTER_H * 0.64f,
            intArrayOf(
                withAlpha(glow, 0.36f),
                withAlpha(tint, 0.18f),
                Color.TRANSPARENT,
            ),
            floatArrayOf(0f, 0.48f, 1f),
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), glowPaint)

    // Blurred real artwork bleed graded by RecapFilmLook.
    if (heroArtwork != null && heroArtwork.width > 0 && heroArtwork.height > 0) {
        val blurred = createSoftBlurredBackdrop(heroArtwork)
        val artAlpha = when (filmLook) {
            RecapFilmLook.VELVET_BLOOM -> 0.58f
            RecapFilmLook.DARKROOM_WARM -> 0.50f
            RecapFilmLook.MIDNIGHT_TINT -> 0.48f
            RecapFilmLook.NOIR_SPOTLIGHT -> 0.38f
            RecapFilmLook.EDITORIAL_MONO -> 0.36f
        }
        val artPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
            alpha = (artAlpha * 255f).toInt()
            if (filmLook.artworkSaturation < 0.99f) {
                val cm = ColorMatrix().apply { setToSaturation(filmLook.artworkSaturation) }
                colorFilter = ColorMatrixColorFilter(cm)
            }
        }
        val scale = maxOf(
            POSTER_W.toFloat() / blurred.width.toFloat(),
            POSTER_H.toFloat() / blurred.height.toFloat(),
        ) * 1.06f
        val drawW = blurred.width * scale
        val drawH = blurred.height * scale
        val dst = RectF(
            (POSTER_W - drawW) / 2f,
            (POSTER_H - drawH) / 2f,
            (POSTER_W + drawW) / 2f,
            (POSTER_H + drawH) / 2f,
        )
        canvas.drawBitmap(blurred, null, dst, artPaint)
        blurred.recycle()
    }

    // Film-look dominant color grade wash.
    val washPaint = Paint().apply {
        shader = LinearGradient(
            0f,
            0f,
            0f,
            POSTER_H.toFloat(),
            intArrayOf(
                withAlpha(tint, filmLook.washAlpha * 0.72f),
                withAlpha(tint, filmLook.washAlpha * 0.30f),
                withAlpha(floor, 0.58f),
            ),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), washPaint)

    // Deep darkroom vertical + radial vignette so editorial typography stays razor-sharp.
    val vignette = filmLook.vignetteStrength
    val verticalScrim = Paint().apply {
        shader = LinearGradient(
            0f,
            0f,
            0f,
            POSTER_H.toFloat(),
            intArrayOf(
                withAlpha(floor, 0.66f * vignette),
                withAlpha(floor, 0.34f * vignette),
                withAlpha(floor, 0.68f * vignette),
                withAlpha(floor, (0.92f * vignette).coerceAtLeast(0.80f)),
            ),
            floatArrayOf(0f, 0.28f, 0.68f, 1f),
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), verticalScrim)

    val edgeVignette = Paint().apply {
        shader = RadialGradient(
            POSTER_W * 0.5f,
            POSTER_H * 0.42f,
            POSTER_H * 0.68f,
            intArrayOf(Color.TRANSPARENT, Color.TRANSPARENT, withAlpha(floor, 0.56f * vignette)),
            floatArrayOf(0f, 0.54f, 1f),
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), edgeVignette)
}

/** Downsamples [source] to a small 72px frame and runs a fast 3-pass separable box blur. */
private fun createSoftBlurredBackdrop(source: Bitmap): Bitmap {
    val size = 72
    val work = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
    val scaleCanvas = Canvas(work)
    scaleCanvas.drawBitmap(
        source,
        null,
        RectF(0f, 0f, size.toFloat(), size.toFloat()),
        Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG),
    )

    val pixels = IntArray(size * size)
    val temp = IntArray(size * size)
    work.getPixels(pixels, 0, size, 0, 0, size, size)
    val radius = 5
    val window = radius * 2 + 1

    repeat(3) {
        // Horizontal pass
        for (y in 0 until size) {
            val rowOffset = y * size
            for (x in 0 until size) {
                var rSum = 0
                var gSum = 0
                var bSum = 0
                for (k in -radius..radius) {
                    val sx = (x + k).coerceIn(0, size - 1)
                    val p = pixels[rowOffset + sx]
                    rSum += (p shr 16) and 0xFF
                    gSum += (p shr 8) and 0xFF
                    bSum += p and 0xFF
                }
                temp[rowOffset + x] = Color.rgb(rSum / window, gSum / window, bSum / window)
            }
        }
        // Vertical pass
        for (x in 0 until size) {
            for (y in 0 until size) {
                var rSum = 0
                var gSum = 0
                var bSum = 0
                for (k in -radius..radius) {
                    val sy = (y + k).coerceIn(0, size - 1)
                    val p = temp[sy * size + x]
                    rSum += (p shr 16) and 0xFF
                    gSum += (p shr 8) and 0xFF
                    bSum += p and 0xFF
                }
                pixels[y * size + x] = Color.rgb(rSum / window, gSum / window, bSum / window)
            }
        }
    }

    work.setPixels(pixels, 0, size, 0, 0, size, size)
    return work
}

private fun drawHairline(canvas: Canvas, y: Float, colorInt: Int) {
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = colorInt
        strokeWidth = 1.5f
    }
    canvas.drawLine(MARGIN, y, POSTER_W - MARGIN, y, paint)
}

private fun drawFramedArtwork(
    canvas: Canvas,
    bitmap: Bitmap?,
    fallbackLabel: String,
    left: Float,
    top: Float,
    size: Float,
    cornerRadius: Float,
    surfaceColor: Int,
    fonts: PosterFonts,
    withShadow: Boolean,
) {
    val rect = RectF(left, top, left + size, top + size)
    if (withShadow) {
        val shadowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = withAlpha(Color.BLACK, 0.54f)
            setShadowLayer(42f, 0f, 18f, withAlpha(Color.BLACK, 0.72f))
        }
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, shadowPaint)
    }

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
            color = surfaceColor
        }
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, fallbackPaint)
        val initial = fallbackLabel.trim().take(1).uppercase(Locale.ROOT).ifEmpty { "♪" }
        val textPaint = fonts.heading(size * 0.36f, withAlpha(Color.WHITE, 0.40f)).apply {
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(initial, left + size * 0.5f, top + size * 0.62f, textPaint)
    }

    val rim = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 1.5f
        color = withAlpha(Color.WHITE, 0.14f)
    }
    canvas.drawRoundRect(rect, cornerRadius, cornerRadius, rim)
}

private fun drawDejaLogo(canvas: Canvas, context: Context, right: Float, baseline: Float) {
    val logo = runCatching {
        ResourcesCompat.getDrawable(context.resources, R.drawable.ic_logo, null)
    }.getOrNull() ?: return
    val iconSize = 44
    val left = (right - iconSize).toInt()
    val top = (baseline - iconSize + 6f).toInt()
    logo.setBounds(left, top, left + iconSize, top + iconSize)
    logo.draw(canvas)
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

private class PosterFonts(context: Context) {
    private val heavy: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_heavy) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    private val semibold: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_semibold) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    private val regular: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_regular) }.getOrNull()
            ?: Typeface.DEFAULT

    fun heading(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = heavy
        textSize = sizePx
        color = colorInt
        letterSpacing = -0.02f
    }

    fun bodyBold(sizePx: Float, colorInt: Int) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = semibold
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
}
