package com.music.bitchord.auth

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.music.bitchord.data.DebugLog as Log
import java.util.concurrent.Callable
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ExecutionException
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.TimeoutException

/**
 * Encrypted preferences that repair themselves when their keyset stops
 * matching the device's Keystore.
 *
 * An [EncryptedSharedPreferences] file carries its Tink keyset wrapped by a
 * Keystore key, and the Keystore key never leaves the device. Anything that
 * restores the file without the key (auto-backup, a device transfer) leaves a
 * keyset nothing can unwrap: every open fails with keymint's
 * `VERIFICATION_FAILED`, measured on-device on every launch, and the old
 * fallback then kept credentials in plain prefs forever. The file's contents
 * are unreadable either way, so it is deleted and recreated, and whatever the
 * plain fallback collected meanwhile is moved back in.
 *
 * A Keystore that can't be used at all, which a handful of OEM builds ship,
 * still degrades to the plain file rather than failing launch.
 */
internal object EncryptedPrefs {

    private const val TAG = "BitChord"

    /** Tink's own entry inside the prefs file; its presence is what makes a failed open a stale keyset. */
    private const val KEYSET_ENTRY = "__androidx_security_crypto_encrypted_prefs_key_keyset__"

    /**
     * Upper bound on AndroidKeyStore / TEE initialization. Healthy devices finish
     * in <50ms so existing encrypted credentials load seamlessly; buggy OEM ROMs
     * can otherwise stall Keystore binder IPC indefinitely on cold start.
     */
    private const val KEYSTORE_TIMEOUT_MS = 2_500L

    /** One store per file per process; lock-free reads once opened. */
    private val opened = ConcurrentHashMap<String, SharedPreferences>()

    /** Serializes first-time Keystore opens so two stores never race on MasterKey creation. */
    private val openLock = Any()

    /**
     * Once Keystore times out in this process, fall back immediately for later
     * stores instead of burning another timeout window on the same wedged TEE.
     */
    @Volatile
    private var keystoreTimedOut = false

    /**
     * Daemon pool so an uninterruptible OEM Keystore binder hang cannot starve
     * other executors or prevent process shutdown.
     */
    private val keystoreExecutor: ExecutorService = Executors.newCachedThreadPool { runnable ->
        Thread(runnable, "deja-keystore-init").apply { isDaemon = true }
    }

    fun open(context: Context, name: String, plainName: String): SharedPreferences {
        opened[name]?.let { return it }
        synchronized(openLock) {
            opened[name]?.let { return it }
            val appContext = context.applicationContext ?: context
            val resolved = resolve(appContext, name, plainName)
            opened[name] = resolved
            return resolved
        }
    }

    private fun resolve(context: Context, name: String, plainName: String): SharedPreferences {
        if (keystoreTimedOut) {
            Log.w(TAG, "Skipping EncryptedSharedPreferences for $name after earlier Keystore timeout, using plain prefs")
            return context.getSharedPreferences(plainName, Context.MODE_PRIVATE)
        }
        val encrypted = try {
            createWithTimeout(context, name)
        } catch (e: TimeoutException) {
            keystoreTimedOut = true
            Log.w(TAG, "EncryptedSharedPreferences timed out for $name after ${KEYSTORE_TIMEOUT_MS}ms (${e.message ?: "timeout"}), falling back to plain prefs")
            return context.getSharedPreferences(plainName, Context.MODE_PRIVATE)
        } catch (e: Throwable) {
            val staleKeyset = isUnverifiable(e) &&
                context.getSharedPreferences(name, Context.MODE_PRIVATE).contains(KEYSET_ENTRY)
            if (!staleKeyset) {
                Log.w(TAG, "EncryptedSharedPreferences unavailable for $name, falling back: ${describe(e)}")
                return context.getSharedPreferences(plainName, Context.MODE_PRIVATE)
            }
            Log.w(TAG, "$name's keyset no longer matches this device's Keystore (${describe(e)}); recreating it")
            context.deleteSharedPreferences(name)
            try {
                createWithTimeout(context, name)
            } catch (retryTimeout: TimeoutException) {
                keystoreTimedOut = true
                Log.w(TAG, "$name recreate timed out after ${KEYSTORE_TIMEOUT_MS}ms (${retryTimeout.message ?: "timeout"}), falling back to plain prefs")
                return context.getSharedPreferences(plainName, Context.MODE_PRIVATE)
            } catch (retry: Throwable) {
                Log.w(TAG, "$name could not be recreated, falling back: ${describe(retry)}")
                return context.getSharedPreferences(plainName, Context.MODE_PRIVATE)
            }
        }
        moveIn(context, plainName, encrypted, name)
        return encrypted
    }

