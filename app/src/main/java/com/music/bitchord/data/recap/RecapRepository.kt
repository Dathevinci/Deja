package com.music.bitchord.data.recap

import android.content.Context
import com.music.bitchord.data.DebugLog as Log
import com.music.bitchord.data.LocalMediaRepository
import com.music.bitchord.data.YtMusicRepository
import com.music.bitchord.data.innertube.Innertube
import com.music.bitchord.data.innertube.InnertubeParser
import com.music.bitchord.data.model.Account
import com.music.bitchord.data.model.HomeShelf
import com.music.bitchord.data.model.PLAYER_ART_PX
import com.music.bitchord.data.model.ShelfItem
import com.music.bitchord.data.model.Song
import com.music.bitchord.data.model.artworkAt
import com.music.bitchord.data.model.durationMillis
import com.music.bitchord.data.stats.ArtistFacts
import com.music.bitchord.data.stats.ListeningStats
import com.music.bitchord.data.stats.ReplayPeriod
import com.music.bitchord.data.stats.ReplaySummary
import com.music.bitchord.data.stats.StoredBucket
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.serialization.json.JsonObject
import java.time.LocalDate
import java.time.Month
import java.time.YearMonth
import java.time.format.TextStyle
import java.util.Locale
import java.util.UUID
import kotlin.math.floor

/**
 * Synced hybrid 2026 "That's peak" data engine.
 *
 * Merges signed-in YouTube Music Recap (`FEmusic_recap` including official headline
 * listening time and up to 3 recap playlists), deeply paginated YouTube Music
 * listening history (`FEmusic_history`, up to 12 pages / 1,200 repeat-preserving rows),
 * Liked Music (`VLLM` with `FEmusic_liked_videos` fallback, up to 5 pages / 500 tracks),
 * and Home replay/favorite shelves with Deja's on-device [ListeningStats] and [ArtistFacts].
 *
 * Uses the exact same integer merge formula, tie-breakers, persona rules, and SHA-256
 * canonical seed as Deja on Windows so signed-in listeners see identical totals,
 * charts, personas, and chapter themes on both platforms.
 */
object RecapRepository {

    private const val TAG = "ThatsPeak"
    private const val SEED_PREFS = "deja_peak_identity"
    private const val KEY_INSTALL_SEED = "install_seed_uuid"

    private const val BROWSE_RECAP = "FEmusic_recap"
    private const val BROWSE_HISTORY = "FEmusic_history"
    private const val BROWSE_LIKED_FALLBACK = "FEmusic_liked_videos"

    private const val SESSION_WARM_TIMEOUT_MS = 10_000L
    private const val YT_CALL_TIMEOUT_MS = 12_000L
    private const val HISTORY_BUDGET_MS = 20_000L
    private const val REMOTE_RETRY_TTL_MS = 30_000L

    private const val DEFAULT_TRACK_MS = 210_000L // 3m 30s fallback when YT row omits duration
    private const val MIN_VALID_DURATION_MS = 15_000L
    private const val MAX_HISTORY_PAGES = 12
    private const val MAX_HISTORY_ROWS = 1_200
    private const val MAX_RECAP_PLAYLISTS = 3
    private const val MAX_RECAP_PLAYLIST_PAGES = 2
    private const val MAX_LIKED_PAGES = 5
    private const val MAX_LIKED_ROWS = 500
    private const val HOME_SUPPLEMENT_THRESHOLD = 30
    private const val SUBSTANTIAL_HISTORY_MIN = 15
    private const val MAX_PLAUSIBLE_RECAP_MINUTES = 525_600L

    private const val TINY_THIS_YEAR_MS = 300_000L     // 5 minutes
    private const val MEANINGFUL_ALL_TIME_MS = 600_000L // 10 minutes

    private const val TOP_SONGS_LIMIT = 5
    private const val TOP_ARTISTS_LIMIT = 5
    private const val TOP_ALBUMS_LIMIT = 3
    private const val TOP_GENRES_LIMIT = 5
    private const val MIX_LIMIT = 25
    private const val HERO_ARTWORK_LIMIT = 8

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val loadMutex = Mutex()

    private val _state = MutableStateFlow<RecapLoadState>(RecapLoadState.Idle)
    val state: StateFlow<RecapLoadState> = _state.asStateFlow()

    @Volatile
    private var cachedRecap: RecapData? = null

    @Volatile
    private var cachedSessionKey: String? = null

    @Volatile
    private var generation: Long = 0L

    /**
     * Loads or returns the cached 2026 [RecapData] for the active listener.
     * Signed-in sessions whose previous attempt returned only local/starter data
     * are never pinned permanently — they expire after [REMOTE_RETRY_TTL_MS] so
     * temporary cold-start auth or network errors cannot stick a listener at 1-2 min.
     */
    suspend fun loadRecap(
        context: Context,
        account: Account? = null,
        forceRefresh: Boolean = false,
    ): RecapData = withContext(Dispatchers.IO) {
        val appContext = context.applicationContext ?: context
        val requestedKey = sessionKeyFor(account)

        if (!forceRefresh) {
            usableCache(requestedKey)?.let { cached ->
                _state.value = RecapLoadState.Ready(cached)
                return@withContext cached
            }
        }

        loadMutex.withLock {
            if (!forceRefresh) {
                usableCache(requestedKey)?.let { cached ->
                    _state.value = RecapLoadState.Ready(cached)
                    return@withLock cached
                }
            }

            val myGeneration = generation
            if (_state.value !is RecapLoadState.Ready || forceRefresh) {
                if (_state.value !is RecapLoadState.Ready) {
                    _state.value = RecapLoadState.Loading
                }
            }

            val recap = runCatching {
                buildRecap(appContext, account)
            }.getOrElse { error ->
                if (error is CancellationException) throw error
                Log.w(TAG, "Falling back to starter recap after unexpected error: ${error.message}")
                buildEmergencyFallback(appContext, account)
            }

            // Only publish if invalidate() did not fire while this load was in flight.
            // Never overwrite a rich remote YouTube snapshot with a transient empty-remote retry failure.
            if (generation == myGeneration) {
                val previous = cachedRecap?.takeIf { cachedSessionKey == requestedKey }
                val finalRecap = if (
                    recap.needsRemoteRetry &&
                    previous != null &&
                    !previous.needsRemoteRetry &&
                    previous.totalMinutes > recap.totalMinutes
                ) {
                    previous.copy(generatedAtEpochMs = System.currentTimeMillis())
                } else {
                    recap
                }
                cachedRecap = finalRecap
                cachedSessionKey = sessionKeyFor(account)
                _state.value = RecapLoadState.Ready(finalRecap)
                return@withLock finalRecap
            }
            recap
        }
    }

    /**
     * Triggers a single-flight background load without throwing. Ideal for
     * startup warm-up so Home banner and notification delivery are ready quickly.
     */
    fun prefetchAsync(context: Context, account: Account? = null) {
        val appContext = context.applicationContext ?: context
        val requestedKey = sessionKeyFor(account)
        val cached = usableCache(requestedKey)
        if (cached != null) {
            _state.value = RecapLoadState.Ready(cached)
            return
        }
        scope.launch {
            runCatching { loadRecap(appContext, account = account, forceRefresh = false) }
                .onFailure { Log.w(TAG, "Prefetch failed: ${it.message}") }
        }
    }

    /**
     * Forces a fresh network + local sync (used by the Refresh button on the final
     * card or when opening the story after a previous remote fetch missed data).
     */
    fun refreshAsync(context: Context, account: Account? = null) {
        val appContext = context.applicationContext ?: context
        scope.launch {
            runCatching { loadRecap(appContext, account = account, forceRefresh = true) }
                .onFailure { Log.w(TAG, "Refresh failed: ${it.message}") }
        }
    }

