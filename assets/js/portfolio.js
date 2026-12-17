/**
 * Shared behaviour for the booking / collaboration landing pages (/dj, /production).
 *
 * Everything is opt-in through data attributes so the HTML stays declarative:
 *   body[data-contact-email]      single place to set the booking / collab email
 *   [data-email-link]             <a> that becomes a mailto: link + shows the email
 *   [data-coming-soon="Label"]    placeholder link/button -> "coming soon" toast
 *   [data-share]                  copies the page URL to clipboard and shows a banner
 *   [data-copy-email]             copies the contact email
 *   [data-copy-target="#id"]      copies the text of another element
 *   form[data-mailto-form]        inquiry form -> pre-filled email (no backend needed)
 *   [data-waveform]               waveform bars (data-peaks or data-seed, data-progress)
 *   [data-audio-player]           lazy-loaded HTML5 audio player + interactive waveform & track list
 *   [data-filter-group]           chip filters for [data-category] items (optional data-filter-empty)
 *   [data-bio-tab] / [data-bio-panel]  short / long bio switcher
 *   [data-year]                   current year
 */
(function () {
  'use strict';

  var toastTimeout;

  var activeAudioState = {
    isPlaying: false,
    audio: null,
    peaks: null,
    analyser: null,
    analyserData: null,
    audioCtx: null,
    analyserSourceAudio: null,
    analyserBlocked: false,
    silentAnalyserFrames: 0,
  };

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
    var isIOS = /iPad|iPhone|iPod/i.test(ua) || (ua.indexOf('Macintosh') !== -1 && typeof document !== 'undefined' && 'ontouchend' in document);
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
    if (!audioEl || activeAudioState.analyserBlocked || !canUseWebAudioAnalyser(url)) {
      return;
    }
    try {
      if (!activeAudioState.audioCtx) {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        activeAudioState.audioCtx = new AudioCtx();
      }
      if (activeAudioState.audioCtx.state === 'suspended' && typeof activeAudioState.audioCtx.resume === 'function') {
        activeAudioState.audioCtx.resume().catch(function () {});
      }
      if (!activeAudioState.analyser) {
        var analyser = activeAudioState.audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.65;
        activeAudioState.analyser = analyser;
        activeAudioState.analyserData = new Uint8Array(analyser.fftSize);
      }
      if (activeAudioState.analyserSourceAudio !== audioEl && typeof activeAudioState.audioCtx.createMediaElementSource === 'function') {
        var source = activeAudioState.audioCtx.createMediaElementSource(audioEl);
        source.connect(activeAudioState.analyser);
        activeAudioState.analyser.connect(activeAudioState.audioCtx.destination);
        activeAudioState.analyserSourceAudio = audioEl;
      }
    } catch (e) {
      activeAudioState.analyserBlocked = true;
    }
  }

  function sampleLiveAudioLevel(timeSec) {
    if (!activeAudioState.isPlaying) {
      return null;
    }
    if (
      activeAudioState.analyser &&
      activeAudioState.analyserData &&
      !activeAudioState.analyserBlocked &&
      activeAudioState.analyserSourceAudio === activeAudioState.audio
    ) {
      activeAudioState.analyser.getByteTimeDomainData(activeAudioState.analyserData);
      var data = activeAudioState.analyserData;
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
        activeAudioState.silentAnalyserFrames = 0;
        var level = Math.min(1, rms * 2.8 + peak * 0.35);
        return Math.max(0.1, Math.min(1, level));
      }
      activeAudioState.silentAnalyserFrames += 1;
      if (activeAudioState.silentAnalyserFrames < 10) {
        return 0.1;
      }
    }

    var audioEl = activeAudioState.audio;
    var peaks = activeAudioState.peaks;
    var ratio = 0.5;
    if (audioEl && isFinite(audioEl.duration) && audioEl.duration > 0) {
      ratio = Math.max(0, Math.min(1, (audioEl.currentTime || 0) / audioEl.duration));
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

  function track(eventName, params) {
    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent(eventName, params || {});
    }
  }

  function getContactEmail() {
    return document.body.getAttribute('data-contact-email') || '';
  }

  /* ---------- Toast ---------- */

  function showToast(message) {
    var toast = document.getElementById('coming-soon-banner');
    var text = document.getElementById('coming-soon-text');
    if (!toast || !text) {
      return;
    }
    text.textContent = message;
    toast.classList.add('visible');
    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }
    toastTimeout = setTimeout(hideToast, 3800);
  }

  function hideToast() {
    var toast = document.getElementById('coming-soon-banner');
    if (toast) {
      toast.classList.remove('visible');
    }
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
  }

  window.showToast = showToast;
  window.hideComingSoon = hideToast;
  window.showComingSoon = function (event, label) {
    if (event) {
      event.preventDefault();
    }
    showToast(label + ': coming soon!');
  };

  /* ---------- Clipboard ---------- */

  function fallbackCopyText(value) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '0';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      if (typeof area.setSelectionRange === 'function') {
        area.setSelectionRange(0, value.length);
      }
      try {
        var copied = document.execCommand('copy');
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
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      return navigator.clipboard.writeText(value).catch(function () {
        return fallbackCopyText(value);
      });
    }
    return fallbackCopyText(value);
  }

  function flashCopied(button, message) {
    if (!button) {
      return;
    }
    var original = button.getAttribute('data-original-label') || button.innerHTML;
    button.setAttribute('data-original-label', original);
    button.classList.add('copied');
    button.innerHTML = '<i class="fa fa-check" aria-hidden="true"></i> Copied';
    setTimeout(function () {
      button.classList.remove('copied');
      button.innerHTML = original;
    }, 1600);
    if (message) {
      showToast(message);
    }
  }

  /* ---------- Init helpers ---------- */

  function initEmailLinks() {
    var email = getContactEmail();
    if (!email) {
      return;
    }
    document.querySelectorAll('[data-email-link]').forEach(function (el) {
      var subject = el.getAttribute('data-email-subject') || '';
      el.setAttribute(
        'href',
        'mailto:' + email + (subject ? '?subject=' + encodeURIComponent(subject) : '')
      );
      if (el.hasAttribute('data-email-show')) {
        el.textContent = email;
      }
    });
  }

  function initComingSoon() {
    document.querySelectorAll('[data-coming-soon]').forEach(function (el) {
      el.addEventListener('click', function (event) {
        event.preventDefault();
        showToast(el.getAttribute('data-coming-soon') + ': coming soon!');
      });
    });
  }

  function initShare() {
    document.querySelectorAll('[data-share]').forEach(function (el) {
      el.addEventListener('click', function (event) {
        event.preventDefault();
        var url = window.location.href.split('#')[0];
        track('portfolio_share', { event_category: 'share', event_label: document.title });
        copyText(url).then(
          function () {
            showToast('Page URL copied to clipboard.');
          },
          function () {
            showToast('Copy this link: ' + url);
          }
        );
      });
    });
  }

  function initCopy() {
    document.querySelectorAll('[data-copy-email]').forEach(function (button) {
      button.addEventListener('click', function () {
        copyText(getContactEmail()).then(function () {
          flashCopied(button, 'Email copied to clipboard.');
          track('contact_copy', { event_category: 'contact', event_label: 'email' });
        });
      });
    });

    document.querySelectorAll('[data-copy-target]').forEach(function (button) {
      button.addEventListener('click', function () {
        var selector = button.getAttribute('data-copy-target');
        var target = selector === 'active-bio'
          ? document.querySelector('[data-bio-panel]:not([hidden])')
          : document.querySelector(selector);
        if (!target) {
          return;
        }
        var text = target.innerText.replace(/\n{3,}/g, '\n\n').trim();
        copyText(text).then(function () {
          flashCopied(button, 'Copied! Ready to paste into your flyer or listing.');
          track('press_copy', { event_category: 'press', event_label: selector });
        });
      });
    });
  }

  function initBioTabs() {
    var tabs = document.querySelectorAll('[data-bio-tab]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-bio-tab');
        tabs.forEach(function (t) {
          t.setAttribute('aria-pressed', String(t === tab));
        });
        document.querySelectorAll('[data-bio-panel]').forEach(function (panel) {
          panel.hidden = panel.getAttribute('data-bio-panel') !== key;
        });
      });
    });
  }

  function initForms() {
    document.querySelectorAll('form[data-mailto-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (typeof form.reportValidity === 'function' && !form.reportValidity()) {
          return;
        }

        var values = {};
        var lines = [];
        Array.prototype.forEach.call(form.elements, function (field) {
          if (!field.name || field.type === 'submit' || field.type === 'button') {
            return;
          }
          var value = (field.value || '').trim();
          values[field.name] = value;
          if (!value || field.name === 'message') {
            return;
          }
          var label = form.querySelector('label[for="' + field.id + '"]');
          var labelText = label ? label.childNodes[0].textContent.trim() : field.name;
          lines.push(labelText + ': ' + value);
        });

        var subjectTemplate = form.getAttribute('data-subject') || 'Inquiry from {name}';
        var subject = subjectTemplate.replace(/\{(\w+)\}/g, function (_, key) {
          return values[key] || '';
        }).replace(/\s+/g, ' ').replace(/\s[\u2014-]\s*$/, '').trim();

        var body =
          (values.message ? values.message + '\n\n' : '') +
          '\u2014\u2014\u2014\n' +
          lines.join('\n') +
          '\n\nSent from ' + window.location.href.split('#')[0];

        var email = getContactEmail();
        track(form.getAttribute('data-analytics-event') || 'inquiry_submit', {
          event_category: form.getAttribute('data-analytics-category') || 'contact',
          event_label: values.event_type || values.project_type || 'inquiry',
        });

        window.location.href =
          'mailto:' + email +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);

        showToast('Opening your email app with everything pre-filled\u2026');
      });
    });
  }

  function seededRandom(seed) {
    var value = seed % 2147483647;
    if (value <= 0) {
      value += 2147483646;
    }
    return function () {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  function parsePeaks(rawPeaks) {
    if (!rawPeaks) {
      return null;
    }
    var values = rawPeaks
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
    // Normalize 0..1 values or >1 percentages into 0..1.
    var scale = max > 1 ? (max > 100 ? max : 100) : 1;
    return values.map(function (val) {
      return Math.max(0.12, Math.min(1, val / scale));
    });
  }

  function getWaveformWidth(wave) {
    if (!wave) {
      return 0;
    }
    if (typeof wave.getBoundingClientRect === 'function') {
      var rect = wave.getBoundingClientRect();
      if (rect && rect.width > 0) {
        return rect.width;
      }
    }
    return wave.clientWidth || 0;
  }

  function getWaveformBarCount(wave, requestedBars) {
    var waveWidth = getWaveformWidth(wave);
    if (!waveWidth || waveWidth <= 0) {
      return requestedBars;
    }
    var gap = 2;
    if (typeof window.getComputedStyle === 'function') {
      var style = window.getComputedStyle(wave);
      if (style) {
        var parsedGap = parseFloat(style.columnGap || style.gap);
        if (isFinite(parsedGap) && parsedGap >= 0) {
          gap = parsedGap;
        }
      }
    }
    var minBarWidth = 2;
    var maxBars = Math.max(1, Math.floor((waveWidth + gap) / (minBarWidth + gap)));
    return Math.min(requestedBars, maxBars);
  }

  function resamplePeaks(values, targetCount) {
    if (!values || !values.length || targetCount >= values.length) {
      return values;
    }
    var resampled = [];
    for (var i = 0; i < targetCount; i++) {
      var start = Math.floor((i * values.length) / targetCount);
      var end = Math.max(start + 1, Math.floor(((i + 1) * values.length) / targetCount));
      var peak = 0;
      for (var j = start; j < end && j < values.length; j++) {
        if (values[j] > peak) {
          peak = values[j];
        }
      }
      resampled.push(peak);
    }
    return resampled;
  }

  function renderWaveform(wave) {
    if (!wave) {
      return;
    }
    var peaks = parsePeaks(wave.getAttribute('data-peaks'));
    var requestedBars = peaks ? peaks.length : parseInt(wave.getAttribute('data-bars') || '72', 10);
    var progress = parseFloat(wave.getAttribute('data-progress') || '0');
    var rand = seededRandom(parseInt(wave.getAttribute('data-seed') || '7', 10));
    var values = [];
    if (peaks) {
      values = peaks;
    } else {
      for (var i = 0; i < requestedBars; i++) {
        var envelope = 0.45 + 0.55 * Math.sin((i / requestedBars) * Math.PI);
        values.push(Math.max(0.12, envelope * (0.35 + rand() * 0.65)));
      }
    }
    var targetBars = getWaveformBarCount(wave, requestedBars);
    var barHeights = resamplePeaks(values, targetBars);
    var fragment = document.createDocumentFragment();
    wave.textContent = '';
    for (var k = 0; k < barHeights.length; k++) {
      var bar = document.createElement('span');
      bar.style.height = Math.round(barHeights[k] * 100) + '%';
      if (progress > 0 && k / barHeights.length < progress) {
        if (bar.classList) {
          bar.classList.add('played');
        } else {
          bar.className = 'played';
        }
      }
      fragment.appendChild(bar);
    }
    wave.appendChild(fragment);
    wave._renderedBarCount = barHeights.length;
  }

  function setWaveformProgress(wave, ratio) {
    if (!wave) {
      return;
    }
    var clamped = Math.max(0, Math.min(1, isFinite(ratio) ? ratio : 0));
    wave.setAttribute('data-progress', String(clamped));
    if (wave.getAttribute('role') === 'slider') {
      wave.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    }
    var bars = wave.querySelectorAll ? wave.querySelectorAll('span') : [];
    var total = bars.length;
    for (var i = 0; i < total; i++) {
      var isPlayed = clamped > 0 && i / total < clamped;
      if (bars[i].classList) {
        bars[i].classList.toggle('played', isPlayed);
      } else {
        bars[i].className = isPlayed ? 'played' : '';
      }
    }
  }

  function initWaveforms() {
    var waves = document.querySelectorAll('[data-waveform]');
    waves.forEach(function (wave) {
      renderWaveform(wave);
    });

    function syncWaveformSize(wave) {
      if (!wave) {
        return;
      }
      var peaks = parsePeaks(wave.getAttribute('data-peaks'));
      var requestedBars = peaks ? peaks.length : parseInt(wave.getAttribute('data-bars') || '72', 10);
      var nextBars = getWaveformBarCount(wave, requestedBars);
      if (nextBars !== wave._renderedBarCount) {
        renderWaveform(wave);
      }
    }

    if (typeof window.ResizeObserver === 'function') {
      var observer = new window.ResizeObserver(function (entries) {
        entries.forEach(function (entry) {
          syncWaveformSize(entry.target);
        });
      });
      waves.forEach(function (wave) {
        observer.observe(wave);
      });
    } else if (typeof window.addEventListener === 'function') {
      var resizeTimer = null;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          waves.forEach(syncWaveformSize);
        }, 100);
      });
    }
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

  function resolveAudioUrl(base, file, src) {
    var trimmedSrc = (src || '').trim();
    if (trimmedSrc) {
      return trimmedSrc;
    }
    var trimmedFile = (file || '').trim();
    if (!trimmedFile) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmedFile) || trimmedFile.charAt(0) === '/' || trimmedFile.charAt(0) === '.') {
      return trimmedFile;
    }
    var normalizedBase = (base || '').trim();
    if (normalizedBase && normalizedBase.slice(-1) !== '/') {
      normalizedBase += '/';
    }
    var encodedFile = trimmedFile
      .split('/')
      .map(function (segment) {
        try {
          return encodeURIComponent(decodeURIComponent(segment));
        } catch (e) {
          return encodeURIComponent(segment);
        }
      })
      .join('/');
    return normalizedBase + encodedFile;
  }

  function setButtonIcon(button, iconClass) {
    if (!button) {
      return;
    }
    var icon = button.querySelector('i');
    if (icon) {
      icon.className = 'fa ' + iconClass;
    }
  }

  function initAudioPlayers() {
    var players = document.querySelectorAll('[data-audio-player]');
    if (!players || !players.length) {
      return;
    }

    players.forEach(function (player) {
      var audioBase = player.getAttribute('data-audio-base') || '';
      var playBtn = player.querySelector('[data-play-toggle]');
      var wave = player.querySelector('[data-waveform]');
      var coverEl = player.querySelector('[data-player-cover]');
      var kickerEl = player.querySelector('[data-player-kicker]');
      var titleEl = player.querySelector('[data-player-title]');
      var metaEl = player.querySelector('[data-player-meta]');
      var timeEl = player.querySelector('[data-player-time]');
      var spotifyEl = player.querySelector('[data-player-spotify]');
      var trackListSelector = player.getAttribute('data-track-list');
      var trackList = trackListSelector ? document.querySelector(trackListSelector) : null;
      var rowButtons = trackList ? trackList.querySelectorAll('[data-release-play]') : [];
      var modeButtons = player.querySelectorAll
        ? Array.prototype.slice.call(player.querySelectorAll('[data-playback-mode]'))
        : [];
      var playbackMode = 'off';
      modeButtons.forEach(function (btn) {
        var mode = btn.getAttribute('data-playback-mode');
        if (btn.getAttribute('aria-pressed') === 'true' && (mode === 'loop' || mode === 'continue')) {
          playbackMode = mode;
        }
      });

      var audio = null;
      var loadedUrl = '';
      var currentUrl = resolveAudioUrl(
        audioBase,
        player.getAttribute('data-audio-file'),
        player.getAttribute('data-audio-src')
      );
      var currentTitle = player.getAttribute('data-track-title') || (titleEl ? titleEl.textContent.trim() : 'Track');
      var currentDurationLabel = player.getAttribute('data-track-duration') || '0:00';
      var activeRow = trackList ? trackList.querySelector('.release.is-active') : null;
      var initialActiveRow = activeRow;
      var initialKicker = kickerEl ? kickerEl.textContent.trim() : 'Featured Track';
      var isLoading = false;
      var pendingSeekRatio = null;
      var pendingResumeTime = null;
      var retriedExpiredUrl = false;
      var originalDocTitle = document.title;
      var didSetDocTitle = false;
      var analyticsCategory = player.getAttribute('data-analytics-category') || 'production';
      var playEventName = player.getAttribute('data-analytics-event') || 'production_audio_play';
      var audioEventPrefix = /_play$/.test(playEventName)
        ? playEventName.replace(/_play$/, '')
        : analyticsCategory + '_audio';
      var playerAlbum = analyticsCategory === 'raas' ? 'ROVA Raas' : 'ROVA Production';
      var mediaHandlersRegistered = false;
      var hasStartedTrack = false;
      var loopCount = 0;

      function getCurrentTrackFile() {
        if (activeRow && activeRow.getAttribute) {
          return activeRow.getAttribute('data-audio-file') || activeRow.getAttribute('data-audio-src') || '';
        }
        return player.getAttribute('data-audio-file') || player.getAttribute('data-audio-src') || '';
      }

      function getCurrentTrackPosition() {
        var rows = getVisiblePlayableRows();
        var idx = activeRow ? rows.indexOf(activeRow) : -1;
        return idx !== -1 ? idx + 1 : null;
      }

      function getTrackAnalyticsParams(extra) {
        var params = {
          event_category: analyticsCategory,
          event_label: currentTitle,
          track_title: currentTitle,
          track_file: getCurrentTrackFile(),
          track_category: activeRow && activeRow.getAttribute ? (activeRow.getAttribute('data-category') || '') : '',
          track_subcategory: activeRow && activeRow.getAttribute ? (activeRow.getAttribute('data-subcategory') || '') : '',
          track_duration: currentDurationLabel,
          playback_mode: playbackMode,
          is_featured: Boolean(initialActiveRow && activeRow === initialActiveRow),
        };
        var pos = getCurrentTrackPosition();
        if (pos !== null) {
          params.track_position = pos;
        }
        if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
          var durSec = Math.round(audio.duration);
          var posSec = Math.max(0, Math.min(durSec, Math.round(audio.currentTime || 0)));
          params.duration_seconds = durSec;
          params.position_seconds = posSec;
          params.percent_played = Math.max(0, Math.min(100, Math.round(((audio.currentTime || 0) / audio.duration) * 100)));
        }
        if (extra) {
          Object.assign(params, extra);
        }
        return params;
      }

      function trackAudioError(errorType, extra) {
        track(
          audioEventPrefix + '_error',
          getTrackAnalyticsParams(Object.assign({ error_type: errorType }, extra || {}))
        );
      }

      function pauseWithTracking(source) {
        if (!audio || audio.paused) {
          return;
        }
        track(
          audioEventPrefix + '_pause',
          getTrackAnalyticsParams({
            pause_source: source || 'main_player',
            loop_count: loopCount,
          })
        );
        audio.pause();
      }

      function resolveMediaArtworkUrl() {
        var coverImg = coverEl && coverEl.querySelector ? coverEl.querySelector('img') : null;
        var rawSrc = (coverImg && coverImg.getAttribute && coverImg.getAttribute('src')) || '../assets/img/media-artwork.png';
        if (!rawSrc) {
          return '';
        }
        try {
          if (typeof URL === 'function' && window.location && window.location.href) {
            return new URL(rawSrc, window.location.href).href;
          }
        } catch (e) {
          return rawSrc;
        }
        return rawSrc;
      }

      function updateMediaSessionMetadata() {
        if (typeof navigator === 'undefined' || !navigator.mediaSession || typeof window.MediaMetadata !== 'function') {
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
            title: currentTitle,
            artist: 'ROVA',
            album: playerAlbum,
            artwork: artwork,
          });
        } catch (e) {}
      }

      function updateMediaSessionPosition() {
        if (typeof navigator === 'undefined' || !navigator.mediaSession || typeof navigator.mediaSession.setPositionState !== 'function') {
          return;
        }
        if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
          try {
            navigator.mediaSession.setPositionState({
              duration: audio.duration,
              playbackRate: audio.playbackRate || 1,
              position: Math.max(0, Math.min(audio.duration, audio.currentTime || 0)),
            });
          } catch (e) {}
        }
      }

      function getVisiblePlayableRows() {
        if (!trackList || !trackList.querySelectorAll) {
          return [];
        }
        return Array.prototype.slice
          .call(trackList.querySelectorAll('.release[data-audio-file], .release[data-audio-src]'))
          .filter(function (row) {
            return !row.hidden;
          });
      }

      function stepTrack(delta, source) {
        var rows = getVisiblePlayableRows();
        if (!rows.length) {
          return false;
        }
        var currentIndex = rows.indexOf(activeRow);
        if (rows.length === 1 && currentIndex === 0) {
          return false;
        }
        var nextIndex = currentIndex === -1
          ? (delta >= 0 ? 0 : rows.length - 1)
          : (currentIndex + delta + rows.length) % rows.length;
        loadTrackFromRow(rows[nextIndex], true, source);
        return true;
      }

      function syncPlaybackMode() {
        modeButtons.forEach(function (btn) {
          var isSelected = btn.getAttribute('data-playback-mode') === playbackMode;
          btn.setAttribute('aria-pressed', String(isSelected));
          if (btn.classList) {
            btn.classList.toggle('is-active', isSelected);
          }
        });
        if (audio) {
          // Keep native audio.loop disabled so track end fires 'ended' and loop replays are tracked.
          audio.loop = false;
        }
      }

      function registerMediaSessionHandlers() {
        if (mediaHandlersRegistered) {
          return;
        }
        if (typeof navigator === 'undefined' || !navigator.mediaSession || typeof navigator.mediaSession.setActionHandler !== 'function') {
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
          if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
            var fromSeconds = Math.round(audio.currentTime || 0);
            var offset = (details && details.seekOffset) || 10;
            var nextTime = Math.max(0, audio.currentTime - offset);
            audio.currentTime = nextTime;
            setWaveformProgress(wave, nextTime / audio.duration);
            updateTimeDisplay(nextTime, audio.duration);
            updateMediaSessionPosition();
            track(
              audioEventPrefix + '_seek',
              getTrackAnalyticsParams({
                seek_source: 'media_session_seekbackward',
                from_seconds: fromSeconds,
                to_seconds: Math.round(nextTime),
              })
            );
          }
        });
        bindHandler('seekforward', function (details) {
          if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
            var fromSeconds = Math.round(audio.currentTime || 0);
            var offset = (details && details.seekOffset) || 10;
            var nextTime = Math.min(audio.duration, audio.currentTime + offset);
            audio.currentTime = nextTime;
            setWaveformProgress(wave, nextTime / audio.duration);
            updateTimeDisplay(nextTime, audio.duration);
            updateMediaSessionPosition();
            track(
              audioEventPrefix + '_seek',
              getTrackAnalyticsParams({
                seek_source: 'media_session_seekforward',
                from_seconds: fromSeconds,
                to_seconds: Math.round(nextTime),
              })
            );
          }
        });
        bindHandler('seekto', function (details) {
          if (details && typeof details.seekTime === 'number' && audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
            var fromSeconds = Math.round(audio.currentTime || 0);
            var nextTime = Math.max(0, Math.min(audio.duration, details.seekTime));
            audio.currentTime = nextTime;
            setWaveformProgress(wave, nextTime / audio.duration);
            updateTimeDisplay(nextTime, audio.duration);
            updateMediaSessionPosition();
            track(
              audioEventPrefix + '_seek',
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

      function updateTimeDisplay(currentSec, durationSec) {
        if (!timeEl) {
          return;
        }
        var totalLabel = isFinite(durationSec) && durationSec > 0 ? formatTime(durationSec) : currentDurationLabel;
        timeEl.textContent = totalLabel
          ? formatTime(currentSec || 0) + ' / ' + totalLabel
          : formatTime(currentSec || 0);
      }

      function syncPlayState() {
        var isPlaying = Boolean(audio && !audio.paused && !audio.ended && loadedUrl === currentUrl);
        if (isPlaying) {
          activeAudioState.isPlaying = true;
          activeAudioState.audio = audio;
          activeAudioState.peaks = parsePeaks(wave ? wave.getAttribute('data-peaks') : '');
          document.title = '\u25B6 ' + currentTitle + ' | ROVA';
          didSetDocTitle = true;
          if (typeof navigator !== 'undefined' && navigator.mediaSession) {
            navigator.mediaSession.playbackState = 'playing';
          }
          updateMediaSessionMetadata();
          updateMediaSessionPosition();
        } else {
          if (activeAudioState.audio === audio) {
            activeAudioState.isPlaying = false;
          }
          if (didSetDocTitle) {
            document.title = originalDocTitle;
            didSetDocTitle = false;
          }
          if (typeof navigator !== 'undefined' && navigator.mediaSession && audio) {
            navigator.mediaSession.playbackState = loadedUrl === currentUrl ? 'paused' : 'none';
          }
        }
        if (playBtn) {
          if (playBtn.classList) {
            playBtn.classList.toggle('is-playing', isPlaying);
            playBtn.classList.toggle('is-loading', isLoading);
          }
          playBtn.setAttribute('aria-pressed', String(isPlaying));
          playBtn.setAttribute('aria-label', (isPlaying ? 'Pause ' : 'Play ') + currentTitle);
          setButtonIcon(playBtn, isLoading ? 'fa-spinner fa-spin' : (isPlaying ? 'fa-pause' : 'fa-play'));
        }

        rowButtons.forEach(function (btn) {
          var row = btn.closest ? btn.closest('.release') : null;
          var isRowActive = Boolean(row && row === activeRow);
          var isRowPlaying = isRowActive && isPlaying;
          var isRowLoading = isRowActive && isLoading;
          var rowTitleEl = row ? row.querySelector('.release-title') : null;
          var rowTitle = rowTitleEl ? rowTitleEl.textContent.trim() : 'track';

          if (btn.classList) {
            btn.classList.toggle('is-playing', isRowPlaying);
            btn.classList.toggle('is-loading', isRowLoading);
          }
          btn.setAttribute('aria-pressed', String(isRowPlaying));
          btn.setAttribute('aria-label', (isRowPlaying ? 'Pause ' : 'Play ') + rowTitle);
          setButtonIcon(btn, isRowLoading ? 'fa-spinner fa-spin' : (isRowPlaying ? 'fa-pause' : 'fa-play'));
        });
      }

      function ensureAudio() {
        if (audio) {
          return audio;
        }
        if (typeof window.Audio !== 'function') {
          showToast('Audio playback is not supported in this browser.');
          return null;
        }
        audio = new window.Audio();
        audio.preload = 'none';
        audio.loop = false;

        audio.addEventListener('loadstart', function () {
          isLoading = true;
          syncPlayState();
        });
        audio.addEventListener('waiting', function () {
          isLoading = true;
          syncPlayState();
        });
        audio.addEventListener('canplay', function () {
          isLoading = false;
          syncPlayState();
        });
        audio.addEventListener('playing', function () {
          isLoading = false;
          syncPlayState();
        });
        audio.addEventListener('pause', function () {
          isLoading = false;
          syncPlayState();
        });
        audio.addEventListener('loadedmetadata', function () {
          if (pendingResumeTime !== null && isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = Math.min(pendingResumeTime, audio.duration);
            pendingResumeTime = null;
          } else if (pendingSeekRatio !== null && isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = pendingSeekRatio * audio.duration;
            pendingSeekRatio = null;
          }
          if (isFinite(audio.duration) && audio.duration > 0) {
            currentDurationLabel = formatTime(audio.duration);
          }
          updateTimeDisplay(audio.currentTime || 0, audio.duration);
          updateMediaSessionMetadata();
          updateMediaSessionPosition();
        });
        audio.addEventListener('timeupdate', function () {
          if (isFinite(audio.duration) && audio.duration > 0) {
            setWaveformProgress(wave, audio.currentTime / audio.duration);
            updateTimeDisplay(audio.currentTime, audio.duration);
          }
        });
        audio.addEventListener('ended', function () {
          isLoading = false;
          var completeExtra = { loop_count: loopCount, percent_played: 100 };
          if (isFinite(audio.duration) && audio.duration > 0) {
            completeExtra.position_seconds = Math.round(audio.duration);
          }
          track(audioEventPrefix + '_complete', getTrackAnalyticsParams(completeExtra));

          if (playbackMode === 'loop') {
            loopCount += 1;
            audio.currentTime = 0;
            setWaveformProgress(wave, 0);
            updateTimeDisplay(0, audio.duration);
            hasStartedTrack = true;
            track(
              playEventName,
              getTrackAnalyticsParams({
                play_source: 'loop_auto',
                loop_count: loopCount,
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
                trackAudioError('play_rejected', {
                  error_name: (err && err.name) || 'Error',
                });
                syncPlayState();
              });
            }
            syncPlayState();
            return;
          }
          if (playbackMode === 'continue' && stepTrack(1, 'continue_auto')) {
            return;
          }
          hasStartedTrack = false;
          loopCount = 0;
          setWaveformProgress(wave, 0);
          updateTimeDisplay(0, audio.duration);
          syncPlayState();
        });
        audio.addEventListener('error', function () {
          // Retry once if playback errors mid-track (e.g. a transient network hiccup or expired remote URL).
          if (!retriedExpiredUrl && audio.currentTime > 0 && currentUrl) {
            retriedExpiredUrl = true;
            pendingResumeTime = audio.currentTime;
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
          loadedUrl = '';
          pendingSeekRatio = null;
          pendingResumeTime = null;
          hasStartedTrack = false;
          loopCount = 0;
          isLoading = false;
          syncPlayState();
          var hasSpotifyLink = Boolean(spotifyEl && !spotifyEl.hidden && spotifyEl.getAttribute('href') && spotifyEl.getAttribute('href') !== '#');
          showToast(
            hasSpotifyLink
              ? 'Audio preview unavailable right now; listen on Spotify or check back soon.'
              : 'Audio preview unavailable right now; check back soon.'
          );
        });

        return audio;
      }

      function togglePlay(source, extraParams) {
        if (!currentUrl) {
          showToast('Audio preview coming soon!');
          return;
        }
        var instance = ensureAudio();
        if (!instance) {
          return;
        }
        var isNewLoad = loadedUrl !== currentUrl;
        if (isNewLoad) {
          loadedUrl = currentUrl;
          retriedExpiredUrl = false;
          isLoading = true;
          instance.src = currentUrl;
          syncPlayState();
        }
        instance.loop = false;
        if (instance.paused || instance.ended) {
          var isResume = hasStartedTrack && !instance.ended && !isNewLoad;
          if (!isResume && isNewLoad) {
            loopCount = 0;
          }
          hasStartedTrack = true;
          track(
            isResume ? audioEventPrefix + '_resume' : playEventName,
            getTrackAnalyticsParams(
              Object.assign(
                {
                  play_source: source || 'main_player',
                  loop_count: loopCount,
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
              trackAudioError('play_rejected', {
                error_name: (err && err.name) || 'Error',
              });
              isLoading = false;
              syncPlayState();
            });
          }
        } else {
          pauseWithTracking(source || 'main_player');
        }
      }

      function loadTrackFromRow(row, autoPlay, source) {
        if (!row) {
          return;
        }
        var nextUrl = resolveAudioUrl(
          audioBase,
          row.getAttribute('data-audio-file'),
          row.getAttribute('data-audio-src')
        );
        if (!nextUrl) {
          showToast('Audio preview coming soon!');
          return;
        }

        if (trackList) {
          trackList.querySelectorAll('.release.is-active').forEach(function (item) {
            item.classList.remove('is-active');
          });
        }
        row.classList.add('is-active');
        activeRow = row;

        var rowTitleEl = row.querySelector('.release-title');
        var rowMetaEl = row.querySelector('.release-meta');
        var rowCoverImg = row.querySelector('.cover img');
        var rowCover = row.querySelector('.cover');
        var rowSpotify = row.querySelector('.release-links a[href^="http"]');

        currentUrl = nextUrl;
        currentTitle = rowTitleEl ? rowTitleEl.textContent.trim() : 'Track';
        currentDurationLabel = row.getAttribute('data-track-duration') || '';
        pendingSeekRatio = null;
        pendingResumeTime = null;
        retriedExpiredUrl = false;
        hasStartedTrack = false;
        loopCount = 0;

        if (kickerEl) {
          kickerEl.textContent =
            row.getAttribute('data-track-kicker') ||
            (initialActiveRow && row === initialActiveRow ? initialKicker : 'Now playing');
        }
        if (titleEl) {
          titleEl.textContent = currentTitle;
        }
        if (metaEl && rowMetaEl) {
          metaEl.textContent = rowMetaEl.textContent.trim();
        }
        if (coverEl) {
          coverEl.textContent = '';
          if (rowCoverImg) {
            coverEl.classList.add('has-art');
            var img = document.createElement('img');
            img.src = rowCoverImg.getAttribute('src') || '';
            img.alt = rowCoverImg.getAttribute('alt') || currentTitle + ' cover art';
            coverEl.appendChild(img);
          } else {
            coverEl.classList.remove('has-art');
            coverEl.textContent = rowCover ? rowCover.textContent.trim() : 'ROVA';
          }
        }
        if (spotifyEl) {
          if (rowSpotify) {
            spotifyEl.hidden = false;
            spotifyEl.setAttribute('href', rowSpotify.getAttribute('href') || '#');
            spotifyEl.setAttribute('data-analytics-label', 'Featured ' + currentTitle + ' Spotify');
          } else {
            spotifyEl.hidden = true;
          }
        }
        if (wave) {
          var peaks = row.getAttribute('data-peaks');
          var seed = row.getAttribute('data-seed') || '42';
          if (peaks) {
            wave.setAttribute('data-peaks', peaks);
          } else {
            wave.removeAttribute('data-peaks');
          }
          wave.setAttribute('data-seed', seed);
          wave.setAttribute('data-progress', '0');
          renderWaveform(wave);
          setWaveformProgress(wave, 0);
        }
        updateTimeDisplay(0, NaN);

        if (audio && !audio.paused) {
          audio.pause();
        }
        loadedUrl = '';
        isLoading = false;
        syncPlayState();

        if (autoPlay) {
          togglePlay(source || 'track_list_row');
        }
      }

      function seekToRatio(ratio, source) {
        var clamped = Math.max(0, Math.min(1, ratio));
        setWaveformProgress(wave, clamped);
        if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
          var fromSeconds = Math.round(audio.currentTime || 0);
          audio.currentTime = clamped * audio.duration;
          updateTimeDisplay(audio.currentTime, audio.duration);
          updateMediaSessionPosition();
          track(
            audioEventPrefix + '_seek',
            getTrackAnalyticsParams({
              seek_source: source || 'waveform_click',
              from_seconds: fromSeconds,
              to_seconds: Math.round(audio.currentTime),
            })
          );
        } else {
          pendingSeekRatio = clamped;
          togglePlay('waveform_seek', { seek_percent: Math.round(clamped * 100) });
        }
      }

      if (playBtn) {
        playBtn.addEventListener('click', function () {
          togglePlay('main_player');
        });
      }

      if (wave) {
        wave.addEventListener('click', function (event) {
          var rect = wave.getBoundingClientRect ? wave.getBoundingClientRect() : null;
          if (!rect || !rect.width) {
            return;
          }
          var ratio = (event.clientX - rect.left) / rect.width;
          seekToRatio(ratio, 'waveform_click');
        });
        wave.addEventListener('keydown', function (event) {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            togglePlay('waveform_keyboard');
          } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
              event.preventDefault();
              var fromSeconds = Math.round(audio.currentTime || 0);
              var delta = event.key === 'ArrowRight' ? 5 : -5;
              var nextTime = Math.max(0, Math.min(audio.duration, audio.currentTime + delta));
              audio.currentTime = nextTime;
              setWaveformProgress(wave, nextTime / audio.duration);
              updateTimeDisplay(nextTime, audio.duration);
              updateMediaSessionPosition();
              track(
                audioEventPrefix + '_seek',
                getTrackAnalyticsParams({
                  seek_source: 'waveform_keyboard',
                  from_seconds: fromSeconds,
                  to_seconds: Math.round(nextTime),
                })
              );
            }
          } else if (event.key === 'Home' || event.key === 'End') {
            if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
              event.preventDefault();
              var homeEndFrom = Math.round(audio.currentTime || 0);
              var targetTime = event.key === 'End' ? audio.duration : 0;
              audio.currentTime = targetTime;
              setWaveformProgress(wave, targetTime / audio.duration);
              updateTimeDisplay(targetTime, audio.duration);
              updateMediaSessionPosition();
              track(
                audioEventPrefix + '_seek',
                getTrackAnalyticsParams({
                  seek_source: 'waveform_keyboard',
                  from_seconds: homeEndFrom,
                  to_seconds: Math.round(targetTime),
                })
              );
            }
          }
        });
      }

      rowButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          var row = button.closest ? button.closest('.release') : null;
          if (!row) {
            return;
          }
          if (row === activeRow) {
            togglePlay('track_list_row');
          } else {
            loadTrackFromRow(row, true, 'track_list_row');
          }
        });
      });

      modeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          var mode = button.getAttribute('data-playback-mode');
          if (mode !== 'loop' && mode !== 'continue') {
            return;
          }
          var previousMode = playbackMode;
          playbackMode = playbackMode === mode ? 'off' : mode;
          syncPlaybackMode();
          track(
            audioEventPrefix + '_mode_change',
            getTrackAnalyticsParams({
              event_label: playbackMode,
              previous_mode: previousMode,
              playback_mode: playbackMode,
              button_clicked: mode,
            })
          );
        });
      });

      syncPlaybackMode();
      syncPlayState();
    });
  }

  function bindReleaseScrollWrap(scrollWrap, explicitListEl) {
    if (!scrollWrap) {
      return function () {};
    }
    var listEl = explicitListEl || (scrollWrap.querySelector ? scrollWrap.querySelector('.release-list') : null);
    var cueEl = scrollWrap.querySelector ? scrollWrap.querySelector('[data-release-scroll-cue]') : null;
    var moreBtn = scrollWrap.querySelector ? scrollWrap.querySelector('[data-release-scroll-more]') : null;

    function sync() {
      var isScrollable = Boolean(listEl && listEl.classList && listEl.classList.contains('is-scrollable'));
      var isAtEnd = false;
      if (isScrollable && listEl.clientHeight > 0) {
        isAtEnd = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 8;
      }
      if (scrollWrap.classList) {
        scrollWrap.classList.toggle('is-scrollable', isScrollable);
        scrollWrap.classList.toggle('is-at-end', !isScrollable || isAtEnd);
      }
      if (cueEl) {
        cueEl.hidden = !isScrollable || isAtEnd;
      }
    }

    if (!scrollWrap._scrollWrapBound) {
      scrollWrap._scrollWrapBound = true;
      scrollWrap._syncScrollCue = sync;
      if (listEl && typeof listEl.addEventListener === 'function') {
        listEl.addEventListener('scroll', sync, { passive: true });
      }
      if (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', sync, { passive: true });
      }
      if (moreBtn && typeof moreBtn.addEventListener === 'function') {
        moreBtn.addEventListener('click', function () {
          if (!listEl) return;
          var step = Math.max(180, Math.round((listEl.clientHeight || 360) * 0.78));
          if (typeof listEl.scrollBy === 'function') {
            listEl.scrollBy({ top: step, behavior: 'smooth' });
          } else {
            listEl.scrollTop = (listEl.scrollTop || 0) + step;
            sync();
          }
        });
      }
    }

    return scrollWrap._syncScrollCue || sync;
  }

  function initFilters() {
    document.querySelectorAll('[data-filter-group]').forEach(function (group) {
      var targetSelector = group.getAttribute('data-filter-group');
      var targetEl = targetSelector ? document.querySelector(targetSelector) : null;
      var scrollWrap = null;
      if (targetEl) {
        if (typeof targetEl.closest === 'function') {
          scrollWrap = targetEl.closest('[data-release-scroll-wrap]');
        } else if (targetEl.parentElement && targetEl.parentElement.hasAttribute && targetEl.parentElement.hasAttribute('data-release-scroll-wrap')) {
          scrollWrap = targetEl.parentElement;
        }
      }
      var syncScrollCue = scrollWrap ? bindReleaseScrollWrap(scrollWrap, targetEl) : function () {};
      var emptySelector = group.getAttribute('data-filter-empty');
      var emptyEl = emptySelector ? document.querySelector(emptySelector) : null;
      var emptyTitleEl = emptyEl ? emptyEl.querySelector('[data-empty-title]') : null;
      var buttons = group.querySelectorAll('[data-filter]');
      var subGroups = Array.prototype.slice.call(
        document.querySelectorAll('[data-subfilter-group]')
      ).filter(function (subGroup) {
        return subGroup.getAttribute('data-subfilter-group') === targetSelector;
      });
      var activeFilter = 'all';
      var activeSubfilter = 'all';
      var initialButton = null;
      buttons.forEach(function (button) {
        if (!initialButton && button.getAttribute('aria-pressed') === 'true') {
          initialButton = button;
        }
      });
      if (!initialButton && buttons.length) {
        initialButton = buttons[0];
      }
      var activeButtonRef = initialButton;

      function updateVisibility() {
        var visibleCount = 0;
        document.querySelectorAll(targetSelector + ' [data-category]').forEach(function (item) {
          var categories = item.getAttribute('data-category').split(' ');
          var matchesCategory = activeFilter === 'all' || categories.indexOf(activeFilter) !== -1;
          var matchesSub = activeSubfilter === 'all' || item.getAttribute('data-subcategory') === activeSubfilter;
          var isHidden = !(matchesCategory && matchesSub);
          item.hidden = isHidden;
          if (!isHidden) {
            visibleCount++;
          }
        });
        if (emptyEl) {
          emptyEl.hidden = visibleCount > 0;
          if (visibleCount === 0 && emptyTitleEl && activeButtonRef) {
            emptyTitleEl.textContent = activeButtonRef.textContent.trim() + ': coming soon';
          }
        }
      }

      function syncSubGroups() {
        subGroups.forEach(function (subGroup) {
          var isMatch = subGroup.getAttribute('data-subfilter-for') === activeFilter;
          subGroup.hidden = !isMatch;
          subGroup.querySelectorAll('[data-subfilter]').forEach(function (subBtn) {
            subBtn.setAttribute('aria-pressed', String(subBtn.getAttribute('data-subfilter') === 'all'));
          });
        });
      }

      function applyFilter(activeButton) {
        activeButtonRef = activeButton;
        activeFilter = activeButton.getAttribute('data-filter');
        activeSubfilter = 'all';
        buttons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === activeButton));
        });
        syncSubGroups();
        if (targetEl && targetEl.getAttribute && targetEl.classList) {
          var scrollCats = (targetEl.getAttribute('data-scroll-categories') || '').split(/[\s,]+/).filter(Boolean);
          targetEl.classList.toggle('is-scrollable', scrollCats.indexOf(activeFilter) !== -1);
          targetEl.scrollTop = 0;
        }
        updateVisibility();
        syncScrollCue();
      }

      buttons.forEach(function (button) {
        button.addEventListener('click', function () {
          applyFilter(button);
          track('release_filter_click', {
            event_category: group.getAttribute('data-analytics-category') || 'production',
            event_label: button.textContent.trim(),
            filter_type: 'category',
            filter_value: activeFilter,
            active_filter: activeFilter,
            active_subfilter: activeSubfilter,
          });
        });
      });

      subGroups.forEach(function (subGroup) {
        var subButtons = subGroup.querySelectorAll('[data-subfilter]');
        subButtons.forEach(function (subBtn) {
          subBtn.addEventListener('click', function () {
            activeSubfilter = subBtn.getAttribute('data-subfilter') || 'all';
            subButtons.forEach(function (b) {
              b.setAttribute('aria-pressed', String(b === subBtn));
            });
            updateVisibility();
            syncScrollCue();
            track('release_filter_click', {
              event_category: group.getAttribute('data-analytics-category') || 'production',
              event_label: subBtn.textContent.trim(),
              filter_type: 'subcategory',
              filter_value: activeSubfilter,
              active_filter: activeFilter,
              active_subfilter: activeSubfilter,
            });
          });
        });
      });

      if (initialButton) {
        applyFilter(initialButton);
      } else {
        updateVisibility();
        syncScrollCue();
      }
    });
  }

  function initReleaseScrollWraps() {
    document.querySelectorAll('[data-release-scroll-wrap]').forEach(function (scrollWrap) {
      var sync = bindReleaseScrollWrap(scrollWrap, null);
      sync();
    });
  }

  function initNav() {
    var nav = document.querySelector('.topnav');
    if (!nav || nav.hasAttribute('data-custom-nav')) {
      return;
    }
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!('IntersectionObserver' in window)) {
      return;
    }
    var links = nav.querySelectorAll('.topnav-links a[href^="#"]');
    var map = {};
    links.forEach(function (link) {
      var section = document.querySelector(link.getAttribute('href'));
      if (section) {
        map[section.id] = link;
      }
    });
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && map[entry.target.id]) {
            links.forEach(function (l) {
              l.classList.remove('active');
            });
            map[entry.target.id].classList.add('active');
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    Object.keys(map).forEach(function (id) {
      observer.observe(document.getElementById(id));
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('in');
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initArrangementWaveform() {
    var containers = document.querySelectorAll('[data-arr-waveform]');
    if (!containers || !containers.length) {
      return;
    }

    function parseClipStylePercent(clip, prop) {
      var raw = '';
      if (clip.style && clip.style[prop]) {
        raw = String(clip.style[prop]);
      } else if (typeof clip.getAttribute === 'function') {
        var styleAttr = clip.getAttribute('style') || '';
        var match = styleAttr.match(new RegExp(prop + '\\s*:\\s*([0-9.]+)%', 'i'));
        if (match) {
          raw = match[1];
        }
      }
      var num = parseFloat(raw);
      return isFinite(num) ? num : 0;
    }

    function parseArrangementLanes(arrangementEl) {
      var lanes = [];
      if (!arrangementEl || !arrangementEl.querySelectorAll) {
        return lanes;
      }
      arrangementEl.querySelectorAll('.arr-lane').forEach(function (laneEl) {
        var labelEl = laneEl.querySelector('.arr-label');
        var name = labelEl ? labelEl.textContent.trim().toLowerCase() : '';
        var clips = [];
        laneEl.querySelectorAll('.clip').forEach(function (clipEl) {
          var left = parseClipStylePercent(clipEl, 'left');
          var width = parseClipStylePercent(clipEl, 'width');
          if (width > 0) {
            clips.push({ start: left, end: left + width });
          }
        });
        if (name && clips.length) {
          lanes.push({ name: name, clips: clips });
        }
      });
      return lanes;
    }

    function getClipOverlap(clips, pct) {
      for (var i = 0; i < clips.length; i++) {
        if (pct >= clips[i].start && pct <= clips[i].end) {
          var len = clips[i].end - clips[i].start;
          return len > 0 ? (pct - clips[i].start) / len : 0;
        }
      }
      return -1;
    }

    function sampleArrangementLevel(lanes, phase, timeSec) {
      var pct = ((phase % 1) + 1) % 1 * 100;
      var beatPhase = (phase * 16) % 1;
      var barBeat = Math.floor(phase * 16) % 4;
      var energy = 0.06;

      for (var i = 0; i < lanes.length; i++) {
        var lane = lanes[i];
        var clipProg = getClipOverlap(lane.clips, pct);
        if (clipProg < 0) {
          continue;
        }
        if (lane.name === 'drums') {
          var kick = Math.exp(-beatPhase * 5.5) * 0.42;
          var snare = (barBeat === 1 || barBeat === 3) ? Math.exp(-beatPhase * 6.5) * 0.24 : 0;
          var hat = Math.pow(Math.sin(beatPhase * Math.PI), 2) * 0.09;
          energy += 0.14 + kick + snare + hat;
        } else if (lane.name === 'bass') {
          var sidechain = 0.35 + 0.65 * Math.min(1, beatPhase * 2.1);
          energy += 0.24 * sidechain;
        } else if (lane.name === 'dhol') {
          var eighth = (phase * 32) % 1;
          var dholHit = Math.exp(-eighth * 4.5) * (0.18 + 0.1 * Math.sin(phase * Math.PI * 12));
          energy += 0.1 + dholHit;
        } else if (lane.name === 'synth') {
          var swell = 0.65 + 0.35 * Math.sin(phase * Math.PI * 6 + 0.4);
          energy += 0.17 * swell;
        } else if (lane.name === 'vox') {
          var phrase = 0.5 + 0.5 * Math.sin(phase * Math.PI * 10 + 0.7);
          var breath = Math.sin(phase * Math.PI * 22) > -0.65 ? 1 : 0.35;
          energy += (0.11 + 0.16 * phrase) * breath;
        } else if (lane.name === 'fx') {
          energy += 0.08 + 0.28 * clipProg;
        } else {
          energy += 0.12;
        }
      }

      var organic = 1 + 0.08 * Math.sin(timeSec * 9.7) + 0.05 * Math.cos(timeSec * 17.3);
      var shaped = Math.tanh(energy * organic * 1.15);
      return Math.max(0.08, Math.min(1, shaped));
    }

    containers.forEach(function (container) {
      var bars = container.querySelectorAll ? Array.prototype.slice.call(container.querySelectorAll('span')) : [];
      if (!bars.length) {
        return;
      }

      if (container.classList) {
        container.classList.add('is-dynamic');
      }

      var arrangementEl = container.closest ? container.closest('.arrangement') : null;
      var playheadEl = arrangementEl && arrangementEl.querySelector ? arrangementEl.querySelector('.playhead') : null;
      var lanes = parseArrangementLanes(arrangementEl);
      var barCount = bars.length;
      var history = [];
      var displayed = [];
      var nowFn = typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? function () { return performance.now(); }
        : function () { return Date.now(); };
      var startTime = nowFn();
      var stepMs = 42;
      var cycleMs = 9000;

      function readPlayheadPhase(nowMs) {
        if (playheadEl && typeof window.getComputedStyle === 'function') {
          var trackWidth = playheadEl.clientWidth || 0;
          if (trackWidth > 0) {
            try {
              var style = window.getComputedStyle(playheadEl, '::before');
              if (style && style.left) {
                var leftPx = parseFloat(style.left);
                if (isFinite(leftPx)) {
                  var normalized = leftPx / trackWidth;
                  if (normalized >= 0 && normalized <= 1) {
                    return normalized;
                  }
                }
              }
            } catch (e) {}
          }
        }
        return (((nowMs - startTime) % cycleMs) + cycleMs) % cycleMs / cycleMs;
      }

      function renderBars() {
        for (var i = 0; i < barCount; i++) {
          var val = Math.max(0.08, Math.min(1, displayed[i]));
          bars[i].style.transform = 'scaleY(' + val.toFixed(3) + ')';
          bars[i].style.opacity = (0.45 + 0.55 * val).toFixed(2);
        }
      }

      var initialPhase = readPlayheadPhase(startTime);
      for (var i = 0; i < barCount; i++) {
        var offsetSteps = barCount - 1 - i;
        var histPhase = (((initialPhase - (offsetSteps * stepMs) / cycleMs) % 1) + 1) % 1;
        var histTimeSec = (startTime - offsetSteps * stepMs) / 1000;
        var level = sampleArrangementLevel(lanes, histPhase, histTimeSec);
        history.push(level);
        displayed.push(level);
      }
      renderBars();

      if (typeof window.requestAnimationFrame !== 'function') {
        return;
      }

      var isVisible = true;
      if (typeof window.IntersectionObserver === 'function') {
        var visObserver = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            isVisible = entry.isIntersecting;
          });
        });
        visObserver.observe(container);
      }

      var lastStepTime = startTime;
      function tick(nowMs) {
        if (!document.hidden && isVisible) {
          var liveLevel = sampleLiveAudioLevel(nowMs / 1000);
          var isLive = liveLevel !== null;
          if (container.classList) {
            container.classList.toggle('is-live', isLive);
          }

          if (nowMs - lastStepTime >= stepMs) {
            lastStepTime = nowMs;
            var nextSample = isLive
              ? liveLevel
              : sampleArrangementLevel(lanes, readPlayheadPhase(nowMs), nowMs / 1000);
            history.shift();
            history.push(nextSample);
          }

          for (var j = 0; j < barCount; j++) {
            displayed[j] += (history[j] - displayed[j]) * 0.35;
          }
          renderBars();
        }
        window.requestAnimationFrame(tick);
      }

      window.requestAnimationFrame(tick);
    });
  }

  function roundedRectPath(ctx, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = (text || '').trim().split(/\s+/);
    var line = '';
    var currentY = y;
    for (var i = 0; i < words.length; i++) {
      var testLine = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        line = words[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, currentY);
    }
  }

  function getComputedFont(el, fallback) {
    if (typeof window.getComputedStyle !== 'function' || !el) {
      return fallback;
    }
    var style = window.getComputedStyle(el);
    var weight = style.fontWeight || '400';
    var size = style.fontSize || '14px';
    var family = style.fontFamily || fallback;
    return weight + ' ' + size + ' ' + family;
  }

  function loadImageForCanvas(imgEl) {
    return new Promise(function (resolve) {
      if (!imgEl || !imgEl.getAttribute('src')) {
        resolve(null);
        return;
      }
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        resolve(imgEl);
        return;
      }
      var img = new window.Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = imgEl.currentSrc || imgEl.src;
    });
  }

  function renderCredCardToCanvas(card) {
    var cardRect = card.getBoundingClientRect();
    var width = Math.round(cardRect.width) || 520;
    var height = Math.round(cardRect.height) || 320;
    var scale = Math.max(2, Math.min(3, window.devicePixelRatio || 2));

    var canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return Promise.reject(new Error('Canvas 2D context unavailable'));
    }

    ctx.scale(scale, scale);

    function relRect(el) {
      var r = el.getBoundingClientRect();
      return {
        x: r.left - cardRect.left,
        y: r.top - cardRect.top,
        width: r.width,
        height: r.height,
      };
    }

    // Card background & top gradient bar clipped to rounded corners
    ctx.save();
    roundedRectPath(ctx, 0, 0, width, height, 16);
    ctx.clip();

    var bgGrad = ctx.createLinearGradient(0, 0, width * 0.45, height);
    bgGrad.addColorStop(0, '#ffffff');
    bgGrad.addColorStop(1, '#f6f6f9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    var splitX = width * 0.75;
    var leftGrad = ctx.createLinearGradient(0, 0, splitX, 0);
    leftGrad.addColorStop(0, '#dc143c');
    leftGrad.addColorStop(1, '#ef3054');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, splitX, 4);

    var rightGrad = ctx.createLinearGradient(splitX, 0, width, 0);
    rightGrad.addColorStop(0, '#006778');
    rightGrad.addColorStop(1, '#00869c');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(splitX, 0, width - splitX, 4);
    ctx.restore();

    // Card border
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 1;
    roundedRectPath(ctx, 0.5, 0.5, width - 1, height - 1, 16);
    ctx.stroke();

    ctx.textBaseline = 'top';

    // Top metadata row
    var badgeEl = card.querySelector('.cred-badge');
    if (badgeEl) {
      var badgeRect = relRect(badgeEl);
      ctx.font = getComputedFont(badgeEl, '700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace');
      ctx.fillStyle = '#dc143c';
      ctx.textAlign = 'left';
      ctx.fillText(badgeEl.textContent.trim().toUpperCase(), badgeRect.x, badgeRect.y);
    }

    var locEl = card.querySelector('.cred-top span:last-child');
    if (locEl && locEl !== badgeEl) {
      var locRect = relRect(locEl);
      ctx.font = getComputedFont(locEl, '400 11.5px ui-monospace, SFMono-Regular, Menlo, monospace');
      ctx.fillStyle = '#666666';
      ctx.textAlign = 'right';
      ctx.fillText(locEl.textContent.trim().toUpperCase(), locRect.x + locRect.width, locRect.y);
    }

    // Identity
    var nameEl = card.querySelector('.cred-name');
    if (nameEl) {
      var nameRect = relRect(nameEl);
      ctx.font = getComputedFont(nameEl, '800 21.6px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif');
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'left';
      ctx.fillText(nameEl.textContent.trim(), nameRect.x, nameRect.y);
    }

    var subEl = card.querySelector('.cred-sub');
    if (subEl) {
      var subRect = relRect(subEl);
      ctx.font = getComputedFont(subEl, '400 13.6px Courier New, Monaco, monospace');
      ctx.fillStyle = '#666666';
      ctx.textAlign = 'left';
      var lineHeight = parseFloat(window.getComputedStyle(subEl).lineHeight) || 21;
      drawWrappedText(ctx, subEl.textContent.trim(), subRect.x, subRect.y, subRect.width + 2, lineHeight);
    }

    // Stats row + dashed dividers
    var statsEl = card.querySelector('.cred-stats');
    if (statsEl) {
      var statsRect = relRect(statsEl);
      ctx.save();
      ctx.strokeStyle = '#d0d0d0';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(statsRect.x, statsRect.y + 0.5);
      ctx.lineTo(statsRect.x + statsRect.width, statsRect.y + 0.5);
      ctx.moveTo(statsRect.x, statsRect.y + statsRect.height - 0.5);
      ctx.lineTo(statsRect.x + statsRect.width, statsRect.y + statsRect.height - 0.5);
      ctx.stroke();
      ctx.restore();

      card.querySelectorAll('.cred-stat-val').forEach(function (valEl) {
        var valRect = relRect(valEl);
        ctx.font = getComputedFont(valEl, '700 16.8px ui-monospace, SFMono-Regular, Menlo, monospace');
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'left';
        ctx.fillText(valEl.textContent.trim(), valRect.x, valRect.y);
      });

      card.querySelectorAll('.cred-stat-lbl').forEach(function (lblEl) {
        var lblRect = relRect(lblEl);
        ctx.font = getComputedFont(lblEl, '400 11.5px ui-monospace, SFMono-Regular, Menlo, monospace');
        ctx.fillStyle = '#666666';
        ctx.textAlign = 'left';
        ctx.fillText(lblEl.textContent.trim().toUpperCase(), lblRect.x, lblRect.y);
      });
    }

    // Categories grid (.cred-cat)
    card.querySelectorAll('.cred-cat').forEach(function (catEl) {
      var catRect = relRect(catEl);
      ctx.save();
      roundedRectPath(ctx, catRect.x, catRect.y, catRect.width, catRect.height, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(208, 208, 208, 0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      var headEl = catEl.querySelector('.cred-cat-head');
      if (headEl) {
        var headRect = relRect(headEl);
        ctx.save();
        ctx.strokeStyle = '#d0d0d0';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(headRect.x, headRect.y + headRect.height - 0.5);
        ctx.lineTo(headRect.x + headRect.width, headRect.y + headRect.height - 0.5);
        ctx.stroke();
        ctx.restore();
      }

      var titleEl = catEl.querySelector('.cred-cat-title');
      if (titleEl) {
        var titleRect = relRect(titleEl);
        var iconEl = titleEl.querySelector('i');
        var textOffsetX = iconEl ? iconEl.getBoundingClientRect().width + 7 : 0;
        if (iconEl) {
          var iconRect = relRect(iconEl);
          ctx.fillStyle = '#dc143c';
          ctx.beginPath();
          ctx.arc(iconRect.x + iconRect.width / 2, iconRect.y + iconRect.height / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = getComputedFont(titleEl, '700 14px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif');
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'left';
        ctx.fillText(titleEl.textContent.trim(), titleRect.x + textOffsetX, titleRect.y);
      }

      var countEl = catEl.querySelector('.cred-cat-count');
      if (countEl) {
        var countRect = relRect(countEl);
        ctx.font = getComputedFont(countEl, '700 10.4px ui-monospace, SFMono-Regular, Menlo, monospace');
        ctx.fillStyle = '#006778';
        ctx.textAlign = 'right';
        ctx.fillText(countEl.textContent.trim().toUpperCase(), countRect.x + countRect.width, countRect.y);
      }

      catEl.querySelectorAll('.cred-pick').forEach(function (pickEl) {
        var rankEl = pickEl.querySelector('.cred-pick-rank');
        if (rankEl) {
          var rankRect = relRect(rankEl);
          ctx.font = getComputedFont(rankEl, '700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace');
          ctx.fillStyle = '#dc143c';
          ctx.textAlign = 'left';
          ctx.fillText(rankEl.textContent.trim(), rankRect.x, rankRect.y);
        }

        var pickTitleEl = pickEl.querySelector('.cred-pick-title');
        if (pickTitleEl) {
          var pickTitleRect = relRect(pickTitleEl);
          ctx.font = getComputedFont(pickTitleEl, '600 13.4px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif');
          ctx.fillStyle = '#000000';
          ctx.textAlign = 'left';
          var titleLh = parseFloat(window.getComputedStyle(pickTitleEl).lineHeight) || 17;
          drawWrappedText(ctx, pickTitleEl.textContent.trim(), pickTitleRect.x, pickTitleRect.y, pickTitleRect.width + 2, titleLh);
        }

        var pickNoteEl = pickEl.querySelector('.cred-pick-note');
        if (pickNoteEl) {
          var pickNoteRect = relRect(pickNoteEl);
          ctx.font = getComputedFont(pickNoteEl, '400 11.5px Courier New, Monaco, monospace');
          ctx.fillStyle = '#666666';
          ctx.textAlign = 'left';
          var noteLh = parseFloat(window.getComputedStyle(pickNoteEl).lineHeight) || 15;
          drawWrappedText(ctx, pickNoteEl.textContent.trim(), pickNoteRect.x, pickNoteRect.y, pickNoteRect.width + 2, noteLh);
        }
      });
    });

    // Stamp (rotated -3deg)
    var stampEl = card.querySelector('.cred-stamp');
    if (stampEl) {
      var stampRect = relRect(stampEl);
      var cx = stampRect.x + stampRect.width / 2;
      var cy = stampRect.y + stampRect.height / 2;
      var stampW = stampEl.offsetWidth || stampRect.width;
      var stampH = stampEl.offsetHeight || stampRect.height;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((-3 * Math.PI) / 180);
      ctx.strokeStyle = 'rgba(0, 103, 120, 0.42)';
      ctx.lineWidth = 1.5;
      roundedRectPath(ctx, -stampW / 2, -stampH / 2, stampW, stampH, 6);
      ctx.stroke();

      ctx.font = getComputedFont(stampEl, '400 11.2px ui-monospace, SFMono-Regular, Menlo, monospace');
      ctx.fillStyle = '#006778';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stampEl.textContent.trim().toUpperCase(), 0, 0.5);
      ctx.restore();
    }

    // Signature image
    var sigEl = card.querySelector('.cred-sig');
    return loadImageForCanvas(sigEl).then(function (img) {
      if (img && sigEl) {
        var sigRect = relRect(sigEl);
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.85;
        ctx.drawImage(img, sigRect.x, sigRect.y, sigRect.width, sigRect.height);
        ctx.restore();
      }
      return canvas;
    });
  }

  function triggerCanvasDownload(canvas, filename) {
    return new Promise(function (resolve) {
      function downloadHref(href, revoke) {
        var link = document.createElement('a');
        link.download = filename;
        link.href = href;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (revoke && typeof URL.revokeObjectURL === 'function') {
          setTimeout(function () { URL.revokeObjectURL(href); }, 1000);
        }
        resolve();
      }

      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(function (blob) {
          if (blob && typeof URL.createObjectURL === 'function') {
            downloadHref(URL.createObjectURL(blob), true);
          } else {
            downloadHref(canvas.toDataURL('image/png'), false);
          }
        }, 'image/png');
      } else {
        downloadHref(canvas.toDataURL('image/png'), false);
      }
    });
  }

  function initDownloadCards() {
    document.querySelectorAll('[data-download-card]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selector = btn.getAttribute('data-download-card');
        var card = selector ? document.querySelector(selector) : null;
        if (!card || btn.disabled) {
          return;
        }
        btn.disabled = true;
        renderCredCardToCanvas(card)
          .then(function (canvas) {
            return triggerCanvasDownload(canvas, 'rova-culture-card.png');
          })
          .then(function () {
            showToast('Card downloaded.');
          })
          .catch(function () {
            showToast('Unable to download card image.');
          })
          .finally(function () {
            btn.disabled = false;
          });
      });
    });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initEmailLinks();
    initComingSoon();
    initShare();
    initCopy();
    initBioTabs();
    initForms();
    initWaveforms();
    initAudioPlayers();
    initFilters();
    initReleaseScrollWraps();
    initNav();
    initReveal();
    initArrangementWaveform();
    initDownloadCards();
    initYear();
  });
})();
