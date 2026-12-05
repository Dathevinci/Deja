package com.music.bitchord.ui.screens.recap

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffColorFilter
import android.graphics.PorterDuffXfermode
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
import com.music.bitchord.data.model.HEADER_ART_PX
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.recap.PeakFieldKind
import com.music.bitchord.data.recap.PeakTokens
import com.music.bitchord.data.recap.RecapData
import com.music.bitchord.data.recap.RecapVisualStyle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.util.Locale

private const val POSTER_W = 1080
private const val POSTER_H = 1920
private const val HERO_SIZE = 630f
private const val HERO_LEFT = 225f
private const val HERO_TOP = 162f
private const val COL_LEFT_X = 81f
private const val COL_RIGHT_X = 566f
private const val COL_WIDTH = 450f
private const val LIST_TOP_Y = 965f
private const val TOTALS_TOP_Y = 1472f
private const val FOOTER_Y = 1810f
private const val FOOTER_RIGHT_X = 999f
private const val MARK_DIAMETER = 66f
private const val SHARE_FOLDER = "shared"
private const val SHARE_FILENAME = "deja-peak-2026.png"

/**
 * Renders the listener's 2026 "That's peak" share poster as a crisp `1080x1920`
 * PNG-ready [Bitmap] with 1:1 layout parity against Windows PC and the Slide 7 preview.
 *
 * Uses `#1C1C1C` dark ground, low-res false-colour thermal `rings` mapped through the
 * listener's deterministic signature theme LUT, monochrome overlay film grain strictly
 * behind the photo (never over artwork), sharp `0px`-radius square hero cover,
 * two ranked columns (`Top Artists` | `Top Songs`), headline totals (`Minutes Listened`
 * | `Top Genre` or `Total Hours`), and the footer mark + `THAT'S PEAK 2026`.
 */