    /**
     * Ensures opening the story re-fetches immediately whenever the user is signed
     * in but the cached snapshot failed to receive remote YouTube Music data.
     */
    fun refreshIfRemoteNeeded(context: Context, account: Account? = null) {
        val current = cachedRecap
        val signedIn = Innertube.cookie != null
        if (current == null) {
            prefetchAsync(context, account)
        } else if (signedIn && current.needsRemoteRetry) {
            refreshAsync(context, account)
        }
    }

    /**
     * Clears cached recap state — call on YouTube Music sign-in, sign-out,
     * backup import, or brand-channel switch.
     */
    fun invalidate() {
        generation++
        cachedRecap = null
        cachedSessionKey = null
        _state.value = RecapLoadState.Idle
    }

    private fun usableCache(requestedKey: String): RecapData? {
        val cached = cachedRecap ?: return null
        if (cachedSessionKey != requestedKey) return null
        if (Innertube.cookie != null && cached.needsRemoteRetry) {
            val ageMs = System.currentTimeMillis() - cached.generatedAtEpochMs
            if (ageMs >= REMOTE_RETRY_TTL_MS) return null
        }
        return cached
    }

    // ── Core Hybrid Assembly ────────────────────────────────────────────────

    private suspend fun buildRecap(
        context: Context,
        providedAccount: Account?,
    ): RecapData = coroutineScope {
        val isSignedIn = Innertube.cookie != null

        // Local snapshot does not wait on network session warm-up.
        val localDeferred = async { loadLocalSnapshot() }

        // Warm session scope BEFORE per-request browse timeouts so cold-start
        // shell HTML fetching cannot steal time from FEmusic_recap / FEmusic_history.
        if (isSignedIn) {
            withTimeoutOrNull(SESSION_WARM_TIMEOUT_MS) {
                runCatching { Innertube.ensureSessionScope() }
                    .onFailure { Log.w(TAG, "Session warm-up warning: ${it.message}") }
            }
        }

        val accountDeferred = async {
            if (providedAccount != null) {
                providedAccount
            } else if (isSignedIn) {
                withTimeoutOrNull(YT_CALL_TIMEOUT_MS) {
                    runCatching { YtMusicRepository.account().getOrNull() }.getOrNull()
                }
            } else {
                null
            }
        }
        val ytDeferred = async {
            if (isSignedIn) loadYouTubeSnapshot() else YouTubeSnapshot.EMPTY
        }

        val local = localDeferred.await()
        val resolvedAccount = accountDeferred.await()
        val yt = ytDeferred.await()

        val hasLocal = !local.summary.isEmpty || local.summary.totalMs > 0L || local.summary.totalPlays > 0
        val hasYouTube = yt.hasAnyData
        val needsRemoteRetry = isSignedIn && !hasYouTube

        val dataSource = when {
            hasLocal && hasYouTube -> RecapDataSource.HYBRID_YT_AND_LOCAL
            hasLocal -> RecapDataSource.LOCAL_DEJA
            hasYouTube -> RecapDataSource.YOUTUBE_MUSIC
            else -> RecapDataSource.STARTER_PREVIEW
        }
        val isStarter = dataSource == RecapDataSource.STARTER_PREVIEW

        val listenerName = resolvedAccount?.name?.takeIf { it.isNotBlank() } ?: "Deja Listener"
        val listenerAvatarUrl = resolvedAccount?.thumbnailUrl
        val canonicalId = RecapStyleGenerator.canonicalIdentity(
            email = resolvedAccount?.email,
            handle = null,
            name = resolvedAccount?.name,
            fallbackInstallSeed = installSeed(context),
        )

        if (isStarter) {
            val starterMix = loadStarterMixSongs(context)
            val heroArtworkUrls = buildHeroArtworkUrls(
                topSongs = emptyList(),
                topArtists = emptyList(),
                topAlbums = emptyList(),
                mixSongs = starterMix,
            )
            val timeVibe = RecapPersonaEngine.resolveTimeVibe(emptyList())
            val persona = RecapPersonaEngine.resolvePersona(
                totalMinutes = 0L,
                distinctArtists = 0,
                distinctSongs = 0,
                topArtistSharePercent = null,
                peakHour = null,
                topGenres = emptyList(),
                isStarter = true,
                distinctAlbums = 0,
            )
            val visualStyle = RecapStyleGenerator.generate(
                identity = canonicalId,
                topArtistName = starterMix.firstOrNull()?.artist,
                topSongTitle = starterMix.firstOrNull()?.title,
            )
            return@coroutineScope RecapData(
                year = RECAP_YEAR,
                brandTitle = RECAP_BRAND_NAME,
                listenerName = listenerName,
                listenerAvatarUrl = listenerAvatarUrl,
                dataSource = dataSource,
                sourceLabel = "$RECAP_YEAR",
                isStarterEdition = true,
                estimatedFromHistory = false,
                usedOfficialRecapMinutes = false,
                officialRecapMinutes = null,
                usedAllTimeLocalFallback = false,
                hasYouTubeRecapData = false,
                needsRemoteRetry = needsRemoteRetry,
                totalMinutes = 0L,
                totalHours = 0L,
                totalPlays = 0,
                distinctSongs = 0,
                distinctArtists = 0,
                distinctAlbums = 0,
                likedCount = 0,
                activeDays = 0,
                longestStreakDays = 0,
                busiestDayIso = null,
                busiestDayMinutes = 0L,
                peakMonthLabel = null,
                monthlyStats = emptyMonthlyStats(),
                topSong = null,
                topSongs = emptyList(),
                topArtist = null,
                topArtists = emptyList(),
                topAlbums = emptyList(),
                topGenres = emptyList(),
                mixPlaylistSongs = starterMix,
                heroArtworkUrls = heroArtworkUrls,
                timeOfDayVibe = timeVibe,
                persona = persona,
                visualStyle = visualStyle,
                generatedAtEpochMs = System.currentTimeMillis(),
            )
        }

        // 2. Merge tracks across Local + YouTube Recap + History + Liked Music + Home.
        val mergedSongs = LinkedHashMap<String, MutableSongAggregate>()
        val titleArtistToKey = HashMap<String, String>()

        fun upsertSong(
            song: Song,
            localMs: Long = 0L,
            localPlays: Int = 0,
            ytRecapRankWeight: Int = 0,
            ytHistoryOccurrences: Int = 0,
            ytLikedBonus: Boolean = false,
            fromYouTubeRecap: Boolean = false,
        ) {
            if (song.videoId.isBlank() || song.title.isBlank()) return
            val taKey = trackTitleArtistKey(song.title, song.artist)
            val existingKey = when {
                mergedSongs.containsKey(song.videoId) -> song.videoId
                taKey.isNotEmpty() -> titleArtistToKey[taKey] ?: song.videoId
                else -> song.videoId
            }
            if (taKey.isNotEmpty()) {
                titleArtistToKey.putIfAbsent(taKey, existingKey)
            }
            val agg = mergedSongs.getOrPut(existingKey) { MutableSongAggregate(song) }
            agg.mergeMetadata(song)
            agg.localMs += localMs
            agg.localPlays += localPlays
            agg.ytRecapWeight = maxOf(agg.ytRecapWeight, ytRecapRankWeight)
            agg.ytHistoryPlays += ytHistoryOccurrences
            if (ytLikedBonus) agg.isLiked = true
            if (fromYouTubeRecap) agg.fromYouTubeRecap = true
        }

        local.summary.songs.forEach { ranked ->
            upsertSong(
                song = ranked.song,
                localMs = ranked.ms,
                localPlays = ranked.plays,
            )
        }

        yt.recapSongs.forEachIndexed { index, song ->
            val rankWeight = (yt.recapSongs.size - index).coerceAtLeast(1)
            upsertSong(
                song = song,
                ytRecapRankWeight = rankWeight,
                fromYouTubeRecap = true,
            )
        }

        // Preserve repeat frequency across all paginated YouTube Music history rows.
        val historyCountByKey = LinkedHashMap<String, Pair<Song, Int>>()
        yt.historyOccurrences.forEach { song ->
            val current = historyCountByKey[song.videoId]
            if (current == null) {
                historyCountByKey[song.videoId] = song to 1
            } else {
                val mergedMeta = current.first.copy(
                    thumbnailUrl = current.first.thumbnailUrl ?: song.thumbnailUrl,
                    durationText = current.first.durationText ?: song.durationText,
                    artistId = current.first.artistId ?: song.artistId,
                    albumId = current.first.albumId ?: song.albumId,
                    albumName = current.first.albumName ?: song.albumName,
                )
                historyCountByKey[song.videoId] = mergedMeta to (current.second + 1)
            }
        }
        historyCountByKey.values.forEach { (song, count) ->
            upsertSong(song = song, ytHistoryOccurrences = count)
        }

        // Liked music & Home listen-again shelves act as honest supplemental favorites.
        yt.likedSongs.forEach { song ->
            upsertSong(song = song, ytLikedBonus = true)
        }
        yt.homeSupplementalSongs.forEach { song ->
            upsertSong(song = song, ytHistoryOccurrences = 1)
        }

        // Exact shared cross-platform integer merge formula (no double-counting,
        // and tiny local plays NEVER suppress YouTube Liked/History/Recap hours!).
        val hasSubstantialHistory = yt.historyOccurrences.size >= SUBSTANTIAL_HISTORY_MIN
        var totalEstimatedExtraMs = 0L
        var totalEstimatedExtraPlays = 0

        val scoredSongs = mergedSongs.values.map { agg ->
            val avgTrackMs = agg.song.durationMillis().takeIf { it > MIN_VALID_DURATION_MS } ?: DEFAULT_TRACK_MS
            val ytPlaysFloor = when {
                agg.ytHistoryPlays > 0 -> agg.ytHistoryPlays
                agg.fromYouTubeRecap -> 1
                agg.isLiked && !hasSubstantialHistory -> 1
                else -> 0
            }
            val ytMsFloor = ytPlaysFloor.toLong() * avgTrackMs
            val effectivePlays = maxOf(agg.localPlays, ytPlaysFloor)
            val effectiveMs: Long
            val extraYtMs: Long
            val extraYtPlays: Int
            if (agg.localPlays == 0) {
                effectiveMs = maxOf(agg.localMs, ytMsFloor)
                extraYtMs = (effectiveMs - agg.localMs).coerceAtLeast(0L)
                extraYtPlays = effectivePlays
            } else {
                extraYtPlays = (effectivePlays - agg.localPlays).coerceAtLeast(0)
                val addedMs = extraYtPlays.toLong() * avgTrackMs
                effectiveMs = maxOf(agg.localMs + addedMs, ytMsFloor)
                extraYtMs = (effectiveMs - agg.localMs).coerceAtLeast(0L)
            }

            if (extraYtMs > 0L) totalEstimatedExtraMs += extraYtMs
            if (extraYtPlays > 0) totalEstimatedExtraPlays += extraYtPlays

            val rankScore: Long = (effectiveMs / 1_000L) +
                (effectivePlays.toLong() * 180L) +
                (if (agg.fromYouTubeRecap) 900L + agg.ytRecapWeight.toLong() * 25L else 0L) +
                (if (agg.isLiked) 45L else 0L)

            ScoredSong(
                song = agg.song,
                plays = effectivePlays.coerceAtLeast(if (effectiveMs > 0L) 1 else 0),
                ms = effectiveMs,
                extraYtMs = extraYtMs,
                extraYtPlays = extraYtPlays,
                fromYouTubeRecap = agg.fromYouTubeRecap,
                score = rankScore,
            )
        }.sortedWith(
            compareByDescending<ScoredSong> { it.score }
                .thenByDescending { it.ms }
                .thenByDescending { it.plays }
                .thenBy { it.song.videoId },
        )

        val topSongs = scoredSongs.take(TOP_SONGS_LIMIT).mapIndexed { index, entry ->
            RecapSongStat(
                rank = index + 1,
                song = entry.song,
                plays = entry.plays,
                minutes = msToDisplayMinutes(entry.ms),
                fromYouTubeRecap = entry.fromYouTubeRecap,
            )
        }

        // 3. Merge artists across Local + Merged Songs + explicit Recap artist cards.
        val artistAggs = LinkedHashMap<String, MutableArtistAggregate>()

        local.summary.artists.forEach { entry ->
            val clean = ListeningStats.primaryArtist(entry.title) ?: entry.title.trim()
            if (clean.isBlank() || clean.equals("Unknown artist", ignoreCase = true)) return@forEach
            val key = clean.lowercase(Locale.ROOT)
            val agg = artistAggs.getOrPut(key) {
                MutableArtistAggregate(
                    name = clean,
                    artworkUrl = ArtistFacts.imageFor(clean) ?: entry.artworkUrl,
                    browseId = entry.browseId ?: ArtistFacts.browseIdFor(clean),
                )
            }
            agg.ms += entry.ms
            agg.plays += entry.plays
        }

        scoredSongs.forEach { entry ->
            val clean = ListeningStats.primaryArtist(entry.song.artist) ?: entry.song.artist.trim()
            if (clean.isBlank() || clean.equals("Unknown artist", ignoreCase = true)) return@forEach
            val key = clean.lowercase(Locale.ROOT)
            val existing = artistAggs[key]
            if (existing == null) {
                artistAggs[key] = MutableArtistAggregate(
                    name = clean,
                    artworkUrl = ArtistFacts.imageFor(clean) ?: entry.song.thumbnailUrl,
                    browseId = entry.song.artistId ?: ArtistFacts.browseIdFor(clean),
                    ms = entry.ms,
                    plays = entry.plays,
                    recapBonus = if (entry.fromYouTubeRecap) 600L else 0L,
                    topSongTitle = entry.song.title,
                    topSongArtworkUrl = entry.song.thumbnailUrl,
                )
            } else {
                existing.ms += entry.extraYtMs
                existing.plays += entry.extraYtPlays
                if (existing.artworkUrl == null) {
                    existing.artworkUrl = ArtistFacts.imageFor(clean) ?: entry.song.thumbnailUrl
                }
                if (existing.browseId == null) {
                    existing.browseId = entry.song.artistId ?: ArtistFacts.browseIdFor(clean)
                }
                if (existing.topSongTitle == null) {
                    existing.topSongTitle = entry.song.title
                    existing.topSongArtworkUrl = entry.song.thumbnailUrl
                }
                if (entry.fromYouTubeRecap) {
                    existing.recapBonus += 300L
                }
            }
        }

        yt.recapArtists.forEachIndexed { index, item ->
            val clean = item.title.trim()
            if (clean.isBlank()) return@forEachIndexed
            val key = clean.lowercase(Locale.ROOT)
            val agg = artistAggs.getOrPut(key) {
                MutableArtistAggregate(
                    name = clean,
                    artworkUrl = ArtistFacts.imageFor(clean) ?: item.thumbnailUrl,
                    browseId = item.browseId ?: ArtistFacts.browseIdFor(clean),
                )
            }
            if (agg.artworkUrl == null) agg.artworkUrl = item.thumbnailUrl
            if (agg.browseId == null) agg.browseId = item.browseId
            agg.recapBonus += ((yt.recapArtists.size - index).coerceAtLeast(1) * 400L)
        }

        val sortedArtists = artistAggs.values.sortedWith(
            compareByDescending<MutableArtistAggregate> {
                (it.ms / 1_000L) + (it.plays.toLong() * 180L) + it.recapBonus
            }
                .thenByDescending { it.ms }
                .thenByDescending { it.plays }
                .thenBy { it.name.lowercase(Locale.ROOT) },
        )

        sortedArtists.take(TOP_ARTISTS_LIMIT).forEach { ArtistFacts.noticed(it.name) }

        val totalArtistWeight = sortedArtists.sumOf { artistWeightOf(it) }
        val topArtists = sortedArtists.take(TOP_ARTISTS_LIMIT).mapIndexed { index, agg ->
            val weight = artistWeightOf(agg)
            val sharePercent = if (totalArtistWeight > 0L && weight > 0L) {
                floor((weight.toDouble() * 100.0) / totalArtistWeight.toDouble() + 0.5)
                    .toInt()
                    .coerceIn(1, 100)
            } else {
                null
            }
            RecapArtistStat(
                rank = index + 1,
                name = agg.name,
                artworkUrl = ArtistFacts.imageFor(agg.name) ?: agg.artworkUrl,
                browseId = agg.browseId ?: ArtistFacts.browseIdFor(agg.name),
                plays = agg.plays,
                minutes = msToDisplayMinutes(agg.ms),
                fanSharePercent = sharePercent,
                topSongTitle = agg.topSongTitle,
                topSongArtworkUrl = agg.topSongArtworkUrl,
            )
        }

        // 4. Merge albums across Local + Merged Songs + explicit Recap album cards.
        val albumAggs = LinkedHashMap<String, MutableAlbumAggregate>()
        local.summary.albums.forEach { entry ->
            val cleanTitle = entry.title.trim()
            if (cleanTitle.isBlank()) return@forEach
            val key = "${cleanTitle.lowercase(Locale.ROOT)}|${entry.subtitle.orEmpty().lowercase(Locale.ROOT)}"
            val agg = albumAggs.getOrPut(key) {
                MutableAlbumAggregate(
                    title = cleanTitle,
                    artist = entry.subtitle,
                    artworkUrl = entry.artworkUrl,
                    browseId = entry.browseId,
                )
            }
            agg.ms += entry.ms
            agg.plays += entry.plays
        }
        scoredSongs.forEach { entry ->
            val albumTitle = entry.song.albumName?.trim()?.takeIf { it.isNotEmpty() } ?: return@forEach
            val artist = entry.song.artist.takeIf { it.isNotBlank() }
            val key = "${albumTitle.lowercase(Locale.ROOT)}|${artist.orEmpty().lowercase(Locale.ROOT)}"
            val existing = albumAggs[key]
            if (existing == null) {
                albumAggs[key] = MutableAlbumAggregate(
                    title = albumTitle,
                    artist = artist,
                    artworkUrl = entry.song.thumbnailUrl,
                    browseId = entry.song.albumId,
                    ms = entry.ms,
                    plays = entry.plays,
                )
            } else {
                existing.ms += entry.extraYtMs
                existing.plays += entry.extraYtPlays
                if (existing.artworkUrl == null) existing.artworkUrl = entry.song.thumbnailUrl
                if (existing.browseId == null) existing.browseId = entry.song.albumId
            }
        }
        yt.recapAlbums.forEachIndexed { index, item ->
            val title = item.title.trim()
            if (title.isBlank()) return@forEachIndexed
            val artist = InnertubeParser.artistFromSubtitle(item.subtitle).takeIf { it.isNotBlank() }
            val key = "${title.lowercase(Locale.ROOT)}|${artist.orEmpty().lowercase(Locale.ROOT)}"
            val agg = albumAggs.getOrPut(key) {
                MutableAlbumAggregate(
                    title = title,
                    artist = artist,
                    artworkUrl = item.thumbnailUrl,
                    browseId = item.browseId,
                )
            }
            if (agg.artworkUrl == null) agg.artworkUrl = item.thumbnailUrl
            if (agg.browseId == null) agg.browseId = item.browseId
            agg.recapBonus += ((yt.recapAlbums.size - index).coerceAtLeast(1) * 300L)
        }

        val topAlbums = albumAggs.values
            .sortedWith(
                compareByDescending<MutableAlbumAggregate> {
                    (it.ms / 1_000L) + (it.plays.toLong() * 180L) + it.recapBonus
                }
                    .thenByDescending { it.ms }
                    .thenByDescending { it.plays }
                    .thenBy { it.title.lowercase(Locale.ROOT) },
            )
            .take(TOP_ALBUMS_LIMIT)
            .mapIndexed { index, agg ->
                RecapAlbumStat(
                    rank = index + 1,
                    title = agg.title,
                    artist = agg.artist,
                    artworkUrl = agg.artworkUrl,
                    browseId = agg.browseId,
                    plays = agg.plays,
                    minutes = msToDisplayMinutes(agg.ms),
                )
            }

        // 5. Aggregate genres from Local + ArtistFacts for merged top artists.
        val genreScores = LinkedHashMap<String, Long>()
        local.summary.genres.forEach { genre ->
            genreScores[genre.title] = (genreScores[genre.title] ?: 0L) + maxOf(genre.ms, 1L)
        }
        sortedArtists.take(15).forEach { artist ->
            val weight = maxOf(artist.ms, artist.plays.toLong() * DEFAULT_TRACK_MS, 60_000L)
            ArtistFacts.genresFor(artist.name).forEach { genre ->
                genreScores[genre] = (genreScores[genre] ?: 0L) + weight
            }
        }
        val topGenres = genreScores.entries
            .sortedWith(compareByDescending<Map.Entry<String, Long>> { it.value }.thenBy { it.key.lowercase(Locale.ROOT) })
            .map { it.key }
            .distinct()
            .take(TOP_GENRES_LIMIT)

        // 6. Totals (official FEmusic_recap headline minutes always win if higher!),
        //    calendar metrics, time-of-day vibe, and deterministic persona.
        val mergedMs = local.summary.totalMs + totalEstimatedExtraMs
        val totalPlays = maxOf(
            local.summary.totalPlays + totalEstimatedExtraPlays,
            scoredSongs.sumOf { it.plays },
        )
        val mergedMinutes = when {
            mergedMs > 0L -> msToDisplayMinutes(mergedMs)
            totalPlays > 0 -> maxOf(1L, totalPlays.toLong() * 3L)
            else -> 0L
        }
        val officialMins = yt.officialRecapMinutes?.takeIf { it in 1L..MAX_PLAUSIBLE_RECAP_MINUTES }
        val totalMinutes = if (officialMins != null && officialMins > mergedMinutes) {
            officialMins
        } else {
            mergedMinutes
        }
        val totalHours = totalMinutes / 60L
        val usedOfficialRecapMinutes = officialMins != null && officialMins >= mergedMinutes && officialMins > 0L
        val estimatedFromHistory = !usedOfficialRecapMinutes && totalEstimatedExtraMs > 0L

        val sourceLabel = when {
            usedOfficialRecapMinutes && hasLocal -> "YouTube Music Recap + Deja"
            usedOfficialRecapMinutes -> "YouTube Music Recap"
            dataSource == RecapDataSource.HYBRID_YT_AND_LOCAL && local.usedAllTimeFallback ->
                "YouTube Music + Deja all-time"
            dataSource == RecapDataSource.HYBRID_YT_AND_LOCAL -> "YouTube Music + Deja"
            dataSource == RecapDataSource.YOUTUBE_MUSIC -> "Based on YouTube Music history"
            dataSource == RecapDataSource.LOCAL_DEJA && local.usedAllTimeFallback -> "Deja all-time history"
            dataSource == RecapDataSource.LOCAL_DEJA -> "Deja"
            else -> "$RECAP_YEAR"
        }

        val distinctSongs = maxOf(local.summary.distinctSongs, scoredSongs.size)
        val distinctArtists = maxOf(local.summary.distinctArtists, sortedArtists.size)
        val distinctAlbums = maxOf(local.summary.distinctAlbums, albumAggs.size)

        val timeVibe = RecapPersonaEngine.resolveTimeVibe(local.summary.hourOfDay)
        val persona = RecapPersonaEngine.resolvePersona(
            totalMinutes = totalMinutes,
            distinctArtists = distinctArtists,
            distinctSongs = distinctSongs,
            topArtistSharePercent = topArtists.firstOrNull()?.fanSharePercent,
            peakHour = timeVibe.peakHour,
            topGenres = topGenres,
            isStarter = false,
            distinctAlbums = distinctAlbums,
        )

        // 7. Build deduplicated 25-track "Play 2026 Mix" queue.
        val mixSongs = buildList {
            val seenIds = HashSet<String>()
            fun offer(song: Song) {
                if (size >= MIX_LIMIT) return
                if (song.videoId.isBlank()) return
                if (seenIds.add(song.videoId)) add(song)
            }
            topSongs.forEach { offer(it.song) }
            yt.recapSongs.forEach { offer(it) }
            scoredSongs.forEach { offer(it.song) }
            yt.likedSongs.forEach { offer(it) }
            yt.homeSupplementalSongs.forEach { offer(it) }
        }

        // 8. Collect hero artwork URLs and derive cross-platform deterministic theme.
        val heroArtworkUrls = buildHeroArtworkUrls(
            topSongs = topSongs,
            topArtists = topArtists,
            topAlbums = topAlbums,
            mixSongs = mixSongs,
        )

        val visualStyle = RecapStyleGenerator.generate(
            identity = canonicalId,
            topArtistName = topArtists.firstOrNull()?.name,
            topSongTitle = topSongs.firstOrNull()?.song?.title,
        )

        Log.d(
            TAG,
            "Built recap source=$dataSource mins=$totalMinutes (merged=$mergedMinutes, official=$officialMins) " +
                "histRows=${yt.historyOccurrences.size} liked=${yt.likedSongs.size} " +
                "recapSongs=${yt.recapSongs.size} seed=${visualStyle.seedHex} theme=${visualStyle.signatureTheme.id}",
        )

        RecapData(
            year = RECAP_YEAR,
            brandTitle = RECAP_BRAND_NAME,
            listenerName = listenerName,
            listenerAvatarUrl = listenerAvatarUrl,
            dataSource = dataSource,
            sourceLabel = sourceLabel,
            isStarterEdition = false,
            estimatedFromHistory = estimatedFromHistory,
            usedOfficialRecapMinutes = usedOfficialRecapMinutes,
            officialRecapMinutes = officialMins,
            usedAllTimeLocalFallback = local.usedAllTimeFallback,
            hasYouTubeRecapData = yt.hasRecapEndpointData,
            needsRemoteRetry = needsRemoteRetry,
            totalMinutes = totalMinutes,
            totalHours = totalHours,
            totalPlays = totalPlays,
            distinctSongs = distinctSongs,
            distinctArtists = distinctArtists,
            distinctAlbums = distinctAlbums,
            likedCount = yt.likedSongs.size,
            activeDays = local.activeDays,
            longestStreakDays = local.longestStreakDays,
            busiestDayIso = local.summary.busiestDay,
            busiestDayMinutes = msToDisplayMinutes(local.summary.busiestDayMs),
            peakMonthLabel = local.peakMonthLabel,
            monthlyStats = local.monthlyStats,
            topSong = topSongs.firstOrNull(),
            topSongs = topSongs,
            topArtist = topArtists.firstOrNull(),
            topArtists = topArtists,
            topAlbums = topAlbums,
            topGenres = topGenres,
            mixPlaylistSongs = mixSongs,
            heroArtworkUrls = heroArtworkUrls,
            timeOfDayVibe = timeVibe,
            persona = persona,
            visualStyle = visualStyle,
            generatedAtEpochMs = System.currentTimeMillis(),
        )
    }

