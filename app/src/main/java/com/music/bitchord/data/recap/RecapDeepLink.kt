package com.music.bitchord.data.recap

import android.content.Intent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Coordinates external requests (notification tap or `deja://peak` deep link)
 * to open the full-screen 2026 "That's peak" story experience.
 *
 * Also accepts the legacy `deja://echoes` host for backward compatibility.
 * Mirrors [com.music.bitchord.playback.PlayerDeepLink]: because `MainActivity`
 * is `singleTask`, intents arrive through both `onCreate` and `onNewIntent`,
 * and extras/data are cleared once consumed so configuration changes never
 * reopen the story after the user closes it.
 */
object RecapDeepLink {

    const val EXTRA_OPEN_RECAP_2026 = "com.deja.music.EXTRA_OPEN_RECAP_2026"
    const val DEEP_LINK_SCHEME = "deja"
    const val DEEP_LINK_HOST = "peak"
    const val LEGACY_DEEP_LINK_HOST = "echoes"

    private val SUPPORTED_HOSTS = setOf(DEEP_LINK_HOST, LEGACY_DEEP_LINK_HOST)

    private val _pending = MutableStateFlow(false)

    /** True while an external launch request for "That's peak" is waiting to be shown. */
    val pending: StateFlow<Boolean> = _pending.asStateFlow()

    /**
     * Inspects [intent] for [EXTRA_OPEN_RECAP_2026] or a `deja://peak` (or legacy
     * `deja://echoes`) URI. Clears the trigger off [intent] and raises [pending]
     * when matched.
     */
    fun consume(intent: Intent?): Boolean {
        if (intent == null) return false
        val hasExtra = intent.getBooleanExtra(EXTRA_OPEN_RECAP_2026, false)
        val uri = intent.data
        val isRecapUri = uri != null &&
            uri.scheme.equals(DEEP_LINK_SCHEME, ignoreCase = true) &&
            SUPPORTED_HOSTS.any { host -> uri.host.equals(host, ignoreCase = true) }
        if (!hasExtra && !isRecapUri) return false

        if (hasExtra) intent.removeExtra(EXTRA_OPEN_RECAP_2026)
        if (isRecapUri) intent.data = null
        _pending.value = true
        return true
    }

    /** Marks the pending launch request as handled once the story opens. */
    fun handled() {
        _pending.value = false
    }
}
