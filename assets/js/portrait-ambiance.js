(function () {
  'use strict';

  var AUTO_CYCLE_SECONDS = 4;

  var STYLES = [
    { id: 'drifting-motes', label: 'Drifting ambient motes' },
    { id: 'edge-wave-dust', label: 'Soft organic edge wave and rising dust' },
    { id: 'sonic-ripples', label: 'Expanding sonic ripples' },
    { id: 'ambilight-bleed', label: 'Ambilight color bleed' },
    { id: 'halftone-aura', label: 'Breathing halftone dot-matrix aura' },
    { id: 'terminal-dust', label: 'Terminal monospace dust' },
    { id: 'perimeter-trace', label: 'Slow perimeter light trace' },
    { id: 'data-flow-dashes', label: 'Micro data-flow dashes' },
    { id: 'spectrum-eq', label: 'Perimeter spectrum equalizer' },
    { id: 'vinyl-grooves', label: 'Vinyl grooves and strobe dots' },
    { id: 'midi-roll', label: 'MIDI piano roll drift' },
    { id: 'beatgrid-cues', label: 'Scrolling DJ beatgrid and hot-cue flags' },
    { id: 'phase-scope', label: 'Dual-deck phase oscilloscope' },
    { id: 'vu-meters', label: 'Analog VU needle arcs' },
    { id: 'dj-cue-pulses', label: 'Crossfader and cue-point pulses' },
    { id: 'harmonic-staves', label: 'Harmonic staff ribbons' }
  ];

  var PALETTE = {
    cobalt: '56, 92, 218',
    teal: '0, 103, 120',
    crimson: '220, 20, 60',
    green: '30, 128, 86',
    terracotta: '176, 72, 46',
    amber: '234, 154, 24',
    violet: '124, 77, 226',
    graphite: '51, 51, 51'
  };

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Sample a point, outward normal, and clockwise tangent along a rounded rectangle
   * parameterized by normalized perimeter progress t in [0, 1).
   */
  function sampleRoundedRect(t, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    var straightW = Math.max(0, w - 2 * rad);
    var straightH = Math.max(0, h - 2 * rad);
    var arcLen = Math.PI * 0.5 * rad;
    var perim = 2 * straightW + 2 * straightH + 4 * arcLen;
    if (perim <= 0) {
      return { px: x, py: y, nx: 0, ny: -1, tx: 1, ty: 0 };
    }

    var wrapped = ((t % 1) + 1) % 1;
    var d = wrapped * perim;

    // 1. Top edge (left -> right)
    if (d < straightW) {
      return { px: x + rad + d, py: y, nx: 0, ny: -1, tx: 1, ty: 0 };
    }
    d -= straightW;

    // 2. Top-right corner
    if (d < arcLen) {
      var a1 = -Math.PI * 0.5 + (d / arcLen) * (Math.PI * 0.5);
      var cx1 = x + w - rad;
      var cy1 = y + rad;
      return {
        px: cx1 + Math.cos(a1) * rad,
        py: cy1 + Math.sin(a1) * rad,
        nx: Math.cos(a1),
        ny: Math.sin(a1),
        tx: -Math.sin(a1),
        ty: Math.cos(a1)
      };
    }
    d -= arcLen;

    // 3. Right edge (top -> bottom)
    if (d < straightH) {
      return { px: x + w, py: y + rad + d, nx: 1, ny: 0, tx: 0, ty: 1 };
    }
    d -= straightH;

    // 4. Bottom-right corner
    if (d < arcLen) {
      var a2 = (d / arcLen) * (Math.PI * 0.5);
      var cx2 = x + w - rad;
      var cy2 = y + h - rad;
      return {
        px: cx2 + Math.cos(a2) * rad,
        py: cy2 + Math.sin(a2) * rad,
        nx: Math.cos(a2),
        ny: Math.sin(a2),
        tx: -Math.sin(a2),
        ty: Math.cos(a2)
      };
    }
    d -= arcLen;

    // 5. Bottom edge (right -> left)
    if (d < straightW) {
      return { px: x + w - rad - d, py: y + h, nx: 0, ny: 1, tx: -1, ty: 0 };
    }
    d -= straightW;

    // 6. Bottom-left corner
    if (d < arcLen) {
      var a3 = Math.PI * 0.5 + (d / arcLen) * (Math.PI * 0.5);
      var cx3 = x + rad;
      var cy3 = y + h - rad;
      return {
        px: cx3 + Math.cos(a3) * rad,
        py: cy3 + Math.sin(a3) * rad,
        nx: Math.cos(a3),
        ny: Math.sin(a3),
        tx: -Math.sin(a3),
        ty: Math.cos(a3)
      };
    }
    d -= arcLen;

    // 7. Left edge (bottom -> top)
    if (d < straightH) {
      return { px: x, py: y + h - rad - d, nx: -1, ny: 0, tx: 0, ty: -1 };
    }
    d -= straightH;

    // 8. Top-left corner
    var a4 = Math.PI + (d / arcLen) * (Math.PI * 0.5);
    var cx4 = x + rad;
    var cy4 = y + rad;
    return {
      px: cx4 + Math.cos(a4) * rad,
      py: cy4 + Math.sin(a4) * rad,
      nx: Math.cos(a4),
      ny: Math.sin(a4),
      tx: -Math.sin(a4),
      ty: Math.cos(a4)
    };
  }

  function traceRoundedRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }

  function roundedRectSDF(px, py, cx, cy, hw, hh, r) {
    var qx = Math.abs(px - cx) - (hw - r);
    var qy = Math.abs(py - cy) - (hh - r);
    var outX = Math.max(qx, 0);
    var outY = Math.max(qy, 0);
    return Math.hypot(outX, outY) + Math.min(Math.max(qx, qy), 0) - r;
  }

  var MOTE_COLORS = [
    PALETTE.cobalt,
    PALETTE.crimson,
    PALETTE.teal,
    PALETTE.green,
    PALETTE.amber,
    PALETTE.violet,
    PALETTE.terracotta
  ];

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

  function resolveProductionAudioUrl(file) {
    var trimmedFile = String(file || '').trim();
    if (!trimmedFile) {
      return '';
    }
    var rawUrl;
    if (/^https?:\/\//i.test(trimmedFile) || trimmedFile.charAt(0) === '/' || trimmedFile.charAt(0) === '.') {
      rawUrl = trimmedFile;
    } else {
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
      rawUrl = './assets/audio/' + encodedFile;
    }
    try {
      if (typeof URL === 'function' && typeof window !== 'undefined' && window.location && window.location.href) {
        return new URL(rawUrl, window.location.href).href;
      }
    } catch (e) {}
    return rawUrl;
  }

  function buildProductionFeaturedPayload() {
    var catalog = typeof window !== 'undefined' ? window.__ROVA_AUDIO_CATALOG : null;
    var tracks = catalog && Array.isArray(catalog.production) ? catalog.production : null;
    if (!tracks || !tracks.length) {
      return null;
    }

    var featured = tracks[0];
    for (var i = 0; i < tracks.length; i++) {
      if (tracks[i] && tracks[i].featured) {
        featured = tracks[i];
        break;
      }
    }
    if (!featured || !featured.file) {
      return null;
    }

    var queueEntries = tracks;
    if (featured.category) {
      var sameCategory = tracks.filter(function (item) {
        return item && item.category === featured.category;
      });
      if (sameCategory.length > 1) {
        queueEntries = sameCategory;
      }
    }

    var queue = [];
    var featuredIdx = -1;
    for (var j = 0; j < queueEntries.length; j++) {
      var item = queueEntries[j];
      if (!item || !item.file) {
        continue;
      }
      var isFeat = item === featured || item.file === featured.file;
      if (isFeat && featuredIdx === -1) {
        featuredIdx = queue.length;
      }
      queue.push({
        id: item.id || slugifyTrackValue(item.title) || getTrackIdFromFile(item.file),
        url: resolveProductionAudioUrl(item.file),
        trackFile: item.file,
        title: item.title || 'Track',
        meta: item.meta || '',
        durationLabel: item.duration || '',
        coverText: item.cover || 'ROVA',
        coverImgSrc: '',
        coverImgAlt: '',
        peaks: item.peaks || '',
        seed: item.seed !== undefined && item.seed !== null ? String(item.seed) : '42',
        spotifyHref: '',
        category: item.category || '',
        subcategory: item.subcategory || '',
        isFeatured: isFeat,
        kicker: isFeat ? 'Featured Track' : 'Now playing',
      });
    }

    if (!queue.length || featuredIdx === -1) {
      return null;
    }

    return {
      source: {
        pagePath: '/production/',
        pageLabel: 'Production',
        sectionHash: '#releases',
        analyticsCategory: 'production',
        playEventName: 'production_audio_play',
        audioEventPrefix: 'production_audio',
        album: 'ROVA Production',
      },
      track: queue[featuredIdx],
      queue: queue,
      queueIndex: featuredIdx,
      playbackMode: 'continue',
      playSource: 'home_cassette_drop',
    };
  }

  function createController(options) {
    var host = options.host;
    var wrapper = options.wrapper;
    var canvas = options.canvas;
    var image = options.image;

    if (!host || !wrapper || !canvas) {
      return null;
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    var state = {
      activeIndex: Math.floor(Math.random() * STYLES.length),
      prevIndex: -1,
      fadeProgress: 1,
      time: 0,
      timerElapsed: 0,
      width: 400,
      height: 267,
      pad: 64,
      dpr: 1,
      radius: 16,
      isDestroyed: false,
      isInView: true,
      rafId: 0,
      lastTs: 0,
      lastDt: 0.016,
      pointer: { active: false, x: 0, y: 0 },
      speedScale: 1
    };

    var leftReel = wrapper.querySelector ? wrapper.querySelector('[data-cassette-reel="left"]') : null;
    var rightReel = wrapper.querySelector ? wrapper.querySelector('[data-cassette-reel="right"]') : null;
    var leftTape = wrapper.querySelector ? wrapper.querySelector('[data-cassette-tape="left"]') : null;
    var rightTape = wrapper.querySelector ? wrapper.querySelector('[data-cassette-tape="right"]') : null;
    var titleEl = wrapper.querySelector ? wrapper.querySelector('[data-cassette-title]') : null;
    var loaderBtn = wrapper.querySelector ? wrapper.querySelector('[data-cassette-loader]') : null;
    var dropTimer = null;

    var cassette = {
      playing: false,
      dropping: false,
      progress: 0.35,
      trackTitle: '',
      leftAngle: 0,
      rightAngle: 18,
      lastRenderedTitle: '',
      lastRenderedPlaying: null,
      lastLeftTapeR: '',
      lastRightTapeR: ''
    };

    var motionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    function updateSpeedScale() {
      state.speedScale = motionQuery && motionQuery.matches ? 0.6 : 1;
    }
    updateSpeedScale();

    // --- Style state pools ---

    // 0: Drifting Ambient Motes
    var motes = [];
    for (var m = 0; m < 78; m++) {
      var tPos = ((m / 78) + (Math.random() - 0.5) * 0.04 + 1) % 1;
      motes.push({
        t: tPos,
        age: Math.random(),
        duration: 3.4 + Math.random() * 3.2,
        dist: 30 + Math.random() * 24,
        size: 1.7 + Math.random() * 2.5,
        peakAlpha: 0.62 + Math.random() * 0.28,
        swayAmp: 3.5 + Math.random() * 5.5,
        swayFreq: 1.4 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        upBias: 0.2 + Math.random() * 0.3,
        hasHalo: m % 3 === 0,
        isRing: m % 5 === 0,
        color: MOTE_COLORS[m % MOTE_COLORS.length]
      });
    }

    // 1: Edge Wave + Rising Dust
    var waveDust = [];
    for (var wd = 0; wd < 26; wd++) {
      waveDust.push({
        xFrac: 0.04 + Math.random() * 0.92,
        age: Math.random(),
        duration: 3.6 + Math.random() * 3.2,
        rise: 28 + Math.random() * 28,
        sway: 3 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        size: 1.05 + Math.random() * 1.0,
        peakAlpha: 0.46 + Math.random() * 0.26,
        color: Math.random() < 0.65 ? PALETTE.cobalt : PALETTE.teal
      });
    }

    // 5: Terminal Monospace Dust
    var glyphs = ['+', '\u00d7', '\u00b0', ':', '/', '>'];
    var terminalPool = [];
    for (var tg = 0; tg < 34; tg++) {
      var cr = Math.random();
      terminalPool.push({
        t: ((tg / 34) + (Math.random() - 0.5) * 0.03 + 1) % 1,
        age: Math.random(),
        duration: 4.0 + Math.random() * 3.0,
        dist: 28 + Math.random() * 22,
        glyph: glyphs[tg % glyphs.length],
        isCode: false,
        kind: 'glyph',
        fontSize: 13 + Math.random() * 3.5,
        peakAlpha: 0.60 + Math.random() * 0.26,
        drift: (Math.random() - 0.5) * 8,
        color: cr < 0.35 ? PALETTE.cobalt : cr < 0.70 ? PALETTE.teal : cr < 0.88 ? PALETTE.graphite : PALETTE.crimson
      });
    }

    var codeSpecs = [
      { text: '01011', kind: 'binary', color: PALETTE.green },
      { text: '<T>', kind: 'tag', color: PALETTE.cobalt },
      { text: 'https://', kind: 'url', color: PALETTE.teal },
      { text: '1010', kind: 'binary', color: PALETTE.teal },
      { text: '</>', kind: 'tag', color: PALETTE.crimson },
      { text: '00110', kind: 'binary', color: PALETTE.green },
      { text: '<K,V>', kind: 'tag', color: PALETTE.violet },
      { text: 'wss://', kind: 'url', color: PALETTE.cobalt },
      { text: '1101', kind: 'binary', color: PALETTE.teal },
      { text: '<T>', kind: 'tag', color: PALETTE.cobalt },
      { text: 'https://', kind: 'url', color: PALETTE.teal },
      { text: '10011', kind: 'binary', color: PALETTE.green },
      { text: '<div/>', kind: 'tag', color: PALETTE.teal },
      { text: '://', kind: 'url', color: PALETTE.graphite },
      { text: '0110', kind: 'binary', color: PALETTE.green },
      { text: '<T>', kind: 'tag', color: PALETTE.violet },
      { text: 'http://', kind: 'url', color: PALETTE.cobalt },
      { text: '</>', kind: 'tag', color: PALETTE.crimson }
    ];
    var longIdx = 0;
    var shortIdx = 0;
    for (var cs = 0; cs < codeSpecs.length; cs++) {
      var spec = codeSpecs[cs];
      var codeT;
      if (spec.text.length > 4) {
        var edgeBase = longIdx % 2 === 0 ? 0.05 : 0.55;
        var slot = Math.floor(longIdx / 2);
        codeT = edgeBase + ((slot * 0.042 + Math.random() * 0.015) % 0.19);
        longIdx += 1;
      } else {
        codeT = ((shortIdx / 9) + 0.03 + (Math.random() - 0.5) * 0.03 + 1) % 1;
        shortIdx += 1;
      }
      terminalPool.push({
        t: codeT,
        age: Math.random(),
        duration: 4.4 + Math.random() * 3.0,
        dist: 24 + Math.random() * 20,
        glyph: spec.text,
        isCode: true,
        kind: spec.kind,
        fontSize: 8.5 + Math.random() * 1.8,
        peakAlpha: 0.54 + Math.random() * 0.24,
        drift: (Math.random() - 0.5) * 6,
        color: spec.color
      });
    }

    // 7: Micro Data-Flow Dashes
    var dashColors = [
      PALETTE.cobalt,
      PALETTE.crimson,
      PALETTE.teal,
      PALETTE.green,
      PALETTE.amber,
      PALETTE.violet,
      PALETTE.terracotta
    ];
    var dashes = [];
    for (var df = 0; df < 76; df++) {
      var side = df % 4;
      dashes.push({
        side: side,
        along: 0.04 + Math.random() * 0.92,
        age: Math.random(),
        duration: 1.8 + Math.random() * 1.9,
        dist: 28 + Math.random() * 26,
        length: 9 + Math.random() * 14,
        width: df % 4 === 0 ? 2.4 : 1.7,
        peakAlpha: 0.62 + Math.random() * 0.28,
        color: dashColors[df % dashColors.length]
      });
    }

    // 8: Perimeter Spectrum Equalizer
    var eqBarCount = 48;
    var eqPeaks = [];
    var eqBarSpecs = [];
    for (var eqi = 0; eqi < eqBarCount; eqi++) {
      eqPeaks.push(0.15);
      var eqFrac = eqi / eqBarCount;
      // Smoothly classify side along rounded rect: top (~0..0.28), right (~0.28..0.5), bottom (~0.5..0.78), left (~0.78..1)
      var sideId = eqFrac < 0.28 ? 0 : eqFrac < 0.50 ? 1 : eqFrac < 0.78 ? 2 : 3;
      var hashA = 0.5 + 0.5 * Math.sin(eqi * 2.39996 + 0.4);
      var hashB = 0.5 + 0.5 * Math.cos(eqi * 1.61803 + 1.1);
      var baseSpeed, travelDir, sidePhase, sideGain, transientPow;
      if (sideId === 0) {
        // Top: flowing mid-range crest
        baseSpeed = 2.4;
        travelDir = 1;
        sidePhase = 0.0;
        sideGain = 1.02;
        transientPow = 1.35;
      } else if (sideId === 1) {
        // Right: snappy high-mid / hi-hat flutter
        baseSpeed = 4.15;
        travelDir = -1;
        sidePhase = 1.4;
        sideGain = 1.10;
        transientPow = 1.55;
      } else if (sideId === 2) {
        // Bottom: counter-phase rolling groove
        baseSpeed = 1.75;
        travelDir = -1;
        sidePhase = 2.7;
        sideGain = 0.96;
        transientPow = 1.30;
      } else {
        // Left: punchy bass / sub thump
        baseSpeed = 1.25;
        travelDir = 1;
        sidePhase = 0.75;
        sideGain = 1.16;
        transientPow = 1.85;
      }
      eqBarSpecs.push({
        side: sideId,
        speed: baseSpeed * (0.78 + hashA * 0.54),
        speedScale: 0.78 + hashA * 0.54,
        travelDir: travelDir,
        phase: sidePhase + hashB * 2.1,
        ampScale: sideGain * (0.82 + hashB * 0.36),
        transientPow: transientPow
      });
    }

    // 10: MIDI Piano Roll Waterfall (choreographed 16-beat score, 5 columns per side)
    var MIDI_LOOP_BEATS = 16;
    var MIDI_COLS = 5;
    var MIDI_SCROLL_BPS = 2.1;
    var MIDI_WINDOW_BEATS = 9.0;
    var midiNotes = [
      // Left side (drifts upward): rising synth arpeggio + 2-note chord stabs
      { side: 0, col: 0, beat: 0.0, dur: 1.4, color: PALETTE.cobalt, isAccent: false },
      { side: 0, col: 0, beat: 6.0, dur: 1.2, color: PALETTE.crimson, isAccent: true },
      { side: 0, col: 0, beat: 13.2, dur: 1.2, color: PALETTE.teal, isAccent: false },
      { side: 0, col: 1, beat: 3.2, dur: 1.3, color: PALETTE.teal, isAccent: false },
      { side: 0, col: 1, beat: 9.5, dur: 1.6, color: PALETTE.violet, isAccent: false },
      { side: 0, col: 2, beat: 0.8, dur: 1.2, color: PALETTE.teal, isAccent: false },
      { side: 0, col: 2, beat: 6.0, dur: 1.5, color: PALETTE.cobalt, isAccent: true },
      { side: 0, col: 2, beat: 12.6, dur: 1.6, color: PALETTE.crimson, isAccent: true },
      { side: 0, col: 3, beat: 4.4, dur: 1.8, color: PALETTE.violet, isAccent: false },
      { side: 0, col: 3, beat: 11.2, dur: 1.4, color: PALETTE.cobalt, isAccent: false },
      { side: 0, col: 4, beat: 1.8, dur: 1.6, color: PALETTE.crimson, isAccent: true },
      { side: 0, col: 4, beat: 8.2, dur: 1.3, color: PALETTE.teal, isAccent: false },

      // Right side (drifts downward): syncopated waterfall bass + open-fifth chord
      { side: 1, col: 0, beat: 2.8, dur: 1.8, color: PALETTE.teal, isAccent: false },
      { side: 1, col: 0, beat: 10.0, dur: 1.4, color: PALETTE.crimson, isAccent: true },
      { side: 1, col: 1, beat: 0.5, dur: 1.6, color: PALETTE.cobalt, isAccent: false },
      { side: 1, col: 1, beat: 7.2, dur: 1.3, color: PALETTE.violet, isAccent: false },
      { side: 1, col: 1, beat: 13.2, dur: 1.2, color: PALETTE.teal, isAccent: false },
      { side: 1, col: 2, beat: 5.5, dur: 1.6, color: PALETTE.crimson, isAccent: true },
      { side: 1, col: 2, beat: 11.8, dur: 1.5, color: PALETTE.cobalt, isAccent: false },
      { side: 1, col: 3, beat: 1.6, dur: 1.2, color: PALETTE.teal, isAccent: false },
      { side: 1, col: 3, beat: 8.4, dur: 1.8, color: PALETTE.cobalt, isAccent: false },
      { side: 1, col: 3, beat: 14.2, dur: 1.1, color: PALETTE.violet, isAccent: false },
      { side: 1, col: 4, beat: 4.2, dur: 1.4, color: PALETTE.violet, isAccent: false },
      { side: 1, col: 4, beat: 10.0, dur: 1.4, color: PALETTE.crimson, isAccent: true }
    ];

    // 11: Beatgrid & Hot-Cue Flags (precomputed 16-beat periodic waveform tables)
    var BEATGRID_LOOP_BEATS = 16;
    var BEATGRID_BARS_PER_BEAT = 6;
    var BEATGRID_SAMPLES = BEATGRID_LOOP_BEATS * BEATGRID_BARS_PER_BEAT;

    function buildBeatgridWaveTable(phase) {
      var table = [];
      for (var s = 0; s < BEATGRID_SAMPLES; s++) {
        var beatPos = s / BEATGRID_BARS_PER_BEAT;
        var beatFrac = (s % BEATGRID_BARS_PER_BEAT) / BEATGRID_BARS_PER_BEAT;
        var beatInBar = Math.floor(beatPos) % 4;
        var kick = Math.exp(-beatFrac * 7.0) * (beatInBar === 0 ? 0.60 : 0.45);
        var snare = (beatInBar === 1 || beatInBar === 3) ? Math.exp(-beatFrac * 8.5) * 0.28 : 0;
        var groove =
          0.18 +
          0.16 * Math.abs(Math.sin(beatPos * Math.PI * 2 + phase)) +
          0.10 * Math.abs(Math.cos(beatPos * Math.PI * 4 - phase * 0.5));
        var phrase = 0.72 + 0.28 * Math.sin(beatPos * 0.39 + phase);
        var amp = clamp((kick + snare + groove) * phrase, 0.14, 1.0);

        var band = 1;
        if (beatFrac < 0.17 && amp > 0.56) {
          band = 0;
        } else if (beatFrac >= 0.45 && beatFrac <= 0.68) {
          band = 2;
        }
        table.push({ amp: amp, band: band });
      }
      return table;
    }

    var beatgridWaveTables = [buildBeatgridWaveTable(0), buildBeatgridWaveTable(1.8)];

    // 14: Crossfader & Cue-Point Pulses
    var cuePings = [
      { age: 0.00, color: PALETTE.crimson },
      { age: 0.25, color: PALETTE.teal },
      { age: 0.50, color: PALETTE.cobalt },
      { age: 0.75, color: PALETTE.crimson }
    ];

    // 15: Harmonic Staff Ribbons
    var staveNotes = [];
    for (var sn = 0; sn < 14; sn++) {
      var sCr = Math.random();
      staveNotes.push({
        edge: sn % 2,
        lineIdx: sn % 5,
        u: Math.random(),
        speed: 0.075 + Math.random() * 0.055,
        isAccent: sCr > 0.78,
        color: sCr < 0.45 ? PALETTE.cobalt : sCr < 0.78 ? PALETTE.teal : PALETTE.crimson
      });
    }

    var halftonePoints = [];

    function rebuildHalftonePoints() {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var cx = x0 + w * 0.5;
      var cy = y0 + h * 0.5;
      var hw = w * 0.5;
      var hh = h * 0.5;
      var r = state.radius;
      var maxDist = Math.min(52, state.pad - 4);
      var step = 9;

      var minX = Math.max(4, Math.floor((x0 - maxDist) / step) * step);
      var maxX = Math.min(w + state.pad * 2 - 4, x0 + w + maxDist);
      var minY = Math.max(4, Math.floor((y0 - maxDist) / step) * step);
      var maxY = Math.min(h + state.pad * 2 - 4, y0 + h + maxDist);

      halftonePoints = [];
      for (var gx = minX; gx <= maxX; gx += step) {
        for (var gy = minY; gy <= maxY; gy += step) {
          var d = roundedRectSDF(gx, gy, cx, cy, hw, hh, r);
          if (d < 3 || d > maxDist) continue;
          halftonePoints.push({
            gx: gx,
            gy: gy,
            d: d,
            falloff: Math.pow(1 - (d - 3) / (maxDist - 3), 1.25),
            ang: Math.atan2(gy - cy, gx - cx)
          });
        }
      }
    }

    function syncSize() {
      var wrapRect = wrapper.getBoundingClientRect();
      var canvasRect = canvas.getBoundingClientRect();

      var w = wrapRect.width || 400;
      var h = wrapRect.height || 267;
      var computedPad = 64;
      if (canvasRect.width > w + 4) {
        computedPad = Math.round((canvasRect.width - w) * 0.5);
      }

      state.width = w;
      state.height = h;
      state.pad = clamp(computedPad, 24, 96);
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);

      var totalW = Math.round(state.width + state.pad * 2);
      var totalH = Math.round(state.height + state.pad * 2);
      canvas.width = Math.round(totalW * state.dpr);
      canvas.height = Math.round(totalH * state.dpr);
      rebuildHalftonePoints();
    }

    function syncHostAttribute() {
      var style = STYLES[state.activeIndex];
      host.setAttribute('data-ambiance-style', style.id);
    }

    function syncCassettePlayback(dt) {
      var sp = typeof window !== 'undefined' ? window.SitePlayer : null;
      var st = sp && typeof sp.getState === 'function' ? sp.getState() : null;
      var isPlaying = (st && typeof st.isPlaying === 'boolean')
        ? st.isPlaying
        : (sp && typeof sp.isPlaying === 'function' ? Boolean(sp.isPlaying()) : false);

      var progress = 0.35;
      if (st && typeof st.duration === 'number' && st.duration > 0 && typeof st.currentTime === 'number') {
        progress = clamp(st.currentTime / st.duration, 0, 1);
      }

      var rawTitle = st && st.track && st.track.title ? String(st.track.title).trim() : '';
      var displayTitle = rawTitle.length > 42 ? rawTitle.slice(0, 41).trim() + '\u2026' : (rawTitle || 'NOW PLAYING');

      cassette.playing = isPlaying;
      cassette.progress = progress;
      cassette.trackTitle = rawTitle;

      if (isPlaying !== cassette.lastRenderedPlaying) {
        cassette.lastRenderedPlaying = isPlaying;
        if (isPlaying) {
          wrapper.classList.add('is-cassette-playing');
        } else {
          if (dropTimer !== null) {
            clearTimeout(dropTimer);
            dropTimer = null;
          }
          cassette.dropping = false;
          wrapper.classList.remove('is-cassette-dropping');
          wrapper.classList.remove('is-cassette-playing');
        }
        host.setAttribute('data-portrait-cassette', isPlaying ? 'playing' : 'idle');
        if (loaderBtn) {
          loaderBtn.disabled = isPlaying;
          loaderBtn.setAttribute('aria-hidden', isPlaying ? 'true' : 'false');
          loaderBtn.setAttribute('tabindex', isPlaying ? '-1' : '0');
        }
      }

      if (isPlaying) {
        cassette.leftAngle = (cassette.leftAngle - dt * (115 + cassette.progress * 30)) % 360;
        cassette.rightAngle = (cassette.rightAngle - dt * (145 - cassette.progress * 30)) % 360;

        if (leftReel) {
          leftReel.setAttribute('transform', 'rotate(' + cassette.leftAngle.toFixed(2) + ' 184 158)');
        }
        if (rightReel) {
          rightReel.setAttribute('transform', 'rotate(' + cassette.rightAngle.toFixed(2) + ' 416 158)');
        }
        if (leftTape) {
          var nextLeftR = lerp(104, 68, cassette.progress).toFixed(1);
          if (nextLeftR !== cassette.lastLeftTapeR) {
            cassette.lastLeftTapeR = nextLeftR;
            leftTape.setAttribute('r', nextLeftR);
          }
        }
        if (rightTape) {
          var nextRightR = lerp(68, 104, cassette.progress).toFixed(1);
          if (nextRightR !== cassette.lastRightTapeR) {
            cassette.lastRightTapeR = nextRightR;
            rightTape.setAttribute('r', nextRightR);
          }
        }
        if (titleEl && displayTitle !== cassette.lastRenderedTitle) {
          cassette.lastRenderedTitle = displayTitle;
          titleEl.textContent = displayTitle;
        }
      }
    }

    function setStyleIndex(nextIndex) {
      var clamped = clamp(Math.round(nextIndex), 0, STYLES.length - 1);
      if (clamped !== state.activeIndex) {
        state.prevIndex = state.activeIndex;
        state.activeIndex = clamped;
        state.fadeProgress = 0;
      }
      syncHostAttribute();
    }

    // --- Renderers for all 8 styles ---

    function renderDriftingMotes(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var totalW = w + state.pad * 2;
      var totalH = h + state.pad * 2;
      var maxTravel = Math.max(16, state.pad - 8);

      ctx.save();
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var p = m.age;
        var pt = sampleRoundedRect(m.t, x0, y0, w, h, r);
        var fade = Math.pow(Math.sin(p * Math.PI), 0.75);
        var twinkle = 0.84 + 0.16 * Math.sin(state.time * 2.6 + m.phase);
        var travel = 2 + p * Math.min(m.dist, maxTravel);
        var sway = Math.sin(state.time * m.swayFreq + m.phase) * m.swayAmp * p;

        var px = pt.px + pt.nx * travel + pt.tx * sway;
        var py = pt.py + pt.ny * travel + pt.ty * sway - m.upBias * travel * 0.45;

        if (state.pointer.active) {
          var dx = px - state.pointer.x;
          var dy = py - state.pointer.y;
          var dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 56) {
            var push = (1 - dist / 56) * 10;
            px += (dx / dist) * push;
            py += (dy / dist) * push;
          }
        }

        px = clamp(px, 6, totalW - 6);
        py = clamp(py, 6, totalH - 6);
        var moteAlpha = clamp(m.peakAlpha * fade * twinkle, 0, 0.96) * alpha;

        if (m.hasHalo) {
          ctx.fillStyle = 'rgba(' + m.color + ', ' + (moteAlpha * 0.22).toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(px, py, m.size * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        if (m.isRing) {
          ctx.strokeStyle = 'rgba(' + m.color + ', ' + moteAlpha.toFixed(4) + ')';
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.arc(px, py, m.size + 0.6, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(' + m.color + ', ' + moteAlpha.toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(px, py, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function renderEdgeWaveDust(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var r = state.radius;
      var t = state.time;

      var padScale = Math.min(1, state.pad / 48);

      // Two layered organic waves hugging the top edge
      var layers = [
        { ampA: 8.5 * padScale, ampB: 4.5 * padScale, freqA: 0.022, freqB: 0.041, speedA: 0.55, speedB: -0.4, base: 13 * padScale, fillAlpha: 0.36, lineAlpha: 0.78, lineWidth: 2.0, color: PALETTE.cobalt },
        { ampA: 7.0 * padScale, ampB: 4.0 * padScale, freqA: 0.028, freqB: 0.052, speedA: -0.45, speedB: 0.5, base: 19 * padScale, fillAlpha: 0.28, lineAlpha: 0.68, lineWidth: 1.75, color: PALETTE.teal }
      ];

      for (var l = 0; l < layers.length; l++) {
        var lay = layers[l];
        var steps = 44;
        var startX = x0 + r + 2;
        var endX = x0 + w - r - 2;

        ctx.beginPath();
        ctx.moveTo(startX, y0 + 2);
        for (var s = 0; s <= steps; s++) {
          var frac = s / steps;
          var sx = lerp(startX, endX, frac);
          var edgeTaper = Math.pow(Math.sin(frac * Math.PI), 1.4);
          var wave =
            Math.sin(sx * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx * lay.freqB + t * lay.speedB) * lay.ampB;
          var sy = (y0 + 1.5) - Math.max(0, lay.base + wave) * edgeTaper;
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(endX, y0 + 2);
        ctx.closePath();

        var fillPeak = clamp(lay.fillAlpha, 0, 0.55) * alpha;
        var grad = ctx.createLinearGradient(0, y0 - Math.round(34 * padScale), 0, y0 + 2);
        grad.addColorStop(0, 'rgba(' + lay.color + ', ' + (fillPeak * 0.06).toFixed(4) + ')');
        grad.addColorStop(0.45, 'rgba(' + lay.color + ', ' + (fillPeak * 0.55).toFixed(4) + ')');
        grad.addColorStop(1, 'rgba(' + lay.color + ', ' + fillPeak.toFixed(4) + ')');
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate crest line fading out smoothly at both ends
        ctx.beginPath();
        for (var s2 = 0; s2 <= steps; s2++) {
          var frac2 = s2 / steps;
          var sx2 = lerp(startX, endX, frac2);
          var edgeTaper2 = Math.pow(Math.sin(frac2 * Math.PI), 1.4);
          var wave2 =
            Math.sin(sx2 * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx2 * lay.freqB + t * lay.speedB) * lay.ampB;
          var sy2 = (y0 + 1.5) - Math.max(0, lay.base + wave2) * edgeTaper2;
          if (s2 === 0) ctx.moveTo(sx2, sy2);
          else ctx.lineTo(sx2, sy2);
        }
        var crestAlpha = clamp(lay.lineAlpha, 0, 0.9) * alpha;
        var lineGrad = ctx.createLinearGradient(startX, 0, endX, 0);
        lineGrad.addColorStop(0, 'rgba(' + lay.color + ', 0)');
        lineGrad.addColorStop(0.16, 'rgba(' + lay.color + ', ' + crestAlpha.toFixed(4) + ')');
        lineGrad.addColorStop(0.84, 'rgba(' + lay.color + ', ' + crestAlpha.toFixed(4) + ')');
        lineGrad.addColorStop(1, 'rgba(' + lay.color + ', 0)');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = lay.lineWidth;
        ctx.stroke();
      }

      // Rising dust off the crests
      var dustSpanW = Math.max(20, w - r * 2);
      for (var i = 0; i < waveDust.length; i++) {
        var wd = waveDust[i];
        var p = wd.age;
        var fade = Math.sin(p * Math.PI);
        var px = x0 + r + wd.xFrac * dustSpanW + Math.sin(t * 1.1 + wd.phase) * wd.sway * p;
        var py = y0 - 4 - p * wd.rise;

        ctx.fillStyle = 'rgba(' + wd.color + ', ' + (clamp(wd.peakAlpha * fade, 0, 0.92) * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(px, py, wd.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderSonicRipples(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var period = 5.6;
      var count = 4;

      ctx.save();
      ctx.lineWidth = 1.35;

      for (var i = 0; i < count; i++) {
        var phase = ((state.time / period) + i / count) % 1;
        var expand = phase * Math.min(52, state.pad - 4);
        var contourAlpha = Math.sin(phase * Math.PI) * 0.56 * alpha;
        var color = i % 3 === 0 ? PALETTE.cobalt : i % 3 === 1 ? PALETTE.teal : PALETTE.crimson;

        ctx.strokeStyle = 'rgba(' + color + ', ' + contourAlpha.toFixed(4) + ')';
        ctx.shadowColor = 'rgba(' + color + ', ' + (contourAlpha * 0.7).toFixed(4) + ')';
        ctx.shadowBlur = 4;
        traceRoundedRectPath(ctx, x0 - expand, y0 - expand, w + expand * 2, h + expand * 2, r + expand);
        ctx.stroke();
      }

      ctx.restore();
    }

    function renderAmbilightBleed(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var totalW = w + state.pad * 2;
      var totalH = h + state.pad * 2;
      var t = state.time;

      var edgeInsetX = Math.min(w * 0.08, state.pad * 0.22);
      var edgeInsetY = Math.min(h * 0.08, state.pad * 0.22);
      var swayX = Math.min(w * 0.28, state.pad * 1.45);
      var swayY = Math.min(h * 0.26, state.pad * 1.15);
      var radialSway = state.pad * 0.22;

      var blobs = [
        { cxBase: x0 + edgeInsetX, cyBase: y0 + h * 0.48, dx: radialSway, dy: swayY, radScale: 2.0, period: 5.5, phase: 0.0, peak: 0.78, color: PALETTE.green },
        { cxBase: x0 + w * 0.38, cyBase: y0 + edgeInsetY, dx: swayX, dy: radialSway, radScale: 2.05, period: 6.4, phase: 1.4, peak: 0.82, color: PALETTE.cobalt },
        { cxBase: x0 + w - edgeInsetX, cyBase: y0 + h * 0.36, dx: radialSway, dy: swayY, radScale: 2.0, period: 5.2, phase: 2.7, peak: 0.78, color: PALETTE.cobalt },
        { cxBase: x0 + w - edgeInsetX - swayX * 0.32, cyBase: y0 + h - edgeInsetY - swayY * 0.32, dx: swayX * 0.45, dy: swayY * 0.45, radScale: 1.9, period: 6.8, phase: 4.1, peak: 0.76, color: PALETTE.terracotta },
        { cxBase: x0 + w * 0.40, cyBase: y0 + h - edgeInsetY, dx: swayX, dy: radialSway, radScale: 1.95, period: 5.8, phase: 5.2, peak: 0.76, color: PALETTE.teal }
      ];

      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var angle = (t / b.period) * Math.PI * 2 + b.phase;
        var cx = clamp(b.cxBase + Math.sin(angle) * b.dx, 26, totalW - 26);
        var cy = clamp(b.cyBase + Math.cos(angle * 0.85) * b.dy, 26, totalH - 26);
        var maxSafeRadius = Math.max(24, Math.min(cx, cy, totalW - cx, totalH - cy) - 2);
        var radius = Math.min(state.pad * b.radScale, maxSafeRadius);
        var breath = 0.88 + 0.12 * Math.sin(angle * 1.3);
        var peak = clamp(b.peak * breath, 0, 0.95) * alpha;

        var grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
        grad.addColorStop(0, 'rgba(' + b.color + ', ' + peak.toFixed(4) + ')');
        grad.addColorStop(0.38, 'rgba(' + b.color + ', ' + (peak * 0.84).toFixed(4) + ')');
        grad.addColorStop(0.65, 'rgba(' + b.color + ', ' + (peak * 0.46).toFixed(4) + ')');
        grad.addColorStop(0.84, 'rgba(' + b.color + ', ' + (peak * 0.16).toFixed(4) + ')');
        grad.addColorStop(1, 'rgba(' + b.color + ', 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderHalftoneAura(alpha) {
      var t = state.time;

      for (var i = 0; i < halftonePoints.length; i++) {
        var pt = halftonePoints[i];
        var wave = 0.5 + 0.5 * Math.sin(pt.d * 0.14 - t * 1.4 + pt.ang * 2);
        var dotRadius = 0.95 + pt.falloff * (1.05 + wave * 0.95);
        var dotAlpha = clamp(0.14 + pt.falloff * (0.38 + wave * 0.32), 0, 0.92) * alpha;

        var color = wave > 0.84 ? PALETTE.crimson : wave > 0.45 ? PALETTE.teal : PALETTE.cobalt;
        ctx.fillStyle = 'rgba(' + color + ', ' + dotAlpha.toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(pt.gx, pt.gy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderTerminalDust(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var totalW = w + state.pad * 2;
      var totalH = h + state.pad * 2;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (var i = 0; i < terminalPool.length; i++) {
        var item = terminalPool[i];
        var p = item.age;
        var fade = Math.pow(Math.sin(p * Math.PI), 0.75);
        var pt = sampleRoundedRect(item.t, x0, y0, w, h, r);
        var maxTravel = Math.max(16, state.pad - 10);
        var travel = 6 + p * Math.min(item.dist, Math.max(8, maxTravel - 6));
        var halfW = item.isCode ? Math.max(10, item.glyph.length * item.fontSize * 0.32 + 3) : 10;
        var px = clamp(pt.px + pt.nx * travel + pt.tx * item.drift * p, halfW, totalW - halfW);
        var py = clamp(pt.py + pt.ny * travel + pt.ty * item.drift * p, 10, totalH - 10);

        var displayText = item.glyph;
        if (item.kind === 'binary') {
          var flipIdx = Math.floor(state.time * 2.2 + i) % item.glyph.length;
          var flippedBit = item.glyph.charAt(flipIdx) === '0' ? '1' : '0';
          displayText = item.glyph.slice(0, flipIdx) + flippedBit + item.glyph.slice(flipIdx + 1);
        }

        ctx.font = '600 ' + item.fontSize.toFixed(1) + "px 'SF Mono', Menlo, Monaco, 'Courier New', monospace";
        ctx.fillStyle = 'rgba(' + item.color + ', ' + (clamp(item.peakAlpha * fade, 0, 0.96) * alpha).toFixed(4) + ')';
        ctx.fillText(displayText, px, py);
      }

      ctx.restore();
    }

    function renderPerimeterTrace(alpha) {
      var offset = 6;
      var x0 = state.pad - offset;
      var y0 = state.pad - offset;
      var w = state.width + offset * 2;
      var h = state.height + offset * 2;
      var r = state.radius + offset;

      ctx.save();
      ctx.strokeStyle = 'rgba(0, 0, 0, ' + (0.16 * alpha).toFixed(4) + ')';
      ctx.lineWidth = 1;
      traceRoundedRectPath(ctx, x0, y0, w, h, r);
      ctx.stroke();

      var loopSec = 12;
      var headA = (state.time / loopSec) % 1;
      var headB = (headA + 0.5) % 1;
      var heads = [
        { pos: headA, colorA: PALETTE.teal, colorB: PALETTE.cobalt },
        { pos: headB, colorA: PALETTE.crimson, colorB: PALETTE.cobalt }
      ];

      var segs = 40;
      var tailSpan = 0.20;
      var auraR = Math.min(26, Math.max(14, state.pad - offset - 4));
      ctx.lineCap = 'round';

      for (var c = 0; c < heads.length; c++) {
        var comet = heads[c];
        for (var s = 0; s < segs; s++) {
          var f0 = s / segs;
          var f1 = (s + 1) / segs;
          var p0 = sampleRoundedRect(comet.pos - f0 * tailSpan, x0, y0, w, h, r);
          var p1 = sampleRoundedRect(comet.pos - f1 * tailSpan, x0, y0, w, h, r);
          var segAlpha = clamp(Math.pow(1 - f0, 1.5) * 0.86, 0, 0.96) * alpha;
          var segWidth = lerp(3.4, 0.8, f0);
          var useColor = f0 < 0.5 ? comet.colorA : comet.colorB;

          ctx.strokeStyle = 'rgba(' + useColor + ', ' + segAlpha.toFixed(4) + ')';
          ctx.lineWidth = segWidth;
          ctx.beginPath();
          ctx.moveTo(p0.px, p0.py);
          ctx.lineTo(p1.px, p1.py);
          ctx.stroke();
        }

        // Moving radial aura + breathing orbital border ring + larger luminous core dot
        var headPt = sampleRoundedRect(comet.pos, x0, y0, w, h, r);
        var auraGrad = ctx.createRadialGradient(headPt.px, headPt.py, 2, headPt.px, headPt.py, auraR);
        auraGrad.addColorStop(0, 'rgba(' + comet.colorA + ', ' + (0.42 * alpha).toFixed(4) + ')');
        auraGrad.addColorStop(0.42, 'rgba(' + comet.colorA + ', ' + (0.22 * alpha).toFixed(4) + ')');
        auraGrad.addColorStop(0.75, 'rgba(' + comet.colorA + ', ' + (0.07 * alpha).toFixed(4) + ')');
        auraGrad.addColorStop(1, 'rgba(' + comet.colorA + ', 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, auraR, 0, Math.PI * 2);
        ctx.fill();

        var ringR = 8.5 + Math.sin(state.time * 2.4 + c * Math.PI) * 1.1;
        ctx.strokeStyle = 'rgba(' + comet.colorA + ', ' + (0.58 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(' + comet.colorA + ', ' + (0.96 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.65 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function renderDataFlowDashes(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var maxReach = Math.max(16, state.pad - 6);
      var spanW = Math.max(20, w - r * 2 - 4);
      var spanH = Math.max(20, h - r * 2 - 4);

      ctx.save();
      ctx.lineCap = 'round';

      for (var i = 0; i < dashes.length; i++) {
        var d = dashes[i];
        var p = d.age;
        var fade = Math.pow(Math.sin(p * Math.PI), 0.8);
        var segLen = Math.min(d.length, maxReach * 0.55);
        var maxTravel = Math.max(4, maxReach - segLen);
        var travel = 2 + p * Math.min(d.dist, maxTravel);
        var ax, ay, bx, by;

        if (d.side === 0) {
          // Top edge moving up
          ax = x0 + r + 2 + d.along * spanW;
          ay = y0 - travel;
          bx = ax;
          by = ay - segLen;
        } else if (d.side === 1) {
          // Right edge moving right
          ax = x0 + w + travel;
          ay = y0 + r + 2 + d.along * spanH;
          bx = ax + segLen;
          by = ay;
        } else if (d.side === 2) {
          // Bottom edge moving down
          ax = x0 + r + 2 + d.along * spanW;
          ay = y0 + h + travel;
          bx = ax;
          by = ay + segLen;
        } else {
          // Left edge moving left
          ax = x0 - travel;
          ay = y0 + r + 2 + d.along * spanH;
          bx = ax - segLen;
          by = ay;
        }

        var dashAlpha = clamp(d.peakAlpha * fade, 0, 0.96) * alpha;
        var streakGrad = ctx.createLinearGradient(ax, ay, bx, by);
        streakGrad.addColorStop(0, 'rgba(' + d.color + ', ' + (dashAlpha * 0.12).toFixed(4) + ')');
        streakGrad.addColorStop(1, 'rgba(' + d.color + ', ' + dashAlpha.toFixed(4) + ')');

        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Crisp leading spark dot
        var sparkAlpha = clamp(dashAlpha * 1.08, 0, 0.98);
        var sparkR = d.width * 0.72;
        ctx.fillStyle = 'rgba(' + d.color + ', ' + sparkAlpha.toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(bx, by, sparkR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function renderSpectrumEq(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var dt = clamp(state.lastDt || 0.016, 0.001, 0.1);
      var maxBarLen = Math.max(14, Math.min(44, state.pad - 12));
      var baseOffset = 4;

      ctx.save();
      ctx.lineCap = 'round';

      for (var i = 0; i < eqBarCount; i++) {
        var frac = i / eqBarCount;
        var pt = sampleRoundedRect(frac, x0, y0, w, h, r);
        var spec = eqBarSpecs[i];

        // Multi-layered dynamic envelope with per-side speed, wave direction, and punch
        var primary = 0.5 + 0.5 * Math.sin(t * spec.speed - spec.travelDir * i * 0.46 + spec.phase);
        var harmonic = 0.5 + 0.5 * Math.sin(t * (spec.speed * 1.72) + spec.travelDir * i * 0.85 + spec.phase * 0.6);
        var crest = 0.5 + 0.5 * Math.sin(t * (spec.speed * 0.48) - spec.travelDir * frac * Math.PI * 4 + spec.side * 1.5);
        var shaped = Math.pow(clamp(primary * 0.52 + harmonic * 0.28 + crest * 0.20, 0, 1), spec.transientPow);
        var rawLevel = clamp(0.06 + shaped * 0.92 * spec.ampScale, 0.06, 0.98);

        if (rawLevel >= eqPeaks[i]) {
          eqPeaks[i] = rawLevel;
        } else {
          eqPeaks[i] = Math.max(rawLevel, eqPeaks[i] - dt * (0.34 + 0.18 * spec.speedScale));
        }

        var barLen = 2.5 + rawLevel * (maxBarLen - 2.5);
        var ax = pt.px + pt.nx * baseOffset;
        var ay = pt.py + pt.ny * baseOffset;
        var bx = pt.px + pt.nx * (baseOffset + barLen);
        var by = pt.py + pt.ny * (baseOffset + barLen);

        var barColor = rawLevel > 0.68 ? PALETTE.crimson : i % 2 === 0 ? PALETTE.cobalt : PALETTE.teal;
        var barAlpha = clamp(0.28 + rawLevel * 0.64, 0, 0.92) * alpha;
        ctx.strokeStyle = 'rgba(' + barColor + ', ' + barAlpha.toFixed(4) + ')';
        ctx.lineWidth = 1.5 + rawLevel * 1.1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Peak-hold cap clamped inside canvas padding
        var peakDist = Math.min(state.pad - 5, baseOffset + 2.5 + eqPeaks[i] * (maxBarLen - 2.5) + 2.5);
        var px = pt.px + pt.nx * peakDist;
        var py = pt.py + pt.ny * peakDist;
        var peakAlpha = clamp(0.45 + eqPeaks[i] * 0.45, 0, 0.9) * alpha;
        ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + peakAlpha.toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(px, py, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function renderVinylGrooves(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var t = state.time;
      var reach = Math.max(16, Math.min(state.pad - 8, h * 0.24));
      var halfChord = Math.max(24, Math.min(h * 0.44, h * 0.5 - state.radius));
      var outerR = (halfChord * halfChord + reach * reach) / (2 * reach);
      var innerR = outerR - reach;
      var cy = y0 + h * 0.5;
      var outerHalfA = Math.acos(clamp((innerR - 2) / outerR, -1, 1));
      var sides = [
        { cx: x0 + innerR, baseA: Math.PI, dir: 1 },
        { cx: x0 + w - innerR, baseA: 0, dir: -1 }
      ];
      var spinRate = 0.55;

      ctx.save();
      for (var s = 0; s < sides.length; s++) {
        var side = sides[s];
        var outerStartA = side.baseA - outerHalfA;
        var outerEndA = side.baseA + outerHalfA;

        // Translucent vinyl disc silhouette crescent
        var discGrad = ctx.createRadialGradient(side.cx, cy, innerR, side.cx, cy, outerR);
        discGrad.addColorStop(0, 'rgba(' + PALETTE.graphite + ', ' + (0.14 * alpha).toFixed(4) + ')');
        discGrad.addColorStop(0.65, 'rgba(' + PALETTE.teal + ', ' + (0.10 * alpha).toFixed(4) + ')');
        discGrad.addColorStop(1, 'rgba(' + PALETTE.cobalt + ', ' + (0.16 * alpha).toFixed(4) + ')');
        ctx.fillStyle = discGrad;
        ctx.beginPath();
        ctx.arc(side.cx, cy, outerR, outerStartA, outerEndA);
        ctx.closePath();
        ctx.fill();

        // 6 concentric vinyl grooves
        var grooveCount = 6;
        for (var g = 0; g < grooveCount; g++) {
          var frac = g / (grooveCount - 1);
          var gr = lerp(innerR + 4, outerR, frac);
          var gHalfA = Math.acos(clamp((innerR - 2) / gr, -1, 1));
          var isOuterRim = g === grooveCount - 1;
          var gColor = isOuterRim ? PALETTE.graphite : g % 2 === 0 ? PALETTE.cobalt : PALETTE.teal;
          var gAlpha = isOuterRim
            ? 0.64 * alpha
            : clamp(0.56 - frac * 0.12, 0.32, 0.84) * alpha;
          ctx.strokeStyle = 'rgba(' + gColor + ', ' + gAlpha.toFixed(4) + ')';
          ctx.lineWidth = isOuterRim ? 2.0 : 1.4;
          ctx.beginPath();
          ctx.arc(side.cx, cy, gr, side.baseA - gHalfA, side.baseA + gHalfA);
          ctx.stroke();
        }

        // Technics-style strobe dots drifting along the outer rim
        var dotR = Math.max(innerR + 2, outerR - 4.5);
        var dotHalfA = Math.acos(clamp((innerR - 1) / dotR, -1, 1));
        var dotStartA = side.baseA - dotHalfA;
        var dotSpan = dotHalfA * 2;
        var dotCount = 14;
        for (var d = 0; d < dotCount; d++) {
          var dFrac = ((d / dotCount) + (t * spinRate * 0.12 * side.dir)) % 1;
          if (dFrac < 0) dFrac += 1;
          var ang = dotStartA + dFrac * dotSpan;
          var edgeFade = Math.sin(dFrac * Math.PI);
          var dx = side.cx + Math.cos(ang) * dotR;
          var dy = cy + Math.sin(ang) * dotR;
          ctx.fillStyle = 'rgba(' + PALETTE.graphite + ', ' + (0.78 * edgeFade * alpha).toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(dx, dy, 1.85, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rotating crimson cue-marker tick
        var cueSpan = outerHalfA * 2;
        var cueFrac = ((t * spinRate * 0.28) + s * 0.5) % 1;
        var cueAng = outerStartA + cueFrac * cueSpan;
        var cueFade = Math.sin(cueFrac * Math.PI);
        var cIn = innerR + 3;
        var cOut = outerR;
        ctx.strokeStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.84 * cueFade * alpha).toFixed(4) + ')';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side.cx + Math.cos(cueAng) * cIn, cy + Math.sin(cueAng) * cIn);
        ctx.lineTo(side.cx + Math.cos(cueAng) * cOut, cy + Math.sin(cueAng) * cOut);
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderMidiRoll(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;

      var innerGap = clamp(state.pad * 0.14, 4, 9);
      var outerMargin = 5;
      var availW = Math.max(14, state.pad - innerGap - outerMargin);
      var colPitch = availW / MIDI_COLS;
      var noteW = clamp(colPitch * 0.56, 2.2, 5.4);

      var topY = y0 + Math.max(4, r * 0.35);
      var botY = y0 + h - Math.max(4, r * 0.35);
      var playheadY = y0 + h * 0.5;
      var totalW = w + state.pad * 2;

      function getColCenterX(side, col) {
        if (side === 0) {
          return x0 - innerGap - (col + 0.5) * colPitch;
        }
        return x0 + w + innerGap + (col + 0.5) * colPitch;
      }

      ctx.save();

      // Vertical pitch-lane guides on both sides with smooth top/bottom fade
      ctx.lineWidth = 1;
      for (var side = 0; side < 2; side++) {
        for (var col = 0; col < MIDI_COLS; col++) {
          var lx = getColCenterX(side, col);
          var midAlpha = (col === 2 ? 0.20 : 0.13) * alpha;
          var laneGrad = ctx.createLinearGradient(lx, topY, lx, botY);
          laneGrad.addColorStop(0, 'rgba(' + PALETTE.graphite + ', 0)');
          laneGrad.addColorStop(0.16, 'rgba(' + PALETTE.graphite + ', ' + midAlpha.toFixed(4) + ')');
          laneGrad.addColorStop(0.84, 'rgba(' + PALETTE.graphite + ', ' + midAlpha.toFixed(4) + ')');
          laneGrad.addColorStop(1, 'rgba(' + PALETTE.graphite + ', 0)');
          ctx.strokeStyle = laneGrad;
          ctx.beginPath();
          ctx.moveTo(lx, topY);
          ctx.lineTo(lx, botY);
          ctx.stroke();
        }
      }

      var scrollBeat = (state.time * MIDI_SCROLL_BPS) % MIDI_LOOP_BEATS;
      var sideHitEnergy = [0, 0];

      // Quantized DAW note blocks gliding vertically across the 5 pitch columns
      for (var i = 0; i < midiNotes.length; i++) {
        var n = midiNotes[i];
        var posBeat = ((scrollBeat - n.beat) % MIDI_LOOP_BEATS + MIDI_LOOP_BEATS) % MIDI_LOOP_BEATS;
        if (posBeat <= 0 || (posBeat - n.dur) >= MIDI_WINDOW_BEATS) {
          continue;
        }

        var fLead = clamp(posBeat / MIDI_WINDOW_BEATS, 0, 1);
        var fTrail = clamp((posBeat - n.dur) / MIDI_WINDOW_BEATS, 0, 1);
        var yLead = n.side === 0 ? lerp(botY, topY, fLead) : lerp(topY, botY, fLead);
        var yTrail = n.side === 0 ? lerp(botY, topY, fTrail) : lerp(topY, botY, fTrail);

        var yMin = Math.min(yLead, yTrail);
        var yMax = Math.max(yLead, yTrail);
        var bh = yMax - yMin;
        if (bh < 2.5) continue;

        var midFrac = (fLead + fTrail) * 0.5;
        var edgeFade = Math.pow(Math.sin(clamp(midFrac, 0, 1) * Math.PI), 0.65);
        var isHit = yMin <= playheadY && yMax >= playheadY;
        var strikePulse = isHit ? clamp(1 - Math.abs(yLead - playheadY) / 18, 0, 1) : 0;

        if (isHit) {
          sideHitEnergy[n.side] = Math.max(sideHitEnergy[n.side], 0.45 + 0.55 * strikePulse);
        }

        var cx = getColCenterX(n.side, n.col);
        var bx = cx - noteW * 0.5;
        var noteR = Math.min(noteW * 0.48, bh * 0.45);
        var baseAlpha = clamp((0.58 + (n.isAccent ? 0.18 : 0) + (isHit ? 0.22 : 0)) * edgeFade, 0, 0.96) * alpha;

        // Soft bloom halo while crossing the playhead
        if (isHit) {
          var maxSafeBloom = Math.max(3, Math.min(cx - 1, totalW - cx - 1));
          var bloomR = Math.min(maxSafeBloom, noteW * 1.8 + strikePulse * 3.5);
          var bloomGrad = ctx.createRadialGradient(cx, playheadY, 1, cx, playheadY, bloomR);
          bloomGrad.addColorStop(0, 'rgba(' + n.color + ', ' + (0.34 * alpha * (0.5 + 0.5 * strikePulse)).toFixed(4) + ')');
          bloomGrad.addColorStop(1, 'rgba(' + n.color + ', 0)');
          ctx.fillStyle = bloomGrad;
          ctx.beginPath();
          ctx.arc(cx, playheadY, bloomR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rounded DAW note block with leading-edge velocity gradient
        var blockGrad = ctx.createLinearGradient(cx, yTrail, cx, yLead);
        blockGrad.addColorStop(0, 'rgba(' + n.color + ', ' + (baseAlpha * 0.48).toFixed(4) + ')');
        blockGrad.addColorStop(1, 'rgba(' + n.color + ', ' + baseAlpha.toFixed(4) + ')');
        ctx.fillStyle = blockGrad;
        traceRoundedRectPath(ctx, bx, yMin, noteW, bh, noteR);
        ctx.fill();

        ctx.strokeStyle = 'rgba(' + n.color + ', ' + clamp(baseAlpha * 1.05, 0, 0.98).toFixed(4) + ')';
        ctx.lineWidth = isHit ? 1.1 : 0.75;
        traceRoundedRectPath(ctx, bx, yMin, noteW, bh, noteR);
        ctx.stroke();

        // Bright leading-edge velocity cap
        if (yLead > topY + 3 && yLead < botY - 3) {
          ctx.fillStyle = 'rgba(255, 255, 255, ' + clamp(baseAlpha * 0.85, 0, 0.9).toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(cx, yLead, Math.max(1.0, noteW * 0.26), 0, Math.PI * 2);
          ctx.fill();
        }

        // Luminous playhead intersection spark + ring
        if (isHit) {
          ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + clamp(0.88 * alpha, 0, 0.96).toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(cx, playheadY, 1.8 + strikePulse * 0.9, 0, Math.PI * 2);
          ctx.fill();

          if (strikePulse > 0.05) {
            ctx.strokeStyle = 'rgba(' + n.color + ', ' + (0.48 * strikePulse * alpha).toFixed(4) + ')';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(cx, playheadY, 3.2 + (1 - strikePulse) * 5.5, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Horizontal playhead line & inner anchor pip on each side
      for (var ps = 0; ps < 2; ps++) {
        var innerX = ps === 0 ? x0 - innerGap + 2 : x0 + w + innerGap - 2;
        var outerX = ps === 0 ? x0 - innerGap - availW : x0 + w + innerGap + availW;
        var hitBoost = sideHitEnergy[ps];
        var lineAlpha = clamp((0.36 + hitBoost * 0.42), 0, 0.92) * alpha;

        var phGrad = ctx.createLinearGradient(innerX, playheadY, outerX, playheadY);
        phGrad.addColorStop(0, 'rgba(' + PALETTE.crimson + ', ' + lineAlpha.toFixed(4) + ')');
        phGrad.addColorStop(0.7, 'rgba(' + PALETTE.crimson + ', ' + (lineAlpha * 0.55).toFixed(4) + ')');
        phGrad.addColorStop(1, 'rgba(' + PALETTE.crimson + ', 0)');

        ctx.strokeStyle = phGrad;
        ctx.lineWidth = 1.1 + hitBoost * 0.6;
        ctx.beginPath();
        ctx.moveTo(innerX, playheadY);
        ctx.lineTo(outerX, playheadY);
        ctx.stroke();

        // Inner diamond playhead marker
        var pipSize = 2.4 + hitBoost * 0.8;
        ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + clamp(0.55 + hitBoost * 0.4, 0, 0.96) * alpha + ')';
        ctx.beginPath();
        ctx.moveTo(innerX, playheadY - pipSize);
        ctx.lineTo(innerX + pipSize, playheadY);
        ctx.lineTo(innerX, playheadY + pipSize);
        ctx.lineTo(innerX - pipSize, playheadY);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    function renderBeatgridCues(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var startX = x0 + r + 4;
      var endX = x0 + w - r - 4;
      var stripW = Math.max(40, endX - startX);
      var playheadX = x0 + w * 0.5;
      var fadeLen = Math.min(34, stripW * 0.14);
      var fadeStop = clamp(fadeLen / stripW, 0.05, 0.35);

      var marginPortrait = Math.min(7, Math.max(4, state.pad * 0.14));
      var marginOuter = Math.min(8, Math.max(4, state.pad * 0.14));
      var bandH = Math.max(14, Math.min(34, state.pad - marginPortrait - marginOuter));
      var waveHalfH = Math.max(3.5, Math.min(9.5, bandH * 0.26));
      var gridPad = Math.min(2.5, bandH * 0.08);
      var beatPx = clamp(stripW / 6.5, 28, 48);
      var scrollBeat = t * 0.72;

      function edgeFadeAt(x) {
        var leftFade = clamp((x - startX) / fadeLen, 0, 1);
        var rightFade = clamp((endX - x) / fadeLen, 0, 1);
        return Math.min(leftFade, rightFade);
      }

      function makeStripGradient(color, y, edgeAlpha, centerAlpha) {
        var grad = ctx.createLinearGradient(startX, y, endX, y);
        grad.addColorStop(0, 'rgba(' + color + ', 0)');
        grad.addColorStop(fadeStop, 'rgba(' + color + ', ' + (edgeAlpha * alpha).toFixed(4) + ')');
        grad.addColorStop(0.5, 'rgba(' + color + ', ' + (centerAlpha * alpha).toFixed(4) + ')');
        grad.addColorStop(1 - fadeStop, 'rgba(' + color + ', ' + (edgeAlpha * alpha).toFixed(4) + ')');
        grad.addColorStop(1, 'rgba(' + color + ', 0)');
        return grad;
      }

      var decks = [
        {
          isTop: true,
          dir: -1,
          innerY: y0 - marginPortrait,
          outerY: y0 - marginPortrait - bandH,
          waveMidY: y0 - marginPortrait - bandH + bandH * 0.58,
          table: beatgridWaveTables[0],
          loopOffset: 0,
          loopColor: PALETTE.teal,
          bodyColor: PALETTE.cobalt,
          cues: [
            { beat: 0, color: PALETTE.crimson },
            { beat: 4, color: PALETTE.teal },
            { beat: 8, color: PALETTE.cobalt },
            { beat: 12, color: PALETTE.amber }
          ]
        },
        {
          isTop: false,
          dir: 1,
          innerY: y0 + h + marginPortrait,
          outerY: y0 + h + marginPortrait + bandH,
          waveMidY: y0 + h + marginPortrait + bandH - bandH * 0.58,
          table: beatgridWaveTables[1],
          loopOffset: 8,
          loopColor: PALETTE.cobalt,
          bodyColor: PALETTE.violet,
          cues: [
            { beat: 2, color: PALETTE.teal },
            { beat: 6, color: PALETTE.crimson },
            { beat: 10, color: PALETTE.violet },
            { beat: 14, color: PALETTE.amber }
          ]
        }
      ];

      ctx.save();
      for (var d = 0; d < decks.length; d++) {
        var deck = decks[d];
        var minBeat = Math.ceil(scrollBeat - (playheadX - startX) / beatPx);
        var maxBeat = Math.floor(scrollBeat + (endX - playheadX) / beatPx);

        // 1. Subtle horizontal centerline (1 batched stroke)
        ctx.strokeStyle = makeStripGradient(PALETTE.graphite, deck.waveMidY, 0.14, 0.18);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(startX, deck.waveMidY);
        ctx.lineTo(endX, deck.waveMidY);
        ctx.stroke();

        // 2. Translucent 4-beat loop region + batched loop-in/out brackets
        var minCycle = Math.floor((minBeat - deck.loopOffset) / 16) - 1;
        var maxCycle = Math.ceil((maxBeat - deck.loopOffset) / 16) + 1;
        var loopTop = deck.waveMidY - (waveHalfH + gridPad * 0.6);
        var loopH = (waveHalfH + gridPad * 0.6) * 2;
        var hasLoopBrackets = false;
        ctx.strokeStyle = makeStripGradient(deck.loopColor, deck.waveMidY, 0.42, 0.52);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (var cyc = minCycle; cyc <= maxCycle; cyc++) {
          var loopStartBeat = cyc * 16 + deck.loopOffset;
          var rawLx1 = playheadX + (loopStartBeat - scrollBeat) * beatPx;
          var rawLx2 = playheadX + (loopStartBeat + 4 - scrollBeat) * beatPx;
          if (rawLx2 <= startX + 2 || rawLx1 >= endX - 2) {
            continue;
          }
          var lx1 = clamp(rawLx1, startX + 1, endX - 1);
          var lx2 = clamp(rawLx2, startX + 1, endX - 1);
          if (lx2 - lx1 < 4) {
            continue;
          }
          var loopEdgeAlpha = Math.max(0.2, Math.min(edgeFadeAt(lx1), edgeFadeAt(lx2)));
          ctx.fillStyle = 'rgba(' + deck.loopColor + ', ' + (0.10 * loopEdgeAlpha * alpha).toFixed(4) + ')';
          traceRoundedRectPath(ctx, lx1, loopTop, lx2 - lx1, loopH, Math.min(3, (lx2 - lx1) * 0.25));
          ctx.fill();

          if (rawLx1 >= startX + 1 && rawLx1 <= endX - 1) {
            ctx.moveTo(rawLx1, loopTop);
            ctx.lineTo(rawLx1, loopTop + loopH);
            hasLoopBrackets = true;
          }
          if (rawLx2 >= startX + 1 && rawLx2 <= endX - 1) {
            ctx.moveTo(rawLx2, loopTop);
            ctx.lineTo(rawLx2, loopTop + loopH);
            hasLoopBrackets = true;
          }
        }
        if (hasLoopBrackets) {
          ctx.stroke();
        }

        // 3. Beat-space-locked batched 3-band waveform (3 stroke calls per deck)
        var minSample = Math.ceil((scrollBeat - (playheadX - (startX + 2)) / beatPx) * BEATGRID_BARS_PER_BEAT);
        var maxSample = Math.floor((scrollBeat + (endX - 2 - playheadX) / beatPx) * BEATGRID_BARS_PER_BEAT);
        var bandColors = [PALETTE.crimson, deck.bodyColor, PALETTE.teal];
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.4;
        for (var band = 0; band < 3; band++) {
          var hasBandPath = false;
          ctx.beginPath();
          for (var s = minSample; s <= maxSample; s++) {
            var sampleIdx = ((s % BEATGRID_SAMPLES) + BEATGRID_SAMPLES) % BEATGRID_SAMPLES;
            var sample = deck.table[sampleIdx];
            if (sample.band !== band) {
              continue;
            }
            var wx = playheadX + (s / BEATGRID_BARS_PER_BEAT - scrollBeat) * beatPx;
            if (wx < startX + 1.5 || wx > endX - 1.5) {
              continue;
            }
            var barH = Math.max(1.5, sample.amp * waveHalfH);
            ctx.moveTo(wx, deck.waveMidY - barH);
            ctx.lineTo(wx, deck.waveMidY + barH);
            hasBandPath = true;
          }
          if (hasBandPath) {
            ctx.strokeStyle = makeStripGradient(bandColors[band], deck.waveMidY, 0.68, 0.88);
            ctx.stroke();
          }
        }

        // 4. Batched vertical beatgrid lines + monospace bar numbers (2 stroke calls per deck)
        ctx.lineCap = 'butt';
        var minorExtent = waveHalfH + gridPad * 0.3;
        var majorExtent = waveHalfH + gridPad;

        ctx.beginPath();
        var hasMinorGrid = false;
        for (var bMin = minBeat; bMin <= maxBeat; bMin++) {
          if ((((bMin % 4) + 4) % 4) === 0) {
            continue;
          }
          var bxMin = playheadX + (bMin - scrollBeat) * beatPx;
          if (bxMin < startX || bxMin > endX) {
            continue;
          }
          ctx.moveTo(bxMin, deck.waveMidY - minorExtent);
          ctx.lineTo(bxMin, deck.waveMidY + minorExtent);
          hasMinorGrid = true;
        }
        if (hasMinorGrid) {
          ctx.strokeStyle = makeStripGradient(PALETTE.graphite, deck.waveMidY, 0.28, 0.36);
          ctx.lineWidth = 1.0;
          ctx.stroke();
        }

        ctx.beginPath();
        var hasMajorGrid = false;
        ctx.font = "600 8px 'SF Mono', Menlo, Monaco, 'Courier New', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (var bMaj = minBeat; bMaj <= maxBeat; bMaj++) {
          if ((((bMaj % 4) + 4) % 4) !== 0) {
            continue;
          }
          var bxMaj = playheadX + (bMaj - scrollBeat) * beatPx;
          if (bxMaj < startX || bxMaj > endX) {
            continue;
          }
          ctx.moveTo(bxMaj, deck.waveMidY - majorExtent);
          ctx.lineTo(bxMaj, deck.waveMidY + majorExtent);
          hasMajorGrid = true;

          if (bandH >= 18 && bxMaj >= startX + 12 && bxMaj <= endX - 16) {
            var bFade = edgeFadeAt(bxMaj);
            var barNum = (((Math.floor(bMaj / 4) % 8) + 8) % 8) + 1;
            var numY = deck.isTop ? deck.outerY + 4.5 : deck.outerY - 4.5;
            ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.78 * bFade * alpha).toFixed(4) + ')';
            ctx.fillText(String(barNum), bxMaj + 3, numY);
          }
        }
        if (hasMajorGrid) {
          ctx.strokeStyle = makeStripGradient(PALETTE.crimson, deck.waveMidY, 0.72, 0.88);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // 5. Anchored Serato / Rekordbox hot-cue flags
        for (var cb = minBeat; cb <= maxBeat; cb++) {
          var bMod16 = ((cb % 16) + 16) % 16;
          var matchedCue = null;
          for (var ci = 0; ci < deck.cues.length; ci++) {
            if (deck.cues[ci].beat === bMod16) {
              matchedCue = deck.cues[ci];
              break;
            }
          }
          if (!matchedCue) {
            continue;
          }
          var cx = playheadX + (cb - scrollBeat) * beatPx;
          if (cx < startX + 4 || cx > endX - 4) {
            continue;
          }
          var cFade = edgeFadeAt(cx);
          var distPlayhead = Math.abs(cx - playheadX);
          var hitGlow = distPlayhead < 14 ? (1 - distPlayhead / 14) : 0;
          var flagW = 5.5 + hitGlow * 1.5;
          var flagH = 5.5 + hitGlow * 1.2;
          var cAlpha = clamp((0.76 + hitGlow * 0.22) * cFade, 0, 0.98) * alpha;
          var flagTipDir = deck.isTop ? 1 : -1;

          // Cue vertical stem
          ctx.strokeStyle = 'rgba(' + matchedCue.color + ', ' + (cAlpha * 0.85).toFixed(4) + ')';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(cx, deck.outerY);
          ctx.lineTo(cx, deck.waveMidY - deck.dir * (waveHalfH + gridPad * 0.5));
          ctx.stroke();

          // Anchored cue flag triangle
          ctx.fillStyle = 'rgba(' + matchedCue.color + ', ' + cAlpha.toFixed(4) + ')';
          ctx.beginPath();
          ctx.moveTo(cx - flagW * 0.5, deck.outerY);
          ctx.lineTo(cx + flagW * 0.5, deck.outerY);
          ctx.lineTo(cx, deck.outerY + flagTipDir * flagH);
          ctx.closePath();
          ctx.fill();

          // Subtle cue trigger pulse when crossing playhead
          if (hitGlow > 0.05) {
            ctx.strokeStyle = 'rgba(' + matchedCue.color + ', ' + (0.38 * hitGlow * alpha).toFixed(4) + ')';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(cx, deck.waveMidY, 4 + (1 - hitGlow) * 6, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 6. Center playhead needle + triangular cap
        ctx.strokeStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.88 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(playheadX, deck.outerY);
        ctx.lineTo(playheadX, deck.innerY);
        ctx.stroke();

        var capDir = deck.isTop ? 1 : -1;
        ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.94 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.moveTo(playheadX - 4, deck.outerY);
        ctx.lineTo(playheadX + 4, deck.outerY);
        ctx.lineTo(playheadX, deck.outerY + capDir * 4.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function renderPhaseScope(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var baseOffset = Math.min(22, state.pad * 0.44);
      var maxWaveAmp = Math.max(8, Math.min(baseOffset - 3, state.pad - baseOffset - 4));
      var steps = 48;
      var startX = x0 + r + 2;
      var endX = x0 + w - r - 2;

      ctx.save();
      ctx.lineCap = 'round';
      var edges = [
        {
          yBase: y0 - baseOffset,
          dir: -1,
          decks: [
            // Tall, slower sweeping carrier
            { color: PALETTE.crimson, freq: 0.024, speed: 1.45, phase: 0, ampScale: 0.96, breathSpeed: 0.7 },
            // Compact, faster nimble ripple
            { color: PALETTE.teal, freq: 0.048, speed: 3.35, phase: 0.9, ampScale: 0.50, breathSpeed: 1.25 }
          ]
        },
        {
          yBase: y0 + h + baseOffset,
          dir: 1,
          decks: [
            // Compact, faster counter-wave
            { color: PALETTE.crimson, freq: 0.044, speed: -2.95, phase: 1.7, ampScale: 0.54, breathSpeed: 1.15 },
            // Tall, slower sweeping carrier
            { color: PALETTE.teal, freq: 0.026, speed: -1.65, phase: 0.4, ampScale: 0.94, breathSpeed: 0.8 }
          ]
        }
      ];

      var wAlpha = 0.68 * alpha;
      var wWidth = 1.8;

      for (var e = 0; e < edges.length; e++) {
        var edge = edges[e];
        var decks = edge.decks;

        for (var d = 0; d < decks.length; d++) {
          var deck = decks[d];
          var breath = 0.88 + 0.12 * Math.sin(t * deck.breathSpeed + deck.phase);
          ctx.beginPath();
          for (var s = 0; s <= steps; s++) {
            var frac = s / steps;
            var sx = lerp(startX, endX, frac);
            var taper = Math.sin(frac * Math.PI);
            var wave = Math.sin(sx * deck.freq + t * deck.speed + deck.phase) * maxWaveAmp * deck.ampScale * breath * taper;
            var sy = edge.yBase + edge.dir * wave;
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          var waveGrad = ctx.createLinearGradient(startX, 0, endX, 0);
          waveGrad.addColorStop(0, 'rgba(' + deck.color + ', 0)');
          waveGrad.addColorStop(0.14, 'rgba(' + deck.color + ', ' + wAlpha.toFixed(4) + ')');
          waveGrad.addColorStop(0.86, 'rgba(' + deck.color + ', ' + wAlpha.toFixed(4) + ')');
          waveGrad.addColorStop(1, 'rgba(' + deck.color + ', 0)');
          ctx.strokeStyle = waveGrad;
          ctx.lineWidth = wWidth;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function renderVuMeters(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var arcR = r + Math.min(28, Math.max(12, state.pad - 12));
      var corners = [
        { cx: x0 + r, cy: y0 + r, a0: Math.PI, a1: Math.PI * 1.5, val: 0.5 + 0.42 * Math.sin(t * 2.1) },
        { cx: x0 + w - r, cy: y0 + r, a0: -Math.PI * 0.5, a1: 0, val: 0.5 + 0.42 * Math.sin(t * 2.4 + 0.8) },
        { cx: x0 + w - r, cy: y0 + h - r, a0: 0, a1: Math.PI * 0.5, val: 0.5 + 0.42 * Math.sin(t * 2.7 + 1.6) },
        { cx: x0 + r, cy: y0 + h - r, a0: Math.PI * 0.5, a1: Math.PI, val: 0.5 + 0.42 * Math.sin(t * 1.9 + 2.4) }
      ];

      ctx.save();
      ctx.lineCap = 'round';
      for (var c = 0; c < corners.length; c++) {
        var corner = corners[c];
        // Outer scale arc
        ctx.strokeStyle = 'rgba(' + PALETTE.graphite + ', ' + (0.30 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(corner.cx, corner.cy, arcR, corner.a0, corner.a1);
        ctx.stroke();

        // 9 radial scale ticks (last 3 in crimson +3dB zone)
        var ticks = 9;
        for (var tk = 0; tk < ticks; tk++) {
          var tf = tk / (ticks - 1);
          var ta = lerp(corner.a0 + 0.08, corner.a1 - 0.08, tf);
          var isPeakZone = tk >= 6;
          var tColor = isPeakZone ? PALETTE.crimson : tk >= 3 ? PALETTE.teal : PALETTE.graphite;
          var tLen = tk % 2 === 0 ? 5.5 : 3.2;
          ctx.strokeStyle = 'rgba(' + tColor + ', ' + ((isPeakZone ? 0.72 : 0.48) * alpha).toFixed(4) + ')';
          ctx.lineWidth = isPeakZone ? 1.4 : 1.0;
          ctx.beginPath();
          ctx.moveTo(corner.cx + Math.cos(ta) * (arcR - tLen), corner.cy + Math.sin(ta) * (arcR - tLen));
          ctx.lineTo(corner.cx + Math.cos(ta) * arcR, corner.cy + Math.sin(ta) * arcR);
          ctx.stroke();
        }

        // Sweeping fine needle
        var clampedVal = clamp(corner.val, 0.05, 0.98);
        var needleAng = lerp(corner.a0 + 0.1, corner.a1 - 0.1, clampedVal);
        var nColor = clampedVal > 0.72 ? PALETTE.crimson : PALETTE.cobalt;
        ctx.strokeStyle = 'rgba(' + nColor + ', ' + (0.88 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(corner.cx + Math.cos(needleAng) * (r + 2), corner.cy + Math.sin(needleAng) * (r + 2));
        ctx.lineTo(corner.cx + Math.cos(needleAng) * (arcR + 2), corner.cy + Math.sin(needleAng) * (arcR + 2));
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderDjCuePulses(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var totalW = w + state.pad * 2;
      var totalH = h + state.pad * 2;
      var trackOffset = Math.min(18, state.pad * 0.48);
      var leftX = x0 + r;
      var rightX = x0 + w - r;
      var topY = y0 - trackOffset;
      var botY = y0 + h + trackOffset;

      var topFrac = 0.5 + 0.42 * Math.sin(t * 0.85);
      var botFrac = 0.5 + 0.42 * Math.cos(t * 0.72);

      ctx.save();
      ctx.lineCap = 'round';
      var tracks = [
        { y: topY, frac: topFrac, color: PALETTE.teal },
        { y: botY, frac: botFrac, color: PALETTE.crimson }
      ];

      for (var tr = 0; tr < tracks.length; tr++) {
        var trk = tracks[tr];
        // Slider track
        ctx.strokeStyle = 'rgba(' + PALETTE.graphite + ', ' + (0.30 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(leftX, trk.y);
        ctx.lineTo(rightX, trk.y);
        ctx.stroke();

        // Center detent mark
        var midX = (leftX + rightX) * 0.5;
        ctx.beginPath();
        ctx.moveTo(midX, trk.y - 4);
        ctx.lineTo(midX, trk.y + 4);
        ctx.stroke();

        // Glowing fader pip + trail
        var pipX = lerp(leftX, rightX, clamp(trk.frac, 0.02, 0.98));
        ctx.strokeStyle = 'rgba(' + trk.color + ', ' + (0.58 * alpha).toFixed(4) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(midX, trk.y);
        ctx.lineTo(pipX, trk.y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(' + trk.color + ', ' + (0.32 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(pipX, trk.y, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(' + trk.color + ', ' + (0.94 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(pipX, trk.y, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corner cue-button sonar rings
      var cornerPts = [
        { x: x0 + 6, y: y0 + 6 },
        { x: x0 + w - 6, y: y0 + 6 },
        { x: x0 + w - 6, y: y0 + h - 6 },
        { x: x0 + 6, y: y0 + h - 6 }
      ];
      var maxRingR = Math.max(12, state.pad - 10);
      for (var cp = 0; cp < cuePings.length; cp++) {
        var ping = cuePings[cp];
        var cpt = cornerPts[cp];
        var pAge = ping.age;
        var ringR = clamp(4 + pAge * maxRingR, 4, Math.min(cpt.x - 2, cpt.y - 2, totalW - cpt.x - 2, totalH - cpt.y - 2));
        var ringAlpha = Math.sin(pAge * Math.PI) * 0.60 * alpha;
        ctx.strokeStyle = 'rgba(' + ping.color + ', ' + clamp(ringAlpha, 0, 0.94).toFixed(4) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cpt.x, cpt.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderHarmonicStaves(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;
      var t = state.time;
      var startX = x0 + r * 0.4;
      var endX = x0 + w - r * 0.4;
      var lineGap = Math.min(4.8, Math.max(3.0, (state.pad - 14) / 5));
      var baseDist = Math.min(8, state.pad * 0.22);
      var bowAmp = Math.min(6, state.pad * 0.16);
      var steps = 32;

      function sampleStaffY(edge, lineIdx, u) {
        var bow = Math.sin(u * Math.PI) * bowAmp;
        var shimmer = Math.sin(u * Math.PI * 3 + t * 1.4 + lineIdx * 0.4) * 1.2;
        if (edge === 0) {
          return y0 - baseDist - lineIdx * lineGap - bow + shimmer;
        }
        return y0 + h + baseDist + lineIdx * lineGap + bow + shimmer;
      }

      ctx.save();
      // Draw 5 gossamer staff lines top & bottom
      for (var edge = 0; edge < 2; edge++) {
        for (var lineIdx = 0; lineIdx < 5; lineIdx++) {
          ctx.beginPath();
          for (var s = 0; s <= steps; s++) {
            var u = s / steps;
            var sx = lerp(startX, endX, u);
            var sy = sampleStaffY(edge, lineIdx, u);
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          var lineAlpha = (0.24 + (lineIdx === 2 ? 0.08 : 0)) * alpha;
          ctx.strokeStyle = 'rgba(' + PALETTE.teal + ', ' + lineAlpha.toFixed(4) + ')';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // Geometric noteheads & stems gliding along the staves
      for (var i = 0; i < staveNotes.length; i++) {
        var sn = staveNotes[i];
        var nx = lerp(startX, endX, sn.u);
        var ny = sampleStaffY(sn.edge, sn.lineIdx, sn.u);
        var edgeFade = Math.sin(sn.u * Math.PI);
        var nAlpha = clamp((0.68 + (sn.isAccent ? 0.18 : 0)) * edgeFade, 0, 0.95) * alpha;
        var noteR = 2.6;

        ctx.fillStyle = 'rgba(' + sn.color + ', ' + nAlpha.toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(nx, ny, noteR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle stem tick
        var stemDir = sn.edge === 0 ? -1 : 1;
        ctx.strokeStyle = 'rgba(' + sn.color + ', ' + (nAlpha * 0.85).toFixed(4) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(nx + noteR * 0.75, ny);
        ctx.lineTo(nx + noteR * 0.75, ny + stemDir * Math.min(10, lineGap * 2.2));
        ctx.stroke();
      }
      ctx.restore();
    }

    var RENDERERS = [
      renderDriftingMotes,
      renderEdgeWaveDust,
      renderSonicRipples,
      renderAmbilightBleed,
      renderHalftoneAura,
      renderTerminalDust,
      renderPerimeterTrace,
      renderDataFlowDashes,
      renderSpectrumEq,
      renderVinylGrooves,
      renderMidiRoll,
      renderBeatgridCues,
      renderPhaseScope,
      renderVuMeters,
      renderDjCuePulses,
      renderHarmonicStaves
    ];

    function stepParticles(dt) {
      for (var i = 0; i < motes.length; i++) {
        motes[i].age += dt / motes[i].duration;
        if (motes[i].age >= 1) motes[i].age -= 1;
      }
      for (var j = 0; j < waveDust.length; j++) {
        waveDust[j].age += dt / waveDust[j].duration;
        if (waveDust[j].age >= 1) waveDust[j].age -= 1;
      }
      for (var k = 0; k < terminalPool.length; k++) {
        terminalPool[k].age += dt / terminalPool[k].duration;
        if (terminalPool[k].age >= 1) terminalPool[k].age -= 1;
      }
      for (var l = 0; l < dashes.length; l++) {
        dashes[l].age += dt / dashes[l].duration;
        if (dashes[l].age >= 1) dashes[l].age -= 1;
      }
      for (var c = 0; c < cuePings.length; c++) {
        cuePings[c].age += dt * 0.45;
        if (cuePings[c].age >= 1) cuePings[c].age -= 1;
      }
      for (var s = 0; s < staveNotes.length; s++) {
        staveNotes[s].u += dt * staveNotes[s].speed;
        if (staveNotes[s].u >= 1) staveNotes[s].u -= 1;
      }
    }

    function renderFrame(dt) {
      var scaledDt = dt * state.speedScale;
      state.lastDt = scaledDt;
      state.time += scaledDt;
      syncCassettePlayback(scaledDt);
      stepParticles(scaledDt);

      state.timerElapsed += dt;
      if (state.timerElapsed >= AUTO_CYCLE_SECONDS) {
        state.timerElapsed = state.timerElapsed % AUTO_CYCLE_SECONDS;
        var nextRandom = Math.floor(Math.random() * STYLES.length);
        setStyleIndex(nextRandom);
      }

      if (state.fadeProgress < 1) {
        state.fadeProgress = Math.min(1, state.fadeProgress + dt / 0.24);
        if (state.fadeProgress >= 1) {
          state.prevIndex = -1;
        }
      }

      ctx.save();
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, state.width + state.pad * 2, state.height + state.pad * 2);

      if (state.prevIndex >= 0 && state.fadeProgress < 1) {
        RENDERERS[state.prevIndex](1 - state.fadeProgress);
        RENDERERS[state.activeIndex](state.fadeProgress);
      } else {
        RENDERERS[state.activeIndex](1);
      }

      ctx.restore();
    }

    var MIN_FRAME_MS = 15;

    function canRun() {
      return !state.isDestroyed && !document.hidden && state.isInView;
    }

    function startLoop() {
      if (!canRun() || state.rafId || typeof window.requestAnimationFrame !== 'function') return;
      state.lastTs = 0;
      state.rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (state.rafId && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(state.rafId);
      }
      state.rafId = 0;
      state.lastTs = 0;
    }

    function tick(ts) {
      state.rafId = 0;
      if (!canRun()) return;
      if (state.lastTs && (ts - state.lastTs) < MIN_FRAME_MS) {
        state.rafId = window.requestAnimationFrame(tick);
        return;
      }
      var rawDt = state.lastTs ? (ts - state.lastTs) / 1000 : 0.016;
      var dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      state.lastTs = ts;
      renderFrame(dt);
      if (canRun()) {
        state.rafId = window.requestAnimationFrame(tick);
      }
    }

    // --- Pointer & Lifecycle Listeners ---

    function onWrapperPointerMove(event) {
      var rect = canvas.getBoundingClientRect();
      state.pointer.active = true;
      state.pointer.x = event.clientX - rect.left;
      state.pointer.y = event.clientY - rect.top;
    }

    function onWrapperPointerLeave() {
      state.pointer.active = false;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    }

    function onCassetteLoaderClick(event) {
      if (event) {
        if (typeof event.preventDefault === 'function') {
          event.preventDefault();
        }
        if (typeof event.stopPropagation === 'function') {
          event.stopPropagation();
        }
      }
      if (state.isDestroyed || cassette.playing || cassette.dropping) {
        return;
      }
      var sp = typeof window !== 'undefined' ? window.SitePlayer : null;
      var payload = buildProductionFeaturedPayload();
      if (!payload || !sp || typeof sp.playFromPage !== 'function') {
        return;
      }
      cassette.dropping = true;
      wrapper.classList.add('is-cassette-dropping');
      if (dropTimer !== null) {
        clearTimeout(dropTimer);
      }
      dropTimer = setTimeout(function () {
        dropTimer = null;
        cassette.dropping = false;
        wrapper.classList.remove('is-cassette-dropping');
        syncCassettePlayback(0);
      }, 380);
      sp.playFromPage(payload);
      syncCassettePlayback(0);
    }

    if (loaderBtn) {
      var initialPayload = buildProductionFeaturedPayload();
      if (initialPayload && initialPayload.track && initialPayload.track.title) {
        loaderBtn.setAttribute('aria-label', 'Play featured Production track: ' + initialPayload.track.title);
      }
      loaderBtn.addEventListener('click', onCassetteLoaderClick);
    }

    wrapper.addEventListener('pointermove', onWrapperPointerMove);
    wrapper.addEventListener('pointerleave', onWrapperPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', updateSpeedScale);
    }

    var resizeObserver = null;
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(syncSize);
      resizeObserver.observe(wrapper);
    } else {
      window.addEventListener('resize', syncSize);
    }

    var intersectionObserver = null;
    if (typeof window.IntersectionObserver === 'function') {
      intersectionObserver = new window.IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        var entry = entries[entries.length - 1];
        state.isInView = Boolean(entry.isIntersecting);
        if (state.isInView) {
          syncCassettePlayback(0);
          startLoop();
        } else {
          stopLoop();
        }
      }, { rootMargin: '120px' });
      intersectionObserver.observe(host);
    }

    if (image) {
      image.addEventListener('load', syncSize);
    }

    // Initialize
    wrapper.classList.add('has-ambiance');
    syncSize();
    syncHostAttribute();
    renderFrame(0.016);
    startLoop();

    return {
      getActiveIndex: function () { return state.activeIndex; },
      getTimerElapsed: function () { return state.timerElapsed; },
      getCassetteState: function () {
        return {
          playing: cassette.playing,
          progress: cassette.progress,
          trackTitle: cassette.trackTitle,
          leftAngle: cassette.leftAngle,
          rightAngle: cassette.rightAngle
        };
      },
      setStyleIndex: setStyleIndex,
      renderFrame: renderFrame,
      syncSize: syncSize,
      syncCassette: function () {
        syncCassettePlayback(0);
      },
      destroy: function () {
        state.isDestroyed = true;
        if (dropTimer !== null) {
          clearTimeout(dropTimer);
          dropTimer = null;
        }
        cassette.dropping = false;
        wrapper.classList.remove('is-cassette-dropping');
        wrapper.classList.remove('is-cassette-playing');
        host.setAttribute('data-portrait-cassette', 'idle');
        if (loaderBtn) {
          loaderBtn.removeEventListener('click', onCassetteLoaderClick);
          loaderBtn.disabled = false;
        }
        stopLoop();
        wrapper.removeEventListener('pointermove', onWrapperPointerMove);
        wrapper.removeEventListener('pointerleave', onWrapperPointerLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', updateSpeedScale);
        }
        if (image) {
          image.removeEventListener('load', syncSize);
        }
        if (resizeObserver) {
          resizeObserver.disconnect();
        } else {
          window.removeEventListener('resize', syncSize);
        }
        if (intersectionObserver) {
          intersectionObserver.disconnect();
        }
      }
    };
  }

  var activeController = null;

  function init() {
    if (activeController && typeof activeController.destroy === 'function') {
      activeController.destroy();
      activeController = null;
    }
    var host = document.querySelector('[data-ambiance-host]');
    if (!host) return null;

    var wrapper = host.querySelector('.image-wrapper');
    var canvas = host.querySelector('[data-ambiance-canvas]');
    var image = host.querySelector('.profile-image');

    activeController = createController({
      host: host,
      wrapper: wrapper,
      canvas: canvas,
      image: image
    });
    return activeController;
  }

  function destroy() {
    if (activeController && typeof activeController.destroy === 'function') {
      activeController.destroy();
      activeController = null;
    }
  }

  window.PortraitAmbiance = {
    AUTO_CYCLE_SECONDS: AUTO_CYCLE_SECONDS,
    STYLES: STYLES,
    buildProductionFeaturedPayload: buildProductionFeaturedPayload,
    createController: createController,
    init: init,
    destroy: destroy,
    syncCassette: function () {
      if (activeController && typeof activeController.syncCassette === 'function') {
        activeController.syncCassette();
      }
    }
  };

  if (!(typeof window !== 'undefined' && window.__siteRouterSuppressAutoMount)) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