    // ── Local ListeningStats Snapshot ───────────────────────────────────────

    private suspend fun loadLocalSnapshot(): LocalSnapshot {
        val thisYear = runCatching { ListeningStats.summary(ReplayPeriod.THIS_YEAR) }.getOrNull()
        val allTime = runCatching { ListeningStats.summary(ReplayPeriod.ALL_TIME) }.getOrNull()

        val shouldUseAllTime = when {
            thisYear == null || thisYear.isEmpty -> allTime != null && !allTime.isEmpty
            allTime != null &&
                thisYear.totalMs < TINY_THIS_YEAR_MS &&
                allTime.totalMs >= MEANINGFUL_ALL_TIME_MS &&
                allTime.totalMs > thisYear.totalMs * 3L -> true
            else -> false
        }

        val chosenSummary = when {
            shouldUseAllTime && allTime != null -> allTime
            thisYear != null && !thisYear.isEmpty -> thisYear
            allTime != null -> allTime
            else -> emptyReplaySummary()
        }

        val allBuckets = runCatching { ListeningStats.exportAll() }.getOrDefault(emptyList())
        val yearPrefix = "$RECAP_YEAR-"
        val yearBuckets = allBuckets.filter { it.month.startsWith(yearPrefix) }
        val activeBuckets = if (!shouldUseAllTime && yearBuckets.any { bucketHasActivity(it) }) {
            yearBuckets
        } else {
            allBuckets.takeLast(12)
        }

        val monthMs = LongArray(12)
        val monthPlays = IntArray(12)
        val activeDates = HashSet<LocalDate>()

        activeBuckets.forEach { bucket ->
            val ym = runCatching { YearMonth.parse(bucket.month) }.getOrNull() ?: return@forEach
            val idx = ym.monthValue - 1
            if (idx in 0..11) {
                monthMs[idx] += bucket.tracks.sumOf { it.ms }
                monthPlays[idx] += bucket.tracks.sumOf { it.plays }
            }
            bucket.days.forEach { (dayOfMonth, ms) ->
                if (ms > 0L) {
                    runCatching { ym.atDay(dayOfMonth) }.getOrNull()?.let { activeDates.add(it) }
                }
            }
        }

        val monthlyStats = (1..12).map { monthNumber ->
            val shortLabel = Month.of(monthNumber).getDisplayName(TextStyle.SHORT, Locale.US)
            RecapMonthStat(
                monthNumber = monthNumber,
                shortLabel = shortLabel,
                minutes = monthMs[monthNumber - 1] / 60_000L,
                plays = monthPlays[monthNumber - 1],
            )
        }

        val peakMonth = monthlyStats
            .filter { it.minutes > 0L || it.plays > 0 }
            .maxWithOrNull(compareBy<RecapMonthStat> { it.minutes }.thenBy { it.plays })
            ?.let { Month.of(it.monthNumber).getDisplayName(TextStyle.FULL, Locale.US) }

        return LocalSnapshot(
            summary = chosenSummary,
            monthlyStats = monthlyStats,
            activeDays = activeDates.size,
            longestStreakDays = computeLongestStreak(activeDates),
            peakMonthLabel = peakMonth,
            usedAllTimeFallback = shouldUseAllTime,
        )
    }

