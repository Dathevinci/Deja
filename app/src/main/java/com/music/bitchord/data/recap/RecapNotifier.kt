package com.music.bitchord.data.recap

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.music.bitchord.MainActivity
import com.music.bitchord.R
import com.music.bitchord.data.settings.AppSettings

/**
 * One-time local Android notification announcing the listener's personalized
 * 2026 Deja Echoes story.
 *
 * Strictly permission-safe on Android 13+ (`POST_NOTIFICATIONS`) and guarded so
 * it never throws or spams once delivered or once the user has opened the story.
 */
object RecapNotifier {

    const val CHANNEL_ID = "deja_echoes_2026"
    const val NOTIFICATION_ID = 202601

    private const val CHANNEL_NAME = "$RECAP_BRAND_NAME $RECAP_YEAR"
    private const val CHANNEL_DESCRIPTION =
        "Celebratory announcements when your annual $RECAP_BRAND_NAME story is ready."

    fun ensureChannel(context: Context) {
        runCatching {
            val manager = context.getSystemService(NotificationManager::class.java) ?: return
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_DEFAULT,
            ).apply {
                description = CHANNEL_DESCRIPTION
                setShowBadge(true)
            }
            manager.createNotificationChannel(channel)
        }
    }

    /**
     * Posts the celebratory 2026 Deja Echoes notification once, provided the
     * user has not already seen the story, has not already been notified, and
     * notifications are permitted on this device.
     *
     * @return true if the notification was actually posted.
     */
    @SuppressLint("MissingPermission")
    fun postOnceIfEligible(context: Context, recap: RecapData): Boolean {
        if (AppSettings.recap2026Notified.value || AppSettings.recap2026Seen.value) {
            return false
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return false
        }
        val appContext = context.applicationContext ?: context
        val notificationsEnabled = runCatching {
            NotificationManagerCompat.from(appContext).areNotificationsEnabled()
        }.getOrDefault(false)
        if (!notificationsEnabled) return false

        ensureChannel(appContext)

        val launchIntent = Intent(appContext, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            data = Uri.parse("${RecapDeepLink.DEEP_LINK_SCHEME}://${RecapDeepLink.DEEP_LINK_HOST}")
            putExtra(RecapDeepLink.EXTRA_OPEN_RECAP_2026, true)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_SINGLE_TOP or
                Intent.FLAG_ACTIVITY_CLEAR_TOP
        }

        val pendingIntent = PendingIntent.getActivity(
            appContext,
            NOTIFICATION_ID,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val title = "Your ${recap.year} ${recap.brandTitle} is ready"
        val body = buildBodyText(recap)

        val notification = NotificationCompat.Builder(appContext, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setColor(recap.visualStyle.palette.accentArgb.toInt())
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()

        val posted = runCatching {
            val manager = appContext.getSystemService(NotificationManager::class.java) ?: return false
            manager.notify(NOTIFICATION_ID, notification)
            true
        }.getOrDefault(false)

        if (posted) {
            AppSettings.setRecap2026Notified(true)
        }
        return posted
    }

    fun cancel(context: Context) {
        runCatching {
            context.getSystemService(NotificationManager::class.java)?.cancel(NOTIFICATION_ID)
        }
    }

    private fun buildBodyText(recap: RecapData): String {
        val styleName = recap.visualStyle.styleName
        return when {
            !recap.isStarterEdition && recap.topArtist != null ->
                "${recap.topArtist.name} led your year in $styleName. Tap to experience your ${recap.year} story."
            !recap.isStarterEdition && recap.topSong != null ->
                "\"${recap.topSong.song.title}\" defined your sound in $styleName. Tap to relive ${recap.year}."
            else ->
                "Your personal $styleName edition is ready on Deja. Tap to open ${recap.brandTitle} ${recap.year}."
        }
    }
}
