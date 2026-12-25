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
  var pageCleanups = [];

  function registerCleanup(fn) {
    if (typeof fn === 'function') {
      pageCleanups.push(fn);
    }
  }

  function unmountPage() {
    var list = pageCleanups.slice();
    pageCleanups = [];
    for (var i = 0; i < list.length; i++) {
      try {
        list[i]();
      } catch (e) {}
    }
  }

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
    if (
      typeof window !== 'undefined' &&
      window.SitePlayer &&
      typeof window.SitePlayer.sampleLiveAudioLevel === 'function'
    ) {
      var persistentLevel = window.SitePlayer.sampleLiveAudioLevel(timeSec);
      if (persistentLevel !== null && persistentLevel !== undefined) {
        return persistentLevel;
      }
    }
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
      registerCleanup(function () {
        if (typeof observer.disconnect === 'function') {
          observer.disconnect();
        }
      });
    } else if (typeof window.addEventListener === 'function') {
      var resizeTimer = null;
      var onWaveResize = function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          waves.forEach(syncWaveformSize);
        }, 100);
      };
      window.addEventListener('resize', onWaveResize);
      registerCleanup(function () {
        clearTimeout(resizeTimer);
        if (typeof window.removeEventListener === 'function') {
          window.removeEventListener('resize', onWaveResize);
        }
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

  function getNormalizedCurrentPathname() {
    if (typeof window === 'undefined' || !window.location) {
      return '/';
    }
    var p = window.location.pathname || '/';
    if (window.SiteRouter && typeof window.SiteRouter.normalizePathname === 'function') {
      return window.SiteRouter.normalizePathname(p);
    }
    return p;
  }

  function getQueryTrackParam() {
    if (typeof window === 'undefined' || !window.location) {
      return '';
    }
    var search = window.location.search || '';
    if (!search && window.location.href) {
      var qIdx = window.location.href.indexOf('?');
      if (qIdx !== -1) {
        var hashIdx = window.location.href.indexOf('#', qIdx);
        search = hashIdx === -1
          ? window.location.href.slice(qIdx)
          : window.location.href.slice(qIdx, hashIdx);
      }
    }
    if (!search) {
      return '';
    }
    try {
      if (typeof URLSearchParams === 'function') {
        return (new URLSearchParams(search).get('track') || '').trim();
      }
    } catch (e) {}
    var pairs = search.replace(/^\?/, '').split('&');
    for (var i = 0; i < pairs.length; i++) {
      var parts = pairs[i].split('=');
      if (parts[0] === 'track') {
        try {
          return decodeURIComponent((parts[1] || '').replace(/\+/g, ' ')).trim();
        } catch (e) {
          return (parts[1] || '').trim();
        }
      }
    }
    return '';
  }

  function findCatalogTrackByQuery(tracks, rawQuery) {
    if (!Array.isArray(tracks) || !tracks.length || !rawQuery) {
      return null;
    }
    var rawLower = String(rawQuery).trim().toLowerCase();
    var normalized = slugifyTrackValue(rawQuery);
    var i;
    if (normalized) {
      for (i = 0; i < tracks.length; i++) {
        var t = tracks[i];
        if (
          (t.id && slugifyTrackValue(t.id) === normalized) ||
          (t.title && slugifyTrackValue(t.title) === normalized)
        ) {
          return t;
        }
      }
    }
    for (i = 0; i < tracks.length; i++) {
      var tf = tracks[i];
      if (
        (tf.file && tf.file.toLowerCase() === rawLower) ||
        (normalized && getTrackIdFromFile(tf.file) === normalized)
      ) {
        return tf;
      }
    }
    if (/^\d+$/.test(rawLower)) {
      var idx = parseInt(rawLower, 10) - 1;
      if (idx >= 0 && idx < tracks.length) {
        return tracks[idx];
      }
    }
    return null;
  }

  function buildTrackShareUrl(pagePath, trackId, sectionHash) {
    var normalizedPath =
      window.SiteRouter && typeof window.SiteRouter.normalizePathname === 'function'
        ? window.SiteRouter.normalizePathname(pagePath || '/')
        : (pagePath || '/');
    var pathWithQuery =
      normalizedPath +
      (trackId ? '?track=' + encodeURIComponent(trackId) : '') +
      (sectionHash || '');
    if (typeof window !== 'undefined' && window.location) {
      if (window.location.origin && window.location.origin !== 'null') {
        return window.location.origin + pathWithQuery;
      }
      if (window.location.href) {
        try {
          if (typeof URL === 'function') {
            return new URL(pathWithQuery, window.location.href).href;
          }
        } catch (e) {}
      }
    }
    return 'https://rohanvarshney.github.io' + pathWithQuery;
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
    if (expectedPagePath) {
      var curNorm = getNormalizedCurrentPathname();
      var expNorm =
        window.SiteRouter && typeof window.SiteRouter.normalizePathname === 'function'
          ? window.SiteRouter.normalizePathname(expectedPagePath)
          : expectedPagePath;
      if (curNorm !== expNorm) {
        return;
      }
    }
    if (!loc.href) {
      return;
    }
    try {
      var url = new URL(loc.href);
      if (url.searchParams.get('track') === trackId) {
        return;
      }
      url.searchParams.set('track', trackId);
      window.history.replaceState(window.history.state, '', url.href);
      if (window.SiteRouter && typeof window.SiteRouter.syncRouteKey === 'function') {
        window.SiteRouter.syncRouteKey();
      }
    } catch (e) {}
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

  function bindWaveformScrub(waveEl, handlers) {
    if (!waveEl) {
      return;
    }
    var isScrubbing = false;
    var pointerId = null;
    var startX = 0;
    var lastRatio = 0;
    var didDrag = false;
    var suppressNextClick = false;

    function ratioFromClientX(clientX) {
      var rect = waveEl.getBoundingClientRect ? waveEl.getBoundingClientRect() : null;
      if (!rect || !rect.width || typeof clientX !== 'number') {
        return null;
      }
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    }

    function endScrub() {
      isScrubbing = false;
      if (waveEl.classList) {
        waveEl.classList.remove('is-scrubbing');
      }
      if (pointerId !== null && typeof waveEl.releasePointerCapture === 'function') {
        try {
          waveEl.releasePointerCapture(pointerId);
        } catch (e) {}
      }
      pointerId = null;
      if (handlers.onScrubChange) {
        handlers.onScrubChange(false);
      }
    }

    waveEl.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      var ratio = ratioFromClientX(event.clientX);
      if (ratio === null) {
        return;
      }
      isScrubbing = true;
      pointerId = event.pointerId !== undefined ? event.pointerId : null;
      startX = event.clientX;
      lastRatio = ratio;
      didDrag = false;
      if (waveEl.classList) {
        waveEl.classList.add('is-scrubbing');
      }
      if (pointerId !== null && typeof waveEl.setPointerCapture === 'function') {
        try {
          waveEl.setPointerCapture(pointerId);
        } catch (e) {}
      }
      if (handlers.onScrubChange) {
        handlers.onScrubChange(true);
      }
      if (handlers.onPreview) {
        handlers.onPreview(ratio);
      }
    });

    waveEl.addEventListener('pointermove', function (event) {
      if (!isScrubbing || (pointerId !== null && event.pointerId !== pointerId)) {
        return;
      }
      var ratio = ratioFromClientX(event.clientX);
      if (ratio === null) {
        return;
      }
      if (Math.abs(event.clientX - startX) > 4) {
        didDrag = true;
      }
      lastRatio = ratio;
      if (handlers.onPreview) {
        handlers.onPreview(lastRatio);
      }
    });

    waveEl.addEventListener('pointerup', function (event) {
      if (!isScrubbing || (pointerId !== null && event.pointerId !== pointerId)) {
        return;
      }
      var finalRatio = ratioFromClientX(event.clientX);
      if (finalRatio === null) {
        finalRatio = lastRatio;
      }
      var wasDrag = didDrag;
      endScrub();
      suppressNextClick = true;
      setTimeout(function () {
        suppressNextClick = false;
      }, 0);
      if (handlers.onCommit) {
        handlers.onCommit(finalRatio, wasDrag);
      }
    });

    function cancelScrub() {
      if (!isScrubbing) {
        return;
      }
      endScrub();
      if (handlers.onCancel) {
        handlers.onCancel();
      }
    }

    waveEl.addEventListener('pointercancel', cancelScrub);
    waveEl.addEventListener('lostpointercapture', cancelScrub);

    waveEl.addEventListener('click', function (event) {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      var ratio = ratioFromClientX(event.clientX);
      if (ratio === null) {
        return;
      }
      if (handlers.onCommit) {
        handlers.onCommit(ratio, false);
      }
    });
  }

  function initPersistentPagePlayer(player) {
    var sitePlayer = window.SitePlayer;
    var audioBase = player.getAttribute('data-audio-base') || '';
    var playBtn = player.querySelector('[data-play-toggle]');
    var wave = player.querySelector('[data-waveform]');
    var coverEl = player.querySelector('[data-player-cover]');
    var kickerEl = player.querySelector('[data-player-kicker]');
    var titleEl = player.querySelector('[data-player-title]');
    var metaEl = player.querySelector('[data-player-meta]');
    var timeEl = player.querySelector('[data-player-time]');
    var spotifyEl = player.querySelector('[data-player-spotify]');
    var shareBtn = player.querySelector('[data-player-share]');
    var trackListSelector = player.getAttribute('data-track-list');
    var trackList = trackListSelector ? document.querySelector(trackListSelector) : null;
    var rowButtons = trackList ? trackList.querySelectorAll('[data-release-play]') : [];
    var modeButtons = player.querySelectorAll
      ? Array.prototype.slice.call(player.querySelectorAll('[data-playback-mode]'))
      : [];

    var isSharedTrack = player.getAttribute('data-shared-track') === 'true';
    var playbackMode = 'off';
    var hasUserSetPlaybackMode = false;
    modeButtons.forEach(function (btn) {
      var mode = btn.getAttribute('data-playback-mode');
      if (btn.getAttribute('aria-pressed') === 'true' && (mode === 'loop' || mode === 'continue')) {
        playbackMode = mode;
      }
    });
    if (isSharedTrack) {
      playbackMode = 'loop';
    }

    var analyticsCategory = player.getAttribute('data-analytics-category') || 'production';
    var playEventName = player.getAttribute('data-analytics-event') || 'production_audio_play';
    var audioEventPrefix = /_play$/.test(playEventName)
      ? playEventName.replace(/_play$/, '')
      : analyticsCategory + '_audio';
    var pagePath = window.SiteRouter && typeof window.SiteRouter.normalizePathname === 'function'
      ? window.SiteRouter.normalizePathname(window.location.pathname)
      : window.location.pathname;
    var sourceInfo = {
      pagePath: pagePath,
      pageLabel: analyticsCategory === 'raas' ? 'Raas' : 'Production',
      sectionHash: analyticsCategory === 'raas' ? '#mashups' : '#releases',
      analyticsCategory: analyticsCategory,
      playEventName: playEventName,
      audioEventPrefix: audioEventPrefix,
      album: analyticsCategory === 'raas' ? 'ROVA Raas' : 'ROVA Production',
    };

    var initialActiveRow = null;
    var activeRow = null;
    var initialKicker = kickerEl ? kickerEl.textContent.trim() : 'Featured Track';
    var localTrackFile = player.getAttribute('data-audio-file') || player.getAttribute('data-audio-src') || '';
    var localTrackId = player.getAttribute('data-track-id') || getTrackIdFromFile(localTrackFile);
    var localTitle = player.getAttribute('data-track-title') || (titleEl ? titleEl.textContent.trim() : 'Track');
    var localDurationLabel = player.getAttribute('data-track-duration') || '0:00';
    var initialTrackFile = localTrackFile;
    var initialTitle = localTitle;
    var initialDurationLabel = localDurationLabel;
    var initialMeta = metaEl ? metaEl.textContent.trim() : '';
    var initialCoverText = coverEl ? coverEl.textContent.trim() : 'ROVA';
    var initialCoverImg = coverEl && coverEl.querySelector ? coverEl.querySelector('img') : null;
    var initialCoverImgSrc = initialCoverImg ? (initialCoverImg.getAttribute('src') || '') : '';
    var initialCoverImgAlt = initialCoverImg ? (initialCoverImg.getAttribute('alt') || initialTitle + ' cover art') : '';
    var initialPeaks = wave ? (wave.getAttribute('data-peaks') || '') : '';
    var initialSeed = wave ? (wave.getAttribute('data-seed') || '42') : '42';
    var initialSpotifyHref = spotifyEl && !spotifyEl.hidden ? (spotifyEl.getAttribute('href') || '') : '';
    var renderedTrackUrl = '';

    function toAbsoluteUrl(rawUrl) {
      if (!rawUrl) {
        return '';
      }
      try {
        if (typeof URL === 'function' && window.location && window.location.href) {
          return new URL(rawUrl, window.location.href).href;
        }
      } catch (e) {}
      return rawUrl;
    }

    function buildTrackFromRow(row) {
      var rowFile = row.getAttribute('data-audio-file') || row.getAttribute('data-audio-src') || '';
      var rawUrl = resolveAudioUrl(
        audioBase,
        row.getAttribute('data-audio-file'),
        row.getAttribute('data-audio-src')
      );
      var rowTitleEl = row.querySelector('.release-title');
      var rowMetaEl = row.querySelector('.release-meta');
      var rowCoverImg = row.querySelector('.cover img');
      var rowCover = row.querySelector('.cover');
      var rowSpotify = row.querySelector('.release-links a[href^="http"]');
      var title = rowTitleEl ? rowTitleEl.textContent.trim() : 'Track';
      var rawImgSrc = rowCoverImg ? (rowCoverImg.getAttribute('src') || '') : '';
      return {
        id: row.getAttribute('data-track-id') || getTrackIdFromFile(rowFile),
        url: toAbsoluteUrl(rawUrl),
        trackFile: rowFile,
        title: title,
        meta: rowMetaEl ? rowMetaEl.textContent.trim() : '',
        durationLabel: row.getAttribute('data-track-duration') || '',
        coverText: rowCover ? rowCover.textContent.trim() : 'ROVA',
        coverImgSrc: rawImgSrc ? toAbsoluteUrl(rawImgSrc) : '',
        coverImgAlt: rowCoverImg ? (rowCoverImg.getAttribute('alt') || title + ' cover art') : '',
        peaks: row.getAttribute('data-peaks') || '',
        seed: row.getAttribute('data-seed') || '42',
        spotifyHref: rowSpotify ? (rowSpotify.getAttribute('href') || '') : '',
        category: row.getAttribute('data-category') || '',
        subcategory: row.getAttribute('data-subcategory') || '',
        isFeatured: Boolean(initialActiveRow && row === initialActiveRow),
        kicker:
          row.getAttribute('data-track-kicker') ||
          (initialActiveRow && row === initialActiveRow ? initialKicker : 'Now playing'),
      };
    }

    function buildFallbackTrack() {
      var rawUrl = resolveAudioUrl(
        audioBase,
        player.getAttribute('data-audio-file'),
        player.getAttribute('data-audio-src')
      );
      return {
        id: localTrackId || getTrackIdFromFile(initialTrackFile),
        url: toAbsoluteUrl(rawUrl),
        trackFile: initialTrackFile,
        title: initialTitle,
        meta: initialMeta,
        durationLabel: initialDurationLabel,
        coverText: initialCoverText,
        coverImgSrc: initialCoverImgSrc ? toAbsoluteUrl(initialCoverImgSrc) : '',
        coverImgAlt: initialCoverImgAlt,
        peaks: initialPeaks,
        seed: initialSeed,
        spotifyHref: initialSpotifyHref,
        category: '',
        subcategory: '',
        isFeatured: true,
        kicker: initialKicker,
      };
    }

    function getAllPlayableRows() {
      if (!trackList || !trackList.querySelectorAll) {
        return [];
      }
      return Array.prototype.slice.call(
        trackList.querySelectorAll('.release[data-audio-file], .release[data-audio-src]')
      );
    }

    function buildCategoryOrAllQueue(track) {
      var allRows = getAllPlayableRows();
      if (!allRows.length) {
        var fallback = buildFallbackTrack();
        return fallback.url ? [fallback] : [];
      }
      if (track && track.category) {
        var trackCats = String(track.category).split(/\s+/).filter(Boolean);
        if (trackCats.length) {
          var catRows = allRows.filter(function (row) {
            var cats = (row.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
            return trackCats.some(function (c) {
              return cats.indexOf(c) !== -1;
            });
          });
          if (catRows.length > 1) {
            return catRows.map(buildTrackFromRow);
          }
        }
      }
      var allTracks = allRows.map(buildTrackFromRow);
      if (track && track.url && !allTracks.some(function (t) { return t.url === track.url; })) {
        allTracks.unshift(track);
      }
      return allTracks;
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

    function buildVisibleQueue() {
      var rows = getVisiblePlayableRows();
      if (!rows.length) {
        var fallback = buildFallbackTrack();
        return fallback.url ? [fallback] : [];
      }
      return rows.map(buildTrackFromRow);
    }

    function findRowForTrack(track) {
      if (!trackList || !track) {
        return null;
      }
      var allRows = Array.prototype.slice.call(
        trackList.querySelectorAll('.release[data-audio-file], .release[data-audio-src]')
      );
      for (var i = 0; i < allRows.length; i++) {
        var rowFile = allRows[i].getAttribute('data-audio-file') || allRows[i].getAttribute('data-audio-src') || '';
        if (track.trackFile && rowFile === track.trackFile) {
          return allRows[i];
        }
        var rowUrl = toAbsoluteUrl(
          resolveAudioUrl(audioBase, allRows[i].getAttribute('data-audio-file'), allRows[i].getAttribute('data-audio-src'))
        );
        if (track.url && rowUrl === track.url) {
          return allRows[i];
        }
      }
      return null;
    }

    var initialTrackUrl = toAbsoluteUrl(
      resolveAudioUrl(audioBase, player.getAttribute('data-audio-file'), player.getAttribute('data-audio-src'))
    );
    initialActiveRow =
      findRowForTrack({ trackFile: initialTrackFile, url: initialTrackUrl }) ||
      (trackList ? trackList.querySelector('.release.is-active') : null);
    activeRow = initialActiveRow;

    function rowsContainTrack(rows, target) {
      if (!rows || !rows.length || !target) {
        return false;
      }
      for (var i = 0; i < rows.length; i++) {
        var rowFile = rows[i].getAttribute('data-audio-file') || rows[i].getAttribute('data-audio-src') || '';
        if (target.trackFile && rowFile === target.trackFile) {
          return true;
        }
        var rowUrl = toAbsoluteUrl(
          resolveAudioUrl(audioBase, rows[i].getAttribute('data-audio-file'), rows[i].getAttribute('data-audio-src'))
        );
        if (target.url && rowUrl === target.url) {
          return true;
        }
      }
      return false;
    }

    function buildQueueForTrack(targetTrack, visibleRows, mode) {
      var vis = visibleRows || getVisiblePlayableRows();
      if (vis.length && rowsContainTrack(vis, targetTrack)) {
        return vis.map(buildTrackFromRow);
      }
      if (findRowForTrack(targetTrack)) {
        return buildCategoryOrAllQueue(targetTrack);
      }
      if (vis.length) {
        return vis.map(buildTrackFromRow);
      }
      return mode === 'continue' ? buildCategoryOrAllQueue(targetTrack) : buildVisibleQueue();
    }

    function applyTrackMetadataToDom(track) {
      if (!track) {
        return;
      }
      var matchedRow = findRowForTrack(track);
      if (trackList && matchedRow) {
        trackList.querySelectorAll('.release.is-active').forEach(function (item) {
          item.classList.remove('is-active');
        });
        matchedRow.classList.add('is-active');
        activeRow = matchedRow;
      }
      localTitle = track.title || 'Track';
      localTrackFile = track.trackFile || '';
      localTrackId = track.id || getTrackIdFromFile(localTrackFile);
      localDurationLabel = track.durationLabel || '';
      if (shareBtn) {
        shareBtn.setAttribute('aria-label', 'Share ' + localTitle);
      }

      if (kickerEl) {
        kickerEl.textContent = track.kicker || initialKicker;
      }
      if (titleEl) {
        titleEl.textContent = localTitle;
      }
      if (metaEl && track.meta) {
        metaEl.textContent = track.meta;
      }
      if (coverEl) {
        coverEl.textContent = '';
        if (track.coverImgSrc) {
          coverEl.classList.add('has-art');
          var img = document.createElement('img');
          img.src = track.coverImgSrc;
          img.alt = track.coverImgAlt || localTitle + ' cover art';
          coverEl.appendChild(img);
        } else {
          coverEl.classList.remove('has-art');
          coverEl.textContent = track.coverText || 'ROVA';
        }
      }
      if (spotifyEl) {
        if (track.spotifyHref && track.spotifyHref !== '#') {
          spotifyEl.hidden = false;
          spotifyEl.setAttribute('href', track.spotifyHref);
          spotifyEl.setAttribute('data-analytics-label', 'Featured ' + localTitle + ' Spotify');
        } else {
          spotifyEl.hidden = true;
        }
      }
      if (wave && renderedTrackUrl !== track.url) {
        renderedTrackUrl = track.url;
        if (track.peaks) {
          wave.setAttribute('data-peaks', track.peaks);
        } else {
          wave.removeAttribute('data-peaks');
        }
        wave.setAttribute('data-seed', track.seed || '42');
        wave.setAttribute('data-progress', '0');
        renderWaveform(wave);
      }
    }

    function syncButtonStates(isPlaying, isLoading) {
      if (playBtn) {
        if (playBtn.classList) {
          playBtn.classList.toggle('is-playing', isPlaying);
          playBtn.classList.toggle('is-loading', isLoading);
        }
        playBtn.setAttribute('aria-pressed', String(isPlaying));
        playBtn.setAttribute('aria-label', (isPlaying ? 'Pause ' : 'Play ') + localTitle);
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

    function syncModeButtons(mode) {
      modeButtons.forEach(function (btn) {
        var isSelected = btn.getAttribute('data-playback-mode') === mode;
        btn.setAttribute('aria-pressed', String(isSelected));
        if (btn.classList) {
          btn.classList.toggle('is-active', isSelected);
        }
      });
    }

    function isThisPageActiveSource(st) {
      return Boolean(st && st.isActive && st.source && st.source.pagePath === sourceInfo.pagePath && st.track);
    }

    var isWaveScrubbing = false;
    var adapter = {
      pagePath: sourceInfo.pagePath,
      preferredTrackId: isSharedTrack ? localTrackId : '',
      syncFromState: function (st) {
        if (!isThisPageActiveSource(st)) {
          syncButtonStates(false, false);
          return;
        }
        if (st.playbackMode && st.playbackMode !== playbackMode) {
          hasUserSetPlaybackMode = true;
          playbackMode = st.playbackMode;
        }
        syncModeButtons(playbackMode);
        applyTrackMetadataToDom(st.track);
        syncTrackQueryParamInUrl(st.track.id || getTrackIdFromFile(st.track.trackFile), sourceInfo.pagePath);
        if (!isWaveScrubbing) {
          setWaveformProgress(wave, st.progressRatio || 0);
          if (timeEl) {
            var durLabel = isFinite(st.duration) && st.duration > 0
              ? formatTime(st.duration)
              : (st.track.durationLabel || localDurationLabel);
            timeEl.textContent = durLabel
              ? formatTime(st.currentTime || 0) + ' / ' + durLabel
              : formatTime(st.currentTime || 0);
          }
        }
        syncButtonStates(Boolean(st.isPlaying), Boolean(st.isLoading));
      },
    };

    function playTargetRow(row, playSource, pendingSeekRatio) {
      var st = sitePlayer.getState();
      var visibleRows = getVisiblePlayableRows();
      var targetTrack = row ? buildTrackFromRow(row) : (activeRow ? buildTrackFromRow(activeRow) : buildFallbackTrack());
      if (
        isThisPageActiveSource(st) &&
        st.track.url === targetTrack.url &&
        pendingSeekRatio === undefined &&
        st.queue &&
        st.queue.length > 1
      ) {
        sitePlayer.togglePlay(playSource);
        return;
      }
      var queue = buildQueueForTrack(targetTrack, visibleRows, playbackMode);
      var idx = -1;
      for (var i = 0; i < queue.length; i++) {
        if (
          (targetTrack.trackFile && queue[i].trackFile === targetTrack.trackFile) ||
          (targetTrack.url && queue[i].url === targetTrack.url)
        ) {
          idx = i;
          break;
        }
      }
      if (idx === -1 && targetTrack.url) {
        queue.unshift(targetTrack);
        idx = 0;
      }
      if (
        playSource === 'track_list_row' &&
        !hasUserSetPlaybackMode &&
        playbackMode === 'loop' &&
        queue.length > 1 &&
        !(isSharedTrack && row === initialActiveRow)
      ) {
        playbackMode = 'continue';
        syncModeButtons(playbackMode);
      }
      applyTrackMetadataToDom(targetTrack);
      syncTrackQueryParamInUrl(targetTrack.id || getTrackIdFromFile(targetTrack.trackFile), sourceInfo.pagePath);
      var payload = {
        source: sourceInfo,
        track: targetTrack,
        queue: queue,
        queueIndex: idx,
        playbackMode: playbackMode,
        playSource: playSource,
      };
      if (typeof pendingSeekRatio === 'number') {
        payload.pendingSeekRatio = pendingSeekRatio;
        payload.extraParams = { seek_percent: Math.round(pendingSeekRatio * 100) };
      }
      sitePlayer.playFromPage(payload);
    }

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        playTargetRow(activeRow, 'main_player');
      });
    }

    if (wave) {
      bindWaveformScrub(wave, {
        onScrubChange: function (active) {
          isWaveScrubbing = active;
        },
        onPreview: function (ratio) {
          setWaveformProgress(wave, ratio);
          var st = sitePlayer.getState();
          if (timeEl && isThisPageActiveSource(st) && isFinite(st.duration) && st.duration > 0) {
            timeEl.textContent = formatTime(ratio * st.duration) + ' / ' + formatTime(st.duration);
          }
        },
        onCommit: function (ratio, didDrag) {
          var st = sitePlayer.getState();
          if (isThisPageActiveSource(st)) {
            sitePlayer.seekToRatio(ratio, didDrag ? 'waveform_scrub' : 'waveform_click');
          } else {
            playTargetRow(activeRow, 'waveform_seek', ratio);
          }
        },
        onCancel: function () {
          var st = sitePlayer.getState();
          if (isThisPageActiveSource(st)) {
            adapter.syncFromState(st);
          } else {
            setWaveformProgress(wave, 0);
            if (timeEl && localDurationLabel) {
              timeEl.textContent = '0:00 / ' + localDurationLabel;
            }
          }
        },
      });
      wave.addEventListener('keydown', function (event) {
        var st = sitePlayer.getState();
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          playTargetRow(activeRow, 'waveform_keyboard');
        } else if (
          (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') &&
          isThisPageActiveSource(st) &&
          isFinite(st.duration) &&
          st.duration > 0
        ) {
          event.preventDefault();
          var targetTime = st.currentTime || 0;
          if (event.key === 'ArrowRight') {
            targetTime = Math.min(st.duration, targetTime + 5);
          } else if (event.key === 'ArrowLeft') {
            targetTime = Math.max(0, targetTime - 5);
          } else if (event.key === 'End') {
            targetTime = st.duration;
          } else {
            targetTime = 0;
          }
          sitePlayer.seekToRatio(targetTime / st.duration, 'waveform_keyboard');
        }
      });
    }

    rowButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var row = button.closest ? button.closest('.release') : null;
        if (!row) {
          return;
        }
        playTargetRow(row, 'track_list_row');
      });
    });

    modeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var mode = button.getAttribute('data-playback-mode');
        if (mode !== 'loop' && mode !== 'continue') {
          return;
        }
        var nextMode = playbackMode === mode ? 'off' : mode;
        hasUserSetPlaybackMode = true;
        playbackMode = nextMode;
        syncModeButtons(playbackMode);
        var st = sitePlayer.getState();
        if (isThisPageActiveSource(st)) {
          if (nextMode === 'continue' && (!st.queue || st.queue.length <= 1)) {
            var upgradedQueue = buildQueueForTrack(st.track, getVisiblePlayableRows(), nextMode);
            if (upgradedQueue.length > 1) {
              sitePlayer.updateQueue(upgradedQueue, st.track.trackFile);
            }
          }
          sitePlayer.setPlaybackMode(nextMode, mode, 'main_player');
        }
      });
    });

    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var trackId = localTrackId || getTrackIdFromFile(localTrackFile);
        syncTrackQueryParamInUrl(trackId, sourceInfo.pagePath);
        var shareUrl = buildTrackShareUrl(sourceInfo.pagePath, trackId, sourceInfo.sectionHash);
        track(audioEventPrefix + '_share', {
          event_category: analyticsCategory,
          event_label: localTitle,
          track_title: localTitle,
          track_file: localTrackFile,
          track_id: trackId,
          share_source: 'main_player',
          share_url: shareUrl,
        });
        copyText(shareUrl).then(
          function () {
            flashCopied(shareBtn, 'Track link copied to clipboard.');
          },
          function () {
            showToast('Copy this link: ' + shareUrl);
          }
        );
      });
    }

    player._syncQueueForFilter = function () {
      var st = sitePlayer.getState();
      var visibleRows = getVisiblePlayableRows();
      if (isThisPageActiveSource(st) && visibleRows.length > 0 && rowsContainTrack(visibleRows, st.track)) {
        sitePlayer.updateQueue(visibleRows.map(buildTrackFromRow), st.track ? st.track.trackFile : '');
      }
    };

    syncModeButtons(playbackMode);
    syncButtonStates(false, false);
    sitePlayer.attachPagePlayer(adapter);
    registerCleanup(function () {
      sitePlayer.detachPagePlayer(adapter);
    });
  }

  function initAudioPlayers() {
    var players = document.querySelectorAll('[data-audio-player]');
    if (!players || !players.length) {
      return;
    }

    if (typeof window !== 'undefined' && window.SitePlayer) {
      players.forEach(initPersistentPagePlayer);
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
      var shareBtn = player.querySelector('[data-player-share]');
      var trackListSelector = player.getAttribute('data-track-list');
      var trackList = trackListSelector ? document.querySelector(trackListSelector) : null;
      var rowButtons = trackList ? trackList.querySelectorAll('[data-release-play]') : [];
      var modeButtons = player.querySelectorAll
        ? Array.prototype.slice.call(player.querySelectorAll('[data-playback-mode]'))
        : [];
      var isSharedTrack = player.getAttribute('data-shared-track') === 'true';
      var playbackMode = 'off';
      var hasUserSetPlaybackMode = false;
      modeButtons.forEach(function (btn) {
        var mode = btn.getAttribute('data-playback-mode');
        if (btn.getAttribute('aria-pressed') === 'true' && (mode === 'loop' || mode === 'continue')) {
          playbackMode = mode;
        }
      });
      if (isSharedTrack) {
        playbackMode = 'loop';
      }

      var audio = null;
      var loadedUrl = '';
      var currentUrl = resolveAudioUrl(
        audioBase,
        player.getAttribute('data-audio-file'),
        player.getAttribute('data-audio-src')
      );
      var currentTrackId =
        player.getAttribute('data-track-id') ||
        getTrackIdFromFile(player.getAttribute('data-audio-file') || player.getAttribute('data-audio-src') || '');
      var currentTitle = player.getAttribute('data-track-title') || (titleEl ? titleEl.textContent.trim() : 'Track');
      var currentDurationLabel = player.getAttribute('data-track-duration') || '0:00';
      function findMatchingRow(trackFile, rawUrl) {
        if (!trackList || !trackList.querySelectorAll) {
          return null;
        }
        var allRows = Array.prototype.slice.call(
          trackList.querySelectorAll('.release[data-audio-file], .release[data-audio-src]')
        );
        for (var i = 0; i < allRows.length; i++) {
          var rowFile = allRows[i].getAttribute('data-audio-file') || allRows[i].getAttribute('data-audio-src') || '';
          if (trackFile && rowFile === trackFile) {
            return allRows[i];
          }
          var rowUrl = resolveAudioUrl(
            audioBase,
            allRows[i].getAttribute('data-audio-file'),
            allRows[i].getAttribute('data-audio-src')
          );
          if (rawUrl && rowUrl === rawUrl) {
            return allRows[i];
          }
        }
        return null;
      }

      var initialFeaturedFile = player.getAttribute('data-audio-file') || player.getAttribute('data-audio-src') || '';
      var activeRow =
        findMatchingRow(initialFeaturedFile, currentUrl) ||
        (trackList ? trackList.querySelector('.release.is-active') : null);
      var initialActiveRow = activeRow;
      var initialKicker = kickerEl ? kickerEl.textContent.trim() : 'Featured Track';
      var isLoading = false;
      var isWaveScrubbing = false;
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

      function getCategoryRowsForRow(row) {
        if (!trackList || !trackList.querySelectorAll || !row || !row.getAttribute) {
          return [];
        }
        var rowCats = (row.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
        if (!rowCats.length) {
          return [];
        }
        var allRows = Array.prototype.slice.call(
          trackList.querySelectorAll('.release[data-audio-file], .release[data-audio-src]')
        );
        var catRows = allRows.filter(function (item) {
          var cats = (item.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
          return rowCats.some(function (c) {
            return cats.indexOf(c) !== -1;
          });
        });
        return catRows.length > 1 ? catRows : [];
      }

      function stepTrack(delta, source) {
        var rows = getVisiblePlayableRows();
        if (!rows.length || (activeRow && rows.indexOf(activeRow) === -1)) {
          var categoryRows = getCategoryRowsForRow(activeRow);
          if (categoryRows.length) {
            rows = categoryRows;
          }
        }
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
          if (!isWaveScrubbing && isFinite(audio.duration) && audio.duration > 0) {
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
        currentTrackId =
          row.getAttribute('data-track-id') ||
          getTrackIdFromFile(row.getAttribute('data-audio-file') || row.getAttribute('data-audio-src') || '');
        currentTitle = rowTitleEl ? rowTitleEl.textContent.trim() : 'Track';
        if (shareBtn) {
          shareBtn.setAttribute('aria-label', 'Share ' + currentTitle);
        }
        syncTrackQueryParamInUrl(currentTrackId, getNormalizedCurrentPathname());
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
        bindWaveformScrub(wave, {
          onScrubChange: function (active) {
            isWaveScrubbing = active;
          },
          onPreview: function (ratio) {
            setWaveformProgress(wave, ratio);
            if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
              updateTimeDisplay(ratio * audio.duration, audio.duration);
            }
          },
          onCommit: function (ratio, didDrag) {
            seekToRatio(ratio, didDrag ? 'waveform_scrub' : 'waveform_click');
          },
          onCancel: function () {
            if (audio && loadedUrl === currentUrl && isFinite(audio.duration) && audio.duration > 0) {
              setWaveformProgress(wave, audio.currentTime / audio.duration);
              updateTimeDisplay(audio.currentTime, audio.duration);
            } else {
              setWaveformProgress(wave, 0);
              updateTimeDisplay(0, NaN);
            }
          },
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
          if (
            !hasUserSetPlaybackMode &&
            playbackMode === 'loop' &&
            getVisiblePlayableRows().length > 1 &&
            !(isSharedTrack && row === initialActiveRow)
          ) {
            playbackMode = 'continue';
            syncPlaybackMode();
          }
          if (row === activeRow) {
            syncTrackQueryParamInUrl(currentTrackId, getNormalizedCurrentPathname());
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
          hasUserSetPlaybackMode = true;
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

      if (shareBtn) {
        shareBtn.addEventListener('click', function () {
          var trackId = currentTrackId || getTrackIdFromFile(getCurrentTrackFile());
          var pagePath = getNormalizedCurrentPathname();
          var sectionHash = analyticsCategory === 'raas' ? '#mashups' : '#releases';
          syncTrackQueryParamInUrl(trackId, pagePath);
          var shareUrl = buildTrackShareUrl(pagePath, trackId, sectionHash);
          track(
            audioEventPrefix + '_share',
            getTrackAnalyticsParams({
              share_source: 'main_player',
              share_url: shareUrl,
              track_id: trackId,
            })
          );
          copyText(shareUrl).then(
            function () {
              flashCopied(shareBtn, 'Track link copied to clipboard.');
            },
            function () {
              showToast('Copy this link: ' + shareUrl);
            }
          );
        });
      }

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
        registerCleanup(function () {
          if (typeof window.removeEventListener === 'function') {
            window.removeEventListener('resize', sync);
          }
        });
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
      var sharedPlayerEl = document.querySelector('[data-audio-player][data-shared-track="true"]');
      if (sharedPlayerEl) {
        var sharedCat = sharedPlayerEl.getAttribute('data-shared-track-category') || '';
        if (sharedCat) {
          buttons.forEach(function (button) {
            if (!initialButton && button.getAttribute('data-filter') === sharedCat) {
              initialButton = button;
            }
          });
        }
      }
      if (!initialButton && typeof window !== 'undefined' && window.SitePlayer && typeof window.SitePlayer.getState === 'function') {
        var spState = window.SitePlayer.getState();
        var currentPagePath = window.SiteRouter && typeof window.SiteRouter.normalizePathname === 'function'
          ? window.SiteRouter.normalizePathname(window.location.pathname)
          : window.location.pathname;
        if (
          spState &&
          spState.isActive &&
          spState.source &&
          spState.source.pagePath === currentPagePath &&
          spState.track &&
          spState.track.category
        ) {
          buttons.forEach(function (button) {
            if (!initialButton && button.getAttribute('data-filter') === spState.track.category) {
              initialButton = button;
            }
          });
        }
      }
      if (!initialButton) {
        buttons.forEach(function (button) {
          if (!initialButton && button.getAttribute('aria-pressed') === 'true') {
            initialButton = button;
          }
        });
      }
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

      function applyFilter(activeButton, options) {
        var opts = options || {};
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
        if (sharedPlayerEl && targetEl && targetEl.classList && targetEl.classList.contains('is-scrollable')) {
          var activeSharedRow = targetEl.querySelector ? targetEl.querySelector('.release.is-active') : null;
          if (activeSharedRow && !activeSharedRow.hidden && typeof activeSharedRow.offsetTop === 'number') {
            targetEl.scrollTop = Math.max(0, activeSharedRow.offsetTop - 8);
          }
        }
        syncScrollCue();
        if (!opts.skipQueueSync) {
          document.querySelectorAll('[data-audio-player]').forEach(function (playerEl) {
            if (typeof playerEl._syncQueueForFilter === 'function') {
              playerEl._syncQueueForFilter();
            }
          });
        }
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
            document.querySelectorAll('[data-audio-player]').forEach(function (playerEl) {
              if (typeof playerEl._syncQueueForFilter === 'function') {
                playerEl._syncQueueForFilter();
              }
            });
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
        applyFilter(initialButton, { skipQueueSync: true });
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
    registerCleanup(function () {
      if (typeof window.removeEventListener === 'function') {
        window.removeEventListener('scroll', onScroll);
      }
    });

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
    registerCleanup(function () {
      if (typeof observer.disconnect === 'function') {
        observer.disconnect();
      }
    });
  }

  function initNavDropdowns() {
    var dropdowns = document.querySelectorAll('[data-nav-dropdown]');
    if (!dropdowns || !dropdowns.length) {
      return;
    }

    function setOpen(dropdown, isOpen) {
      var toggle = dropdown.querySelector('[data-nav-dropdown-toggle]');
      var menu = dropdown.querySelector('[data-nav-dropdown-menu]');
      if (!toggle || !menu) {
        return;
      }
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      menu.hidden = !isOpen;
      if (dropdown.classList) {
        dropdown.classList.toggle('is-open', isOpen);
      }
    }

    var cleanups = [];

    dropdowns.forEach(function (dropdown) {
      var toggle = dropdown.querySelector('[data-nav-dropdown-toggle]');
      var menu = dropdown.querySelector('[data-nav-dropdown-menu]');
      if (!toggle || !menu) {
        return;
      }

      var onToggleClick = function (event) {
        event.stopPropagation();
        var nextState = menu.hidden;
        dropdowns.forEach(function (other) {
          if (other !== dropdown) {
            setOpen(other, false);
          }
        });
        setOpen(dropdown, nextState);
      };

      toggle.addEventListener('click', onToggleClick);
      cleanups.push(function () {
        if (typeof toggle.removeEventListener === 'function') {
          toggle.removeEventListener('click', onToggleClick);
        }
      });

      menu.querySelectorAll('a[href]').forEach(function (link) {
        var onLinkClick = function () {
          setOpen(dropdown, false);
        };
        link.addEventListener('click', onLinkClick);
        cleanups.push(function () {
          if (typeof link.removeEventListener === 'function') {
            link.removeEventListener('click', onLinkClick);
          }
        });
      });
    });

    var onDocumentClick = function (event) {
      dropdowns.forEach(function (dropdown) {
        if (!dropdown.contains(event.target)) {
          setOpen(dropdown, false);
        }
      });
    };

    var onDocumentKeydown = function (event) {
      if (event.key !== 'Escape') {
        return;
      }
      dropdowns.forEach(function (dropdown) {
        var menu = dropdown.querySelector('[data-nav-dropdown-menu]');
        var toggle = dropdown.querySelector('[data-nav-dropdown-toggle]');
        if (menu && !menu.hidden) {
          setOpen(dropdown, false);
          if (toggle && typeof toggle.focus === 'function') {
            toggle.focus();
          }
        }
      });
    };

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);
    registerCleanup(function () {
      for (var i = 0; i < cleanups.length; i++) {
        cleanups[i]();
      }
      if (typeof document.removeEventListener === 'function') {
        document.removeEventListener('click', onDocumentClick);
        document.removeEventListener('keydown', onDocumentKeydown);
      }
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    var root = document.documentElement;
    if (!('IntersectionObserver' in window) || !items.length) {
      if (root && root.classList) {
        root.classList.remove('js-reveal');
      }
      items.forEach(function (el) {
        el.classList.add('in');
      });
      return;
    }
    if (root && root.classList) {
      root.classList.add('js-reveal');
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
    registerCleanup(function () {
      if (typeof observer.disconnect === 'function') {
        observer.disconnect();
      }
      if (root && root.classList && !document.querySelectorAll('.reveal').length) {
        root.classList.remove('js-reveal');
      }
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

      var isDestroyed = false;
      var rafId = 0;
      var isVisible = true;
      var visObserver = null;
      if (typeof window.IntersectionObserver === 'function') {
        visObserver = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            isVisible = entry.isIntersecting;
          });
        });
        visObserver.observe(container);
      }

      var lastStepTime = startTime;
      function tick(nowMs) {
        if (isDestroyed) {
          return;
        }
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
        rafId = window.requestAnimationFrame(tick);
      }

      rafId = window.requestAnimationFrame(tick);
      registerCleanup(function () {
        isDestroyed = true;
        if (rafId && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
        if (visObserver && typeof visObserver.disconnect === 'function') {
          visObserver.disconnect();
        }
      });
    });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function hydrateAudioCatalogs() {
    var catalog = typeof window !== 'undefined' ? window.__ROVA_AUDIO_CATALOG : null;
    if (!catalog) {
      return;
    }

    var queryTrack = getQueryTrackParam();
    var currentPagePath = getNormalizedCurrentPathname();

    document.querySelectorAll('[data-audio-player][data-catalog-section]').forEach(function (player) {
      var section = player.getAttribute('data-catalog-section');
      var tracks = section && Array.isArray(catalog[section]) ? catalog[section] : null;
      if (!tracks || !tracks.length) {
        return;
      }

      var featured = tracks[0];
      for (var i = 0; i < tracks.length; i++) {
        if (tracks[i].featured) {
          featured = tracks[i];
          break;
        }
      }

      var matched = queryTrack ? findCatalogTrackByQuery(tracks, queryTrack) : null;
      var targetTrack = matched || featured;
      var targetId =
        targetTrack.id ||
        slugifyTrackValue(targetTrack.title) ||
        getTrackIdFromFile(targetTrack.file);

      player.setAttribute('data-track-id', targetId);
      player.setAttribute('data-audio-file', targetTrack.file);
      player.setAttribute('data-track-title', targetTrack.title);
      player.setAttribute('data-track-duration', targetTrack.duration);

      if (matched) {
        player.setAttribute('data-shared-track', 'true');
        player.setAttribute('data-shared-track-category', matched.category || '');
      } else {
        player.removeAttribute('data-shared-track');
        player.removeAttribute('data-shared-track-category');
      }

      var coverEl = player.querySelector('[data-player-cover]');
      if (coverEl) {
        coverEl.textContent = targetTrack.cover;
      }
      var kickerEl = player.querySelector('[data-player-kicker]');
      if (kickerEl && matched) {
        kickerEl.textContent = 'Shared Track';
      }
      var titleEl = player.querySelector('[data-player-title]');
      if (titleEl) {
        titleEl.textContent = targetTrack.title;
      }
      var metaEl = player.querySelector('[data-player-meta]');
      if (metaEl) {
        metaEl.textContent = targetTrack.meta;
      }
      var playBtn = player.querySelector('[data-play-toggle]');
      if (playBtn) {
        playBtn.setAttribute('aria-label', 'Play ' + targetTrack.title);
      }
      var shareBtn = player.querySelector('[data-player-share]');
      if (shareBtn) {
        shareBtn.setAttribute('aria-label', 'Share ' + targetTrack.title);
      }
      var wave = player.querySelector('[data-waveform]');
      if (wave) {
        wave.setAttribute('data-seed', String(targetTrack.seed));
        wave.setAttribute('data-peaks', targetTrack.peaks);
        wave.setAttribute('data-progress', '0');
      }
      var timeEl = player.querySelector('[data-player-time]');
      if (timeEl) {
        timeEl.textContent = '0:00 / ' + targetTrack.duration;
      }
      if (matched) {
        if (typeof player.querySelectorAll === 'function') {
          player.querySelectorAll('[data-playback-mode]').forEach(function (modeBtn) {
            var mode = modeBtn.getAttribute('data-playback-mode');
            modeBtn.setAttribute('aria-pressed', String(mode === 'loop'));
          });
        }
        syncTrackQueryParamInUrl(targetId, currentPagePath);
      }
    });

    document.querySelectorAll('[data-catalog-list]').forEach(function (listEl) {
      var section = listEl.getAttribute('data-catalog-list');
      var tracks = section && Array.isArray(catalog[section]) ? catalog[section] : null;
      if (!tracks || !tracks.length) {
        return;
      }

      var matched = queryTrack ? findCatalogTrackByQuery(tracks, queryTrack) : null;

      var existingGenerated = listEl.querySelectorAll
        ? Array.prototype.slice.call(listEl.querySelectorAll('[data-catalog-generated="true"]'))
        : [];
      for (var r = 0; r < existingGenerated.length; r++) {
        if (existingGenerated[r].parentNode) {
          existingGenerated[r].parentNode.removeChild(existingGenerated[r]);
        }
      }

      var fragment = document.createDocumentFragment();
      for (var i = 0; i < tracks.length; i++) {
        var trackItem = tracks[i];
        var trackItemId =
          trackItem.id ||
          slugifyTrackValue(trackItem.title) ||
          getTrackIdFromFile(trackItem.file);
        var isRowActive = matched
          ? (trackItem === matched || trackItem.file === matched.file)
          : Boolean(trackItem.featured);
        var li = document.createElement('li');
        li.className = isRowActive ? 'release is-active' : 'release';
        li.setAttribute('data-catalog-generated', 'true');
        li.setAttribute('data-track-id', trackItemId);
        li.setAttribute('data-category', trackItem.category);
        if (trackItem.subcategory) {
          li.setAttribute('data-subcategory', trackItem.subcategory);
        }
        li.setAttribute('data-audio-file', trackItem.file);
        li.setAttribute('data-track-duration', trackItem.duration);
        li.setAttribute('data-seed', String(trackItem.seed));
        li.setAttribute('data-peaks', trackItem.peaks);

        var coverDiv = document.createElement('div');
        coverDiv.className = 'cover';
        coverDiv.setAttribute('aria-hidden', 'true');
        coverDiv.textContent = trackItem.cover;
        li.appendChild(coverDiv);

        var infoDiv = document.createElement('div');
        if (trackItem.subLabel) {
          var headDiv = document.createElement('div');
          headDiv.className = 'release-head';
          var titleDiv = document.createElement('div');
          titleDiv.className = 'release-title';
          titleDiv.textContent = trackItem.title;
          var genreSpan = document.createElement('span');
          genreSpan.className = 'release-genre';
          genreSpan.textContent = trackItem.subLabel;
          headDiv.appendChild(titleDiv);
          headDiv.appendChild(genreSpan);
          infoDiv.appendChild(headDiv);
        } else {
          var plainTitleDiv = document.createElement('div');
          plainTitleDiv.className = 'release-title';
          plainTitleDiv.textContent = trackItem.title;
          infoDiv.appendChild(plainTitleDiv);
        }
        var metaDiv = document.createElement('div');
        metaDiv.className = 'release-meta';
        metaDiv.textContent = trackItem.meta;
        infoDiv.appendChild(metaDiv);
        li.appendChild(infoDiv);

        var linksDiv = document.createElement('div');
        linksDiv.className = 'release-links';
        var rowPlayBtn = document.createElement('button');
        rowPlayBtn.type = 'button';
        rowPlayBtn.className = 'release-play-btn';
        rowPlayBtn.setAttribute('data-release-play', '');
        rowPlayBtn.setAttribute('aria-label', 'Play ' + trackItem.title);
        rowPlayBtn.setAttribute('aria-pressed', 'false');
        var icon = document.createElement('i');
        icon.className = 'fa fa-play';
        icon.setAttribute('aria-hidden', 'true');
        rowPlayBtn.appendChild(icon);
        linksDiv.appendChild(rowPlayBtn);
        li.appendChild(linksDiv);

        fragment.appendChild(li);
      }
      listEl.appendChild(fragment);
    });
  }

  function scrollToSharedTrackPlayer() {
    var sharedPlayer = document.querySelector('[data-audio-player][data-shared-track="true"]');
    if (!sharedPlayer) {
      return;
    }
    var revealAncestor = sharedPlayer.closest ? sharedPlayer.closest('.reveal') : null;
    if (revealAncestor && revealAncestor.classList) {
      revealAncestor.classList.add('in');
    }
    var hash = (typeof window !== 'undefined' && window.location && window.location.hash) || '';
    if (!hash || hash === '#releases' || hash === '#mashups') {
      var targetSection = sharedPlayer.closest ? sharedPlayer.closest('section') : null;
      var scrollTarget = targetSection || sharedPlayer;
      if (scrollTarget && typeof scrollTarget.scrollIntoView === 'function') {
        scrollTarget.scrollIntoView({ behavior: 'auto' });
      }
    }
  }

  function mountPage() {
    unmountPage();
    initEmailLinks();
    initComingSoon();
    initShare();
    initCopy();
    initBioTabs();
    initForms();
    hydrateAudioCatalogs();
    initWaveforms();
    initAudioPlayers();
    initFilters();
    initReleaseScrollWraps();
    initNav();
    initNavDropdowns();
    initReveal();
    scrollToSharedTrackPlayer();
    initArrangementWaveform();
    initYear();
  }

  if (typeof window !== 'undefined') {
    window.PortfolioPage = {
      mount: mountPage,
      unmount: unmountPage,
    };
  }

  if (!(typeof window !== 'undefined' && window.__siteRouterSuppressAutoMount)) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      mountPage();
    } else {
      document.addEventListener('DOMContentLoaded', mountPage);
    }
  }
})();