    // ── YouTube Music Recap + Deep History + Paginated Liked Music ──────────

    private suspend fun loadYouTubeSnapshot(): YouTubeSnapshot = coroutineScope {
        val recapDeferred = async { fetchYouTubeRecap() }
        val historyDeferred = async { fetchYouTubeHistoryWithDuplicates() }
        val likedDeferred = async { fetchYouTubeLikedMusicPaged() }

        val recapResult = recapDeferred.await()
        val historyOccurrences = historyDeferred.await()
        val likedSongs = likedDeferred.await()

        val hasOtherData = recapResult.songs.isNotEmpty() ||
            historyOccurrences.isNotEmpty() ||
            likedSongs.isNotEmpty()

        val homeSupplemental = if (historyOccurrences.size < HOME_SUPPLEMENT_THRESHOLD || recapResult.songs.isEmpty()) {
            fetchHomeRecapOrFavorites(includeQuickPicks = !hasOtherData)
        } else {
            emptyList()
        }

        YouTubeSnapshot(
            hasRecapEndpointData = recapResult.hasData,
            officialRecapMinutes = recapResult.officialMinutes,
            recapSongs = recapResult.songs,
            recapArtists = recapResult.artists,
            recapAlbums = recapResult.albums,
            historyOccurrences = historyOccurrences,
            likedSongs = likedSongs,
            homeSupplementalSongs = homeSupplemental,
        )
    }

