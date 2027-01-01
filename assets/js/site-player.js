/**
 * Persistent cross-page audio engine, docked mini-player (#site-player-bar),
 * and soft client-side navigation router (window.SiteRouter).
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || (window.SitePlayer && window.SiteRouter)) {
    return;
  }

  function track(eventName, params) {
    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent(eventName, params || {});
    }
  }

  function notifyToast(message) {
    if (typeof window.showToast === 'function') {
      window.showToast(message);
      return;
    }
    var banner = document.getElementById('coming-soon-banner');
    var text = document.getElementById('coming-soon-text');
    if (banner && text) {
      text.textContent = message;
      banner.classList.add('visible');
      setTimeout(function () {
        banner.classList.remove('visible');
      }, 3800);
    }
  }

  function resolveAbsoluteUrl(raw, baseHref) {
    var trimmed = (raw || '').trim();
    if (!trimmed) {
      return '';
    }
    var fallbackBase = (typeof window !== 'undefined' && window.location && window.location.href) || '';
    try {
      if (typeof URL === 'function' && (baseHref || fallbackBase)) {
        return new URL(trimmed, baseHref || fallbackBase).href;
      }
    } catch (e) {}
    return trimmed;
  }

  function normalizePathname(pathname) {
    var p = (pathname || '/').replace(/\/index\.html$/i, '/');
    if (p.slice(-1) !== '/') {
      var last = p.split('/').pop() || '';
      if (last.indexOf('.') === -1) {
        p += '/';
      }
    }
    return p || '/';
  }

  function slugifyTrackValue(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function getTrackIdFromFile(file) {
    var raw = String(file || '').trim();
    if (!raw) {
      return '';
    }
    var base = raw.split('/').pop() || '';
    base = base.replace(/\.mp3(\?.*)?$/i, '');
    return slugifyTrackValue(base);
  }

  function resolveTrackId(trackObj) {
    if (!trackObj) {
      return '';
    }
    if (trackObj.id) {
      return slugifyTrackValue(trackObj.id);
    }
    return getTrackIdFromFile(trackObj.trackFile || trackObj.url || '');
  }

  function buildTrackShareUrl(sourceObj, trackObj) {
    var pagePath = normalizePathname((sourceObj && sourceObj.pagePath) || '/');
    var trackId = resolveTrackId(trackObj);
    var hash = (sourceObj && sourceObj.sectionHash) || '';
    var pathWithQuery = pagePath + (trackId ? '?track=' + encodeURIComponent(trackId) : '') + hash;
    var loc = typeof window !== 'undefined' && window.location ? window.location : null;
    var baseOrigin = (loc && loc.origin && loc.origin !== 'null') ? loc.origin : '';
    if (baseOrigin) {
      return baseOrigin + pathWithQuery;
    }
    if (loc && loc.href) {
      try {
        if (typeof URL === 'function') {
          return new URL(pathWithQuery, loc.href).href;
        }
      } catch (e) {}
    }
    return 'https://rohanvarshney.github.io' + pathWithQuery;
  }

  function fallbackCopyText(value) {
    return new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') {
        reject(new Error('Clipboard unavailable'));
        return;
      }
      var area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '0';
      area.style.opacity = '0';
      document.body.appendChild(area);
      if (typeof area.select === 'function') {
        area.select();
      }
      if (typeof area.setSelectionRange === 'function') {
        area.setSelectionRange(0, value.length);
      }
      try {
        var copied = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
        if (copied) {
          resolve();
        } else {
          reject(new Error('Copy command was unsuccessful'));
        }
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function copyText(value) {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function' &&
      typeof window !== 'undefined' &&
      window.isSecureContext
    ) {
      return navigator.clipboard.writeText(value).catch(function () {
        return fallbackCopyText(value);
      });
    }
    return fallbackCopyText(value);
  }

  function syncTrackQueryParamInUrl(trackId, expectedPagePath) {
    if (
      !trackId ||
      typeof window === 'undefined' ||
      !window.location ||
      !window.history ||
      typeof window.history.replaceState !== 'function'
    ) {
      return;
    }
    var loc = window.location;
    if (loc.protocol && loc.protocol !== 'http:' && loc.protocol !== 'https:') {
      return;
    }
    if (expectedPagePath && normalizePathname(loc.pathname) !== normalizePathname(expectedPagePath)) {
      return;
    }
    try {
      var url = new URL(loc.href);
      if (url.searchParams.get('track') === trackId) {
        return;
      }
      url.searchParams.set('track', trackId);
      window.history.replaceState(window.history.state, '', url.href);
      currentRouteKey = normalizePathname(url.pathname) + (url.search || '');
    } catch (e) {}
  }

  function formatTime(seconds) {
    if (typeof seconds !== 'number' || !isFinite(seconds) || seconds < 0) {
      return '0:00';
    }
    var total = Math.floor(seconds);
    var mins = Math.floor(total / 60);
    var secs = total % 60;
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  function parsePeaks(rawPeaks) {
    if (!rawPeaks) {
      return null;
    }
    var values = String(rawPeaks)
      .split(',')
      .map(function (part) {
        return parseFloat(part.trim());
      })
      .filter(function (num) {
        return !isNaN(num) && isFinite(num) && num >= 0;
      });
    if (!values.length) {
      return null;
    }
    var max = values.reduce(function (acc, val) {
      return val > acc ? val : acc;
    }, 0);
    var scale = max > 1 ? (max > 100 ? max : 100) : 1;
    return values.map(function (val) {
      return Math.max(0.12, Math.min(1, val / scale));
    });
  }

  /* ========================================================================
   * SitePlayer: Singleton Audio Engine + Persistent Docked Mini-Player
   * ======================================================================== */

  var state = {
    isActive: false,
    isLoading: false,
    playbackMode: 'continue',
    baseDocTitle: typeof document !== 'undefined' ? document.title : '',
    didSetDocTitle: false,
    hasStartedTrack: false,
    userPaused: false,
    handledEnded: false,
    loopCount: 0,
    loadedUrl: '',
    pendingSeekRatio: null,
    pendingResumeTime: null,
    retriedExpiredUrl: false,
    track: null,
    source: null,
    queue: [],
    queueIndex: -1,
  };

  var audio = null;
  var endedFallbackTimer = null;

  function clearEndedFallbackTimer() {
    if (endedFallbackTimer !== null) {
      clearTimeout(endedFallbackTimer);
      endedFallbackTimer = null;
    }
  }
  var analyserState = {
    analyser: null,
    analyserData: null,
    analyserFreqData: null,
    audioCtx: null,
    analyserSourceAudio: null,
    analyserBlocked: false,
    silentAnalyserFrames: 0,
  };
  var mediaHandlersRegistered = false;
  var isProgressScrubbing = false;
  var attachedAdapter = null;
  var barRefs = null;

  function canUseWebAudioAnalyser(url) {
    if (!url || typeof window === 'undefined') {
      return false;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioCtx !== 'function') {
      return false;
    }
    var loc = window.location;
    if (!loc || (loc.protocol !== 'http:' && loc.protocol !== 'https:')) {
      return false;
    }
    var ua = typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : '';
    var isIOS =
      /iPad|iPhone|iPod/i.test(ua) ||
      (ua.indexOf('Macintosh') !== -1 && typeof document !== 'undefined' && 'ontouchend' in document);
    if (isIOS) {
      return false;
    }
    try {
      if (typeof URL === 'function' && loc.origin) {
        return new URL(url, loc.href).origin === loc.origin;
      }
    } catch (e) {
      return false;
    }
    return false;
  }

  function ensureAudioAnalyser(audioEl, url) {
    if (!audioEl || analyserState.analyserBlocked || !canUseWebAudioAnalyser(url)) {
      return;
    }
    try {
      if (!analyserState.audioCtx) {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        analyserState.audioCtx = new AudioCtx();
      }
      if (analyserState.audioCtx.state === 'suspended' && typeof analyserState.audioCtx.resume === 'function') {
        analyserState.audioCtx.resume().catch(function () {});
      }
      if (!analyserState.analyser) {
        var analyser = analyserState.audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.65;
        analyserState.analyser = analyser;
        analyserState.analyserData = new Uint8Array(analyser.fftSize);
        analyserState.analyserFreqData = new Uint8Array(analyser.frequencyBinCount || (analyser.fftSize >> 1));
      }
      if (
        analyserState.analyserSourceAudio !== audioEl &&
        typeof analyserState.audioCtx.createMediaElementSource === 'function'
      ) {
        var sourceNode = analyserState.audioCtx.createMediaElementSource(audioEl);
        sourceNode.connect(analyserState.analyser);
        analyserState.analyser.connect(analyserState.audioCtx.destination);
        analyserState.analyserSourceAudio = audioEl;
      }
    } catch (e) {
      analyserState.analyserBlocked = true;
    }
  }

  function isCurrentlyPlaying() {
    return Boolean(
      audio &&
        state.track &&
        state.loadedUrl === state.track.url &&
        !audio.paused &&
        !audio.ended
    );
  }

  function sampleLiveAudioLevel(timeSec) {
    if (!isCurrentlyPlaying()) {
      return null;
    }
    if (
      analyserState.analyser &&
      analyserState.analyserData &&
      !analyserState.analyserBlocked &&
      analyserState.analyserSourceAudio === audio
    ) {
      analyserState.analyser.getByteTimeDomainData(analyserState.analyserData);
      var data = analyserState.analyserData;
      var sumSq = 0;
      var peak = 0;
      for (var i = 0; i < data.length; i++) {
        var norm = (data[i] - 128) / 128;
        var abs = norm < 0 ? -norm : norm;
        if (abs > peak) {
          peak = abs;
        }
        sumSq += norm * norm;
      }
      var rms = Math.sqrt(sumSq / data.length);
      if (peak > 0.002) {
        analyserState.silentAnalyserFrames = 0;
        var level = Math.min(1, rms * 2.8 + peak * 0.35);
        return Math.max(0.1, Math.min(1, level));
      }
      analyserState.silentAnalyserFrames += 1;
      if (analyserState.silentAnalyserFrames < 10) {
        return 0.1;
      }
    }

    var peaks = state.track ? parsePeaks(state.track.peaks) : null;
    var ratio = 0.5;
    if (audio && isFinite(audio.duration) && audio.duration > 0) {
      ratio = Math.max(0, Math.min(1, (audio.currentTime || 0) / audio.duration));
    }
    var baseEnvelope = 0.55;
    if (peaks && peaks.length) {
      var pos = ratio * (peaks.length - 1);
      var idx0 = Math.floor(pos);
      var idx1 = Math.min(peaks.length - 1, idx0 + 1);
      var frac = pos - idx0;
      baseEnvelope = peaks[idx0] * (1 - frac) + peaks[idx1] * frac;
    }
    var ripple =
      0.72 +
      0.16 * Math.sin(timeSec * 14.3) +
      0.1 * Math.sin(timeSec * 23.7 + 1.1) +
      0.08 * Math.cos(timeSec * 37.1 + 2.4);
    return Math.max(0.1, Math.min(1, baseEnvelope * ripple));
  }

  function sampleLiveAudioBands(bandCount, timeSec) {
    if (!isCurrentlyPlaying()) {
      return null;
    }
    var count = Math.max(4, Math.min(64, Math.round(bandCount || 24)));
    var t = typeof timeSec === 'number' && isFinite(timeSec) ? timeSec : 0;
    var progress =
      audio && isFinite(audio.duration) && audio.duration > 0
        ? Math.max(0, Math.min(1, (audio.currentTime || 0) / audio.duration))
        : 0;

    if (
      analyserState.analyser &&
      analyserState.analyserFreqData &&
      !analyserState.analyserBlocked &&
      analyserState.analyserSourceAudio === audio &&
      typeof analyserState.analyser.getByteFrequencyData === 'function'
    ) {
      analyserState.analyser.getByteFrequencyData(analyserState.analyserFreqData);
      var freqData = analyserState.analyserFreqData;
      var maxByte = 0;
      for (var k = 0; k < freqData.length; k++) {
        if (freqData[k] > maxByte) {
          maxByte = freqData[k];
        }
      }
      if (maxByte > 2) {
        var maxUsableBin = Math.max(2, Math.floor(freqData.length * 0.72));
        var bands = [];
        for (var b = 0; b < count; b++) {
          var startBin = Math.max(1, Math.floor(1 + (b / count) * (maxUsableBin - 1)));
          var endBin = Math.max(startBin + 1, Math.floor(1 + ((b + 1) / count) * (maxUsableBin - 1)));
          var sum = 0;
          var n = 0;
          for (var idx = startBin; idx < endBin && idx < freqData.length; idx++) {
            sum += freqData[idx];
            n++;
          }
          var avg = n > 0 ? sum / (n * 255) : 0;
          bands.push(Math.max(0.06, Math.min(1, avg * 1.15)));
        }
        var bassSum = 0;
        var bassN = 0;
        for (var bIdx = 1; bIdx <= 5 && bIdx < freqData.length; bIdx++) {
          bassSum += freqData[bIdx];
          bassN++;
        }
        var midSum = 0;
        var midN = 0;
        for (var mIdx = 6; mIdx <= 24 && mIdx < freqData.length; mIdx++) {
          midSum += freqData[mIdx];
          midN++;
        }
        var trebleSum = 0;
        var trebleN = 0;
        for (var tIdx = 25; tIdx <= 64 && tIdx < freqData.length; tIdx++) {
          trebleSum += freqData[tIdx];
          trebleN++;
        }
        var bass = Math.max(0.06, Math.min(1, bassN > 0 ? (bassSum / (bassN * 255)) * 1.15 : 0.2));
        var mid = Math.max(0.06, Math.min(1, midN > 0 ? (midSum / (midN * 255)) * 1.2 : 0.2));
        var treble = Math.max(0.06, Math.min(1, trebleN > 0 ? (trebleSum / (trebleN * 255)) * 1.25 : 0.15));
        var level = Math.max(0.1, Math.min(1, bass * 0.45 + mid * 0.35 + treble * 0.2));
        return { level: level, bass: bass, mid: mid, treble: treble, progress: progress, bands: bands };
      }
    }

    var peaks = state.track ? parsePeaks(state.track.peaks) : null;
    var baseEnvelope = 0.55;
    if (peaks && peaks.length) {
      var pos = progress * (peaks.length - 1);
      var idx0 = Math.floor(pos);
      var idx1 = Math.min(peaks.length - 1, idx0 + 1);
      var frac = pos - idx0;
      baseEnvelope = peaks[idx0] * (1 - frac) + peaks[idx1] * frac;
    }

    var fallbackBands = [];
    for (var fb = 0; fb < count; fb++) {
      var bandNorm = fb / (count - 1);
      var tilt = 1.08 - bandNorm * 0.42;
      var peakSample = baseEnvelope;
      if (peaks && peaks.length) {
        var pIdx = Math.min(peaks.length - 1, Math.max(0, Math.round((progress + (bandNorm - 0.5) * 0.08) * (peaks.length - 1))));
        peakSample = baseEnvelope * 0.65 + peaks[pIdx] * 0.35;
      }
      var mod =
        0.74 +
        0.16 * Math.sin(t * 11.2 + fb * 0.55) +
        0.10 * Math.cos(t * 19.4 - fb * 0.85);
      fallbackBands.push(Math.max(0.08, Math.min(1, peakSample * tilt * mod)));
    }
    var bassEnd = Math.max(1, Math.floor(count * 0.25));
    var midEnd = Math.max(bassEnd + 1, Math.floor(count * 0.65));
    var fbBass = 0;
    for (var bi = 0; bi < bassEnd; bi++) fbBass += fallbackBands[bi];
    fbBass /= bassEnd;
    var fbMid = 0;
    for (var mi = bassEnd; mi < midEnd; mi++) fbMid += fallbackBands[mi];
    fbMid /= Math.max(1, midEnd - bassEnd);
    var fbTreble = 0;
    for (var ti = midEnd; ti < count; ti++) fbTreble += fallbackBands[ti];
    fbTreble /= Math.max(1, count - midEnd);
    var fbLevel = Math.max(0.1, Math.min(1, fbBass * 0.45 + fbMid * 0.35 + fbTreble * 0.2));
    return {
      level: fbLevel,
      bass: fbBass,
      mid: fbMid,
      treble: fbTreble,
      progress: progress,
      bands: fallbackBands,
    };
  }

  function getTrackAnalyticsParams(extra) {
    var trackObj = state.track || {};
    var sourceObj = state.source || {};
    var params = {
      event_category: sourceObj.analyticsCategory || 'production',
      event_label: trackObj.title || '',
      track_title: trackObj.title || '',
      track_file: trackObj.trackFile || '',
      track_category: trackObj.category || '',
      track_subcategory: trackObj.subcategory || '',
      track_duration: trackObj.durationLabel || '',
      playback_mode: state.playbackMode,
      is_featured: Boolean(trackObj.isFeatured),
    };
    if (state.queueIndex >= 0) {
      params.track_position = state.queueIndex + 1;
    }
    if (audio && state.loadedUrl === trackObj.url && isFinite(audio.duration) && audio.duration > 0) {
      var durSec = Math.round(audio.duration);
      var posSec = Math.max(0, Math.min(durSec, Math.round(audio.currentTime || 0)));
      params.duration_seconds = durSec;
      params.position_seconds = posSec;
      params.percent_played = Math.max(
        0,
        Math.min(100, Math.round(((audio.currentTime || 0) / audio.duration) * 100))
      );
    }
    if (extra) {
      Object.assign(params, extra);
    }
    return params;
  }

  function getAudioEventPrefix() {
    var sourceObj = state.source || {};
    if (sourceObj.audioEventPrefix) {
      return sourceObj.audioEventPrefix;
    }
    var playEvent = sourceObj.playEventName || 'production_audio_play';
    if (/_play$/.test(playEvent)) {
      return playEvent.replace(/_play$/, '');
    }
    return (sourceObj.analyticsCategory || 'production') + '_audio';
  }

  function trackAudioError(errorType, extra) {
    track(
      getAudioEventPrefix() + '_error',
      getTrackAnalyticsParams(Object.assign({ error_type: errorType }, extra || {}))
    );
  }

  function resolveMediaArtworkUrl() {
    var baseHref = (typeof window !== 'undefined' && window.location && window.location.href) || '';
    var rawSrc =
      (state.track && state.track.coverImgSrc) ||
      resolveAbsoluteUrl('/assets/img/media-artwork.png', baseHref);
    return resolveAbsoluteUrl(rawSrc, baseHref);
  }

  function updateMediaSessionMetadata() {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaSession ||
      typeof window.MediaMetadata !== 'function' ||
      !state.track
    ) {
      return;
    }
    var artworkUrl = resolveMediaArtworkUrl();
    var artwork = [];
    if (artworkUrl) {
      var entry = { src: artworkUrl };
      if (/\.png(\?|$)/i.test(artworkUrl)) {
        entry.type = 'image/png';
      }
      if (artworkUrl.indexOf('media-artwork.png') !== -1) {
        entry.sizes = '512x512';
      }
      artwork.push(entry);
    }
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: state.track.title || 'Track',
        artist: 'ROVA',
        album: (state.source && state.source.album) || 'ROVA Production',
        artwork: artwork,
      });
    } catch (e) {}
  }

  function updateMediaSessionPosition() {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaSession ||
      typeof navigator.mediaSession.setPositionState !== 'function' ||
      !state.track
    ) {
      return;
    }
    if (audio && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
      try {
        navigator.mediaSession.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.max(0, Math.min(audio.duration, audio.currentTime || 0)),
        });
      } catch (e) {}
    }
  }

  function registerMediaSessionHandlers() {
    if (mediaHandlersRegistered) {
      return;
    }
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaSession ||
      typeof navigator.mediaSession.setActionHandler !== 'function'
    ) {
      return;
    }
    mediaHandlersRegistered = true;

    function bindHandler(action, handler) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (e) {}
    }

    bindHandler('play', function () {
      if (!audio || audio.paused || audio.ended) {
        togglePlay('media_session_play');
      }
    });
    bindHandler('pause', function () {
      pauseWithTracking('media_session_pause');
    });
    bindHandler('seekbackward', function (details) {
      if (audio && state.track && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
        var fromSeconds = Math.round(audio.currentTime || 0);
        var offset = (details && details.seekOffset) || 10;
        var nextTime = Math.max(0, audio.currentTime - offset);
        audio.currentTime = nextTime;
        syncProgressUi(nextTime, audio.duration);
        updateMediaSessionPosition();
        track(
          getAudioEventPrefix() + '_seek',
          getTrackAnalyticsParams({
            seek_source: 'media_session_seekbackward',
            from_seconds: fromSeconds,
            to_seconds: Math.round(nextTime),
          })
        );
      }
    });
    bindHandler('seekforward', function (details) {
      if (audio && state.track && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
        var fromSeconds = Math.round(audio.currentTime || 0);
        var offset = (details && details.seekOffset) || 10;
        var nextTime = Math.min(audio.duration, audio.currentTime + offset);
        audio.currentTime = nextTime;
        syncProgressUi(nextTime, audio.duration);
        updateMediaSessionPosition();
        track(
          getAudioEventPrefix() + '_seek',
          getTrackAnalyticsParams({
            seek_source: 'media_session_seekforward',
            from_seconds: fromSeconds,
            to_seconds: Math.round(nextTime),
          })
        );
      }
    });
    bindHandler('seekto', function (details) {
      if (
        details &&
        typeof details.seekTime === 'number' &&
        audio &&
        state.track &&
        state.loadedUrl === state.track.url &&
        isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        var fromSeconds = Math.round(audio.currentTime || 0);
        var nextTime = Math.max(0, Math.min(audio.duration, details.seekTime));
        audio.currentTime = nextTime;
        syncProgressUi(nextTime, audio.duration);
        updateMediaSessionPosition();
        track(
          getAudioEventPrefix() + '_seek',
          getTrackAnalyticsParams({
            seek_source: 'media_session_seekto',
            from_seconds: fromSeconds,
            to_seconds: Math.round(nextTime),
          })
        );
      }
    });
    bindHandler('previoustrack', function () {
      stepTrack(-1, 'media_session_prev');
    });
    bindHandler('nexttrack', function () {
      stepTrack(1, 'media_session_next');
    });
  }

  function getSnapshot() {
    var currentTime = 0;
    var duration = NaN;
    if (audio && state.track && state.loadedUrl === state.track.url) {
      currentTime = audio.ended ? 0 : (audio.currentTime || 0);
      duration = audio.duration;
    }
    var progressRatio =
      isFinite(duration) && duration > 0
        ? Math.max(0, Math.min(1, currentTime / duration))
        : 0;
    return {
      isActive: state.isActive,
      isPlaying: isCurrentlyPlaying(),
      isLoading: state.isLoading,
      playbackMode: state.playbackMode,
      track: state.track,
      source: state.source,
      queue: state.queue,
      queueIndex: state.queueIndex,
      currentTime: currentTime,
      duration: duration,
      progressRatio: progressRatio,
      loadedUrl: state.loadedUrl,
    };
  }

  function notifyAttachedAdapter() {
    if (attachedAdapter && typeof attachedAdapter.syncFromState === 'function') {
      attachedAdapter.syncFromState(getSnapshot());
    }
  }

  function ensureMiniPlayerBar() {
    if (barRefs) {
      return barRefs;
    }
    if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') {
      return null;
    }

    var existing = document.getElementById('site-player-bar');
    if (existing) {
      existing.parentNode.removeChild(existing);
    }

    var bar = document.createElement('aside');
    bar.id = 'site-player-bar';
    bar.className = 'site-player-bar';
    bar.hidden = true;
    bar.setAttribute('data-site-player-root', 'true');
    bar.setAttribute('aria-label', 'Persistent media player');

    bar.innerHTML =
      '<div class="site-player-progress" data-sp-progress role="slider" tabindex="0" aria-label="Seek audio position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<div class="site-player-progress-track">' +
          '<div class="site-player-progress-fill" data-sp-progress-fill></div>' +
        '</div>' +
      '</div>' +
      '<div class="site-player-inner">' +
        '<div class="site-player-controls">' +
          '<button type="button" class="site-player-btn" data-sp-prev aria-label="Previous track" title="Previous track">' +
            '<i class="fa fa-step-backward" aria-hidden="true"></i>' +
          '</button>' +
          '<button type="button" class="site-player-btn site-player-play" data-sp-play aria-label="Play" aria-pressed="false">' +
            '<i class="fa fa-play" aria-hidden="true"></i>' +
          '</button>' +
          '<button type="button" class="site-player-btn" data-sp-next aria-label="Next track" title="Next track">' +
            '<i class="fa fa-step-forward" aria-hidden="true"></i>' +
          '</button>' +
        '</div>' +
        '<div class="site-player-info">' +
          '<div class="site-player-cover" data-sp-cover aria-hidden="true">ROVA</div>' +
          '<div class="site-player-text">' +
            '<div class="site-player-heading">' +
              '<span class="site-player-title" data-sp-title>Track</span>' +
              '<a class="site-player-source" data-sp-source href="/" data-analytics-event="persistent_player_source_click" data-analytics-category="navigation" data-analytics-label="Persistent Player Source">Production</a>' +
            '</div>' +
            '<div class="site-player-meta" data-sp-meta></div>' +
          '</div>' +
        '</div>' +
        '<div class="site-player-right">' +
          '<span class="site-player-time" data-sp-time aria-live="off">0:00 / 0:00</span>' +
          '<div class="site-player-modes" role="group" aria-label="Playback mode">' +
            '<button type="button" class="site-player-mode-btn" data-sp-mode="loop" aria-pressed="false" title="Loop current track">' +
              '<i class="fa fa-repeat" aria-hidden="true"></i> Loop' +
            '</button>' +
            '<button type="button" class="site-player-mode-btn" data-sp-mode="continue" aria-pressed="true" title="Continue to next track">' +
              '<i class="fa fa-step-forward" aria-hidden="true"></i> Continue' +
            '</button>' +
          '</div>' +
          '<button type="button" class="site-player-btn site-player-share" data-sp-share aria-label="Share current track" title="Copy shareable track link">' +
            '<i class="fa fa-share-alt" aria-hidden="true"></i>' +
          '</button>' +
          '<button type="button" class="site-player-close" data-sp-close aria-label="Close media player" title="Close media player">&times;</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bar);

    var progressEl = bar.querySelector('[data-sp-progress]');
    var progressFillEl = bar.querySelector('[data-sp-progress-fill]');
    var prevBtn = bar.querySelector('[data-sp-prev]');
    var playBtn = bar.querySelector('[data-sp-play]');
    var nextBtn = bar.querySelector('[data-sp-next]');
    var coverEl = bar.querySelector('[data-sp-cover]');
    var titleEl = bar.querySelector('[data-sp-title]');
    var sourceEl = bar.querySelector('[data-sp-source]');
    var metaEl = bar.querySelector('[data-sp-meta]');
    var timeEl = bar.querySelector('[data-sp-time]');
    var shareBtn = bar.querySelector('[data-sp-share]');
    var closeBtn = bar.querySelector('[data-sp-close]');
    var modeButtons = Array.prototype.slice.call(bar.querySelectorAll('[data-sp-mode]'));
    var shareResetTimer = null;

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stepTrack(-1, 'mini_player_prev');
      });
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        togglePlay('mini_player');
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stepTrack(1, 'mini_player_next');
      });
    }
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (!state.track || !state.source) {
          return;
        }
        var trackId = resolveTrackId(state.track);
        var shareUrl = buildTrackShareUrl(state.source, state.track);
        syncTrackQueryParamInUrl(trackId, state.source.pagePath);
        track(
          getAudioEventPrefix() + '_share',
          getTrackAnalyticsParams({
            share_source: 'mini_player',
            share_url: shareUrl,
            track_id: trackId,
          })
        );
        copyText(shareUrl).then(
          function () {
            if (shareBtn.classList) {
              shareBtn.classList.add('is-copied');
            }
            var icon = shareBtn.querySelector ? shareBtn.querySelector('i') : null;
            if (icon) {
              icon.className = 'fa fa-check';
            }
            if (shareResetTimer) {
              clearTimeout(shareResetTimer);
            }
            shareResetTimer = setTimeout(function () {
              if (shareBtn.classList) {
                shareBtn.classList.remove('is-copied');
              }
              if (icon) {
                icon.className = 'fa fa-share-alt';
              }
            }, 1600);
            notifyToast('Track link copied to clipboard.');
          },
          function () {
            notifyToast('Copy this link: ' + shareUrl);
          }
        );
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dismiss();
      });
    }
    modeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-sp-mode');
        if (mode !== 'loop' && mode !== 'continue') {
          return;
        }
        var nextMode = state.playbackMode === mode ? 'off' : mode;
        setPlaybackMode(nextMode, mode, 'mini_player');
      });
    });

    if (progressEl) {
      var scrubPointerId = null;
      var scrubRatio = 0;
      var suppressNextClick = false;

      function ratioFromClientX(clientX) {
        var rect = progressEl.getBoundingClientRect ? progressEl.getBoundingClientRect() : null;
        if (!rect || !rect.width || typeof clientX !== 'number') {
          return null;
        }
        return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      }

      function previewScrub(ratio) {
        if (progressFillEl) {
          progressFillEl.style.width = (ratio * 100).toFixed(2) + '%';
        }
        progressEl.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
        if (timeEl && audio && state.track && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
          timeEl.textContent = formatTime(ratio * audio.duration) + ' / ' + formatTime(audio.duration);
        }
      }

      function endScrubState() {
        isProgressScrubbing = false;
        if (progressEl.classList) {
          progressEl.classList.remove('is-scrubbing');
        }
        if (scrubPointerId !== null && typeof progressEl.releasePointerCapture === 'function') {
          try {
            progressEl.releasePointerCapture(scrubPointerId);
          } catch (e) {}
        }
        scrubPointerId = null;
      }

      progressEl.addEventListener('pointerdown', function (event) {
        if ((event.pointerType === 'mouse' && event.button !== 0) || !state.track) {
          return;
        }
        var ratio = ratioFromClientX(event.clientX);
        if (ratio === null) {
          return;
        }
        isProgressScrubbing = true;
        scrubPointerId = event.pointerId !== undefined ? event.pointerId : null;
        scrubRatio = ratio;
        if (progressEl.classList) {
          progressEl.classList.add('is-scrubbing');
        }
        if (scrubPointerId !== null && typeof progressEl.setPointerCapture === 'function') {
          try {
            progressEl.setPointerCapture(scrubPointerId);
          } catch (e) {}
        }
        previewScrub(ratio);
      });

      progressEl.addEventListener('pointermove', function (event) {
        if (!isProgressScrubbing || (scrubPointerId !== null && event.pointerId !== scrubPointerId)) {
          return;
        }
        var ratio = ratioFromClientX(event.clientX);
        if (ratio === null) {
          return;
        }
        scrubRatio = ratio;
        previewScrub(scrubRatio);
      });

      progressEl.addEventListener('pointerup', function (event) {
        if (!isProgressScrubbing || (scrubPointerId !== null && event.pointerId !== scrubPointerId)) {
          return;
        }
        var finalRatio = ratioFromClientX(event.clientX);
        if (finalRatio === null) {
          finalRatio = scrubRatio;
        }
        endScrubState();
        suppressNextClick = true;
        setTimeout(function () {
          suppressNextClick = false;
        }, 0);
        seekToRatio(finalRatio, 'mini_player_scrub');
      });

      function cancelScrub() {
        if (!isProgressScrubbing) {
          return;
        }
        endScrubState();
        syncMiniPlayerUi();
      }

      progressEl.addEventListener('pointercancel', cancelScrub);
      progressEl.addEventListener('lostpointercapture', cancelScrub);

      progressEl.addEventListener('click', function (event) {
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
        var ratio = ratioFromClientX(event.clientX);
        if (ratio === null) {
          return;
        }
        seekToRatio(ratio, 'mini_player_scrub');
      });
      progressEl.addEventListener('keydown', function (event) {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          togglePlay('mini_player_keyboard');
        } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          if (audio && state.track && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
            event.preventDefault();
            var fromSeconds = Math.round(audio.currentTime || 0);
            var delta = event.key === 'ArrowRight' ? 5 : -5;
            var nextTime = Math.max(0, Math.min(audio.duration, audio.currentTime + delta));
            audio.currentTime = nextTime;
            syncProgressUi(nextTime, audio.duration);
            updateMediaSessionPosition();
            track(
              getAudioEventPrefix() + '_seek',
              getTrackAnalyticsParams({
                seek_source: 'mini_player_keyboard',
                from_seconds: fromSeconds,
                to_seconds: Math.round(nextTime),
              })
            );
          }
        } else if (event.key === 'Home' || event.key === 'End') {
          if (audio && state.track && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
            event.preventDefault();
            var homeEndFrom = Math.round(audio.currentTime || 0);
            var targetTime = event.key === 'End' ? audio.duration : 0;
            audio.currentTime = targetTime;
            syncProgressUi(targetTime, audio.duration);
            updateMediaSessionPosition();
            track(
              getAudioEventPrefix() + '_seek',
              getTrackAnalyticsParams({
                seek_source: 'mini_player_keyboard',
                from_seconds: homeEndFrom,
                to_seconds: Math.round(targetTime),
              })
            );
          }
        }
      });
    }

    if (typeof window.bindAnalyticsLinks === 'function') {
      window.bindAnalyticsLinks(bar);
    }

    barRefs = {
      bar: bar,
      progressEl: progressEl,
      progressFillEl: progressFillEl,
      prevBtn: prevBtn,
      playBtn: playBtn,
      nextBtn: nextBtn,
      coverEl: coverEl,
      titleEl: titleEl,
      sourceEl: sourceEl,
      metaEl: metaEl,
      timeEl: timeEl,
      shareBtn: shareBtn,
      closeBtn: closeBtn,
      modeButtons: modeButtons,
    };
    return barRefs;
  }

  function syncProgressUi(currentSec, durationSec) {
    var ratio = isFinite(durationSec) && durationSec > 0
      ? Math.max(0, Math.min(1, (currentSec || 0) / durationSec))
      : 0;
    var durLabel = isFinite(durationSec) && durationSec > 0
      ? formatTime(durationSec)
      : (state.track && state.track.durationLabel) || '';
    var timeText = durLabel
      ? formatTime(currentSec || 0) + ' / ' + durLabel
      : formatTime(currentSec || 0);

    if (barRefs && !isProgressScrubbing) {
      if (barRefs.progressFillEl) {
        barRefs.progressFillEl.style.width = (ratio * 100).toFixed(2) + '%';
      }
      if (barRefs.progressEl) {
        barRefs.progressEl.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      }
      if (barRefs.timeEl) {
        barRefs.timeEl.textContent = timeText;
      }
    }
    notifyAttachedAdapter();
  }

  function syncMiniPlayerUi() {
    if (!state.isActive || !state.track) {
      if (barRefs && barRefs.bar) {
        barRefs.bar.hidden = true;
      }
      if (typeof document !== 'undefined' && document.body && document.body.classList) {
        document.body.classList.remove('has-site-player');
      }
      return;
    }

    var refs = ensureMiniPlayerBar();
    if (!refs) {
      return;
    }

    refs.bar.hidden = false;
    if (document.body && document.body.classList) {
      document.body.classList.add('has-site-player');
    }

    var isPlaying = isCurrentlyPlaying();
    var title = state.track.title || 'Track';
    if (refs.titleEl) {
      refs.titleEl.textContent = title;
    }
    if (refs.metaEl) {
      refs.metaEl.textContent = state.track.meta || '';
    }
    if (refs.sourceEl && state.source) {
      refs.sourceEl.textContent = state.source.pageLabel || 'Music';
      var sourceTrackId = resolveTrackId(state.track);
      var sourceHref =
        (state.source.pagePath || '/') +
        (sourceTrackId ? '?track=' + encodeURIComponent(sourceTrackId) : '') +
        (state.source.sectionHash || '');
      refs.sourceEl.setAttribute('href', sourceHref);
    }
    if (refs.shareBtn) {
      refs.shareBtn.setAttribute('aria-label', 'Share ' + title);
    }
    if (refs.coverEl) {
      refs.coverEl.textContent = '';
      if (state.track.coverImgSrc) {
        refs.coverEl.classList.add('has-art');
        var img = document.createElement('img');
        img.src = state.track.coverImgSrc;
        img.alt = state.track.coverImgAlt || title + ' cover art';
        refs.coverEl.appendChild(img);
      } else {
        refs.coverEl.classList.remove('has-art');
        refs.coverEl.textContent = state.track.coverText || 'ROVA';
      }
    }
    if (refs.playBtn) {
      refs.playBtn.classList.toggle('is-playing', isPlaying);
      refs.playBtn.classList.toggle('is-loading', state.isLoading);
      refs.playBtn.setAttribute('aria-pressed', String(isPlaying));
      refs.playBtn.setAttribute('aria-label', (isPlaying ? 'Pause ' : 'Play ') + title);
      var icon = refs.playBtn.querySelector('i');
      if (icon) {
        icon.className = 'fa ' + (state.isLoading ? 'fa-spinner fa-spin' : (isPlaying ? 'fa-pause' : 'fa-play'));
      }
    }
    var canStep = state.queue && state.queue.length > 1;
    if (refs.prevBtn) {
      refs.prevBtn.disabled = !canStep;
    }
    if (refs.nextBtn) {
      refs.nextBtn.disabled = !canStep;
    }
    refs.modeButtons.forEach(function (btn) {
      var isSelected = btn.getAttribute('data-sp-mode') === state.playbackMode;
      btn.setAttribute('aria-pressed', String(isSelected));
      if (btn.classList) {
        btn.classList.toggle('is-active', isSelected);
      }
    });

    var currentSec = audio && state.loadedUrl === state.track.url
      ? (audio.ended ? 0 : (audio.currentTime || 0))
      : 0;
    var durSec = audio && state.loadedUrl === state.track.url ? audio.duration : NaN;
    syncProgressUi(currentSec, durSec);
  }

  function syncAll() {
    var playing = isCurrentlyPlaying();
    if (typeof document !== 'undefined') {
      if (playing && state.track) {
        document.title = '\u25B6 ' + state.track.title + ' | ROVA';
        state.didSetDocTitle = true;
      } else if (state.didSetDocTitle) {
        document.title = state.baseDocTitle || document.title;
        state.didSetDocTitle = false;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.mediaSession) {
      if (playing) {
        navigator.mediaSession.playbackState = 'playing';
        updateMediaSessionMetadata();
        updateMediaSessionPosition();
      } else if (state.isActive && state.track && state.loadedUrl === state.track.url) {
        navigator.mediaSession.playbackState = 'paused';
      } else {
        navigator.mediaSession.playbackState = 'none';
      }
    }

    syncMiniPlayerUi();
    notifyAttachedAdapter();
    if (typeof window !== 'undefined' && window.PortraitAmbiance && typeof window.PortraitAmbiance.syncCassette === 'function') {
      window.PortraitAmbiance.syncCassette();
    }
  }

  function ensureAudio() {
    if (audio) {
      return audio;
    }
    if (typeof window.Audio !== 'function') {
      notifyToast('Audio playback is not supported in this browser.');
      return null;
    }
    audio = new window.Audio();
    audio.preload = 'none';
    audio.loop = false;

    audio.addEventListener('loadstart', function () {
      state.isLoading = true;
      syncAll();
    });
    audio.addEventListener('waiting', function () {
      state.isLoading = true;
      syncAll();
    });
    audio.addEventListener('canplay', function () {
      state.isLoading = false;
      syncAll();
    });
    function handleTrackEnded() {
      if (state.handledEnded) {
        return;
      }
      state.handledEnded = true;
      clearEndedFallbackTimer();
      state.isLoading = false;
      var completeExtra = { loop_count: state.loopCount, percent_played: 100 };
      if (isFinite(audio.duration) && audio.duration > 0) {
        completeExtra.position_seconds = Math.round(audio.duration);
      }
      track(getAudioEventPrefix() + '_complete', getTrackAnalyticsParams(completeExtra));

      if (state.playbackMode === 'loop') {
        state.loopCount += 1;
        state.handledEnded = false;
        state.userPaused = false;
        audio.currentTime = 0;
        syncProgressUi(0, audio.duration);
        state.hasStartedTrack = true;
        var playEvt = (state.source && state.source.playEventName) || 'production_audio_play';
        track(
          playEvt,
          getTrackAnalyticsParams({
            play_source: 'loop_auto',
            loop_count: state.loopCount,
            position_seconds: 0,
            percent_played: 0,
          })
        );
        var loopPromise = audio.play();
        if (loopPromise && typeof loopPromise.catch === 'function') {
          loopPromise.catch(function (err) {
            if (err && err.name === 'AbortError') {
              return;
            }
            trackAudioError('play_rejected', { error_name: (err && err.name) || 'Error' });
            syncAll();
          });
        }
        syncAll();
        return;
      }

      if (state.playbackMode === 'continue' && stepTrack(1, 'continue_auto')) {
        return;
      }

      state.hasStartedTrack = false;
      state.loopCount = 0;
      syncProgressUi(0, audio.duration);
      syncAll();
    }

    audio.addEventListener('playing', function () {
      state.isLoading = false;
      state.userPaused = false;
      state.handledEnded = false;
      clearEndedFallbackTimer();
      syncAll();
    });
    audio.addEventListener('pause', function () {
      state.isLoading = false;
      syncAll();
      if (
        !state.userPaused &&
        !state.handledEnded &&
        state.hasStartedTrack &&
        state.track &&
        state.loadedUrl === state.track.url &&
        (audio.ended || (isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05))
      ) {
        clearEndedFallbackTimer();
        endedFallbackTimer = setTimeout(function () {
          endedFallbackTimer = null;
          if (
            !state.userPaused &&
            !state.handledEnded &&
            state.hasStartedTrack &&
            state.track &&
            state.loadedUrl === state.track.url &&
            audio.paused &&
            (audio.ended || (isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05))
          ) {
            handleTrackEnded();
          }
        }, 120);
      }
    });
    audio.addEventListener('loadedmetadata', function () {
      if (state.pendingResumeTime !== null && isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Math.min(state.pendingResumeTime, audio.duration);
        state.pendingResumeTime = null;
      } else if (state.pendingSeekRatio !== null && isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = state.pendingSeekRatio * audio.duration;
        state.pendingSeekRatio = null;
      }
      if (isFinite(audio.duration) && audio.duration > 0 && state.track) {
        state.track.durationLabel = formatTime(audio.duration);
      }
      syncProgressUi(audio.currentTime || 0, audio.duration);
      updateMediaSessionMetadata();
      updateMediaSessionPosition();
    });
    audio.addEventListener('timeupdate', function () {
      if (isFinite(audio.duration) && audio.duration > 0) {
        syncProgressUi(audio.currentTime, audio.duration);
      }
    });
    audio.addEventListener('ended', handleTrackEnded);
    audio.addEventListener('error', function () {
      var currentUrl = state.track ? state.track.url : '';
      if (!state.retriedExpiredUrl && audio.currentTime > 0 && currentUrl) {
        state.retriedExpiredUrl = true;
        state.pendingResumeTime = audio.currentTime;
        audio.src = currentUrl;
        if (typeof audio.load === 'function') {
          audio.load();
        }
        var retryPromise = audio.play();
        if (retryPromise && typeof retryPromise.catch === 'function') {
          retryPromise.catch(function () {});
        }
        return;
      }
      var errorExtra = {};
      if (audio.error && typeof audio.error.code === 'number') {
        errorExtra.error_code = audio.error.code;
      }
      trackAudioError('media_error', errorExtra);
      state.loadedUrl = '';
      state.pendingSeekRatio = null;
      state.pendingResumeTime = null;
      state.hasStartedTrack = false;
      state.loopCount = 0;
      state.isLoading = false;
      syncAll();
      var hasSpotifyLink = Boolean(
        state.track && state.track.spotifyHref && state.track.spotifyHref !== '#'
      );
      notifyToast(
        hasSpotifyLink
          ? 'Audio preview unavailable right now; listen on Spotify or check back soon.'
          : 'Audio preview unavailable right now; check back soon.'
      );
    });

    return audio;
  }

  function pauseWithTracking(pauseSource) {
    if (!audio || audio.paused) {
      return;
    }
    state.userPaused = true;
    clearEndedFallbackTimer();
    track(
      getAudioEventPrefix() + '_pause',
      getTrackAnalyticsParams({
        pause_source: pauseSource || 'main_player',
        loop_count: state.loopCount,
      })
    );
    audio.pause();
  }

  function startCurrentTrack(playSource, extraParams) {
    if (!state.track || !state.track.url) {
      notifyToast('Audio preview coming soon!');
      return;
    }
    var instance = ensureAudio();
    if (!instance) {
      return;
    }
    state.isActive = true;
    var currentUrl = state.track.url;
    var isNewLoad = state.loadedUrl !== currentUrl;
    if (isNewLoad) {
      state.loadedUrl = currentUrl;
      state.retriedExpiredUrl = false;
      state.isLoading = true;
      instance.src = currentUrl;
      if (typeof instance.load === 'function') {
        instance.load();
      }
      syncAll();
    }
    instance.loop = false;
    var isResume = state.hasStartedTrack && !instance.ended && !isNewLoad;
    if (!isResume && isNewLoad) {
      state.loopCount = 0;
    }
    state.hasStartedTrack = true;
    state.userPaused = false;
    state.handledEnded = false;
    clearEndedFallbackTimer();
    if (state.source && state.source.pagePath) {
      syncTrackQueryParamInUrl(resolveTrackId(state.track), state.source.pagePath);
    }
    var playEvt = (state.source && state.source.playEventName) || 'production_audio_play';
    track(
      isResume ? getAudioEventPrefix() + '_resume' : playEvt,
      getTrackAnalyticsParams(
        Object.assign(
          {
            play_source: playSource || 'main_player',
            loop_count: state.loopCount,
          },
          extraParams || {}
        )
      )
    );
    updateMediaSessionMetadata();
    registerMediaSessionHandlers();
    ensureAudioAnalyser(instance, currentUrl);
    var playPromise = instance.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        trackAudioError('play_rejected', { error_name: (err && err.name) || 'Error' });
        state.isLoading = false;
        syncAll();
      });
    }
    syncAll();
  }

  function togglePlay(playSource, extraParams) {
    if (!state.track || !state.track.url) {
      notifyToast('Audio preview coming soon!');
      return;
    }
    var instance = ensureAudio();
    if (!instance) {
      return;
    }
    var isNewLoad = state.loadedUrl !== state.track.url;
    if (isNewLoad || instance.paused || instance.ended) {
      startCurrentTrack(playSource, extraParams);
    } else {
      pauseWithTracking(playSource || 'main_player');
    }
  }

  function stepTrack(delta, stepSource) {
    var queue = state.queue || [];
    if (!queue.length) {
      return false;
    }
    if (queue.length === 1 && state.queueIndex === 0) {
      return false;
    }
    var nextIndex =
      state.queueIndex < 0
        ? delta >= 0
          ? 0
          : queue.length - 1
        : (state.queueIndex + delta + queue.length) % queue.length;
    var nextTrack = queue[nextIndex];
    if (!nextTrack || !nextTrack.url) {
      return false;
    }
    if (audio && !audio.paused) {
      state.userPaused = true;
      audio.pause();
    }
    clearEndedFallbackTimer();
    state.track = Object.assign({}, nextTrack);
    state.queueIndex = nextIndex;
    state.loadedUrl = '';
    state.pendingSeekRatio = null;
    state.pendingResumeTime = null;
    state.retriedExpiredUrl = false;
    state.hasStartedTrack = false;
    state.userPaused = false;
    state.handledEnded = false;
    state.loopCount = 0;
    state.isLoading = false;
    startCurrentTrack(stepSource || 'mini_player_next');
    return true;
  }

  function seekToRatio(ratio, seekSource) {
    var clamped = Math.max(0, Math.min(1, ratio));
    if (!state.track) {
      return;
    }
    state.handledEnded = false;
    clearEndedFallbackTimer();
    if (audio && state.loadedUrl === state.track.url && isFinite(audio.duration) && audio.duration > 0) {
      var fromSeconds = Math.round(audio.currentTime || 0);
      audio.currentTime = clamped * audio.duration;
      syncProgressUi(audio.currentTime, audio.duration);
      updateMediaSessionPosition();
      track(
        getAudioEventPrefix() + '_seek',
        getTrackAnalyticsParams({
          seek_source: seekSource || 'waveform_click',
          from_seconds: fromSeconds,
          to_seconds: Math.round(audio.currentTime),
        })
      );
    } else {
      state.pendingSeekRatio = clamped;
      startCurrentTrack('waveform_seek', { seek_percent: Math.round(clamped * 100) });
    }
  }

  function setPlaybackMode(mode, buttonClicked, sourceName) {
    if (mode !== 'loop' && mode !== 'continue' && mode !== 'off') {
      return;
    }
    var previousMode = state.playbackMode;
    state.playbackMode = mode;
    if (audio) {
      audio.loop = false;
    }
    track(
      getAudioEventPrefix() + '_mode_change',
      getTrackAnalyticsParams({
        event_label: state.playbackMode,
        previous_mode: previousMode,
        playback_mode: state.playbackMode,
        button_clicked: buttonClicked || mode,
        mode_source: sourceName || 'main_player',
      })
    );
    syncAll();
  }

  function playFromPage(payload) {
    if (!payload || !payload.track || !payload.track.url) {
      notifyToast('Audio preview coming soon!');
      return;
    }
    var nextUrl = payload.track.url;
    var isSameTrack = Boolean(state.track && state.track.url === nextUrl);

    if (payload.source) {
      state.source = Object.assign({}, payload.source);
    }
    if (Array.isArray(payload.queue)) {
      state.queue = payload.queue.slice();
    }
    if (typeof payload.queueIndex === 'number') {
      state.queueIndex = payload.queueIndex;
    }
    if (payload.playbackMode) {
      state.playbackMode = payload.playbackMode;
    }

    if (isSameTrack && payload.pendingSeekRatio === undefined) {
      togglePlay(payload.playSource || 'main_player', payload.extraParams);
      return;
    }

    if (!isSameTrack && audio && !audio.paused) {
      audio.pause();
    }
    if (!isSameTrack) {
      state.loadedUrl = '';
      state.hasStartedTrack = false;
      state.loopCount = 0;
      state.retriedExpiredUrl = false;
      state.pendingResumeTime = null;
    }
    state.track = Object.assign({}, payload.track);
    if (typeof payload.pendingSeekRatio === 'number') {
      if (isSameTrack && audio && state.loadedUrl === nextUrl && isFinite(audio.duration) && audio.duration > 0) {
        seekToRatio(payload.pendingSeekRatio, payload.playSource || 'waveform_click');
        return;
      }
      state.pendingSeekRatio = payload.pendingSeekRatio;
    } else {
      state.pendingSeekRatio = null;
    }
    startCurrentTrack(payload.playSource || 'main_player', payload.extraParams);
  }

  function updateQueue(queue, currentTrackFile) {
    if (!Array.isArray(queue) || !queue.length) {
      return;
    }
    state.queue = queue.slice();
    var idx = -1;
    var matchFile = currentTrackFile || (state.track && state.track.trackFile) || '';
    var matchUrl = (state.track && state.track.url) || '';
    for (var i = 0; i < state.queue.length; i++) {
      if ((matchFile && state.queue[i].trackFile === matchFile) || (matchUrl && state.queue[i].url === matchUrl)) {
        idx = i;
        break;
      }
    }
    state.queueIndex = idx;
    syncMiniPlayerUi();
  }

  function dismiss() {
    clearEndedFallbackTimer();
    if (audio && !audio.paused) {
      pauseWithTracking('mini_player_close');
    }
    track('persistent_player_dismiss', getTrackAnalyticsParams());
    state.isActive = false;
    state.isLoading = false;
    state.hasStartedTrack = false;
    state.userPaused = false;
    state.handledEnded = false;
    state.loopCount = 0;
    state.pendingSeekRatio = null;
    state.pendingResumeTime = null;
    if (barRefs && barRefs.bar) {
      barRefs.bar.hidden = true;
    }
    if (typeof document !== 'undefined') {
      if (document.body && document.body.classList) {
        document.body.classList.remove('has-site-player');
      }
      if (state.didSetDocTitle) {
        document.title = state.baseDocTitle || document.title;
        state.didSetDocTitle = false;
      }
    }
    if (typeof navigator !== 'undefined' && navigator.mediaSession) {
      navigator.mediaSession.playbackState = 'none';
    }
    notifyAttachedAdapter();
    if (typeof window !== 'undefined' && window.PortraitAmbiance && typeof window.PortraitAmbiance.syncCassette === 'function') {
      window.PortraitAmbiance.syncCassette();
    }
  }

  function attachPagePlayer(adapter) {
    attachedAdapter = adapter || null;
    if (
      attachedAdapter &&
      state.isActive &&
      state.source &&
      state.source.pagePath === attachedAdapter.pagePath &&
      typeof attachedAdapter.syncFromState === 'function'
    ) {
      if (attachedAdapter.preferredTrackId && resolveTrackId(state.track) !== attachedAdapter.preferredTrackId) {
        return;
      }
      attachedAdapter.syncFromState(getSnapshot());
    }
  }

  function detachPagePlayer(adapter) {
    if (!adapter || attachedAdapter === adapter) {
      attachedAdapter = null;
    }
  }

  function setBaseTitle(title) {
    state.baseDocTitle = title || '';
    if (isCurrentlyPlaying() && state.track) {
      document.title = '\u25B6 ' + state.track.title + ' | ROVA';
      state.didSetDocTitle = true;
    } else {
      document.title = state.baseDocTitle;
      state.didSetDocTitle = false;
    }
  }

  window.SitePlayer = {
    isActive: function () { return state.isActive; },
    isPlaying: isCurrentlyPlaying,
    getState: getSnapshot,
    attachPagePlayer: attachPagePlayer,
    detachPagePlayer: detachPagePlayer,
    playFromPage: playFromPage,
    togglePlay: togglePlay,
    pause: pauseWithTracking,
    seekToRatio: seekToRatio,
    stepTrack: stepTrack,
    setPlaybackMode: setPlaybackMode,
    updateQueue: updateQueue,
    setBaseTitle: setBaseTitle,
    sampleLiveAudioLevel: sampleLiveAudioLevel,
    sampleLiveAudioBands: sampleLiveAudioBands,
    getShareUrl: function () {
      return state.track && state.source ? buildTrackShareUrl(state.source, state.track) : '';
    },
    dismiss: dismiss,
  };

  /* ========================================================================
   * SiteRouter: Soft Client-Side Navigation Between Static Pages
   * ======================================================================== */

  var pageCleanups = Array.isArray(window.__pendingPageCleanups)
    ? window.__pendingPageCleanups.filter(function (fn) { return typeof fn === 'function'; })
    : [];
  window.__pendingPageCleanups = [];
  window.__registerPageCleanup = function (fn) {
    if (typeof fn === 'function') {
      pageCleanups.push(fn);
    }
  };

  function runPageCleanups() {
    var list = pageCleanups.slice();
    pageCleanups = [];
    for (var i = 0; i < list.length; i++) {
      try {
        list[i]();
      } catch (e) {}
    }
  }

  var htmlCache = {};
  var loadedScripts = new Set();
  var currentRouteKey =
    typeof window.location === 'object' && window.location
      ? normalizePathname(window.location.pathname) + (window.location.search || '')
      : '/';
  var activeController = null;
  var navSeq = 0;
  var suppressAutoMountDepth = 0;

  function isPersistentAssetHref(href) {
    return /font-awesome|icons\.css|persistent-player\.css/i.test(href || '');
  }

  function isPersistentScriptSrc(src) {
    return /googletagmanager\.com|analytics\.js|site-player\.js/i.test(src || '');
  }

  function markInitialHeadResources() {
    if (typeof document === 'undefined' || !document.head) {
      return;
    }
    var styles = document.head.querySelectorAll('style, link[rel="stylesheet"]');
    styles.forEach(function (node) {
      if (node.tagName === 'STYLE') {
        node.setAttribute('data-page-style', 'true');
      } else {
        var href = node.getAttribute('href') || '';
        if (!isPersistentAssetHref(href)) {
          node.setAttribute('data-page-style', 'true');
        }
      }
    });
    document.querySelectorAll('script[src]').forEach(function (scriptEl) {
      var resolved = resolveAbsoluteUrl(scriptEl.getAttribute('src'), window.location.href);
      if (resolved) {
        loadedScripts.add(resolved);
      }
    });
  }

  function rewriteCssUrls(cssText, targetHref) {
    return String(cssText || '').replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, function (match, quote, rawUrl) {
      var trimmed = (rawUrl || '').trim();
      if (!trimmed || /^(data:|https?:|#|\/)/i.test(trimmed)) {
        return match;
      }
      var abs = resolveAbsoluteUrl(trimmed, targetHref);
      return 'url(' + quote + abs + quote + ')';
    });
  }

  function loadExternalStylesheet(href) {
    return new Promise(function (resolve) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-page-style', 'true');

      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        resolve(link);
      };
      link.addEventListener('load', finish);
      link.addEventListener('error', finish);
      setTimeout(finish, 2500);
      document.head.appendChild(link);
    });
  }

  function loadExternalScript(src) {
    if (loadedScripts.has(src)) {
      return Promise.resolve();
    }
    return new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = src;
      script.async = false;
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        loadedScripts.add(src);
        resolve();
      };
      script.addEventListener('load', finish);
      script.addEventListener('error', finish);
      setTimeout(finish, 3000);
      document.head.appendChild(script);
    });
  }

  function shouldInterceptClick(event, anchor) {
    if (!event || !anchor) {
      return false;
    }
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }
    if (
      anchor.hasAttribute('download') ||
      anchor.hasAttribute('data-coming-soon') ||
      anchor.hasAttribute('data-no-soft-nav')
    ) {
      return false;
    }
    var target = (anchor.getAttribute('target') || '').trim();
    if (target && target !== '_self') {
      return false;
    }
    var rawHref = (anchor.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
      return false;
    }
    var url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (e) {
      return false;
    }
    if (url.origin !== window.location.origin) {
      return false;
    }
    var lastSegment = url.pathname.split('/').pop() || '';
    if (lastSegment.indexOf('.') !== -1 && !/\.html?$/i.test(lastSegment)) {
      return false;
    }
    var nextKey = normalizePathname(url.pathname) + (url.search || '');
    if (nextKey === currentRouteKey) {
      return false;
    }
    return true;
  }

  function fetchHtml(href, signal) {
    if (Object.prototype.hasOwnProperty.call(htmlCache, href)) {
      return Promise.resolve(htmlCache[href]);
    }
    return window.fetch(href, { signal: signal }).then(function (response) {
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      var contentType = response.headers && response.headers.get ? (response.headers.get('content-type') || '') : '';
      if (contentType && contentType.indexOf('text/html') === -1) {
        throw new Error('Non-HTML response');
      }
      return response.text().then(function (text) {
        htmlCache[href] = text;
        return text;
      });
    });
  }

  function syncHeadMeta(nextDoc, targetHref) {
    var nextDesc = nextDoc.querySelector('meta[name="description"]');
    var curDesc = document.querySelector('meta[name="description"]');
    if (nextDesc && curDesc) {
      curDesc.setAttribute('content', nextDesc.getAttribute('content') || '');
    }
    var nextCanon = nextDoc.querySelector('link[rel="canonical"]');
    var curCanon = document.querySelector('link[rel="canonical"]');
    if (nextCanon && curCanon) {
      curCanon.setAttribute('href', nextCanon.getAttribute('href') || targetHref);
    }

    var socialSelector = 'meta[property^="og:"], meta[name^="twitter:"]';
    var curRoot = document.head && typeof document.head.querySelectorAll === 'function' ? document.head : document;
    var nextRoot = nextDoc.head && typeof nextDoc.head.querySelectorAll === 'function' ? nextDoc.head : nextDoc;
    var existingMetas = Array.prototype.slice.call(curRoot.querySelectorAll(socialSelector));
    var nextMetas = Array.prototype.slice.call(nextRoot.querySelectorAll(socialSelector));

    var existingByKey = {};
    var keptKeys = {};
    existingMetas.forEach(function (metaEl) {
      var prop = metaEl.getAttribute('property');
      var name = metaEl.getAttribute('name');
      var key = prop ? 'p:' + prop : (name ? 'n:' + name : '');
      if (key && !existingByKey[key]) {
        existingByKey[key] = metaEl;
      }
    });

    nextMetas.forEach(function (nextMeta) {
      var prop = nextMeta.getAttribute('property');
      var name = nextMeta.getAttribute('name');
      var key = prop ? 'p:' + prop : (name ? 'n:' + name : '');
      if (!key) {
        return;
      }
      var content = nextMeta.getAttribute('content') || '';
      var existing = existingByKey[key];
      if (existing) {
        existing.setAttribute('content', content);
        keptKeys[key] = true;
      } else if (document.head && typeof document.createElement === 'function') {
        var created = document.createElement('meta');
        if (prop) {
          created.setAttribute('property', prop);
        } else {
          created.setAttribute('name', name);
        }
        created.setAttribute('content', content);
        document.head.appendChild(created);
        keptKeys[key] = true;
      }
    });

    existingMetas.forEach(function (metaEl) {
      var prop = metaEl.getAttribute('property');
      var name = metaEl.getAttribute('name');
      var key = prop ? 'p:' + prop : (name ? 'n:' + name : '');
      if (!keptKeys[key] && metaEl.parentNode) {
        metaEl.parentNode.removeChild(metaEl);
      }
    });
  }

  function syncBodyAttributes(nextBody) {
    var keepHasPlayer = state.isActive;
    var existingNames = [];
    for (var i = 0; i < document.body.attributes.length; i++) {
      existingNames.push(document.body.attributes[i].name);
    }
    existingNames.forEach(function (name) {
      document.body.removeAttribute(name);
    });
    for (var j = 0; j < nextBody.attributes.length; j++) {
      var attr = nextBody.attributes[j];
      document.body.setAttribute(attr.name, attr.value);
    }
    if (keepHasPlayer && document.body.classList) {
      document.body.classList.add('has-site-player');
    }
  }

  function scrollAfterNavigation(targetUrl, pushState) {
    if (targetUrl.hash) {
      var id = decodeURIComponent(targetUrl.hash.slice(1));
      var targetEl = id ? document.getElementById(id) : null;
      if (targetEl && typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    if (targetUrl.search && /[?&]track=[^&]+/i.test(targetUrl.search)) {
      var sharedPlayer = document.querySelector('[data-audio-player][data-shared-track="true"]');
      var sharedSection = sharedPlayer && sharedPlayer.closest ? sharedPlayer.closest('section') : sharedPlayer;
      if (sharedSection && typeof sharedSection.scrollIntoView === 'function') {
        sharedSection.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    if (pushState && typeof window.scrollTo === 'function') {
      var prevBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = prevBehavior;
    }
  }

  function navigate(targetHref, options) {
    var opts = options || {};
    var pushState = opts.pushState !== false;
    var targetUrl = new URL(targetHref, window.location.href);
    var mySeq = ++navSeq;

    if (activeController && typeof activeController.abort === 'function') {
      activeController.abort();
    }
    activeController = typeof window.AbortController === 'function' ? new window.AbortController() : null;

    var cacheKey = normalizePathname(targetUrl.pathname) + (targetUrl.search || '');
    var fetchHref = targetUrl.origin + normalizePathname(targetUrl.pathname);

    return fetchHtml(fetchHref, activeController ? activeController.signal : undefined)
      .then(function (html) {
        if (mySeq !== navSeq) {
          return;
        }
        var parser = new window.DOMParser();
        var nextDoc = parser.parseFromString(html, 'text/html');
        if (!nextDoc || !nextDoc.body || nextDoc.querySelector('meta[http-equiv="refresh"]')) {
          window.location.href = targetUrl.href;
          return;
        }

        var nextHeadLinks = Array.prototype.slice
          .call(nextDoc.head ? nextDoc.head.querySelectorAll('link[rel="stylesheet"]') : [])
          .map(function (link) {
            return resolveAbsoluteUrl(link.getAttribute('href'), targetUrl.href);
          })
          .filter(function (href) {
            return href && !isPersistentAssetHref(href);
          });

        var existingPageStyleNodes = Array.prototype.slice.call(
          document.head.querySelectorAll('[data-page-style="true"]')
        );
        var reusableByHref = {};
        existingPageStyleNodes.forEach(function (node) {
          if (node.tagName === 'LINK') {
            reusableByHref[node.href] = node;
          }
        });

        var preloadPromises = nextHeadLinks.map(function (href) {
          if (reusableByHref[href]) {
            return Promise.resolve(reusableByHref[href]);
          }
          return loadExternalStylesheet(href);
        });

        return Promise.all(preloadPromises).then(function (keptLinks) {
          if (mySeq !== navSeq) {
            return;
          }

          // 1. Teardown old page
          runPageCleanups();
          if (window.PortfolioPage && typeof window.PortfolioPage.unmount === 'function') {
            window.PortfolioPage.unmount();
          }
          if (window.PortraitAmbiance && typeof window.PortraitAmbiance.destroy === 'function') {
            window.PortraitAmbiance.destroy();
          }

          // 2. Commit URL so relative paths in new DOM resolve against targetUrl
          if (pushState) {
            window.history.pushState({ softNav: true }, '', targetUrl.href);
          }
          currentRouteKey = cacheKey;

          // 3. Swap page-specific styles
          var keptSet = new Set(keptLinks);
          existingPageStyleNodes.forEach(function (node) {
            if (!keptSet.has(node) && node.parentNode) {
              node.parentNode.removeChild(node);
            }
          });
          var nextInlineStyles = nextDoc.head ? nextDoc.head.querySelectorAll('style') : [];
          nextInlineStyles.forEach(function (styleNode) {
            var newStyle = document.createElement('style');
            newStyle.setAttribute('data-page-style', 'true');
            newStyle.textContent = rewriteCssUrls(styleNode.textContent, targetUrl.href);
            document.head.appendChild(newStyle);
          });

          // 4. Swap body contents while keeping #site-player-bar untouched
          syncHeadMeta(nextDoc, targetUrl.href);
          syncBodyAttributes(nextDoc.body);

          var playerBar = document.getElementById('site-player-bar');
          var toRemove = [];
          for (var c = 0; c < document.body.childNodes.length; c++) {
            var child = document.body.childNodes[c];
            if (child !== playerBar && !(child.getAttribute && child.getAttribute('data-site-player-root') === 'true')) {
              toRemove.push(child);
            }
          }
          toRemove.forEach(function (node) {
            document.body.removeChild(node);
          });

          var inlineScripts = [];
          var nextNodes = Array.prototype.slice.call(nextDoc.body.childNodes);
          nextNodes.forEach(function (node) {
            if (node.tagName === 'SCRIPT') {
              inlineScripts.push(node);
              return;
            }
            var imported = document.importNode(node, true);
            if (playerBar && playerBar.parentNode === document.body) {
              document.body.insertBefore(imported, playerBar);
            } else {
              document.body.appendChild(imported);
            }
          });

          window.SitePlayer.setBaseTitle(nextDoc.title || '');

          // 5. Load any new page scripts & mount
          var nextScriptSrcs = Array.prototype.slice
            .call(nextDoc.querySelectorAll('script[src]'))
            .map(function (s) {
              return resolveAbsoluteUrl(s.getAttribute('src'), targetUrl.href);
            })
            .filter(function (src) {
              return src && !isPersistentScriptSrc(src);
            });

          suppressAutoMountDepth += 1;
          window.__siteRouterSuppressAutoMount = true;

          return nextScriptSrcs
            .reduce(function (chain, src) {
              return chain.then(function () {
                return loadExternalScript(src);
              });
            }, Promise.resolve())
            .then(
              function () {
                suppressAutoMountDepth = Math.max(0, suppressAutoMountDepth - 1);
                window.__siteRouterSuppressAutoMount = suppressAutoMountDepth > 0;
                if (mySeq !== navSeq) {
                  return;
                }
              var hasPortfolio = nextScriptSrcs.some(function (src) {
                return /portfolio\.js(\?|$)/i.test(src);
              });
              var hasAmbiance = nextScriptSrcs.some(function (src) {
                return /portrait-ambiance\.js(\?|$)/i.test(src);
              });

              if (hasPortfolio && window.PortfolioPage && typeof window.PortfolioPage.mount === 'function') {
                window.PortfolioPage.mount();
              }
              if (hasAmbiance && window.PortraitAmbiance && typeof window.PortraitAmbiance.init === 'function') {
                window.PortraitAmbiance.init();
              }

              inlineScripts.forEach(function (scriptEl) {
                var type = (scriptEl.getAttribute('type') || '').trim();
                if (type && type !== 'text/javascript' && type !== 'application/javascript') {
                  return;
                }
                if (scriptEl.src) {
                  return;
                }
                var execScript = document.createElement('script');
                execScript.textContent = scriptEl.textContent;
                document.body.appendChild(execScript);
                document.body.removeChild(execScript);
              });

              if (typeof window.bindAnalyticsLinks === 'function') {
                window.bindAnalyticsLinks(document);
              }

              scrollAfterNavigation(targetUrl, pushState);

              if (typeof window.gtag === 'function') {
                window.gtag('event', 'page_view', {
                  page_title: nextDoc.title || '',
                  page_location: window.location.href,
                  page_path: window.location.pathname,
                });
              }
            },
              function (err) {
                suppressAutoMountDepth = Math.max(0, suppressAutoMountDepth - 1);
                window.__siteRouterSuppressAutoMount = suppressAutoMountDepth > 0;
                throw err;
              }
            );
        });
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        window.location.href = targetUrl.href;
      });
  }

  function initRouter() {
    var canSoftNav =
      typeof window.history === 'object' &&
      typeof window.history.pushState === 'function' &&
      typeof window.fetch === 'function' &&
      typeof window.DOMParser === 'function' &&
      window.location &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:');

    if (!canSoftNav) {
      return;
    }

    markInitialHeadResources();

    document.addEventListener('click', function (event) {
      var target = event.target;
      var anchor = target && target.closest ? target.closest('a[href]') : null;
      if (!shouldInterceptClick(event, anchor)) {
        return;
      }
      event.preventDefault();
      navigate(anchor.href, { pushState: true });
    });

    window.addEventListener('popstate', function () {
      var nextKey = normalizePathname(window.location.pathname) + (window.location.search || '');
      if (nextKey === currentRouteKey) {
        return;
      }
      navigate(window.location.href, { pushState: false });
    });
  }

  function syncRouteKey() {
    if (typeof window.location === 'object' && window.location) {
      currentRouteKey = normalizePathname(window.location.pathname) + (window.location.search || '');
    }
    return currentRouteKey;
  }

  window.SiteRouter = {
    navigate: navigate,
    shouldInterceptClick: shouldInterceptClick,
    normalizePathname: normalizePathname,
    syncRouteKey: syncRouteKey,
    init: initRouter,
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      initRouter();
    } else if (typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initRouter);
    }
  }
})();
