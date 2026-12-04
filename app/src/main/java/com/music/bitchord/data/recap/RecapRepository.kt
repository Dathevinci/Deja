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
import java.time.LocalDate
import java.time.Month
import java.time.YearMonth
import java.time.format.TextStyle
import java.util.Locale
import java.util.UUID
import kotlin.math.roundToInt

/**
 * Hybrid 2026 "That's peak" data engine.
 *
 * Merges signed-in YouTube Music Recap (`FEmusic_recap`), YouTube Music
 * listening history (`FEmusic_history`), Liked Music (`VLLM`), and Home recap
 * shelves with Deja's on-device [ListeningStats] and [ArtistFacts].
 *
 * Guarantees every listener — hybrid, local-only, YouTube-Music-only, or
 * brand-new guest — receives a rich, honest, crash-free [RecapData] payload
 * paired with their deterministic [RecapVisualStyle].
 */
object RecapRepository {

    private const val TAG = "ThatsPeak"
    private const val SEED_PREFS = "deja_peak_identity"
    private const val KEY_INSTALL_SEED = "install_seed_uuid"

    private const val BROWSE_RECAP = "FEmusic_recap"
    private const val BROWSE_HISTORY = "FEmusic_history"

    private const val YT_TIMEOUT_MS = 8_000L
    private const val DEFAULT_TRACK_MS = 210_000L // 3m 30s average when YT history row lacks duration
    private const val TOP_SONGS_LIMIT = 5
    private const val TOP_ARTISTS_LIMIT = 5
    private const val TOP_ALBUMS_LIMIT = 3
    private const val TOP_GENRES_LIMIT = 4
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
     * Safe to invoke from any coroutine context; network and disk I/O run off
     * the main thread.
     */
    suspend fun loadRecap(
        context: Context,
        account: Account? = null,
        forceRefresh: Boolean = false,
    ): RecapData = withContext(Dispatchers.IO) {
        val appContext = context.applicationContext ?: context
        val requestedKey = sessionKeyFor(account)

        if (!forceRefresh) {
            cachedRecap?.takeIf { cachedSessionKey == requestedKey }?.let { cached ->
                _state.value = RecapLoadState.Ready(cached)
                return@withContext cached
            }
        }

        loadMutex.withLock {
            if (!forceRefresh) {
                cachedRecap?.takeIf { cachedSessionKey == requestedKey }?.let { cached ->
                    _state.value = RecapLoadState.Ready(cached)
                    return@withLock cached
                }
            }

            val myGeneration = generation
            if (_state.value !is RecapLoadState.Ready) {
                _state.value = RecapLoadState.Loading
            }

            val recap = runCatching {
                buildRecap(appContext, account)
            }.getOrElse { error ->
                Log.w(TAG, "Falling back to starter recap after unexpected error: ${error.message}")
                buildEmergencyFallback(appContext, account)
            }

            // Only publish if invalidate() did not fire while this load was in flight.
            if (generation == myGeneration) {
                cachedRecap = recap
                cachedSessionKey = sessionKeyFor(account)
                _state.value = RecapLoadState.Ready(recap)
            }
            recap
        }
    }

    /**
     * Triggers a single-flight background load without throwing. Ideal for
     * startup warm-up so Home banner and notification delivery are instant.
     */
    fun prefetchAsync(context: Context, account: Account? = null) {
        val appContext = context.applicationContext ?: context
        val requestedKey = sessionKeyFor(account)
        val cached = cachedRecap
        if (cached != null && cachedSessionKey == requestedKey) {
            _state.value = RecapLoadState.Ready(cached)
            return
        }
        scope.launch {
            runCatching { loadRecap(appContext, account = account, forceRefresh = false) }
                .onFailure { Log.w(TAG, "Prefetch failed: ${it.message}") }
        }
    }

    /**
     * Clears cached recap state — call on YouTube Music sign-in, sign-out, or
     * brand-channel switch so the next open reflects the newly active account.
     */
    fun invalidate() {
        generation++
        cachedRecap = null
        cachedSessionKey = null
        _state.value = RecapLoadState.Idle
    }

    // ── Core Hybrid Assembly ────────────────────────────────────────────────