    private suspend fun fetchYouTubeRecap(): YouTubeRecapResult {
        val response = browseWithRetry(BROWSE_RECAP) ?: return YouTubeRecapResult.EMPTY

        val officialMinutes = runCatching {
            InnertubeParser.extractRecapHeadlineMinutes(response)
        }.getOrNull()?.takeIf { it in 1L..MAX_PLAUSIBLE_RECAP_MINUTES }

        val directSongs = runCatching { InnertubeParser.collectSongsDeep(response) }.getOrDefault(emptyList())
        val shelves = runCatching {
            (InnertubeParser.parseHome(response) + InnertubeParser.parseHomeContinuation(response))
                .distinctBy { "${it.title}|${it.items.size}" }
        }.getOrDefault(emptyList())
        val libraryItems = runCatching { InnertubeParser.parseLibraryItems(response) }.getOrDefault(emptyList())

        val allItems = (shelves.flatMap { it.items } + libraryItems).distinctBy {
            it.browseId ?: it.videoId ?: "${it.title}|${it.subtitle}"
        }

        val shelfTrackSongs = allItems.mapNotNull { item ->
            val vid = item.videoId?.takeIf { it.isNotBlank() } ?: return@mapNotNull null
            Song(
                videoId = vid,
                title = item.title,
                artist = InnertubeParser.artistFromSubtitle(item.subtitle),
                thumbnailUrl = item.thumbnailUrl,
            )
        }

        val playlistCandidates = allItems
            .filter { item ->
                val id = item.browseId ?: return@filter false
                id.startsWith("VL") || id.startsWith("PL") || id.startsWith("RD")
            }
            .sortedByDescending { item ->
                val titleLower = item.title.lowercase(Locale.ROOT)
                var priority = 0
                if (RECAP_YEAR.toString() in titleLower) priority += 10
                if ("recap" in titleLower) priority += 5
                priority
            }
            .take(MAX_RECAP_PLAYLISTS)

        val playlistSongs = mutableListOf<Song>()
        for (playlist in playlistCandidates) {
            val rawId = playlist.browseId ?: continue
            val browseId = if (rawId.startsWith("VL")) rawId else "VL$rawId"
            playlistSongs.addAll(
                fetchPlaylistSongsPaged(
                    browseId = browseId,
                    maxPages = MAX_RECAP_PLAYLIST_PAGES,
                    maxRows = 250,
                ),
            )
        }

        val artistItems = buildList {
            shelves.forEach { shelf ->
                val isArtistShelf = shelf.title.contains("artist", ignoreCase = true)
                shelf.items.forEach { item ->
                    if (isArtistShelf || item.browseId?.startsWith("UC") == true) {
                        add(item)
                    }
                }
            }
            addAll(allItems.filter { it.browseId?.startsWith("UC") == true })
        }.distinctBy { it.browseId ?: it.title.lowercase(Locale.ROOT) }

        val albumItems = buildList {
            shelves.forEach { shelf ->
                val isAlbumShelf = shelf.title.contains("album", ignoreCase = true)
                shelf.items.forEach { item ->
                    if (isAlbumShelf || item.browseId?.startsWith("MPRE") == true) {
                        add(item)
                    }
                }
            }
            addAll(allItems.filter { it.browseId?.startsWith("MPRE") == true })
        }.distinctBy { it.browseId ?: it.title.lowercase(Locale.ROOT) }

        val combinedSongs = (playlistSongs + directSongs + shelfTrackSongs)
            .distinctBy { it.videoId }

        val hasData = officialMinutes != null ||
            combinedSongs.isNotEmpty() ||
            artistItems.isNotEmpty() ||
            albumItems.isNotEmpty()

        return YouTubeRecapResult(
            hasData = hasData,
            officialMinutes = officialMinutes,
            songs = combinedSongs,
            artists = artistItems,
            albums = albumItems,
        )
    }

