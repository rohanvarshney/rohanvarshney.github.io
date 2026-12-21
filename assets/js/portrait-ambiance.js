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
    { id: 'beatgrid-cues', label: 'Beatgrid and hot-cue ticks' },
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

  function pickMoteColor(r) {
    if (r < 0.55) return PALETTE.cobalt;
    if (r < 0.88) return PALETTE.teal;
    return PALETTE.crimson;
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
      rafId: 0,
      lastTs: 0,
      pointer: { active: false, x: 0, y: 0 },
      speedScale: 1
    };

    var AUDIO_BAND_COUNT = 24;
    var audio = {
      active: false,
      energy: 0,
      bass: 0,
      mid: 0,
      treble: 0,
      beatPulse: 0,
      prevBass: 0,
      progress: 0,
      bands: [],
      lastTrackUrl: ''
    };
    for (var ab = 0; ab < AUDIO_BAND_COUNT; ab++) {
      audio.bands.push(0);
    }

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
    for (var m = 0; m < 46; m++) {
      var u = Math.random();
      // Slightly bias toward top/sides while still covering all 4 edges
      var tPos = u < 0.36 ? Math.random() * 0.28 : Math.random();
      motes.push({
        t: tPos,
        age: Math.random(),
        duration: 4.2 + Math.random() * 3.8,
        dist: 34 + Math.random() * 24,
        size: 1.25 + Math.random() * 1.45,
        peakAlpha: 0.44 + Math.random() * 0.26,
        swayAmp: 3 + Math.random() * 5,
        swayFreq: 1.4 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        upBias: 0.25 + Math.random() * 0.35,
        color: pickMoteColor(Math.random())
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
    for (var tg = 0; tg < 46; tg++) {
      var cr = Math.random();
      terminalPool.push({
        t: Math.random(),
        age: Math.random(),
        duration: 4.0 + Math.random() * 3.0,
        dist: 28 + Math.random() * 22,
        glyph: glyphs[tg % glyphs.length],
        fontSize: 13 + Math.random() * 3.5,
        peakAlpha: 0.60 + Math.random() * 0.26,
        drift: (Math.random() - 0.5) * 8,
        color: cr < 0.35 ? PALETTE.cobalt : cr < 0.70 ? PALETTE.teal : cr < 0.88 ? PALETTE.graphite : PALETTE.crimson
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
    for (var eqi = 0; eqi < eqBarCount; eqi++) {
      eqPeaks.push(0.15);
    }

    // 10: MIDI Piano Roll Drift
    var midiNotes = [];
    for (var mn = 0; mn < 30; mn++) {
      var mCr = Math.random();
      midiNotes.push({
        side: mn % 2,
        lane: mn % 6,
        age: Math.random(),
        duration: 3.2 + Math.random() * 2.8,
        len: 10 + Math.random() * 12,
        isAccent: mCr > 0.82,
        color: mCr < 0.46 ? PALETTE.cobalt : mCr < 0.82 ? PALETTE.teal : PALETTE.crimson
      });
    }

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
    }

    function syncHostAttribute() {
      var style = STYLES[state.activeIndex];
      host.setAttribute('data-ambiance-style', style.id);
    }

    function samplePlayerAudio(dt) {
      var sp = typeof window !== 'undefined' ? window.SitePlayer : null;
      var sample = null;
      if (sp && typeof sp.sampleLiveAudioBands === 'function') {
        sample = sp.sampleLiveAudioBands(AUDIO_BAND_COUNT, state.time);
      } else if (sp && typeof sp.sampleLiveAudioLevel === 'function') {
        var scalar = sp.sampleLiveAudioLevel(state.time);
        if (scalar !== null && scalar !== undefined) {
          var synthBands = [];
          for (var sb = 0; sb < AUDIO_BAND_COUNT; sb++) {
            var shape = 0.82 + 0.18 * Math.sin(state.time * 8 + sb * 0.55);
            synthBands.push(clamp(scalar * shape, 0.08, 1));
          }
          sample = {
            level: scalar,
            bass: clamp(scalar * 1.05, 0.08, 1),
            mid: clamp(scalar * 0.95, 0.08, 1),
            treble: clamp(scalar * 0.82, 0.08, 1),
            progress: 0,
            bands: synthBands
          };
        }
      }

      if (sample && typeof sample.level === 'number') {
        audio.active = true;
        var attack = Math.min(1, dt * 16);
        var decay = Math.min(1, dt * 6);
        var targetLevel = clamp(sample.level, 0, 1);
        var targetBass = clamp(typeof sample.bass === 'number' ? sample.bass : targetLevel, 0, 1);
        var targetMid = clamp(typeof sample.mid === 'number' ? sample.mid : targetLevel, 0, 1);
        var targetTreble = clamp(typeof sample.treble === 'number' ? sample.treble : targetLevel, 0, 1);

        if (targetBass - audio.prevBass > 0.08 || targetLevel - audio.energy > 0.12) {
          audio.beatPulse = Math.max(audio.beatPulse, 0.92);
        }
        audio.prevBass = targetBass;

        audio.energy = lerp(audio.energy, targetLevel, targetLevel > audio.energy ? attack : decay);
        audio.bass = lerp(audio.bass, targetBass, targetBass > audio.bass ? attack : decay);
        audio.mid = lerp(audio.mid, targetMid, targetMid > audio.mid ? attack : decay);
        audio.treble = lerp(audio.treble, targetTreble, targetTreble > audio.treble ? attack : decay);
        audio.progress = clamp(typeof sample.progress === 'number' ? sample.progress : audio.progress, 0, 1);

        var srcBands = Array.isArray(sample.bands) ? sample.bands : [];
        for (var i = 0; i < AUDIO_BAND_COUNT; i++) {
          var tb = clamp(typeof srcBands[i] === 'number' ? srcBands[i] : targetLevel, 0, 1);
          audio.bands[i] = lerp(audio.bands[i], tb, tb > audio.bands[i] ? attack : decay);
        }

        if (sp && typeof sp.getState === 'function') {
          var st = sp.getState();
          var nextUrl = st && st.track && st.track.url ? String(st.track.url) : '';
          if (nextUrl && nextUrl !== audio.lastTrackUrl) {
            audio.lastTrackUrl = nextUrl;
            audio.beatPulse = 1;
          }
        }
      } else {
        audio.active = false;
        audio.lastTrackUrl = '';
        var idleDecay = Math.min(1, dt * 6);
        audio.energy = lerp(audio.energy, 0, idleDecay);
        audio.bass = lerp(audio.bass, 0, idleDecay);
        audio.mid = lerp(audio.mid, 0, idleDecay);
        audio.treble = lerp(audio.treble, 0, idleDecay);
        audio.prevBass = lerp(audio.prevBass, 0, idleDecay);
        for (var j = 0; j < AUDIO_BAND_COUNT; j++) {
          audio.bands[j] = lerp(audio.bands[j], 0, idleDecay);
        }
      }

      audio.beatPulse = Math.max(0, audio.beatPulse - dt * 2.8);
      host.setAttribute('data-ambiance-audio', audio.active ? 'live' : 'idle');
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

      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var p = m.age;
        var pt = sampleRoundedRect(m.t, x0, y0, w, h, r);
        var fade = Math.sin(p * Math.PI);
        var audioBoost = audio.active ? (1 + audio.energy * 0.35 + audio.beatPulse * 0.2) : 1;
        var travel = p * m.dist * (audio.active ? (1 + audio.bass * 0.14) : 1);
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

        ctx.fillStyle = 'rgba(' + m.color + ', ' + (clamp(m.peakAlpha * fade * audioBoost, 0, 0.96) * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(px, py, m.size * (audio.active ? (1 + audio.beatPulse * 0.25) : 1), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderEdgeWaveDust(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var r = state.radius;
      var t = state.time;

      // Two layered organic waves hugging the top edge
      var layers = [
        { ampA: 4.5, ampB: 2.5, freqA: 0.022, freqB: 0.041, speedA: 0.55, speedB: -0.4, base: 7, fillAlpha: 0.22, lineAlpha: 0.52, color: PALETTE.cobalt },
        { ampA: 3.5, ampB: 2.2, freqA: 0.028, freqB: 0.052, speedA: -0.45, speedB: 0.5, base: 11, fillAlpha: 0.17, lineAlpha: 0.42, color: PALETTE.teal }
      ];

      for (var l = 0; l < layers.length; l++) {
        var lay = layers[l];
        var steps = 44;
        var startX = x0 + r + 2;
        var endX = x0 + w - r - 2;
        var waveAmpBoost = audio.active ? (1 + audio.bass * 0.55 + audio.beatPulse * 0.25) : 1;

        ctx.beginPath();
        ctx.moveTo(startX, y0 + 2);
        for (var s = 0; s <= steps; s++) {
          var frac = s / steps;
          var sx = lerp(startX, endX, frac);
          var edgeTaper = Math.pow(Math.sin(frac * Math.PI), 1.4);
          var wave =
            (Math.sin(sx * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx * lay.freqB + t * lay.speedB) * lay.ampB) * waveAmpBoost;
          var sy = (y0 + 1.5) - Math.max(0, lay.base + wave) * edgeTaper;
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(endX, y0 + 2);
        ctx.closePath();

        var grad = ctx.createLinearGradient(0, y0 - 22, 0, y0 + 2);
        grad.addColorStop(0, 'rgba(' + lay.color + ', 0)');
        grad.addColorStop(1, 'rgba(' + lay.color + ', ' + (clamp(lay.fillAlpha * (audio.active ? (1 + audio.energy * 0.45) : 1), 0, 0.55) * alpha).toFixed(4) + ')');
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate crest line fading out smoothly at both ends
        ctx.beginPath();
        for (var s2 = 0; s2 <= steps; s2++) {
          var frac2 = s2 / steps;
          var sx2 = lerp(startX, endX, frac2);
          var edgeTaper2 = Math.pow(Math.sin(frac2 * Math.PI), 1.4);
          var wave2 =
            (Math.sin(sx2 * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx2 * lay.freqB + t * lay.speedB) * lay.ampB) * waveAmpBoost;
          var sy2 = (y0 + 1.5) - Math.max(0, lay.base + wave2) * edgeTaper2;
          if (s2 === 0) ctx.moveTo(sx2, sy2);
          else ctx.lineTo(sx2, sy2);
        }
        var crestAlpha = clamp(lay.lineAlpha * (audio.active ? (1 + audio.energy * 0.4) : 1), 0, 0.9) * alpha;
        var lineGrad = ctx.createLinearGradient(startX, 0, endX, 0);
        lineGrad.addColorStop(0, 'rgba(' + lay.color + ', 0)');
        lineGrad.addColorStop(0.16, 'rgba(' + lay.color + ', ' + crestAlpha.toFixed(4) + ')');
        lineGrad.addColorStop(0.84, 'rgba(' + lay.color + ', ' + crestAlpha.toFixed(4) + ')');
        lineGrad.addColorStop(1, 'rgba(' + lay.color + ', 0)');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.25;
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
      ctx.lineWidth = audio.active ? 1.35 + audio.beatPulse * 0.55 : 1.35;

      for (var i = 0; i < count; i++) {
        var phase = ((state.time / period) + i / count) % 1;
        var expand = phase * Math.min(52, state.pad - 4);
        var contourAlpha = Math.sin(phase * Math.PI) * clamp(audio.active ? (0.52 + audio.energy * 0.28 + audio.beatPulse * 0.16) : 0.56, 0, 0.94) * alpha;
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
      var swayX = Math.min(w * 0.14, state.pad * 0.48);
      var swayY = Math.min(h * 0.14, state.pad * 0.48);
      var radialSway = state.pad * 0.12;

      var blobs = [
        { cxBase: x0 + edgeInsetX, cyBase: y0 + h * 0.48, dx: radialSway, dy: swayY, radScale: 2.0, period: 11, phase: 0.0, peak: 0.78, color: PALETTE.green },
        { cxBase: x0 + w * 0.38, cyBase: y0 + edgeInsetY, dx: swayX, dy: radialSway, radScale: 2.05, period: 13, phase: 1.4, peak: 0.82, color: PALETTE.cobalt },
        { cxBase: x0 + w - edgeInsetX, cyBase: y0 + h * 0.36, dx: radialSway, dy: swayY, radScale: 2.0, period: 10, phase: 2.7, peak: 0.78, color: PALETTE.cobalt },
        { cxBase: x0 + w - edgeInsetX, cyBase: y0 + h - edgeInsetY, dx: radialSway, dy: radialSway, radScale: 1.9, period: 14, phase: 4.1, peak: 0.76, color: PALETTE.terracotta },
        { cxBase: x0 + w * 0.40, cyBase: y0 + h - edgeInsetY, dx: swayX, dy: radialSway, radScale: 1.95, period: 12, phase: 5.2, peak: 0.76, color: PALETTE.teal }
      ];

      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var angle = (t / b.period) * Math.PI * 2 + b.phase;
        var cx = b.cxBase + Math.sin(angle) * b.dx;
        var cy = b.cyBase + Math.cos(angle * 0.85) * b.dy;
        var maxSafeRadius = Math.max(24, Math.min(cx, cy, totalW - cx, totalH - cy) - 2);
        var radius = Math.min(state.pad * b.radScale, maxSafeRadius);
        var breath = 0.86 + 0.14 * Math.sin(angle * 1.3) + (audio.active ? audio.bass * 0.22 + audio.beatPulse * 0.12 : 0);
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
      var t = state.time;

      var minX = Math.max(4, Math.floor((x0 - maxDist) / step) * step);
      var maxX = Math.min(w + state.pad * 2 - 4, x0 + w + maxDist);
      var minY = Math.max(4, Math.floor((y0 - maxDist) / step) * step);
      var maxY = Math.min(h + state.pad * 2 - 4, y0 + h + maxDist);

      for (var gx = minX; gx <= maxX; gx += step) {
        for (var gy = minY; gy <= maxY; gy += step) {
          var d = roundedRectSDF(gx, gy, cx, cy, hw, hh, r);
          if (d < 3 || d > maxDist) continue;

          var falloff = Math.pow(1 - (d - 3) / (maxDist - 3), 1.25);
          var ang = Math.atan2(gy - cy, gx - cx);
          var wave = 0.5 + 0.5 * Math.sin(d * 0.14 - t * 1.4 + ang * 2);
          var dotBoost = audio.active ? (audio.energy * 0.45 + audio.beatPulse * 0.35) : 0;
          var dotRadius = 0.95 + falloff * (1.05 + wave * 0.95 + dotBoost * 0.75);
          var dotAlpha = clamp(0.14 + falloff * (0.38 + wave * 0.32 + dotBoost * 0.22), 0, 0.92) * alpha;

          var color = wave > 0.84 ? PALETTE.crimson : wave > 0.45 ? PALETTE.teal : PALETTE.cobalt;
          ctx.fillStyle = 'rgba(' + color + ', ' + dotAlpha.toFixed(4) + ')';
          ctx.beginPath();
          ctx.arc(gx, gy, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function renderTerminalDust(alpha) {
      var x0 = state.pad;
      var y0 = state.pad;
      var w = state.width;
      var h = state.height;
      var r = state.radius;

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
        var px = clamp(pt.px + pt.nx * travel + pt.tx * item.drift * p, 10, w + state.pad * 2 - 10);
        var py = clamp(pt.py + pt.ny * travel + pt.ty * item.drift * p, 10, h + state.pad * 2 - 10);

        ctx.font = '600 ' + item.fontSize.toFixed(1) + "px 'SF Mono', Menlo, Monaco, 'Courier New', monospace";
        var termBoost = audio.active ? (1 + audio.treble * 0.28 + audio.beatPulse * 0.15) : 1;
        ctx.fillStyle = 'rgba(' + item.color + ', ' + (clamp(item.peakAlpha * fade * termBoost, 0, 0.96) * alpha).toFixed(4) + ')';
        ctx.fillText(item.glyph, px, py);
      }

      ctx.restore();
    }

    function renderPerimeterTrace(alpha) {
      var offset = 2.5;
      var x0 = state.pad - offset;
      var y0 = state.pad - offset;
      var w = state.width + offset * 2;
      var h = state.height + offset * 2;
      var r = state.radius + offset;

      ctx.save();
      ctx.strokeStyle = 'rgba(0, 0, 0, ' + (0.14 * alpha).toFixed(4) + ')';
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
      var tailSpan = 0.16;
      ctx.lineCap = 'round';

      for (var c = 0; c < heads.length; c++) {
        var comet = heads[c];
        for (var s = 0; s < segs; s++) {
          var f0 = s / segs;
          var f1 = (s + 1) / segs;
          var p0 = sampleRoundedRect(comet.pos - f0 * tailSpan, x0, y0, w, h, r);
          var p1 = sampleRoundedRect(comet.pos - f1 * tailSpan, x0, y0, w, h, r);
          var segAlpha = clamp(Math.pow(1 - f0, 1.6) * (audio.active ? (0.72 + audio.energy * 0.22 + audio.beatPulse * 0.12) : 0.78), 0, 0.96) * alpha;
          var segWidth = lerp(audio.active ? (2.6 + audio.beatPulse * 0.9) : 2.6, 0.65, f0);
          var useColor = f0 < 0.5 ? comet.colorA : comet.colorB;

          ctx.strokeStyle = 'rgba(' + useColor + ', ' + segAlpha.toFixed(4) + ')';
          ctx.lineWidth = segWidth;
          ctx.beginPath();
          ctx.moveTo(p0.px, p0.py);
          ctx.lineTo(p1.px, p1.py);
          ctx.stroke();
        }

        // Soft head dot & micro-halo
        var headPt = sampleRoundedRect(comet.pos, x0, y0, w, h, r);
        ctx.fillStyle = 'rgba(' + comet.colorA + ', ' + (0.30 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(' + comet.colorA + ', ' + (0.84 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, 1.9, 0, Math.PI * 2);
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
        var audioLenBoost = audio.active ? (1 + audio.energy * 0.25 + audio.beatPulse * 0.2) : 1;
        var segLen = Math.min(d.length * audioLenBoost, maxReach * 0.55);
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

        var dashAlpha = clamp(d.peakAlpha * fade * (audio.active ? (1 + audio.energy * 0.4 + audio.beatPulse * 0.2) : 1), 0, 0.96) * alpha;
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
        var sparkR = d.width * (audio.active ? (0.72 + audio.beatPulse * 0.3) : 0.72);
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
      var maxBarLen = Math.max(14, state.pad - 14);
      var baseOffset = 4;

      ctx.save();
      ctx.lineCap = 'round';

      for (var i = 0; i < eqBarCount; i++) {
        var frac = i / eqBarCount;
        var pt = sampleRoundedRect(frac, x0, y0, w, h, r);
        var bandIdx = Math.min(AUDIO_BAND_COUNT - 1, Math.floor((i % AUDIO_BAND_COUNT)));
        var rawLevel;
        if (audio.active) {
          rawLevel = clamp(audio.bands[bandIdx] * 0.9 + audio.beatPulse * 0.16, 0.08, 1);
        } else {
          // 124 BPM (~2.067 Hz) ambient multi-band groove
          var beat = 0.5 + 0.5 * Math.sin(t * 2.067 * Math.PI * 2 - i * 0.35);
          var harmonic = 0.5 + 0.5 * Math.sin(t * 1.45 + i * 0.65);
          rawLevel = clamp(0.18 + beat * 0.42 + harmonic * 0.24, 0.12, 0.88);
        }

        if (rawLevel >= eqPeaks[i]) {
          eqPeaks[i] = rawLevel;
        } else {
          eqPeaks[i] = Math.max(rawLevel, eqPeaks[i] - 0.008);
        }

        var barLen = 3 + rawLevel * (maxBarLen - 3);
        var ax = pt.px + pt.nx * baseOffset;
        var ay = pt.py + pt.ny * baseOffset;
        var bx = pt.px + pt.nx * (baseOffset + barLen);
        var by = pt.py + pt.ny * (baseOffset + barLen);

        var barColor = rawLevel > 0.72 ? PALETTE.crimson : i % 2 === 0 ? PALETTE.cobalt : PALETTE.teal;
        var barAlpha = clamp(0.44 + rawLevel * 0.48, 0, 0.94) * alpha;
        ctx.strokeStyle = 'rgba(' + barColor + ', ' + barAlpha.toFixed(4) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Peak-hold cap
        var peakDist = baseOffset + 3 + eqPeaks[i] * (maxBarLen - 3) + 2.5;
        var px = pt.px + pt.nx * peakDist;
        var py = pt.py + pt.ny * peakDist;
        ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.84 * alpha).toFixed(4) + ')';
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
      var spinRate = audio.active ? (0.55 + audio.energy * 0.45) : 0.55;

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
            ? clamp(0.64 + (audio.active ? audio.bass * 0.20 : 0), 0.45, 0.90) * alpha
            : clamp((0.56 - frac * 0.12) + (audio.active ? audio.bass * 0.22 : 0), 0.32, 0.84) * alpha;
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
        ctx.strokeStyle = 'rgba(' + PALETTE.crimson + ', ' + (clamp(0.84 + audio.beatPulse * 0.14, 0, 0.98) * cueFade * alpha).toFixed(4) + ')';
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
      var totalW = w + state.pad * 2;
      var lanes = 6;
      var maxTravel = Math.max(16, state.pad - 10);

      ctx.save();
      // Faint piano-roll pitch lane hairlines on left & right
      ctx.strokeStyle = 'rgba(' + PALETTE.graphite + ', ' + (0.14 * alpha).toFixed(4) + ')';
      ctx.lineWidth = 1;
      for (var l = 0; l < lanes; l++) {
        var ly = y0 + ((l + 1) / (lanes + 1)) * h;
        ctx.beginPath();
        ctx.moveTo(Math.max(8, x0 - maxTravel), ly);
        ctx.lineTo(x0 - 2, ly);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x0 + w + 2, ly);
        ctx.lineTo(Math.min(totalW - 8, x0 + w + maxTravel), ly);
        ctx.stroke();
      }

      // Gliding MIDI note pills
      ctx.lineCap = 'round';
      for (var i = 0; i < midiNotes.length; i++) {
        var n = midiNotes[i];
        var p = n.age;
        var fade = Math.pow(Math.sin(p * Math.PI), 0.75);
        var ny = y0 + ((n.lane + 1) / (lanes + 1)) * h;
        var travel = 4 + p * Math.max(8, maxTravel - 8);
        var noteLen = Math.min(n.len, Math.max(6, maxTravel * 0.45));
        var boost = audio.active ? (1 + (n.isAccent ? audio.beatPulse * 0.4 : audio.mid * 0.35)) : 1;
        var noteAlpha = clamp((0.60 + (n.isAccent ? 0.18 : 0)) * fade * boost, 0, 0.95) * alpha;

        var ax, bx;
        if (n.side === 0) {
          ax = clamp(x0 - travel, 8, x0 - 3);
          bx = clamp(ax - noteLen, 6, x0 - 3);
        } else {
          ax = clamp(x0 + w + travel, x0 + w + 3, totalW - 8);
          bx = clamp(ax + noteLen, x0 + w + 3, totalW - 6);
        }

        ctx.strokeStyle = 'rgba(' + n.color + ', ' + noteAlpha.toFixed(4) + ')';
        ctx.lineWidth = n.isAccent ? 4.2 : 3.2;
        ctx.beginPath();
        ctx.moveTo(ax, ny);
        ctx.lineTo(bx, ny);
        ctx.stroke();

        // Velocity note-on cap dot
        ctx.fillStyle = 'rgba(' + PALETTE.crimson + ', ' + clamp(noteAlpha * (n.isAccent ? 0.96 : 0.62), 0, 0.96).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(ax, ny, 1.5, 0, Math.PI * 2);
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
      var tickCount = 32;
      var speed = audio.active ? (0.045 + audio.energy * 0.035) : 0.045;
      var offset = (t * speed) % 1;

      ctx.save();
      ctx.lineCap = 'round';
      for (var i = 0; i < tickCount; i++) {
        var frac = (i / tickCount + offset) % 1;
        var pt = sampleRoundedRect(frac, x0, y0, w, h, r);
        var isDownbeat = i % 4 === 0;
        var isBeat = i % 2 === 0;
        var tickLen = isDownbeat ? 14 : isBeat ? 9 : 5;
        if (audio.active && isDownbeat) {
          tickLen += audio.beatPulse * 6;
        }
        tickLen = Math.min(tickLen, Math.max(8, state.pad - 10));
        var tickColor = isDownbeat ? PALETTE.crimson : isBeat ? PALETTE.teal : PALETTE.graphite;
        var tickAlpha = (isDownbeat ? 0.78 : isBeat ? 0.58 : 0.36) * alpha;

        ctx.strokeStyle = 'rgba(' + tickColor + ', ' + tickAlpha.toFixed(4) + ')';
        ctx.lineWidth = isDownbeat ? 2.0 : isBeat ? 1.4 : 1.0;
        ctx.beginPath();
        ctx.moveTo(pt.px + pt.nx * 3, pt.py + pt.ny * 3);
        ctx.lineTo(pt.px + pt.nx * (3 + tickLen), pt.py + pt.ny * (3 + tickLen));
        ctx.stroke();
      }

      // Hot-cue diamonds gliding across the top edge + center playhead marker
      var playheadX = x0 + w * 0.5;
      var cueTrackY = y0 - Math.min(20, state.pad * 0.52);
      ctx.strokeStyle = 'rgba(' + PALETTE.crimson + ', ' + (0.62 * alpha).toFixed(4) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(playheadX, y0 - 3);
      ctx.lineTo(playheadX, cueTrackY - 6);
      ctx.stroke();

      var cueColors = [PALETTE.crimson, PALETTE.teal, PALETTE.cobalt, PALETTE.teal];
      for (var c = 0; c < cueColors.length; c++) {
        var cueU = ((t * 0.14) + c * 0.25) % 1;
        var cx = lerp(x0 + r, x0 + w - r, cueU);
        var distCenter = Math.abs(cueU - 0.5);
        var centerGlow = distCenter < 0.08 ? (1 - distCenter / 0.08) : 0;
        var cSize = 3.2 + centerGlow * 1.8 + (audio.active ? audio.beatPulse * 1.2 : 0);
        var cAlpha = clamp(0.60 + centerGlow * 0.35, 0, 0.96) * Math.sin(cueU * Math.PI) * alpha;

        ctx.fillStyle = 'rgba(' + cueColors[c] + ', ' + cAlpha.toFixed(4) + ')';
        ctx.beginPath();
        ctx.moveTo(cx, cueTrackY - cSize);
        ctx.lineTo(cx + cSize, cueTrackY);
        ctx.lineTo(cx, cueTrackY + cSize);
        ctx.lineTo(cx - cSize, cueTrackY);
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
      var amp = Math.min(18, state.pad * 0.36);
      var baseOffset = Math.min(14, state.pad * 0.4);
      var steps = 48;
      var startX = x0 + r * 0.5;
      var endX = x0 + w - r * 0.5;
      var phaseDrift = Math.sin(t * 0.45) * Math.PI;
      var isLocked = Math.abs(Math.sin(phaseDrift)) < 0.28;

      ctx.save();
      ctx.lineCap = 'round';
      var edges = [
        { yBase: y0 - baseOffset, dir: -1 },
        { yBase: y0 + h + baseOffset, dir: 1 }
      ];

      for (var e = 0; e < edges.length; e++) {
        var edge = edges[e];
        var decks = [
          {
            color: PALETTE.crimson,
            freq: 0.036,
            speed: 2.2,
            phase: 0,
            ampScale: audio.active ? (0.55 + audio.bass * 0.65) : 0.72
          },
          {
            color: isLocked ? PALETTE.cobalt : PALETTE.teal,
            freq: 0.038,
            speed: 2.2,
            phase: phaseDrift,
            ampScale: audio.active ? (0.55 + (audio.mid * 0.4 + audio.treble * 0.25)) : 0.72
          }
        ];

        for (var d = 0; d < decks.length; d++) {
          var deck = decks[d];
          ctx.beginPath();
          for (var s = 0; s <= steps; s++) {
            var frac = s / steps;
            var sx = lerp(startX, endX, frac);
            var taper = Math.sin(frac * Math.PI);
            var wave = Math.sin(sx * deck.freq + t * deck.speed + deck.phase) * amp * deck.ampScale * taper;
            var sy = edge.yBase + edge.dir * wave * 0.55;
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          var wAlpha = clamp((isLocked ? 0.74 : 0.58) + (audio.active ? audio.beatPulse * 0.22 : 0), 0, 0.95) * alpha;
          ctx.strokeStyle = 'rgba(' + deck.color + ', ' + wAlpha.toFixed(4) + ')';
          ctx.lineWidth = isLocked ? 2.0 : 1.5;
          ctx.stroke();
        }

        // Phase-lock glow nodes
        if (isLocked || (audio.active && audio.beatPulse > 0.35)) {
          var nodeAlpha = clamp((isLocked ? 0.72 : 0.50) + audio.beatPulse * 0.26, 0, 0.95) * alpha;
          for (var n = 1; n <= 3; n++) {
            var nx = lerp(startX, endX, n / 4);
            ctx.fillStyle = 'rgba(' + PALETTE.cobalt + ', ' + nodeAlpha.toFixed(4) + ')';
            ctx.beginPath();
            ctx.arc(nx, edge.yBase, 2.4 + audio.beatPulse * 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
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
        { cx: x0 + r, cy: y0 + r, a0: Math.PI, a1: Math.PI * 1.5, val: audio.active ? audio.bass : 0.5 + 0.42 * Math.sin(t * 2.1) },
        { cx: x0 + w - r, cy: y0 + r, a0: -Math.PI * 0.5, a1: 0, val: audio.active ? audio.mid : 0.5 + 0.42 * Math.sin(t * 2.4 + 0.8) },
        { cx: x0 + w - r, cy: y0 + h - r, a0: 0, a1: Math.PI * 0.5, val: audio.active ? audio.treble : 0.5 + 0.42 * Math.sin(t * 2.7 + 1.6) },
        { cx: x0 + r, cy: y0 + h - r, a0: Math.PI * 0.5, a1: Math.PI, val: audio.active ? audio.energy : 0.5 + 0.42 * Math.sin(t * 1.9 + 2.4) }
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

      var topFrac = audio.active ? audio.progress : (0.5 + 0.42 * Math.sin(t * 0.85));
      var botFrac = audio.active ? (0.5 + 0.44 * Math.sin(t * 1.15 + audio.bass * 1.2)) : (0.5 + 0.42 * Math.cos(t * 0.72));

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
        ctx.arc(pipX, trk.y, 7 + audio.beatPulse * 2, 0, Math.PI * 2);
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
        var ringAlpha = Math.sin(pAge * Math.PI) * (audio.active ? (0.58 + audio.beatPulse * 0.34) : 0.60) * alpha;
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
      var bowAmp = Math.min(6, state.pad * 0.16) * (audio.active ? (1 + audio.mid * 0.45) : 1);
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
          var lineAlpha = clamp(0.24 + (lineIdx === 2 ? 0.08 : 0) + (audio.active ? audio.energy * 0.12 : 0), 0, 0.55) * alpha;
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
        var nAlpha = clamp((0.68 + (sn.isAccent ? 0.18 : 0)) * edgeFade * (audio.active ? (1 + audio.beatPulse * 0.25) : 1), 0, 0.95) * alpha;
        var noteR = 2.6 + (audio.active && sn.isAccent ? audio.beatPulse * 0.9 : 0);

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
      var audioPace = audio.active ? (1 + audio.energy * 0.55) : 1;
      var pDt = dt * audioPace;
      for (var i = 0; i < motes.length; i++) {
        motes[i].age += pDt / motes[i].duration;
        if (motes[i].age >= 1) motes[i].age -= 1;
      }
      for (var j = 0; j < waveDust.length; j++) {
        waveDust[j].age += pDt / waveDust[j].duration;
        if (waveDust[j].age >= 1) waveDust[j].age -= 1;
      }
      for (var k = 0; k < terminalPool.length; k++) {
        terminalPool[k].age += pDt / terminalPool[k].duration;
        if (terminalPool[k].age >= 1) terminalPool[k].age -= 1;
      }
      for (var l = 0; l < dashes.length; l++) {
        dashes[l].age += pDt / dashes[l].duration;
        if (dashes[l].age >= 1) dashes[l].age -= 1;
      }
      for (var m = 0; m < midiNotes.length; m++) {
        midiNotes[m].age += pDt / midiNotes[m].duration;
        if (midiNotes[m].age >= 1) midiNotes[m].age -= 1;
      }
      for (var c = 0; c < cuePings.length; c++) {
        var pingRate = audio.active ? (0.45 + audio.beatPulse * 0.65) : 0.45;
        cuePings[c].age += dt * pingRate;
        if (cuePings[c].age >= 1) cuePings[c].age -= 1;
      }
      for (var s = 0; s < staveNotes.length; s++) {
        staveNotes[s].u += pDt * staveNotes[s].speed;
        if (staveNotes[s].u >= 1) staveNotes[s].u -= 1;
      }
    }

    function renderFrame(dt) {
      var scaledDt = dt * state.speedScale;
      state.time += scaledDt;
      samplePlayerAudio(scaledDt);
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

    function tick(ts) {
      if (state.isDestroyed) return;
      if (!document.hidden) {
        var rawDt = state.lastTs ? (ts - state.lastTs) / 1000 : 0.016;
        var dt = Math.min(Math.max(rawDt, 0.001), 0.05);
        renderFrame(dt);
      }
      state.lastTs = ts;
      state.rafId = window.requestAnimationFrame(tick);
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
      if (!document.hidden) {
        state.lastTs = 0;
      }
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

    if (image) {
      image.addEventListener('load', syncSize);
    }

    // Initialize
    wrapper.classList.add('has-ambiance');
    syncSize();
    syncHostAttribute();
    renderFrame(0.016);
    if (typeof window.requestAnimationFrame === 'function') {
      state.rafId = window.requestAnimationFrame(tick);
    }

    return {
      getActiveIndex: function () { return state.activeIndex; },
      getTimerElapsed: function () { return state.timerElapsed; },
      getAudioState: function () {
        return {
          active: audio.active,
          energy: audio.energy,
          bass: audio.bass,
          mid: audio.mid,
          treble: audio.treble,
          beatPulse: audio.beatPulse,
          progress: audio.progress
        };
      },
      setStyleIndex: setStyleIndex,
      renderFrame: renderFrame,
      syncSize: syncSize,
      destroy: function () {
        state.isDestroyed = true;
        if (state.rafId && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(state.rafId);
        }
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
    createController: createController,
    init: init,
    destroy: destroy
  };

  if (!(typeof window !== 'undefined' && window.__siteRouterSuppressAutoMount)) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
