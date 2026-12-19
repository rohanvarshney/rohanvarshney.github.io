(function () {
  'use strict';

  var AUTO_CYCLE_SECONDS = 5;
  var SELECTOR_HIDE_DELAY_MS = 3000;

  var STYLES = [
    { id: 'drifting-motes', label: 'Drifting ambient motes' },
    { id: 'edge-wave-dust', label: 'Soft organic edge wave and rising dust' },
    { id: 'sonic-ripples', label: 'Expanding sonic ripples' },
    { id: 'ambilight-bleed', label: 'Ambilight color bleed' },
    { id: 'halftone-aura', label: 'Breathing halftone dot-matrix aura' },
    { id: 'terminal-dust', label: 'Terminal monospace dust' },
    { id: 'perimeter-trace', label: 'Slow perimeter light trace' },
    { id: 'data-flow-dashes', label: 'Micro data-flow dashes' }
  ];

  var PALETTE = {
    cobalt: '56, 92, 218',
    teal: '0, 103, 120',
    crimson: '220, 20, 60',
    green: '30, 128, 86',
    terracotta: '176, 72, 46',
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
    var selector = options.selector || (typeof host.querySelector === 'function' ? host.querySelector('.ambiance-selector') : null);
    var track = options.track;
    var cursor = options.cursor;
    var timerCursor = options.timerCursor || null;
    var onAnalytics = typeof options.onAnalytics === 'function' ? options.onAnalytics : null;

    if (!host || !wrapper || !canvas || !track || !cursor) {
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
      isDragging: false,
      isSelectorVisible: false,
      hideTimerId: null,
      isDestroyed: false,
      rafId: 0,
      lastTs: 0,
      pointer: { active: false, x: 0, y: 0 },
      speedScale: 1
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
    for (var m = 0; m < 46; m++) {
      var u = Math.random();
      // Slightly bias toward top/sides while still covering all 4 edges
      var tPos = u < 0.36 ? Math.random() * 0.28 : Math.random();
      motes.push({
        t: tPos,
        age: Math.random(),
        duration: 4.2 + Math.random() * 3.8,
        dist: 34 + Math.random() * 24,
        size: 1.1 + Math.random() * 1.3,
        peakAlpha: 0.22 + Math.random() * 0.18,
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
        size: 0.9 + Math.random() * 0.9,
        peakAlpha: 0.22 + Math.random() * 0.18,
        color: Math.random() < 0.65 ? PALETTE.cobalt : PALETTE.teal
      });
    }

    // 5: Terminal Monospace Dust
    var glyphs = ['.', '\u00b7', '+', '\u00b0', '\u00d7', ':'];
    var terminalPool = [];
    for (var tg = 0; tg < 34; tg++) {
      var cr = Math.random();
      terminalPool.push({
        t: Math.random(),
        age: Math.random(),
        duration: 4.0 + Math.random() * 3.0,
        dist: 32 + Math.random() * 24,
        glyph: glyphs[tg % glyphs.length],
        fontSize: 9.5 + Math.random() * 1.5,
        peakAlpha: 0.16 + Math.random() * 0.14,
        drift: (Math.random() - 0.5) * 8,
        color: cr < 0.45 ? PALETTE.graphite : cr < 0.85 ? PALETTE.teal : PALETTE.crimson
      });
    }

    // 7: Micro Data-Flow Dashes
    var dashes = [];
    for (var df = 0; df < 36; df++) {
      var side = df % 4;
      var dr = Math.random();
      dashes.push({
        side: side,
        along: 0.06 + Math.random() * 0.88,
        age: Math.random(),
        duration: 3.0 + Math.random() * 2.4,
        dist: 32 + Math.random() * 24,
        length: 6 + Math.random() * 8,
        peakAlpha: 0.20 + Math.random() * 0.12,
        color: dr < 0.48 ? PALETTE.cobalt : dr < 0.84 ? PALETTE.teal : dr < 0.93 ? PALETTE.graphite : PALETTE.crimson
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

    function updateUI(ratioOverride) {
      var style = STYLES[state.activeIndex];
      var count = STYLES.length;
      var pct = typeof ratioOverride === 'number'
        ? clamp(ratioOverride, 0, 1) * 100
        : (state.activeIndex / (count - 1)) * 100;

      cursor.style.left = pct.toFixed(3) + '%';
      track.setAttribute('aria-valuenow', String(state.activeIndex + 1));
      track.setAttribute('aria-valuetext', style.label);
      host.setAttribute('data-ambiance-style', style.id);
    }

    function updateTimerUI() {
      if (!timerCursor) return;
      var pct = clamp(state.timerElapsed / AUTO_CYCLE_SECONDS, 0, 1) * 100;
      timerCursor.style.left = pct.toFixed(3) + '%';
    }

    function setStyleIndex(nextIndex, optionsArg) {
      var opts = optionsArg || {};
      var clamped = clamp(Math.round(nextIndex), 0, STYLES.length - 1);
      if (clamped !== state.activeIndex) {
        state.prevIndex = state.activeIndex;
        state.activeIndex = clamped;
        state.fadeProgress = 0;
        if (opts.userInitiated && onAnalytics) {
          onAnalytics(STYLES[clamped].id, clamped);
        }
      }
      updateUI(opts.ratioOverride);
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
        var travel = p * m.dist;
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

        ctx.fillStyle = 'rgba(' + m.color + ', ' + (m.peakAlpha * fade * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(px, py, m.size, 0, Math.PI * 2);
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
        { ampA: 4.5, ampB: 2.5, freqA: 0.022, freqB: 0.041, speedA: 0.55, speedB: -0.4, base: 7, fillAlpha: 0.09, lineAlpha: 0.24, color: PALETTE.cobalt },
        { ampA: 3.5, ampB: 2.2, freqA: 0.028, freqB: 0.052, speedA: -0.45, speedB: 0.5, base: 11, fillAlpha: 0.07, lineAlpha: 0.18, color: PALETTE.teal }
      ];

      for (var l = 0; l < layers.length; l++) {
        var lay = layers[l];
        var steps = 44;
        var startX = x0 + r * 0.35;
        var endX = x0 + w - r * 0.35;

        ctx.beginPath();
        ctx.moveTo(startX, y0 + 2);
        for (var s = 0; s <= steps; s++) {
          var frac = s / steps;
          var sx = lerp(startX, endX, frac);
          var edgeTaper = Math.sin(frac * Math.PI);
          var wave =
            Math.sin(sx * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx * lay.freqB + t * lay.speedB) * lay.ampB;
          var sy = y0 - (lay.base + wave) * edgeTaper;
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(endX, y0 + 2);
        ctx.closePath();

        var grad = ctx.createLinearGradient(0, y0 - 22, 0, y0 + 2);
        grad.addColorStop(0, 'rgba(' + lay.color + ', 0)');
        grad.addColorStop(1, 'rgba(' + lay.color + ', ' + (lay.fillAlpha * alpha).toFixed(4) + ')');
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate crest line
        ctx.beginPath();
        for (var s2 = 0; s2 <= steps; s2++) {
          var frac2 = s2 / steps;
          var sx2 = lerp(startX, endX, frac2);
          var edgeTaper2 = Math.sin(frac2 * Math.PI);
          var wave2 =
            Math.sin(sx2 * lay.freqA + t * lay.speedA) * lay.ampA +
            Math.sin(sx2 * lay.freqB + t * lay.speedB) * lay.ampB;
          var sy2 = y0 - (lay.base + wave2) * edgeTaper2;
          if (s2 === 0) ctx.moveTo(sx2, sy2);
          else ctx.lineTo(sx2, sy2);
        }
        ctx.strokeStyle = 'rgba(' + lay.color + ', ' + (lay.lineAlpha * alpha).toFixed(4) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Rising dust off the crests
      for (var i = 0; i < waveDust.length; i++) {
        var wd = waveDust[i];
        var p = wd.age;
        var fade = Math.sin(p * Math.PI);
        var px = x0 + wd.xFrac * w + Math.sin(t * 1.1 + wd.phase) * wd.sway * p;
        var py = y0 - 4 - p * wd.rise;

        ctx.fillStyle = 'rgba(' + wd.color + ', ' + (wd.peakAlpha * fade * alpha).toFixed(4) + ')';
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
      ctx.lineWidth = 1.1;

      for (var i = 0; i < count; i++) {
        var phase = ((state.time / period) + i / count) % 1;
        var expand = phase * Math.min(52, state.pad - 4);
        var contourAlpha = Math.sin(phase * Math.PI) * 0.28 * alpha;
        var color = i % 3 === 0 ? PALETTE.cobalt : i % 3 === 1 ? PALETTE.teal : PALETTE.crimson;

        ctx.strokeStyle = 'rgba(' + color + ', ' + contourAlpha.toFixed(4) + ')';
        ctx.shadowColor = 'rgba(' + color + ', ' + (contourAlpha * 0.6).toFixed(4) + ')';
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
      var t = state.time;

      var blobs = [
        { bx: 0.14, by: 0.48, rx: 0.11, ry: 0.14, rad: 0.56, period: 11, phase: 0.0, peak: 0.22, color: PALETTE.green },
        { bx: 0.36, by: 0.08, rx: 0.16, ry: 0.09, rad: 0.58, period: 13, phase: 1.4, peak: 0.24, color: PALETTE.cobalt },
        { bx: 0.86, by: 0.34, rx: 0.10, ry: 0.15, rad: 0.54, period: 10, phase: 2.7, peak: 0.20, color: PALETTE.cobalt },
        { bx: 0.92, by: 0.72, rx: 0.09, ry: 0.12, rad: 0.48, period: 14, phase: 4.1, peak: 0.18, color: PALETTE.terracotta },
        { bx: 0.42, by: 0.94, rx: 0.15, ry: 0.08, rad: 0.52, period: 12, phase: 5.2, peak: 0.17, color: PALETTE.teal }
      ];

      var baseDim = Math.max(w, h);
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var angle = (t / b.period) * Math.PI * 2 + b.phase;
        var cx = x0 + (b.bx + Math.sin(angle) * b.rx) * w;
        var cy = y0 + (b.by + Math.cos(angle * 0.85) * b.ry) * h;
        var radius = baseDim * b.rad;
        var breath = 0.84 + 0.16 * Math.sin(angle * 1.3);
        var peak = b.peak * breath * alpha;

        var grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
        grad.addColorStop(0, 'rgba(' + b.color + ', ' + peak.toFixed(4) + ')');
        grad.addColorStop(0.55, 'rgba(' + b.color + ', ' + (peak * 0.38).toFixed(4) + ')');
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

          var falloff = Math.pow(1 - (d - 3) / (maxDist - 3), 1.6);
          var ang = Math.atan2(gy - cy, gx - cx);
          var wave = 0.5 + 0.5 * Math.sin(d * 0.14 - t * 1.4 + ang * 2);
          var dotRadius = 0.6 + falloff * (0.7 + wave * 0.7);
          var dotAlpha = (0.04 + falloff * (0.14 + wave * 0.14)) * alpha;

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
        var fade = Math.sin(p * Math.PI);
        var pt = sampleRoundedRect(item.t, x0, y0, w, h, r);
        var travel = p * item.dist;
        var px = pt.px + pt.nx * travel + pt.tx * item.drift * p;
        var py = pt.py + pt.ny * travel + pt.ty * item.drift * p;

        ctx.font = item.fontSize.toFixed(1) + "px 'Courier New', Monaco, monospace";
        ctx.fillStyle = 'rgba(' + item.color + ', ' + (item.peakAlpha * fade * alpha).toFixed(4) + ')';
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
      ctx.strokeStyle = 'rgba(0, 0, 0, ' + (0.06 * alpha).toFixed(4) + ')';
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
          var segAlpha = Math.pow(1 - f0, 1.8) * 0.44 * alpha;
          var segWidth = lerp(2.2, 0.5, f0);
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
        ctx.fillStyle = 'rgba(' + comet.colorA + ', ' + (0.14 * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(headPt.px, headPt.py, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(' + comet.colorA + ', ' + (0.48 * alpha).toFixed(4) + ')';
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

      ctx.save();
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';

      for (var i = 0; i < dashes.length; i++) {
        var d = dashes[i];
        var p = d.age;
        var fade = Math.sin(p * Math.PI);
        var travel = p * d.dist;
        var ax, ay, bx, by;

        if (d.side === 0) {
          // Top edge moving up
          ax = x0 + d.along * w;
          ay = y0 - travel;
          bx = ax;
          by = ay - d.length;
        } else if (d.side === 1) {
          // Right edge moving right
          ax = x0 + w + travel;
          ay = y0 + d.along * h;
          bx = ax + d.length;
          by = ay;
        } else if (d.side === 2) {
          // Bottom edge moving down
          ax = x0 + d.along * w;
          ay = y0 + h + travel;
          bx = ax;
          by = ay + d.length;
        } else {
          // Left edge moving left
          ax = x0 - travel;
          ay = y0 + d.along * h;
          bx = ax - d.length;
          by = ay;
        }

        ctx.strokeStyle = 'rgba(' + d.color + ', ' + (d.peakAlpha * fade * alpha).toFixed(4) + ')';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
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
      renderDataFlowDashes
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
    }

    function renderFrame(dt) {
      var scaledDt = dt * state.speedScale;
      state.time += scaledDt;
      stepParticles(scaledDt);

      state.timerElapsed += dt;
      if (state.timerElapsed >= AUTO_CYCLE_SECONDS) {
        state.timerElapsed = state.timerElapsed % AUTO_CYCLE_SECONDS;
        var nextRandom = Math.floor(Math.random() * STYLES.length);
        if (!state.isDragging) {
          setStyleIndex(nextRandom);
        }
      }
      updateTimerUI();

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

    // --- Pointer & Keyboard Interactions ---

    function ratioFromClientX(clientX) {
      var rect = track.getBoundingClientRect();
      if (!rect || rect.width <= 0) return 0;
      return clamp((clientX - rect.left) / rect.width, 0, 1);
    }

    function clearHideTimer() {
      if (state.hideTimerId !== null && typeof window.clearTimeout === 'function') {
        window.clearTimeout(state.hideTimerId);
      }
      state.hideTimerId = null;
    }

    function hideSelector() {
      clearHideTimer();
      state.isSelectorVisible = false;
      if (selector) {
        selector.classList.remove('is-visible');
        selector.setAttribute('aria-hidden', 'true');
      }
      track.setAttribute('tabindex', '-1');
      if (document.activeElement === track && typeof track.blur === 'function') {
        track.blur();
      }
    }

    function scheduleHideSelector() {
      clearHideTimer();
      if (!state.isSelectorVisible || state.isDragging || state.isDestroyed) return;
      if (typeof window.setTimeout === 'function') {
        state.hideTimerId = window.setTimeout(function () {
          state.hideTimerId = null;
          if (!state.isDragging && !state.isDestroyed) {
            hideSelector();
          }
        }, SELECTOR_HIDE_DELAY_MS);
      }
    }

    function showSelector() {
      if (state.isDestroyed) return;
      state.isSelectorVisible = true;
      if (selector) {
        selector.classList.add('is-visible');
        selector.setAttribute('aria-hidden', 'false');
      }
      track.setAttribute('tabindex', '0');
      scheduleHideSelector();
    }

    function onPointerDown(event) {
      if (event.button !== undefined && event.button !== 0) return;
      clearHideTimer();
      state.isDragging = true;
      track.classList.add('is-dragging');
      if (typeof track.setPointerCapture === 'function' && event.pointerId !== undefined) {
        try {
          track.setPointerCapture(event.pointerId);
        } catch (err) {
          // Ignore synthetic pointer errors
        }
      }
      var ratio = ratioFromClientX(event.clientX);
      var idx = Math.round(ratio * (STYLES.length - 1));
      setStyleIndex(idx, { ratioOverride: ratio, userInitiated: true });
    }

    function onPointerMove(event) {
      if (!state.isDragging) return;
      var ratio = ratioFromClientX(event.clientX);
      var idx = Math.round(ratio * (STYLES.length - 1));
      setStyleIndex(idx, { ratioOverride: ratio, userInitiated: true });
    }

    function onPointerEnd(event) {
      if (!state.isDragging) return;
      state.isDragging = false;
      track.classList.remove('is-dragging');
      if (typeof track.releasePointerCapture === 'function' && event.pointerId !== undefined) {
        try {
          track.releasePointerCapture(event.pointerId);
        } catch (err) {
          // Ignore
        }
      }
      updateUI();
      if (state.isSelectorVisible) {
        scheduleHideSelector();
      }
    }

    function onKeyDown(event) {
      var key = event.key;
      var next = state.activeIndex;
      if (key === 'ArrowRight' || key === 'ArrowUp') {
        next += 1;
      } else if (key === 'ArrowLeft' || key === 'ArrowDown') {
        next -= 1;
      } else if (key === 'Home') {
        next = 0;
      } else if (key === 'End') {
        next = STYLES.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      setStyleIndex(next, { userInitiated: true });
      if (state.isSelectorVisible) {
        scheduleHideSelector();
      }
    }

    function onImageClick() {
      showSelector();
    }

    function onSelectorActivity() {
      if (!state.isSelectorVisible || state.isDragging) return;
      scheduleHideSelector();
    }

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

    var activityTarget = selector || track;

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', onPointerEnd);
    track.addEventListener('pointercancel', onPointerEnd);
    track.addEventListener('keydown', onKeyDown);
    track.addEventListener('focus', onSelectorActivity);
    activityTarget.addEventListener('pointerenter', onSelectorActivity);
    activityTarget.addEventListener('pointermove', onSelectorActivity);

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
      image.addEventListener('click', onImageClick);
    }

    // Initialize
    wrapper.classList.add('has-ambiance');
    hideSelector();
    syncSize();
    updateUI();
    updateTimerUI();
    renderFrame(0.016);
    if (typeof window.requestAnimationFrame === 'function') {
      state.rafId = window.requestAnimationFrame(tick);
    }

    return {
      getActiveIndex: function () { return state.activeIndex; },
      getTimerElapsed: function () { return state.timerElapsed; },
      isSelectorVisible: function () { return state.isSelectorVisible; },
      showSelector: showSelector,
      hideSelector: hideSelector,
      setStyleIndex: setStyleIndex,
      renderFrame: renderFrame,
      syncSize: syncSize,
      destroy: function () {
        state.isDestroyed = true;
        clearHideTimer();
        if (state.rafId && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(state.rafId);
        }
        track.removeEventListener('pointerdown', onPointerDown);
        track.removeEventListener('pointermove', onPointerMove);
        track.removeEventListener('pointerup', onPointerEnd);
        track.removeEventListener('pointercancel', onPointerEnd);
        track.removeEventListener('keydown', onKeyDown);
        track.removeEventListener('focus', onSelectorActivity);
        activityTarget.removeEventListener('pointerenter', onSelectorActivity);
        activityTarget.removeEventListener('pointermove', onSelectorActivity);
        wrapper.removeEventListener('pointermove', onWrapperPointerMove);
        wrapper.removeEventListener('pointerleave', onWrapperPointerLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        if (image) {
          image.removeEventListener('load', syncSize);
          image.removeEventListener('click', onImageClick);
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
    var selector = host.querySelector('.ambiance-selector');
    var track = host.querySelector('[data-ambiance-track]');
    var cursor = host.querySelector('[data-ambiance-cursor]');
    var timerCursor = host.querySelector('[data-ambiance-timer-cursor]');

    activeController = createController({
      host: host,
      wrapper: wrapper,
      canvas: canvas,
      image: image,
      selector: selector,
      track: track,
      cursor: cursor,
      timerCursor: timerCursor,
      onAnalytics: function (styleId) {
        if (typeof window.trackAnalyticsEvent === 'function') {
          window.trackAnalyticsEvent('portrait_ambiance_change', {
            event_category: 'engagement',
            event_label: styleId
          });
        }
      }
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
    SELECTOR_HIDE_DELAY_MS: SELECTOR_HIDE_DELAY_MS,
    STYLES: STYLES,
    createController: createController,
    init: init,
    destroy: destroy
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