    /**
     * Deeply paginates `FEmusic_history` (up to [MAX_HISTORY_PAGES] pages /
     * [MAX_HISTORY_ROWS] rows within [HISTORY_BUDGET_MS]) using a `seenTokens`
     * cycle guard and preserving every duplicate row for honest repeat counts.
     */
    private suspend fun fetchYouTubeHistoryWithDuplicates(): List<Song> {
        val startMs = System.currentTimeMillis()
        val firstPage = browseWithRetry(BROWSE_HISTORY) ?: return emptyList()

        val collected = mutableListOf<Song>()
        val seenTokens = HashSet<String>()

        fun appendPage(page: JsonObject) {
            val rows = runCatching { InnertubeParser.collectSongsWithDuplicates(page) }
                .getOrDefault(emptyList())
            val remaining = (MAX_HISTORY_ROWS - collected.size).coerceAtLeast(0)
            if (remaining > 0 && rows.isNotEmpty()) {
                collected.addAll(rows.take(remaining))
            }
        }

        appendPage(firstPage)
        var nextToken = runCatching { InnertubeParser.continuationToken(firstPage) }.getOrNull()
        var pageCount = 1

        while (
            nextToken != null &&
            pageCount < MAX_HISTORY_PAGES &&
            collected.size < MAX_HISTORY_ROWS &&
            (System.currentTimeMillis() - startMs) < HISTORY_BUDGET_MS
        ) {
            if (!seenTokens.add(nextToken)) break
            val nextPage = browseContinuationWithRetry(nextToken) ?: break
            val before = collected.size
            appendPage(nextPage)
            pageCount++
            if (collected.size == before) break
            nextToken = runCatching { InnertubeParser.continuationToken(nextPage) }.getOrNull()
        }

        return collected
    }

    /** Paginates `VLLM` Liked Music (up to 5 pages / 500 songs) with `FEmusic_liked_videos` fallback. */
    private suspend fun fetchYouTubeLikedMusicPaged(): List<Song> {
        val primary = fetchPlaylistSongsPaged(
            browseId = YtMusicRepository.LIKED_MUSIC,
            maxPages = MAX_LIKED_PAGES,
            maxRows = MAX_LIKED_ROWS,
        )
        if (primary.isNotEmpty()) return primary
        return fetchPlaylistSongsPaged(
            browseId = BROWSE_LIKED_FALLBACK,
            maxPages = MAX_LIKED_PAGES,
            maxRows = MAX_LIKED_ROWS,
        )
    }

