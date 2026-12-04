package com.music.bitchord.data.recap

import android.content.Intent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Coordinates external requests (notification tap or `deja://echoes` deep link)
 * to open the full-screen 2026 Deja Echoes story experience.
 *
 * Mirrors [com.music.bitchord.playback.PlayerDeepLink]: because `MainActivity`
 * is `singleTask`, intents arrive through both `onCreate` and `onNewIntent`,
 * and extras/data are cleared once consumed so configuration changes never
 * reopen the story after the user closes it.
 */
object RecapDeepLink {

    const val EXTRA_OPEN_RECAP_2026 = "com.deja.music.EXTRA_OPEN_RECAP_2026"
    const val DEEP_LINK_SCHEME = "deja"
    const val DEEP_LINK_HOST = "echoes"

    private val _pending = MutableStateFlow(false)

    /** True while an external launch request for 2026 Deja Echoes is waiting to be shown. */
    val pending: StateFlow<Boolean> = _pending.asStateFlow()

    /**
     * Inspects [intent] for either [EXTRA_OPEN_RECAP_2026] or a `deja://echoes`
     * URI. Clears the trigger off [intent] and raises [pending] when matched.
     */
    fun consume(intent: Intent?): Boolean {
        if (intent == null) return false
        val hasExtra = intent.getBooleanExtra(EXTRA_OPEN_RECAP_2026, false)
        val uri = intent.data
        val isEchoesUri = uri != null &&
            uri.scheme.equals(DEEP_LINK_SCHEME, ignoreCase = true) &&
            uri.host.equals(DEEP_LINK_HOST, ignoreCase = true)
        if (!hasExtra && !isEchoesUri) return false

        if (hasExtra) intent.removeExtra(EXTRA_OPEN_RECAP_2026)
        if (isEchoesUri) intent.data = null
        _pending.value = true
        return true
    }

    /** Marks the pending launch request as handled once the story opens. */
    fun handled() {
        _pending.value = false
    }
}
