// Simulations for the Mathematical Preliminaries pages. Loaded after viz.js.
// 'kind' picks the view; set it with data-params="kind=3" and hide it with data-hide="kind".
(function () {
  'use strict';
  var V = window.NewtViz, D = V.draw, INK = D.colors.ink, MUTED = D.colors.muted, FAINT = D.colors.faint;
  var KIND = { label: 'view', min: 0, max: 20, value: 0, step: 1, digits: 0 };
  var TAU = Math.PI * 2;
  function fx(v, d) { return v.toFixed(d == null ? 2 : d); }

  // ---------- calc: function plots with a moving marker ----------
  var CALC = [
    // 0 limit
    function (p) {
      var f = function (x) { return x === 0 ? 1 : Math.sin(x) / x; };
      return { xr: [-6, 6], yr: [-0.6, 1.4], curves: [{ f: f, c: INK }], hole: [0, 1], marks: [p.x, -p.x],
        info: function () { return ['sin(x)/x at x = ±' + fx(p.x, 3) + ' is ' + fx(f(p.x), 4), 'limit as x → 0 is 1']; } };
    },
    // 1 power rule
    function (p) {
      var n = p.n, f = function (x) { return Math.pow(x, n); }, g = function (x) { return n * Math.pow(x, n - 1); };
      return { xr: [0, 2.5], yr: [0, 6], curves: [{ f: f, c: INK }, { f: g, c: MUTED, dash: [5, 4] }], marks: [p.x],
        info: function () { return ['x^' + fx(n, 1) + ' (solid) = ' + fx(f(p.x)), 'derivative ' + fx(n, 1) + '·x^' + fx(n - 1, 1) + ' (dashed) = ' + fx(g(p.x))]; } };
    },
    // 2 chain rule
    function (p) {
      var k = p.k, f = function (x) { return Math.sin(k * x); }, g = function (x) { return k * Math.cos(k * x); };
      return { xr: [-4, 4], yr: [-3.2, 3.2], curves: [{ f: f, c: INK }, { f: g, c: MUTED, dash: [5, 4] }], marks: [p.x],
        info: function () { return ['f = sin(' + fx(k, 1) + 'x) (solid) = ' + fx(f(p.x)), "f' = " + fx(k, 1) + '·cos(' + fx(k, 1) + 'x) (dashed) = ' + fx(g(p.x))]; } };
    },
    // 3 higher derivatives
    function (p) {
      var f = function (x) { return x * x * x / 3 - x; }, f1 = function (x) { return x * x - 1; }, f2 = function (x) { return 2 * x; };
      return { xr: [-2.5, 2.5], yr: [-3, 3], curves: [{ f: f, c: INK }, { f: f1, c: MUTED, dash: [5, 4] }, { f: f2, c: MUTED, dash: [1, 4] }], marks: [p.x],
        info: function () { return ['f = ' + fx(f(p.x)) + "   f' = " + fx(f1(p.x)) + "   f'' = " + fx(f2(p.x)), 'solid f, dashed f\', dotted f\'\'']; } };
    },
    // 4 sin and cos
    function (p) {
      return { xr: [-6.5, 6.5], yr: [-1.6, 1.6], curves: [{ f: Math.sin, c: INK }, { f: Math.cos, c: MUTED, dash: [5, 4] }], marks: [p.x],
        slope: Math.sin,
        info: function () { return ['slope of sin at x = ' + fx(p.x) + ' is ' + fx(Math.cos(p.x)), 'it equals cos x (dashed)']; } };
    },
    // 5 exponential
    function (p) {
      var k = p.k, f = function (x) { return Math.exp(k * x); }, g = function (x) { return k * Math.exp(k * x); };
      return { xr: [-2, 2.5], yr: [0, 8], curves: [{ f: f, c: INK }, { f: g, c: MUTED, dash: [5, 4] }], marks: [p.x], slope: f,
        info: function () { return ['e^(' + fx(k, 1) + 'x) = ' + fx(f(p.x)), 'derivative ' + fx(k, 1) + '·e^(' + fx(k, 1) + 'x) = ' + fx(g(p.x)), k === 1 ? 'for k = 1 they coincide' : '']; } };
    },
    // 6 natural log
    function (p) {
      var f = Math.log, g = function (x) { return 1 / x; };
      return { xr: [0.05, 4], yr: [-3, 3], curves: [{ f: f, c: INK }, { f: g, c: MUTED, dash: [5, 4] }], marks: [p.x], slope: f,
        info: function () { return ['ln x at ' + fx(p.x) + ' is ' + fx(f(p.x)), "slope 1/x = " + fx(g(p.x))]; } };
    },
    // 7 antiderivative family
    function (p) {
      var C = p.C, f = function (x) { return x * x; }, F = function (x) { return x * x * x / 3 + C; };
      return { xr: [-2.5, 2.5], yr: [-4, 4], curves: [{ f: f, c: MUTED, dash: [5, 4] }, { f: F, c: INK }], marks: [p.x], slope: F,
        extra: function (c, X, Y) { [-2, -1, 1, 2].forEach(function (d) { D.plot(c, function (x) { return x * x * x / 3 + C + d; }, -2.5, 2.5, X, Y, FAINT, 1); }); },
        info: function () { return ['F = x³/3 + ' + fx(C, 1) + ' (solid), f = x² (dashed)', 'slope of F at x = ' + fx(p.x) + ' is ' + fx(p.x * p.x)]; } };
    },
    // 8 fundamental theorem
    function (p) {
      var f = function (x) { return 1 + Math.sin(x); }, A = function (x) { return x - Math.cos(x) + 1; };
      return { xr: [0, 6.5], yr: [-0.5, 8], curves: [{ f: f, c: MUTED, dash: [5, 4] }, { f: A, c: INK }], marks: [p.xb], area: f,
        info: function () { return ['area under f (dashed) up to x = ' + fx(p.xb) + ' is ' + fx(A(p.xb)), 'height f(x) = ' + fx(f(p.xb)) + ' is the slope of A']; } };
    },
    // 9 two trig limits
    function (p) {
      var g = function (x) { return x === 0 ? 1 : Math.sin(x) / x; }, h = function (x) { return x === 0 ? 0 : (1 - Math.cos(x)) / x; };
      return { xr: [-6, 6], yr: [-1.2, 1.4], curves: [{ f: g, c: INK }, { f: h, c: MUTED, dash: [5, 4] }], marks: [p.x],
        info: function () { return ['sin x / x = ' + fx(g(p.x), 4) + ' → 1', '(1 − cos x)/x = ' + fx(h(p.x), 4) + ' → 0']; } };
    }
  ];

  V.register('calc', {
    params: {
      kind: KIND,
      x: { label: 'x', min: 0.05, max: 3, value: 1, digits: 2 },
      n: { label: 'n', min: 0.5, max: 4, value: 2, digits: 1 },
      k: { label: 'k', min: 0.3, max: 3, value: 1, digits: 1 },
      C: { label: 'C', min: -2, max: 2, value: 0, digits: 1 },
      xb: { label: 'x', min: 0.2, max: 6.3, value: 3, digits: 1 }
    },
    draw: function (c, w, h, s, p) {
      var d = CALC[Math.round(p.kind)](p), pad = 14;
      var sx = (w - 2 * pad) / (d.xr[1] - d.xr[0]), sy = (h - 2 * pad) / (d.yr[1] - d.yr[0]);
      var X = function (x) { return pad + (x - d.xr[0]) * sx; }, Y = function (y) { return h - pad - (y - d.yr[0]) * sy; };
      var clampY = function (f) { return function (x) { return Math.max(d.yr[0] - 1, Math.min(d.yr[1] + 1, f(x))); }; };
      D.grid(c, w, h, 32);
      if (d.yr[0] <= 0 && d.yr[1] >= 0) D.line(c, 0, Y(0), w, Y(0), FAINT, 1);
      if (d.xr[0] <= 0 && d.xr[1] >= 0) D.line(c, X(0), 0, X(0), h, FAINT, 1);
      if (d.extra) d.extra(c, X, Y);
      var xm = d.marks[0];
      if (d.area) {
        c.beginPath(); c.moveTo(X(d.xr[0]), Y(0));
        for (var i = 0; i <= 120; i++) { var xx = d.xr[0] + (xm - d.xr[0]) * i / 120; c.lineTo(X(xx), Y(d.area(xx))); }
        c.lineTo(X(xm), Y(0)); c.closePath(); c.fillStyle = 'rgba(20,20,20,0.10)'; c.fill();
      }
      d.curves.forEach(function (cv) { D.plot(c, clampY(cv.f), d.xr[0], d.xr[1], X, Y, cv.c, cv.dash ? 1.5 : 2); });
      d.marks.forEach(function (m) {
        D.line(c, X(m), 0, X(m), h, FAINT, 1, [3, 3]);
        d.curves.forEach(function (cv) { var y = cv.f(m); if (y >= d.yr[0] && y <= d.yr[1]) D.dot(c, X(m), Y(y), 4, cv.c); });
      });
      if (d.hole) { D.dot(c, X(d.hole[0]), Y(d.hole[1]), 5, '#fff'); D.ring(c, X(d.hole[0]), Y(d.hole[1]), 5, INK, 1.5); }
      if (d.slope) {
        var f = d.slope, dx = 1e-4, m = (f(xm + dx) - f(xm - dx)) / (2 * dx), L = 1.2;
        D.line(c, X(xm - L), Y(f(xm) - L * m), X(xm + L), Y(f(xm) + L * m), INK, 1.25);
      }
      d.info().forEach(function (t, i) { if (t) D.label(c, t, 16, 18 + i * 20, 'left', i === 0 ? INK : MUTED); });
    }
  });

  // ---------- polar: coordinates ----------
  V.register('polar', {
    params: {
      kind: KIND,
      r: { label: 'r', min: 0.5, max: 3, value: 2, digits: 2 },
      th: { label: 'θ', min: 0, max: 360, value: 40, step: 1, unit: '°', digits: 0 },
      w: { label: 'θ̇', min: 0.2, max: 2, value: 0.8, unit: 'rad/s', digits: 2 }
    },
    duration: 12,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), u = Math.min(w, h) / 7.4, ox = w / 2, oy = h / 2;
      var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; };
      var r = p.r, th = p.th * Math.PI / 180;
      if (kind === 3) { th = p.w * t; r = p.r + 0.5 * Math.sin(t * 0.9); }
      var x = r * Math.cos(th), y = r * Math.sin(th);
      D.grid(c, w, h, 32);
      D.line(c, 10, oy, w - 10, oy, FAINT, 1); D.line(c, ox, 10, ox, h - 10, FAINT, 1);
      if (kind === 0) {
        D.line(c, X(x), Y(0), X(x), Y(y), MUTED, 1.25, [4, 3]); D.line(c, X(0), Y(y), X(x), Y(y), MUTED, 1.25, [4, 3]);
        D.dot(c, X(x), Y(y), 6, INK);
        D.label(c, '(x, y) = (' + fx(x) + ', ' + fx(y) + ')', 16, 18, 'left', INK);
        D.label(c, 'x = ' + fx(x), X(x), Y(0) + (y > 0 ? 16 : -16), 'center'); D.label(c, 'y = ' + fx(y), X(0) - 8, Y(y), 'right');
      } else {
        D.ring(c, ox, oy, r * u, FAINT, 1, [3, 4]);
        D.line(c, ox, oy, X(x), Y(y), INK, 1.75);
        c.beginPath(); c.arc(ox, oy, 26, 0, -th, true); c.strokeStyle = MUTED; c.lineWidth = 1.25; c.stroke();
        D.dot(c, X(x), Y(y), 6, INK);
        if (kind === 1) {
          D.label(c, '(r, θ) = (' + fx(r) + ', ' + Math.round(p.th) + '°)', 16, 18, 'left', INK);
          D.label(c, 'x = r cos θ = ' + fx(x) + '   y = r sin θ = ' + fx(y), 16, 38);
        }
        if (kind >= 2) {
          var rh = [Math.cos(th), Math.sin(th)], th_ = [-Math.sin(th), Math.cos(th)], A = 1.1;
          D.arrow(c, X(x), Y(y), X(x + A * rh[0]), Y(y + A * rh[1]), INK, 2);
          D.arrow(c, X(x), Y(y), X(x + A * th_[0]), Y(y + A * th_[1]), MUTED, 2);
          D.label(c, 'r̂', X(x + 1.45 * rh[0]), Y(y + 1.45 * rh[1]), 'center', INK);
          D.label(c, 'θ̂', X(x + 1.45 * th_[0]), Y(y + 1.45 * th_[1]), 'center');
        }
        if (kind === 3) {
          var rd = 0.5 * 0.9 * Math.cos(t * 0.9), vr = rd, vt = r * p.w, S = 0.9;
          D.arrow(c, X(x), Y(y), X(x + S * (vr * Math.cos(th) - vt * Math.sin(th))), Y(y + S * (vr * Math.sin(th) + vt * Math.cos(th))), INK, 2.5);
          D.label(c, 'v = ṙ r̂ + r θ̇ θ̂', 16, 18, 'left', INK);
          D.label(c, 'ṙ = ' + fx(vr) + '   rθ̇ = ' + fx(vt), 16, 38);
        }
      }
    }
  });

  // ---------- cplane: complex numbers ----------
  V.register('cplane', {
    params: {
      kind: KIND,
      a: { label: 'Re z₁', min: -2, max: 2, value: 1.2, digits: 2 },
      b: { label: 'Im z₁', min: -2, max: 2, value: 1.4, digits: 2 },
      c: { label: 'Re z₂', min: -2, max: 2, value: 1, digits: 2 },
      d: { label: 'Im z₂', min: -2, max: 2, value: -0.6, digits: 2 },
      phi: { label: 'φ', min: 0, max: 360, value: 50, step: 1, unit: '°', digits: 0 }
    },
    duration: 12,
    draw: function (ctx, w, h, s, p, t) {
      var kind = Math.round(p.kind), u = Math.min(w, h) / 6.2, ox = w / 2, oy = h / 2;
      var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; };
      var z1 = [p.a, p.b], z2 = [p.c, p.d], phi = p.phi * Math.PI / 180;
      var cm = function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; };
      var P = function (z, color, name) { D.arrow(ctx, X(0), Y(0), X(z[0]), Y(z[1]), color, 2); D.dot(ctx, X(z[0]), Y(z[1]), 4, color); if (name) D.label(ctx, name, X(z[0]) + 8, Y(z[1]) - 10, 'left', color); };
      D.grid(ctx, w, h, 32);
      D.line(ctx, 10, oy, w - 10, oy, FAINT, 1); D.line(ctx, ox, 10, ox, h - 10, FAINT, 1);
      D.label(ctx, 'Re', w - 26, oy - 12, 'center'); D.label(ctx, 'Im', ox + 16, 14, 'center');
      if (kind === 0) {
        var sum = [z1[0] + z2[0], z1[1] + z2[1]];
        D.line(ctx, X(z1[0]), Y(z1[1]), X(sum[0]), Y(sum[1]), FAINT, 1.25, [4, 3]); D.line(ctx, X(z2[0]), Y(z2[1]), X(sum[0]), Y(sum[1]), FAINT, 1.25, [4, 3]);
        P(z1, INK, 'z₁'); P(z2, MUTED, 'z₂'); P(sum, INK, 'z₁ + z₂');
        D.label(ctx, 'z₁ + z₂ = ' + fx(sum[0]) + (sum[1] < 0 ? ' − ' : ' + ') + fx(Math.abs(sum[1])) + 'i', 16, 18, 'left', INK);
      } else if (kind === 1) {
        var cj = [z1[0], -z1[1]], mod = Math.hypot(z1[0], z1[1]);
        D.ring(ctx, ox, oy, mod * u, FAINT, 1, [3, 4]); D.line(ctx, X(z1[0]), Y(z1[1]), X(cj[0]), Y(cj[1]), FAINT, 1.25, [4, 3]);
        P(z1, INK, 'z'); P(cj, MUTED, 'z̄');
        D.label(ctx, '|z| = ' + fx(mod) + '   z z̄ = ' + fx(mod * mod), 16, 18, 'left', INK);
      } else if (kind === 2) {
        var r = Math.hypot(z1[0], z1[1]), ang = Math.atan2(z1[1], z1[0]);
        P(z1, INK, 'z');
        ctx.beginPath(); ctx.arc(ox, oy, 30, 0, -ang, ang > 0); ctx.strokeStyle = MUTED; ctx.lineWidth = 1.25; ctx.stroke();
        D.line(ctx, X(z1[0]), Y(0), X(z1[0]), Y(z1[1]), FAINT, 1.25, [4, 3]); D.line(ctx, X(0), Y(z1[1]), X(z1[0]), Y(z1[1]), FAINT, 1.25, [4, 3]);
        D.label(ctx, 'r = ' + fx(r) + '   φ = ' + Math.round(ang * 180 / Math.PI) + '°', 16, 18, 'left', INK);
        D.label(ctx, 'z = r(cos φ + i sin φ)', 16, 38);
      } else if (kind === 3) {
        var e = [Math.cos(phi), Math.sin(phi)];
        D.ring(ctx, ox, oy, u, INK, 1.25);
        D.line(ctx, X(e[0]), Y(0), X(e[0]), Y(e[1]), MUTED, 1.5, [4, 3]); D.line(ctx, X(0), Y(e[1]), X(e[0]), Y(e[1]), MUTED, 1.5, [4, 3]);
        P(e, INK, 'e^{iφ}');
        D.label(ctx, 'cos φ = ' + fx(e[0]) + '   sin φ = ' + fx(e[1]), 16, 18, 'left', INK);
      } else {
        var r1 = Math.hypot(z1[0], z1[1]), r2 = Math.hypot(z2[0], z2[1]), a1 = Math.atan2(z1[1], z1[0]), a2 = Math.atan2(z2[1], z2[0]), pr = cm(z1, z2);
        D.ring(ctx, ox, oy, r1 * r2 * u, FAINT, 1, [3, 4]);
        P(z1, MUTED, 'z₁'); P(z2, MUTED, 'z₂'); P(pr, INK, 'z₁z₂');
        D.label(ctx, '|z₁z₂| = ' + fx(r1 * r2) + '   arg = ' + Math.round((a1 + a2) * 180 / Math.PI) + '°', 16, 18, 'left', INK);
        D.label(ctx, 'moduli multiply, angles add', 16, 38);
      }
    }
  });

  // ---------- explam: e^{λt} ----------
  V.register('explam', {
    params: {
      kind: KIND,
      al: { label: 'α', min: -1.5, max: 1.2, value: -0.4, digits: 2 },
      om: { label: 'ω', min: 0, max: 5, value: 2, digits: 2 }
    },
    duration: 8,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), al = p.al, om = p.om, pad = 16;
      D.grid(c, w, h, 32);
      if (kind <= 1) {
        var xr = [-1, 3], yr = [-0.5, 5], sx = (w - 2 * pad) / 4, sy = (h - 2 * pad) / 5.5;
        var X = function (x) { return pad + (x + 1) * sx; }, Y = function (y) { return h - pad - (y + 0.5) * sy; };
        var f = function (x) { return Math.min(Math.exp(al * x), 20); };
        D.line(c, 0, Y(0), w, Y(0), FAINT, 1); D.line(c, X(0), 0, X(0), h, FAINT, 1);
        D.plot(c, f, xr[0], xr[1], X, Y, INK, 2);
        var tm = 0.2 + 2.2 * (0.5 - 0.5 * Math.cos(t * 0.8)), v = f(tm), L = 1;
        if (kind === 0) D.line(c, X(tm - L), Y(v - L * al * v), X(tm + L), Y(v + L * al * v), MUTED, 1.5);
        D.dot(c, X(tm), Y(v), 5, INK);
        D.label(c, 'x = e^(' + fx(al) + 't)', 16, 18, 'left', INK);
        D.label(c, kind === 0 ? 'slope = ' + fx(al * v) + ' = α·x = ' + fx(al) + ' × ' + fx(v) : (al < 0 ? 'decay' : al > 0 ? 'growth' : 'constant'), 16, 38);
      } else if (kind === 2 || kind === 3) {
        var u = Math.min(w, h) / 5.6, ox = kind === 2 ? w * 0.3 : w / 2, oy = h / 2;
        var PX = function (x) { return ox + x * u; }, PY = function (y) { return oy - y * u; };
        var a = kind === 2 ? 0 : al;
        D.line(c, ox - 2.4 * u, oy, ox + 2.4 * u, oy, FAINT, 1); D.line(c, ox, oy - 2.4 * u, ox, oy + 2.4 * u, FAINT, 1);
        if (kind === 2) D.ring(c, ox, oy, u, FAINT, 1);
        c.beginPath();
        for (var i = 0; i <= 160; i++) {
          var tt = t * i / 160, m = Math.exp(a * tt), zx = m * Math.cos(om * tt), zy = m * Math.sin(om * tt);
          if (m > 2.4) break;
          if (i) c.lineTo(PX(zx), PY(zy)); else c.moveTo(PX(zx), PY(zy));
        }
        c.strokeStyle = MUTED; c.lineWidth = 1.5; c.stroke();
        var mm = Math.min(Math.exp(a * t), 2.4), zx2 = mm * Math.cos(om * t), zy2 = mm * Math.sin(om * t);
        D.line(c, PX(0), PY(0), PX(zx2), PY(zy2), INK, 1.5); D.dot(c, PX(zx2), PY(zy2), 5, INK);
        D.label(c, kind === 2 ? 'e^(iωt): |z| = 1, angle ωt' : 'e^((α+iω)t): |z| = e^(αt)', 16, 18, 'left', INK);
        if (kind === 2) {
          var gx = w * 0.62, gw = w * 0.34, T = 4;
          D.line(c, gx, oy, gx + gw, oy, FAINT, 1);
          c.beginPath();
          for (var j = 0; j <= 120; j++) { var tj = T * j / 120, px = gx + gw * j / 120, py = PY(Math.sin(om * tj) * 1); if (j) c.lineTo(px, py); else c.moveTo(px, py); }
          c.strokeStyle = MUTED; c.lineWidth = 1.25; c.stroke();
          var tc = t % T; D.dot(c, gx + gw * tc / T, PY(Math.sin(om * tc)), 4, INK);
          D.line(c, PX(zx2), PY(zy2), gx + gw * tc / T, PY(Math.sin(om * tc)), FAINT, 1, [3, 3]);
          D.label(c, 'Im = sin ωt', gx, 38);
        }
      } else {
        var sx2 = (w - 2 * pad) / 6, sy2 = (h - 2 * pad) / 3, Tm = 6;
        var X2 = function (x) { return pad + x * sx2; }, Y2 = function (y) { return h / 2 - y * sy2 / 2 * 1.0; };
        var env = function (x) { return Math.exp(al * x); }, re = function (x) { return Math.exp(al * x) * Math.cos(om * x); };
        D.line(c, pad, h / 2, w - pad, h / 2, FAINT, 1);
        D.plot(c, function (x) { return Math.min(env(x), 1.5); }, 0, Tm, X2, Y2, FAINT, 1);
        D.plot(c, function (x) { return -Math.min(env(x), 1.5); }, 0, Tm, X2, Y2, FAINT, 1);
        c.beginPath();
        for (var q = 0; q <= 240; q++) { var xq = Tm * q / 240; if (xq > t * 0.75) break; var yy = Y2(Math.max(-1.5, Math.min(1.5, re(xq)))); if (q) c.lineTo(X2(xq), yy); else c.moveTo(X2(xq), yy); }
        c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        D.label(c, 'x(t) = Re e^((α+iω)t) = e^(αt) cos ωt', 16, 18, 'left', INK);
        D.label(c, 'faint lines: envelope ±e^(αt)', 16, 38);
      }
    }
  });

  // ---------- vecadd: addition and scalar multiple ----------
  V.register('vecadd', {
    params: {
      ax: { label: 'A_x', min: -3, max: 3, value: 2, digits: 1 }, ay: { label: 'A_y', min: -3, max: 3, value: 1, digits: 1 },
      bx: { label: 'B_x', min: -3, max: 3, value: 0.5, digits: 1 }, by: { label: 'B_y', min: -3, max: 3, value: 2, digits: 1 },
      s: { label: 's', min: -2, max: 2, value: 1.5, digits: 1 }
    },
    draw: function (c, w, h, s, p) {
      var u = Math.min(w, h) / 9, ox = w * 0.3, oy = h * 0.7;
      var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; };
      var A = [p.ax, p.ay], B = [p.bx, p.by], S = [A[0] + B[0], A[1] + B[1]], sA = [p.s * A[0], p.s * A[1]];
      D.grid(c, w, h, 32);
      D.arrow(c, X(0), Y(0), X(A[0]), Y(A[1]), INK, 2); D.label(c, 'A', X(A[0]) + 8, Y(A[1]) + 12, 'left', INK);
      D.arrow(c, X(A[0]), Y(A[1]), X(S[0]), Y(S[1]), MUTED, 2); D.label(c, 'B', X(S[0]) + 8, Y(S[1]) + 12);
      D.line(c, X(0), Y(0), X(B[0]), Y(B[1]), FAINT, 1.25, [4, 3]); D.line(c, X(B[0]), Y(B[1]), X(S[0]), Y(S[1]), FAINT, 1.25, [4, 3]);
      D.arrow(c, X(0), Y(0), X(S[0]), Y(S[1]), INK, 3); D.label(c, 'A + B', X(S[0] / 2) - 10, Y(S[1] / 2) - 14, 'right', INK);
      var ox2 = w * 0.78;
      D.arrow(c, ox2, oy, ox2 + p.s * A[0] * u * 0.6, oy - p.s * A[1] * u * 0.6, MUTED, 2);
      D.label(c, 'sA, s = ' + p.s.toFixed(1), ox2, oy + 24, 'center', INK);
      D.label(c, 'A + B = (' + S[0].toFixed(1) + ', ' + S[1].toFixed(1) + ')', 16, 18, 'left', INK);
    }
  });
})();