    private suspend fun fetchPlaylistSongsPaged(
        browseId: String,
        maxPages: Int,
        maxRows: Int,
    ): List<Song> {
        val firstPage = browseWithRetry(browseId) ?: return emptyList()
        val out = LinkedHashMap<String, Song>()
        val seenTokens = HashSet<String>()

        fun extract(page: JsonObject): String? {
            val shelf = runCatching { InnertubeParser.parsePlaylistShelf(page) }.getOrNull()
            val songs = if (shelf != null && shelf.songs.isNotEmpty()) {
                shelf.songs
            } else {
                runCatching { InnertubeParser.collectSongsDeep(page) }.getOrDefault(emptyList())
            }
            for (song in songs) {
                if (out.size >= maxRows) break
                if (song.videoId.isNotBlank()) out.putIfAbsent(song.videoId, song)
            }
            return shelf?.continuation ?: runCatching { InnertubeParser.continuationToken(page) }.getOrNull()
        }

        var token = extract(firstPage)
        var pageCount = 1
        while (token != null && pageCount < maxPages && out.size < maxRows) {
            if (!seenTokens.add(token)) break
            val nextPage = browseContinuationWithRetry(token) ?: break
            val before = out.size
            token = extract(nextPage)
            pageCount++
            if (out.size == before) break
        }
        return out.values.toList()
    }

    private suspend fun fetchHomeRecapOrFavorites(includeQuickPicks: Boolean): List<Song> {
        val shelves = withTimeoutOrNull(YT_CALL_TIMEOUT_MS) {
            YtMusicRepository.home().getOrNull()?.shelves.orEmpty()
        }.orEmpty()
        if (shelves.isEmpty()) return emptyList()

        val relevantShelves = shelves.filter { shelf ->
            val lower = shelf.title.lowercase(Locale.ROOT)
            "recap" in lower ||
                "listen again" in lower ||
                "favorite" in lower ||
                "favourite" in lower ||
                "replay" in lower ||
                (includeQuickPicks && "quick pick" in lower)
        }
        return extractPlayableSongsFromShelves(relevantShelves)
    }

    /** Executes `Innertube.browse` with timeout and one 401/403 session-scope refresh retry. */
    private suspend fun browseWithRetry(browseId: String): JsonObject? =
        executeWithAuthRetry("browse:$browseId") { Innertube.browse(browseId) }

    /** Executes `Innertube.browseContinuation` with timeout and one 401/403 retry. */
    private suspend fun browseContinuationWithRetry(token: String): JsonObject? =
        executeWithAuthRetry("browseContinuation") { Innertube.browseContinuation(token) }

    private suspend fun executeWithAuthRetry(
        label: String,
        block: suspend () -> JsonObject,
    ): JsonObject? {
        val attempt = withTimeoutOrNull(YT_CALL_TIMEOUT_MS) {
            runCatching { block() }.recoverCatching { failure ->
                if (failure is CancellationException) throw failure
                val msg = failure.message.orEmpty()
                val rejected = msg.contains("401") ||
                    msg.contains("403") ||
                    msg.contains("rejected", ignoreCase = true)
                if (!rejected || Innertube.cookie == null) throw failure
                Log.w(TAG, "$label rejected; refreshing session scope once")
                Innertube.refreshSessionScope()
                block()
            }.onFailure { failure ->
                if (failure is CancellationException) throw failure
                Log.w(TAG, "$label failed: ${failure.message}")
            }.getOrNull()
        }
        return attempt
    }

    private suspend fun loadStarterMixSongs(context: Context): List<Song> = coroutineScope {
        val downloadsDeferred = async {
            runCatching { LocalMediaRepository.getDownloadedSongs(context) }.getOrDefault(emptyList())
        }
        val localMusicDeferred = async {
            runCatching { LocalMediaRepository.getLocalMusic(context) }.getOrDefault(emptyList())
        }
        val quickPicksDeferred = async {
            withTimeoutOrNull(5_000L) {
                YtMusicRepository.quickPicks().getOrNull().orEmpty()
            }.orEmpty()
        }

        val combined = buildList {
            addAll(downloadsDeferred.await())
            addAll(localMusicDeferred.await())
            addAll(quickPicksDeferred.await())
        }

        val finalPool = if (combined.isNotEmpty()) {
            combined
        } else {
            val homeShelves = withTimeoutOrNull(5_000L) {
                YtMusicRepository.home().getOrNull()?.shelves.orEmpty()
            }.orEmpty()
            extractPlayableSongsFromShelves(homeShelves)
        }

        finalPool
            .filter { it.videoId.isNotBlank() && it.title.isNotBlank() }
            .distinctBy { it.videoId }
            .take(MIX_LIMIT)
    }

    private fun buildEmergencyFallback(
        context: Context,
        account: Account?,
    ): RecapData {
        val timeVibe = RecapPersonaEngine.resolveTimeVibe(emptyList())
        val persona = RecapPersonaEngine.resolvePersona(
            totalMinutes = 0L,
            distinctArtists = 0,
            distinctSongs = 0,
            topArtistSharePercent = null,
            peakHour = null,
            topGenres = emptyList(),
            isStarter = true,
        )
        val identity = RecapStyleGenerator.canonicalIdentity(
            email = account?.email,
            handle = null,
            name = account?.name,
            fallbackInstallSeed = installSeed(context),
        )
        val style = RecapStyleGenerator.generate(
            identity = identity,
            topArtistName = null,
            topSongTitle = null,
        )
        return RecapData(
            year = RECAP_YEAR,
            brandTitle = RECAP_BRAND_NAME,
            listenerName = account?.name?.takeIf { it.isNotBlank() } ?: "Deja Listener",
            listenerAvatarUrl = account?.thumbnailUrl,
            dataSource = RecapDataSource.STARTER_PREVIEW,
            sourceLabel = "$RECAP_YEAR",
            isStarterEdition = true,
            estimatedFromHistory = false,
            usedOfficialRecapMinutes = false,
            officialRecapMinutes = null,
            usedAllTimeLocalFallback = false,
            hasYouTubeRecapData = false,
            needsRemoteRetry = Innertube.cookie != null,
            totalMinutes = 0L,
            totalHours = 0L,
            totalPlays = 0,
            distinctSongs = 0,
            distinctArtists = 0,
            distinctAlbums = 0,
            likedCount = 0,
            activeDays = 0,
            longestStreakDays = 0,
            busiestDayIso = null,
            busiestDayMinutes = 0L,
            peakMonthLabel = null,
            monthlyStats = emptyMonthlyStats(),
            topSong = null,
            topSongs = emptyList(),
            topArtist = null,
            topArtists = emptyList(),
            topAlbums = emptyList(),
            topGenres = emptyList(),
            mixPlaylistSongs = emptyList(),
            heroArtworkUrls = emptyList(),
            timeOfDayVibe = timeVibe,
            persona = persona,
            visualStyle = style,
            generatedAtEpochMs = System.currentTimeMillis(),
        )
    }

    // ── Pure Helper Functions ───────────────────────────────────────────────