    private suspend fun buildRecap(
        context: Context,
        providedAccount: Account?,
    ): RecapData = coroutineScope {
        val isSignedIn = Innertube.cookie != null

        // 1. Kick off local and remote data fetches in parallel.
        val localDeferred = async { loadLocalSnapshot() }
        val accountDeferred = async {
            if (providedAccount != null) {
                providedAccount
            } else if (isSignedIn) {
                withTimeoutOrNull(YT_TIMEOUT_MS) {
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

        val dataSource = when {
            hasLocal && hasYouTube -> RecapDataSource.HYBRID_YT_AND_LOCAL
            hasLocal -> RecapDataSource.LOCAL_DEJA
            hasYouTube -> RecapDataSource.YOUTUBE_MUSIC
            else -> RecapDataSource.STARTER_PREVIEW
        }
        val sourceLabel = when (dataSource) {
            RecapDataSource.HYBRID_YT_AND_LOCAL -> "YouTube Music + Deja"
            RecapDataSource.LOCAL_DEJA -> "Deja"
            RecapDataSource.YOUTUBE_MUSIC -> "YouTube Music"
            RecapDataSource.STARTER_PREVIEW -> "$RECAP_YEAR"
        }
        val isStarter = dataSource == RecapDataSource.STARTER_PREVIEW

        val listenerName = resolvedAccount?.name?.takeIf { it.isNotBlank() } ?: "Deja Listener"
        val listenerAvatarUrl = resolvedAccount?.thumbnailUrl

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
            val seedKey = buildSeedKey(
                context = context,
                account = resolvedAccount,
                topArtistName = starterMix.firstOrNull()?.artist,
                topSongTitle = starterMix.firstOrNull()?.title,
            )
            val visualStyle = RecapStyleGenerator.generate(
                context = context,
                seedKey = seedKey,
                artworkUrls = heroArtworkUrls.take(3),
                personaId = persona.id,
                peakHour = null,
            )
            return@coroutineScope RecapData(
                year = RECAP_YEAR,
                brandTitle = RECAP_BRAND_NAME,
                listenerName = listenerName,
                listenerAvatarUrl = listenerAvatarUrl,
                dataSource = dataSource,
                sourceLabel = sourceLabel,
                isStarterEdition = true,
                estimatedFromHistory = false,
                hasYouTubeRecapData = false,
                totalMinutes = 0L,
                totalHours = 0L,
                totalPlays = 0,
                distinctSongs = 0,
                distinctArtists = 0,
                distinctAlbums = 0,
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

        // 2. Merge tracks from Local + YouTube Recap + YouTube History + Liked Music.
        val mergedSongs = LinkedHashMap<String, MutableSongAggregate>()
        val titleArtistToKey = HashMap<String, String>()
        var estimatedFromHistory = false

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
            // Preserve YouTube Recap's explicit top-to-bottom rank order.
            val rankWeight = (yt.recapSongs.size - index).coerceAtLeast(1)
            upsertSong(
                song = song,
                ytRecapRankWeight = rankWeight,
                fromYouTubeRecap = true,
            )
        }

        // Count duplicate plays across YouTube Music listening history.
        val historyCountByKey = LinkedHashMap<String, Pair<Song, Int>>()
        yt.historyOccurrences.forEach { song ->
            val current = historyCountByKey[song.videoId]
            if (current == null) {
                historyCountByKey[song.videoId] = song to 1
            } else {
                historyCountByKey[song.videoId] = current.first to (current.second + 1)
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

        // Compute non-double-counted effective plays & minutes for each song.
        var totalEstimatedExtraMs = 0L
        var totalEstimatedExtraPlays = 0
        val scoredSongs = mergedSongs.values.map { agg ->
            val avgTrackMs = agg.song.durationMillis().takeIf { it > 15_000L } ?: DEFAULT_TRACK_MS
            // Deduplicate overlapping plays between local Deja and YT history.
            val ytPlaysFloor = when {
                agg.ytHistoryPlays > 0 -> agg.ytHistoryPlays
                agg.fromYouTubeRecap -> 1
                agg.isLiked && !hasLocal && historyCountByKey.isEmpty() -> 1
                else -> 0
            }
            val effectivePlays = maxOf(agg.localPlays, ytPlaysFloor)
            val extraYtPlays = (effectivePlays - agg.localPlays).coerceAtLeast(0)
            val extraYtMs = if (extraYtPlays > 0) {
                val extraMs = extraYtPlays * avgTrackMs
                totalEstimatedExtraMs += extraMs
                totalEstimatedExtraPlays += extraYtPlays
                estimatedFromHistory = true
                extraMs
            } else {
                0L
            }
            val effectiveMs = agg.localMs + extraYtMs
            val rankScore = (effectiveMs / 1_000.0) +
                (effectivePlays * 180.0) +
                (if (agg.fromYouTubeRecap) 900.0 + agg.ytRecapWeight * 25.0 else 0.0) +
                (if (agg.isLiked) 45.0 else 0.0)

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
                .thenByDescending { it.plays },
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

        // 3. Merge artists across Local + YouTube Recap + Merged Songs.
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

        // Add non-local contributions from YouTube-sourced songs so YT-only & hybrid users get full artist charts.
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
                )
            } else {
                // Only add the non-overlapping YouTube delta when local summary already counted this artist.
                existing.ms += entry.extraYtMs
                existing.plays += entry.extraYtPlays
                if (existing.artworkUrl == null) {
                    existing.artworkUrl = ArtistFacts.imageFor(clean) ?: entry.song.thumbnailUrl
                }
                if (existing.browseId == null) {
                    existing.browseId = entry.song.artistId ?: ArtistFacts.browseIdFor(clean)
                }
                if (entry.fromYouTubeRecap) {
                    existing.recapBonus += 300L
                }
            }
        }

        // Also incorporate explicit artist cards discovered on FEmusic_recap.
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
            compareByDescending<MutableArtistAggregate> { (it.ms / 1_000L) + (it.plays * 180L) + it.recapBonus }
                .thenByDescending { it.ms }
                .thenByDescending { it.plays },
        )

        // Kick off background portrait/genre enrichment for top artists.
        sortedArtists.take(TOP_ARTISTS_LIMIT).forEach { ArtistFacts.noticed(it.name) }

        val totalArtistWeight = sortedArtists.sumOf { artistWeightOf(it) }
        val topArtists = sortedArtists.take(TOP_ARTISTS_LIMIT).mapIndexed { index, agg ->
            val weight = artistWeightOf(agg)
            val sharePercent = if (totalArtistWeight > 0L && weight > 0L) {
                ((weight * 100.0) / totalArtistWeight).roundToInt().coerceIn(1, 100)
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
            )
        }

        // 4. Merge albums across Local + YouTube Recap + Merged Songs.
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
                compareByDescending<MutableAlbumAggregate> { (it.ms / 1_000L) + (it.plays * 180L) + it.recapBonus }
                    .thenByDescending { it.ms }
                    .thenByDescending { it.plays },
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
            val weight = maxOf(artist.ms, artist.plays * DEFAULT_TRACK_MS, 60_000L)
            ArtistFacts.genresFor(artist.name).forEach { genre ->
                genreScores[genre] = (genreScores[genre] ?: 0L) + weight
            }
        }
        val topGenres = genreScores.entries
            .sortedByDescending { it.value }
            .map { it.key }
            .distinct()
            .take(TOP_GENRES_LIMIT)

        // 6. Totals, calendar stats, and time-of-day vibe.
        val totalMs = local.summary.totalMs + totalEstimatedExtraMs
        val totalPlays = maxOf(
            local.summary.totalPlays + totalEstimatedExtraPlays,
            scoredSongs.sumOf { it.plays },
        )
        val totalMinutes = when {
            totalMs > 0L -> msToDisplayMinutes(totalMs)
            totalPlays > 0 -> {
                estimatedFromHistory = true
                (totalPlays * 3L).coerceAtLeast(1L)
            }
            else -> 0L
        }
        val totalHours = totalMinutes / 60L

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

        // 7. Build deduplicated 25-track "Play My 2026 Mix" queue.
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

        // 8. Collect high-res hero artworks and derive the listener's cinema film look.
        val heroArtworkUrls = buildHeroArtworkUrls(
            topSongs = topSongs,
            topArtists = topArtists,
            topAlbums = topAlbums,
            mixSongs = mixSongs,
        )

        val seedKey = buildSeedKey(
            context = context,
            account = resolvedAccount,
            topArtistName = topArtists.firstOrNull()?.name,
            topSongTitle = topSongs.firstOrNull()?.song?.title,
        )
        val visualStyle = RecapStyleGenerator.generate(
            context = context,
            seedKey = seedKey,
            artworkUrls = heroArtworkUrls.take(3),
            personaId = persona.id,
            peakHour = timeVibe.peakHour,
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
            hasYouTubeRecapData = yt.hasRecapEndpointData,
            totalMinutes = totalMinutes,
            totalHours = totalHours,
            totalPlays = totalPlays,
            distinctSongs = distinctSongs,
            distinctArtists = distinctArtists,
            distinctAlbums = distinctAlbums,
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
        val chosenSummary = if (thisYear != null && !thisYear.isEmpty) {
            thisYear
        } else {
            runCatching { ListeningStats.summary(ReplayPeriod.ALL_TIME) }.getOrNull()
                ?: emptyReplaySummary()
        }

        val allBuckets = runCatching { ListeningStats.exportAll() }.getOrDefault(emptyList())
        val yearPrefix = "$RECAP_YEAR-"
        val yearBuckets = allBuckets.filter { it.month.startsWith(yearPrefix) }
        val activeBuckets = if (yearBuckets.any { bucketHasActivity(it) }) {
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
        )
    }

    // ── YouTube Music Recap + History + Library Snapshot ────────────────────

    private suspend fun loadYouTubeSnapshot(): YouTubeSnapshot = coroutineScope {
        val recapDeferred = async { fetchYouTubeRecap() }
        val historyDeferred = async { fetchYouTubeHistoryWithDuplicates() }
        val likedDeferred = async {
            withTimeoutOrNull(YT_TIMEOUT_MS) {
                YtMusicRepository.browseSongs(YtMusicRepository.LIKED_MUSIC)
                    .getOrNull()
                    ?.songs
                    .orEmpty()
            }.orEmpty()
        }

        val recapResult = recapDeferred.await()
        val historyOccurrences = historyDeferred.await()
        val likedSongs = likedDeferred.await()

        // Only pull Home shelves if Recap + History returned sparse data.
        val homeSupplemental = if (recapResult.songs.isEmpty() && historyOccurrences.size < 10) {
            fetchHomeRecapOrFavorites()
        } else {
            emptyList()
        }

        YouTubeSnapshot(
            hasRecapEndpointData = recapResult.hasData,
            recapSongs = recapResult.songs,
            recapArtists = recapResult.artists,
            recapAlbums = recapResult.albums,
            historyOccurrences = historyOccurrences,
            likedSongs = likedSongs,
            homeSupplementalSongs = homeSupplemental,
        )
    }

    private suspend fun fetchYouTubeRecap(): YouTubeRecapResult {
        val response = withTimeoutOrNull(YT_TIMEOUT_MS) {
            runCatching { Innertube.browse(BROWSE_RECAP) }.getOrNull()
        } ?: return YouTubeRecapResult.EMPTY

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
            .take(2)

        val playlistSongs = mutableListOf<Song>()
        for (playlist in playlistCandidates) {
            val rawId = playlist.browseId ?: continue
            val browseId = if (rawId.startsWith("VL")) rawId else "VL$rawId"
            val fetched = withTimeoutOrNull(YT_TIMEOUT_MS) {
                YtMusicRepository.browseSongs(browseId).getOrNull()?.songs.orEmpty()
            }.orEmpty()
            playlistSongs.addAll(fetched)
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

        val hasData = combinedSongs.isNotEmpty() || artistItems.isNotEmpty() || albumItems.isNotEmpty()
        return YouTubeRecapResult(
            hasData = hasData,
            songs = combinedSongs,
            artists = artistItems,
            albums = albumItems,
        )
    }

    private suspend fun fetchYouTubeHistoryWithDuplicates(): List<Song> {
        val firstPage = withTimeoutOrNull(YT_TIMEOUT_MS) {
            runCatching { Innertube.browse(BROWSE_HISTORY) }.getOrNull()
        } ?: return emptyList()

        val collected = mutableListOf<Song>()
        runCatching { InnertubeParser.collectSongsWithDuplicates(firstPage) }
            .getOrNull()
            ?.let { collected.addAll(it) }

        // Fetch one continuation page when offered for deeper play-frequency accuracy.
        val token = runCatching { InnertubeParser.continuationToken(firstPage) }.getOrNull()
        if (token != null) {
            val secondPage = withTimeoutOrNull(YT_TIMEOUT_MS) {
                runCatching { Innertube.browseContinuation(token) }.getOrNull()
            }
            if (secondPage != null) {
                runCatching { InnertubeParser.collectSongsWithDuplicates(secondPage) }
                    .getOrNull()
                    ?.let { collected.addAll(it) }
            }
        }
        return collected
    }

    private suspend fun fetchHomeRecapOrFavorites(): List<Song> {
        val shelves = withTimeoutOrNull(YT_TIMEOUT_MS) {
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
                "quick pick" in lower
        }
        return extractPlayableSongsFromShelves(relevantShelves)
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

    private suspend fun buildEmergencyFallback(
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
        val style = RecapStyleGenerator.generate(
            context = context,
            seedKey = buildSeedKey(context, account, null, null),
            artworkUrls = emptyList(),
            personaId = persona.id,
            peakHour = null,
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
            hasYouTubeRecapData = false,
            totalMinutes = 0L,
            totalHours = 0L,
            totalPlays = 0,
            distinctSongs = 0,
            distinctArtists = 0,
            distinctAlbums = 0,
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

    private fun msToDisplayMinutes(ms: Long): Long {
        if (ms <= 0L) return 0L
        return maxOf(1L, (ms + 30_000L) / 60_000L)
    }

    private fun artistWeightOf(agg: MutableArtistAggregate): Long =
        maxOf(agg.ms / 1_000L, agg.plays * 180L, if (agg.recapBonus > 0L) agg.recapBonus else 0L)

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
        return "$signedInTag|$acctTag"
    }

    private fun buildSeedKey(
        context: Context,
        account: Account?,
        topArtistName: String?,
        topSongTitle: String?,
    ): String {
        val identity = account?.email?.takeIf { it.isNotBlank() }
            ?: account?.name?.takeIf { it.isNotBlank() }
            ?: installSeed(context)
        return listOfNotNull(
            identity,
            topArtistName?.trim()?.lowercase(Locale.ROOT)?.takeIf { it.isNotEmpty() },
            topSongTitle?.trim()?.lowercase(Locale.ROOT)?.takeIf { it.isNotEmpty() },
        ).joinToString("|")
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
    )

    private data class YouTubeRecapResult(
        val hasData: Boolean,
        val songs: List<Song>,
        val artists: List<ShelfItem>,
        val albums: List<ShelfItem>,
    ) {
        companion object {
            val EMPTY = YouTubeRecapResult(false, emptyList(), emptyList(), emptyList())
        }
    }

    private data class YouTubeSnapshot(
        val hasRecapEndpointData: Boolean,
        val recapSongs: List<Song>,
        val recapArtists: List<ShelfItem>,
        val recapAlbums: List<ShelfItem>,
        val historyOccurrences: List<Song>,
        val likedSongs: List<Song>,
        val homeSupplementalSongs: List<Song>,
    ) {
        val hasAnyData: Boolean
            get() = hasRecapEndpointData ||
                recapSongs.isNotEmpty() ||
                historyOccurrences.isNotEmpty() ||
                likedSongs.isNotEmpty() ||
                homeSupplementalSongs.isNotEmpty()

        companion object {
            val EMPTY = YouTubeSnapshot(
                hasRecapEndpointData = false,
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
        val score: Double,
    )

    private class MutableArtistAggregate(
        val name: String,
        var artworkUrl: String?,
        var browseId: String?,
        var ms: Long = 0L,
        var plays: Int = 0,
        var recapBonus: Long = 0L,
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