    private fun createWithTimeout(context: Context, name: String): SharedPreferences {
        val future = keystoreExecutor.submit(Callable { create(context, name) })
        return try {
            future.get(KEYSTORE_TIMEOUT_MS, TimeUnit.MILLISECONDS)
        } catch (e: TimeoutException) {
            future.cancel(true)
            throw e
        } catch (e: ExecutionException) {
            throw e.cause ?: e
        } catch (e: InterruptedException) {
            Thread.currentThread().interrupt()
            future.cancel(true)
            throw e
        }
    }

    private fun create(context: Context, name: String): SharedPreferences =
        EncryptedSharedPreferences.create(
            context,
            name,
            MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
        )

    /**
     * Moves what an earlier fallback wrote into the encrypted store, then
     * deletes the plain file.
     *
     * Plain values win over encrypted ones: while the fallback was in use it
     * was the only store being written. The plain file is deleted only after
     * every value reads back from the encrypted store, so a failure part-way
     * leaves it as the source of truth and the next launch tries again.
     */
    private fun moveIn(context: Context, plainName: String, encrypted: SharedPreferences, name: String) {
        val entries = context.getSharedPreferences(plainName, Context.MODE_PRIVATE).all
        if (entries.isEmpty()) return
        val edit = encrypted.edit()
        for ((key, value) in entries) {
            when (value) {
                is String -> edit.putString(key, value)
                is Boolean -> edit.putBoolean(key, value)
                is Int -> edit.putInt(key, value)
                is Long -> edit.putLong(key, value)
                is Float -> edit.putFloat(key, value)
                is Set<*> -> edit.putStringSet(key, value.filterIsInstance<String>().toSet())
            }
        }
        if (!edit.commit()) {
            Log.w(TAG, "could not write $plainName into $name; keeping the plain copy")
            return
        }
        val stored = encrypted.all
        val unmatched = entries.keys.filter { stored[it] != entries[it] }
        if (unmatched.isNotEmpty()) {
            Log.w(TAG, "${unmatched.size} of ${entries.size} entries from $plainName did not read back; keeping the plain copy")
            return
        }
        context.deleteSharedPreferences(plainName)
        Log.d(TAG, "moved ${entries.size} entries from $plainName into $name")
    }

    /**
     * Whether [e] says the stored keyset failed verification, which no retry
     * can change, as opposed to a Keystore that is merely unavailable.
     */
    private fun isUnverifiable(e: Throwable): Boolean = causes(e).any {
        it is javax.crypto.AEADBadTagException ||
            it.javaClass.name.endsWith("InvalidProtocolBufferException") ||
            // android.security.KeyStoreException is API 33+; matched by name so older devices never load it.
            (it.javaClass.name == "android.security.KeyStoreException" &&
                it.message.orEmpty().contains("VERIFICATION_FAILED", ignoreCase = true))
    }

    private fun describe(e: Throwable): String =
        causes(e).joinToString(" <- ") { "${it.javaClass.name}: ${it.message}" }

    private fun causes(e: Throwable): List<Throwable> =
        generateSequence(e) { it.cause?.takeIf { cause -> cause !== it } }.take(8).toList()
}