suspend fun renderRecapPoster(
    context: Context,
    recap: RecapData,
): Bitmap {
    val heroUrl = recap.topArtist?.artworkUrl
        ?: recap.topSong?.song?.thumbnailUrl
        ?: recap.heroArtworkUrls.firstOrNull()

    val heroBitmap = withContext(Dispatchers.IO) {
        heroUrl?.let { loadPosterBitmap(context, it.artworkAt(HEADER_ART_PX) ?: it) }
    }

    return withContext(Dispatchers.Default) {
        val bitmap = Bitmap.createBitmap(POSTER_W, POSTER_H, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val fonts = PosterFonts(context)
        val visualStyle: RecapVisualStyle = recap.visualStyle
        val keyColor = visualStyle.signatureTheme.keyArgb.toInt()
        val groundColor = PeakTokens.GROUND_ARGB.toInt()
        val surfaceColor = PeakTokens.SURFACE_ARGB.toInt()
        val whiteMutedColor = PeakTokens.WHITE_MUTED_ARGB.toInt()

        // 1. Flat #1C1C1C ground + signature thermal FieldArt("rings") + monochrome grain (art only!).
        drawThermalPosterBackdrop(canvas, visualStyle)

        // 2. Centered sharp square hero cover (630x630 at x=225, y=162, 0px radius, zero grain).
        drawSharpSquareHeroPhoto(
            canvas = canvas,
            bitmap = heroBitmap,
            fallbackLabel = recap.year.toString().takeLast(2),
            surfaceColor = surfaceColor,
            keyColor = keyColor,
            fonts = fonts,
        )

        // 3. Two ranked columns at y = 965 (`Top Artists 1-5` | `Top Songs 1-5`), all in key colour.
        val headingPaint = fonts.body(49f, keyColor)
        val rowPaint = fonts.bodyBold(49f, keyColor)
        val rowStep = 58f
        val listStartY = LIST_TOP_Y + 76f

        canvas.drawText(
            context.getString(R.string.peak_poster_top_artists),
            COL_LEFT_X,
            LIST_TOP_Y,
            headingPaint,
        )
        canvas.drawText(
            context.getString(R.string.peak_poster_top_songs),
            COL_RIGHT_X,
            LIST_TOP_Y,
            headingPaint,
        )

        val artists = recap.topArtists.take(5)
        if (artists.isEmpty()) {
            canvas.drawText(
                ellipsizeText(
                    context.getString(R.string.peak_poster_starter_line, recap.year),
                    rowPaint,
                    COL_WIDTH,
                ),
                COL_LEFT_X,
                listStartY,
                rowPaint,
            )
        } else {
            artists.forEachIndexed { idx, artist ->
                val line = "${idx + 1} ${artist.name}"
                canvas.drawText(
                    ellipsizeText(line, rowPaint, COL_WIDTH),
                    COL_LEFT_X,
                    listStartY + idx * rowStep,
                    rowPaint,
                )
            }
        }

        val songs = recap.topSongs.take(5)
        songs.forEachIndexed { idx, songStat ->
            val line = "${idx + 1} ${songStat.song.title}"
            canvas.drawText(
                ellipsizeText(line, rowPaint, COL_WIDTH),
                COL_RIGHT_X,
                listStartY + idx * rowStep,
                rowPaint,
            )
        }

        // 4. Two headline totals at y = 1472 (`Minutes Listened` | `Top Genre` or `Total Hours`).
        canvas.drawText(
            context.getString(R.string.peak_poster_minutes_listened),
            COL_LEFT_X,
            TOTALS_TOP_Y,
            headingPaint,
        )
        val minutesText = formatCompactNumber(recap.totalMinutes)
        val minutesPaint = fonts.fittedWideBold(minutesText, initialSizePx = 81f, maxWidth = COL_WIDTH, colorInt = keyColor)
        canvas.drawText(
            ellipsizeText(minutesText, minutesPaint, COL_WIDTH),
            COL_LEFT_X,
            TOTALS_TOP_Y + 96f,
            minutesPaint,
        )

        val topGenre = recap.topGenres.firstOrNull()?.takeIf { it.isNotBlank() }
        val rightLabel = context.getString(
            if (topGenre != null) R.string.peak_poster_top_genre else R.string.peak_poster_total_hours,
        )
        val rightValue = topGenre ?: if (recap.totalHours >= 1L) {
            "${formatCompactNumber(recap.totalHours)} hrs"
        } else {
            "${formatCompactNumber(recap.totalMinutes)} min"
        }
        canvas.drawText(rightLabel, COL_RIGHT_X, TOTALS_TOP_Y, headingPaint)
        val rightValPaint = fonts.fittedWideBold(rightValue, initialSizePx = 81f, maxWidth = COL_WIDTH, colorInt = keyColor)
        canvas.drawText(
            ellipsizeText(rightValue, rightValPaint, COL_WIDTH),
            COL_RIGHT_X,
            TOTALS_TOP_Y + 96f,
            rightValPaint,
        )

        // 5. Footer at y = 1810: 66x66 solid key circle mark + optional listener name | THAT'S PEAK 2026.
        val markRadius = MARK_DIAMETER * 0.5f
        val markCx = COL_LEFT_X + markRadius
        val markCy = FOOTER_Y - 14f
        val circlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = keyColor }
        canvas.drawCircle(markCx, markCy, markRadius, circlePaint)
        drawCutoutDejaLogo(canvas, context, markCx, markCy, groundColor)

        val brandText = context.getString(R.string.peak_poster_footer_brand, recap.year)
        val brandPaint = fonts.displayWide(37f, keyColor).apply {
            textAlign = Paint.Align.RIGHT
            letterSpacing = 0.03f
        }
        canvas.drawText(brandText, FOOTER_RIGHT_X, FOOTER_Y, brandPaint)

        val brandWidth = brandPaint.measureText(brandText)
        val listenerName = recap.listenerName.trim()
        val nameLeftX = COL_LEFT_X + MARK_DIAMETER + 22f
        val nameMaxW = (FOOTER_RIGHT_X - brandWidth - 28f - nameLeftX)
        if (listenerName.isNotBlank() && nameMaxW > 120f) {
            val namePaint = fonts.body(30f, whiteMutedColor)
            canvas.drawText(
                ellipsizeText(listenerName, namePaint, nameMaxW),
                nameLeftX,
                FOOTER_Y - 3f,
                namePaint,
            )
        }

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
            .size(720)
            .allowHardware(false)
            .build()
        (SingletonImageLoader.get(context).execute(request) as? SuccessResult)
            ?.image
            ?.toBitmap()
    }.getOrNull()

// ── Thermal Field & Monochrome Grain Canvas Helpers ─────────────────────────

private fun drawThermalPosterBackdrop(
    canvas: Canvas,
    visualStyle: RecapVisualStyle,
) {
    canvas.drawColor(PeakTokens.GROUND_ARGB.toInt())

    val fieldBmp = PeakFieldEngine.renderFieldBitmap(
        kind = PeakFieldKind.RINGS,
        theme = visualStyle.signatureTheme,
        timeSec = visualStyle.fieldPhaseSec.toFloat(),
        width = 100,
        softBlurPasses = 2,
    )
    val bleedX = POSTER_W * 0.04f
    val bleedY = POSTER_H * 0.04f
    val dst = RectF(-bleedX, -bleedY, POSTER_W + bleedX, POSTER_H + bleedY)
    val fieldPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    canvas.drawBitmap(fieldBmp, null, dst, fieldPaint)
    fieldBmp.recycle()

    // Monochrome overlay film grain strictly above thermal art (never on top of hero photo!).
    val grainTile = PeakFieldEngine.createGrainTileBitmap(128)
    val shader = BitmapShader(grainTile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT)
    val tileMatrix = Matrix().apply { setScale(2.0f, 2.0f) }
    shader.setLocalMatrix(tileMatrix)
    val grainPaint = Paint().apply {
        this.shader = shader
        xfermode = PorterDuffXfermode(PorterDuff.Mode.OVERLAY)
    }
    canvas.drawRect(0f, 0f, POSTER_W.toFloat(), POSTER_H.toFloat(), grainPaint)
    grainTile.recycle()
}

/** Draws the crisp sharp-cornered (`0px` radius!) 630x630 square hero cover at (225, 162). */
private fun drawSharpSquareHeroPhoto(
    canvas: Canvas,
    bitmap: Bitmap?,
    fallbackLabel: String,
    surfaceColor: Int,
    keyColor: Int,
    fonts: PosterFonts,
) {
    val rect = RectF(HERO_LEFT, HERO_TOP, HERO_LEFT + HERO_SIZE, HERO_TOP + HERO_SIZE)
    if (bitmap != null && bitmap.width > 0 && bitmap.height > 0) {
        val shader = BitmapShader(bitmap, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
        val scale = maxOf(HERO_SIZE / bitmap.width.toFloat(), HERO_SIZE / bitmap.height.toFloat())
        val dx = HERO_LEFT + (HERO_SIZE - bitmap.width * scale) / 2f
        val dy = HERO_TOP + (HERO_SIZE - bitmap.height * scale) / 2f
        val matrix = Matrix().apply {
            setScale(scale, scale)
            postTranslate(dx, dy)
        }
        shader.setLocalMatrix(matrix)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
            this.shader = shader
        }
        canvas.drawRect(rect, paint)
    } else {
        val bgPaint = Paint().apply { color = surfaceColor }
        canvas.drawRect(rect, bgPaint)
        val initial = fallbackLabel.trim().take(2).uppercase(Locale.ROOT).ifEmpty { "26" }
        val textPaint = fonts.displayWide(180f, withAlpha(keyColor, 0.45f)).apply {
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(initial, HERO_LEFT + HERO_SIZE * 0.5f, HERO_TOP + HERO_SIZE * 0.58f, textPaint)
    }
}

private fun drawCutoutDejaLogo(
    canvas: Canvas,
    context: Context,
    cx: Float,
    cy: Float,
    tintColor: Int,
) {
    val logo = runCatching {
        ResourcesCompat.getDrawable(context.resources, R.drawable.ic_logo, null)?.mutate()
    }.getOrNull() ?: return
    val iconHalf = 20
    logo.colorFilter = PorterDuffColorFilter(tintColor, PorterDuff.Mode.SRC_IN)
    logo.setBounds(
        (cx - iconHalf).toInt(),
        (cy - iconHalf).toInt(),
        (cx + iconHalf).toInt(),
        (cy + iconHalf).toInt(),
    )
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
    private val bold: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_bold) }.getOrNull()
            ?: Typeface.DEFAULT_BOLD
    private val regular: Typeface =
        runCatching { ResourcesCompat.getFont(context, R.font.sf_pro_display_regular) }.getOrNull()
            ?: Typeface.DEFAULT

    fun displayWide(sizePx: Float, colorInt: Int): Paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = heavy
        textSize = sizePx
        textScaleX = 1.20f
        color = colorInt
        letterSpacing = -0.01f
    }

    fun fittedWideBold(text: String, initialSizePx: Float, maxWidth: Float, colorInt: Int): Paint {
        var size = initialSizePx
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            typeface = heavy
            textSize = size
            textScaleX = 1.06f
            color = colorInt
            letterSpacing = -0.01f
        }
        while (size > 44f && paint.measureText(text) > maxWidth) {
            size -= 4f
            paint.textSize = size
        }
        return paint
    }

    fun bodyBold(sizePx: Float, colorInt: Int): Paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = bold
        textSize = sizePx
        color = colorInt
    }

    fun body(sizePx: Float, colorInt: Int): Paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = regular
        textSize = sizePx
        color = colorInt
    }
}