    private fun buildHeroArtworkUrls(
        topSongs: List<RecapSongStat>,
        topArtists: List<RecapArtistStat>,
        topAlbums: List<RecapAlbumStat>,
        mixSongs: List<Song>,
    ): List<String> = buildList<String> {
        topSongs.firstOrNull()?.song?.thumbnailUrl?.let { add(it) }
        topArtists.firstOrNull()?.artworkUrl?.let { add(it) }
        topAlbums.firstOrNull()?.artworkUrl?.let { add(it) }
        topSongs.drop(1).mapNotNullTo(this) { it.song.thumbnailUrl }
        topArtists.drop(1).mapNotNullTo(this) { it.artworkUrl }
        topAlbums.drop(1).mapNotNullTo(this) { it.artworkUrl }
        mixSongs.mapNotNullTo(this) { it.thumbnailUrl }
    }.asSequence()
        .map { it.trim() }
        .filter { it.isNotEmpty() }
        .map { it.artworkAt(PLAYER_ART_PX) ?: it }
        .distinct()
        .take(HERO_ARTWORK_LIMIT)
        .toList()

    private fun extractPlayableSongsFromShelves(shelves: List<HomeShelf>): List<Song> =
        shelves.flatMap { shelf ->
            shelf.items.mapNotNull { item ->
                val vid = item.videoId?.takeIf { it.isNotBlank() } ?: return@mapNotNull null
                Song(
                    videoId = vid,
                    title = item.title,
                    artist = InnertubeParser.artistFromSubtitle(item.subtitle),
                    thumbnailUrl = item.thumbnailUrl,
                )
            }
        }.distinctBy { it.videoId }

    private fun computeLongestStreak(dates: Set<LocalDate>): Int {
        if (dates.isEmpty()) return 0
        val sorted = dates.sorted()
        var best = 1
        var current = 1
        for (i in 1 until sorted.size) {
            if (sorted[i] == sorted[i - 1].plusDays(1L)) {
                current++
                if (current > best) best = current
            } else {
                current = 1
            }
        }
        return best
    }

    private fun emptyMonthlyStats(): List<RecapMonthStat> = (1..12).map { monthNumber ->
        RecapMonthStat(
            monthNumber = monthNumber,
            shortLabel = Month.of(monthNumber).getDisplayName(TextStyle.SHORT, Locale.US),
            minutes = 0L,
            plays = 0,
        )
    }

    private fun emptyReplaySummary(): ReplaySummary = ReplaySummary(
        period = ReplayPeriod.THIS_YEAR,
        label = RECAP_YEAR.toString(),
        totalMs = 0L,
        totalPlays = 0,
        songs = emptyList(),
        artists = emptyList(),
        albums = emptyList(),
        genres = emptyList(),
        hourOfDay = List(24) { 0L },
        busiestDay = null,
        busiestDayMs = 0L,
        distinctSongs = 0,
        distinctArtists = 0,
        distinctAlbums = 0,
        since = null,
    )

    private fun bucketHasActivity(bucket: StoredBucket): Boolean =
        bucket.tracks.any { it.ms > 0L || it.plays > 0 } || bucket.days.values.any { it > 0L }

    internal fun msToDisplayMinutes(ms: Long): Long {
        if (ms <= 0L) return 0L
        return maxOf(1L, (ms + 30_000L) / 60_000L)
    }

    private fun artistWeightOf(agg: MutableArtistAggregate): Long =
        maxOf(agg.ms / 1_000L, agg.plays.toLong() * 180L, if (agg.recapBonus > 0L) agg.recapBonus else 0L)

    private fun trackTitleArtistKey(title: String, artist: String): String {
        val t = title.trim().lowercase(Locale.ROOT)
        val a = (ListeningStats.primaryArtist(artist) ?: artist).trim().lowercase(Locale.ROOT)
        return if (t.isEmpty()) "" else "$t|$a"
    }

    private fun sessionKeyFor(account: Account?): String {
        val signedInTag = if (Innertube.cookie != null) "auth" else "guest"
        val acctTag = account?.email?.takeIf { it.isNotBlank() }
            ?: account?.name?.takeIf { it.isNotBlank() }
            ?: ""
        return "$signedInTag|${acctTag.trim().lowercase(Locale.ROOT)}"
    }

    private fun installSeed(context: Context): String = runCatching {
        val prefs = context.getSharedPreferences(SEED_PREFS, Context.MODE_PRIVATE)
        prefs.getString(KEY_INSTALL_SEED, null)?.takeIf { it.isNotBlank() }
            ?: UUID.randomUUID().toString().also { generated ->
                prefs.edit().putString(KEY_INSTALL_SEED, generated).apply()
            }
    }.getOrElse { "deja-listener-$RECAP_YEAR" }

    // ── Internal Aggregation Shapes ─────────────────────────────────────────

    private data class LocalSnapshot(
        val summary: ReplaySummary,
        val monthlyStats: List<RecapMonthStat>,
        val activeDays: Int,
        val longestStreakDays: Int,
        val peakMonthLabel: String?,
        val usedAllTimeFallback: Boolean,
    )

    private data class YouTubeRecapResult(
        val hasData: Boolean,
        val officialMinutes: Long?,
        val songs: List<Song>,
        val artists: List<ShelfItem>,
        val albums: List<ShelfItem>,
    ) {
        companion object {
            val EMPTY = YouTubeRecapResult(false, null, emptyList(), emptyList(), emptyList())
        }
    }

    private data class YouTubeSnapshot(
        val hasRecapEndpointData: Boolean,
        val officialRecapMinutes: Long?,
        val recapSongs: List<Song>,
        val recapArtists: List<ShelfItem>,
        val recapAlbums: List<ShelfItem>,
        val historyOccurrences: List<Song>,
        val likedSongs: List<Song>,
        val homeSupplementalSongs: List<Song>,
    ) {
        val hasAnyData: Boolean
            get() = hasRecapEndpointData ||
                officialRecapMinutes != null ||
                recapSongs.isNotEmpty() ||
                historyOccurrences.isNotEmpty() ||
                likedSongs.isNotEmpty() ||
                homeSupplementalSongs.isNotEmpty()

        companion object {
            val EMPTY = YouTubeSnapshot(
                hasRecapEndpointData = false,
                officialRecapMinutes = null,
                recapSongs = emptyList(),
                recapArtists = emptyList(),
                recapAlbums = emptyList(),
                historyOccurrences = emptyList(),
                likedSongs = emptyList(),
                homeSupplementalSongs = emptyList(),
            )
        }
    }

    private class MutableSongAggregate(
        var song: Song,
        var localMs: Long = 0L,
        var localPlays: Int = 0,
        var ytRecapWeight: Int = 0,
        var ytHistoryPlays: Int = 0,
        var isLiked: Boolean = false,
        var fromYouTubeRecap: Boolean = false,
    ) {
        fun mergeMetadata(incoming: Song) {
            song = song.copy(
                thumbnailUrl = song.thumbnailUrl ?: incoming.thumbnailUrl,
                durationText = song.durationText ?: incoming.durationText,
                artistId = song.artistId ?: incoming.artistId,
                albumId = song.albumId ?: incoming.albumId,
                albumName = song.albumName ?: incoming.albumName,
            )
        }
    }

    private data class ScoredSong(
        val song: Song,
        val plays: Int,
        val ms: Long,
        val extraYtMs: Long,
        val extraYtPlays: Int,
        val fromYouTubeRecap: Boolean,
        val score: Long,
    )

    private class MutableArtistAggregate(
        val name: String,
        var artworkUrl: String?,
        var browseId: String?,
        var ms: Long = 0L,
        var plays: Int = 0,
        var recapBonus: Long = 0L,
        var topSongTitle: String? = null,
        var topSongArtworkUrl: String? = null,
    )

    private class MutableAlbumAggregate(
        val title: String,
        val artist: String?,
        var artworkUrl: String?,
        var browseId: String?,
        var ms: Long = 0L,
        var plays: Int = 0,
        var recapBonus: Long = 0L,
    )
}
