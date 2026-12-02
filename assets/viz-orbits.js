// Simulations for Gravitation and Central-Force Motion. Loaded after viz.js.
// 'kind' picks the view; set it with data-params="kind=3" and hide it with data-hide="kind".
(function () {
  'use strict';
  var V = window.NewtViz, D = V.draw, INK = D.colors.ink, MUTED = D.colors.muted, FAINT = D.colors.faint;
  var KIND = { label: 'view', min: 0, max: 20, value: 0, step: 1, digits: 0 };
  var PI = Math.PI;
  function fx(v, d) { return v.toFixed(d == null ? 2 : d); }
  // Axes: map data ranges onto the canvas with padding.
  function axes(w, h, xr, yr, pl, pb) {
    pl = pl == null ? 40 : pl; pb = pb == null ? 28 : pb;
    var sx = (w - pl - 16) / (xr[1] - xr[0]), sy = (h - pb - 16) / (yr[1] - yr[0]);
    return {
      X: function (x) { return pl + (x - xr[0]) * sx; },
      Y: function (y) { return h - pb - (y - yr[0]) * sy; }
    };
  }
  function clampF(f, lo, hi) { return function (x) { return Math.max(lo, Math.min(hi, f(x))); }; }
  function frame(c, w, h, A, xr, yr) {
    D.grid(c, w, h, 32);
    if (yr[0] <= 0 && yr[1] >= 0) D.line(c, A.X(xr[0]), A.Y(0), A.X(xr[1]), A.Y(0), FAINT, 1);
    if (xr[0] <= 0 && xr[1] >= 0) D.line(c, A.X(0), A.Y(yr[0]), A.X(0), A.Y(yr[1]), FAINT, 1);
  }

  // ---------- gforce: Newton's law, shell theorem, near the surface ----------
  V.register('gforce', {
    params: {
      kind: KIND,
      m: { label: 'm₁m₂', min: 1, max: 4, value: 1, digits: 1 },
      r: { label: 'r', min: 1, max: 6, value: 2, digits: 1 },
      h: { label: 'h', min: 0, max: 20000, value: 1000, step: 100, unit: 'km', digits: 0 }
    },
    draw: function (c, w, h, s, p) {
      var kind = Math.round(p.kind);
      if (kind === 0) {
        var xr = [0.5, 6.5], yr = [0, 4.4], A = axes(w, h, xr, yr), F = function (r) { return p.m / (r * r); };
        frame(c, w, h, A, xr, yr);
        D.plot(c, clampF(F, 0, 4.6), 0.5, 6.5, A.X, A.Y, INK, 2);
        D.line(c, A.X(p.r), A.Y(0), A.X(p.r), A.Y(F(p.r)), FAINT, 1, [3, 3]); D.dot(c, A.X(p.r), A.Y(F(p.r)), 5, INK);
        D.dot(c, A.X(0.5) + 8, A.Y(0) - 18, 5, INK); D.dot(c, A.X(p.r), A.Y(0) - 18, 5, MUTED);
        D.line(c, A.X(0.5) + 8, A.Y(0) - 18, A.X(p.r), A.Y(0) - 18, FAINT, 1, [3, 3]);
        D.label(c, 'F = G m₁m₂ / r²  →  F = ' + fx(F(p.r)) + ' (units of G)', 16, 18, 'left', INK);
        D.label(c, 'double r, force ÷ 4', 16, 38);
      } else if (kind === 1) {
        var xr1 = [0, 4], yr1 = [0, 1.15], A1 = axes(w, h, xr1, yr1);
        var g = function (r) { return r < 1 ? r : 1 / (r * r); };
        frame(c, w, h, A1, xr1, yr1);
        c.fillStyle = 'rgba(20,20,20,0.07)'; c.fillRect(A1.X(0), A1.Y(1.15), A1.X(1) - A1.X(0), A1.Y(0) - A1.Y(1.15));
        D.plot(c, g, 0, 4, A1.X, A1.Y, INK, 2);
        D.line(c, A1.X(p.r > 4 ? 4 : Math.min(p.r, 4)), A1.Y(0), A1.X(Math.min(p.r, 4)), A1.Y(g(Math.min(p.r, 4))), FAINT, 1, [3, 3]);
        D.dot(c, A1.X(Math.min(p.r, 4)), A1.Y(g(Math.min(p.r, 4))), 5, INK);
        D.label(c, 'shaded: inside the sphere (r < R): g ∝ r', 16, 18, 'left', INK);
        D.label(c, 'outside: g ∝ 1/r², as if all mass sat at the centre', 16, 38);
        D.label(c, 'R', A1.X(1), A1.Y(0) + 14, 'center');
      } else {
        var xr2 = [0, 20000], yr2 = [0, 10.2], A2 = axes(w, h, xr2, yr2, 46);
        var R = 6371, gh = function (x) { return 9.81 * R * R / ((R + x) * (R + x)); };
        frame(c, w, h, A2, xr2, yr2);
        D.plot(c, gh, 0, 20000, A2.X, A2.Y, INK, 2);
        D.line(c, A2.X(0), A2.Y(9.81), A2.X(20000), A2.Y(9.81), MUTED, 1, [4, 4]);
        D.line(c, A2.X(p.h), A2.Y(0), A2.X(p.h), A2.Y(gh(p.h)), FAINT, 1, [3, 3]); D.dot(c, A2.X(p.h), A2.Y(gh(p.h)), 5, INK);
        D.label(c, 'h = ' + Math.round(p.h) + ' km   g = ' + fx(gh(p.h)) + ' m/s²', 60, 18, 'left', INK);
        D.label(c, 'near the surface g barely changes (dashed: 9.81)', 60, 38);
        D.label(c, 'h (km)', A2.X(20000), A2.Y(0) - 12, 'right');
      }
    }
  });

  // ---------- gpot: gravitational potential energy and escape ----------
  V.register('gpot', {
    params: {
      kind: KIND,
      r: { label: 'r', min: 0.6, max: 6, value: 2, digits: 2 },
      h: { label: 'h', min: 0, max: 1.5, value: 0.3, digits: 2 },
      E: { label: 'E', min: -0.95, max: -0.12, value: -0.35, digits: 2 },
      v: { label: 'v / v_esc', min: 0.3, max: 1.4, value: 0.8, digits: 2 }
    },
    draw: function (c, w, h, s, p) {
      var kind = Math.round(p.kind), U = function (r) { return -1 / r; }, xr, yr, A;
      if (kind === 0 || kind === 2 || kind === 3) {
        xr = [0.5, 6]; yr = [-2.1, 0.5]; A = axes(w, h, xr, yr); frame(c, w, h, A, xr, yr);
        D.plot(c, U, 0.5, 6, A.X, A.Y, INK, 2);
        D.label(c, 'r', A.X(6), A.Y(0) + 14, 'right');
        if (kind === 0) {
          var sl = 1 / (p.r * p.r), L = 0.8;
          D.line(c, A.X(p.r - L), A.Y(U(p.r) - L * sl), A.X(p.r + L), A.Y(U(p.r) + L * sl), MUTED, 1.5);
          D.dot(c, A.X(p.r), A.Y(U(p.r)), 5, INK);
          D.label(c, 'U(r) = −GMm / r = ' + fx(U(p.r)), 16, 18, 'left', INK);
          D.label(c, 'slope = ' + fx(sl) + ' = the force pulling inward', 16, 38);
        } else if (kind === 2) {
          var E = p.E, r2 = -1 / E, a = r2 / 2;
          D.line(c, A.X(0.5), A.Y(E), A.X(6), A.Y(E), MUTED, 1.5, [5, 4]);
          if (r2 < 6) D.dot(c, A.X(r2), A.Y(E), 5, INK);
          D.label(c, 'E = ' + fx(E) + '  <  0: bound', 16, 18, 'left', INK);
          D.label(c, 'E = −GMm / 2a  →  a = ' + fx(1 / (-2 * E)) + ' (in units of the start radius)', 16, 38);
        } else {
          var Ee = p.v * p.v - 1, state = Ee < 0 ? 'bound (returns)' : Ee === 0 ? 'parabolic' : 'escapes';
          if (Math.abs(Ee) < 0.03) state = 'just escapes';
          D.line(c, A.X(0.5), A.Y(Math.max(Ee, -2.1)), A.X(6), A.Y(Math.max(Ee, -2.1)), MUTED, 1.5, [5, 4]);
          var rmax = Ee < 0 ? -1 / Ee : Infinity;
          D.dot(c, A.X(1), A.Y(Math.max(Ee, -2.1)), 5, INK);
          if (rmax < 6) D.dot(c, A.X(rmax), A.Y(Ee), 5, INK);
          D.label(c, 'E = ½mv² − GMm/r₀ = ' + fx(Ee) + '  →  ' + state, 16, 18, 'left', INK);
          D.label(c, 'v = v_esc gives E = 0: the dashed line touches the axis', 16, 38);
        }
      } else if (kind === 1) {
        xr = [0, 1.5]; yr = [0, 0.7]; A = axes(w, h, xr, yr); frame(c, w, h, A, xr, yr);
        var ex = function (x) { return 1 - 1 / (1 + x); }, lin = function (x) { return x; };
        D.plot(c, clampF(ex, 0, 0.7), 0, 1.5, A.X, A.Y, INK, 2); D.plot(c, clampF(lin, 0, 0.7), 0, 1.5, A.X, A.Y, MUTED, 1.5);
        D.line(c, A.X(p.h), A.Y(0), A.X(p.h), A.Y(ex(p.h)), FAINT, 1, [3, 3]); D.dot(c, A.X(p.h), A.Y(ex(p.h)), 5, INK); D.dot(c, A.X(p.h), A.Y(Math.min(lin(p.h), 0.7)), 5, MUTED);
        D.label(c, 'solid: exact ΔU,  grey: mgh   (h in units of R)', 16, 18, 'left', INK);
        D.label(c, 'h = ' + fx(p.h) + ' R: mgh is off by ' + fx(100 * (lin(p.h) / ex(p.h) - 1 || 0), 1) + ' %', 16, 38);
      } else {
        var r = p.r, K = 1 / (2 * r), Uu = -1 / r, Et = -1 / (2 * r), ox = w / 2, sc = (h - 110) / 1.7, y0 = h * 0.45;
        var bar = function (x, val, label, col) { var y1 = y0 - val * sc; c.fillStyle = col; c.fillRect(x - 28, Math.min(y0, y1), 56, Math.abs(y1 - y0)); D.label(c, label, x, h - 22, 'center', INK); };
        D.line(c, 30, y0, w - 30, y0, FAINT, 1);
        bar(ox - 120, K, 'K = ' + fx(K), 'rgba(20,20,20,0.55)'); bar(ox, Uu, 'U = ' + fx(Uu), 'rgba(20,20,20,0.2)'); bar(ox + 120, Et, 'E = ' + fx(Et), INK);
        D.label(c, 'circular orbit at r = ' + fx(r) + ':  K = −E = −U/2', 16, 18, 'left', INK);
      }
    }
  });

  // ---------- orbit: conics under the inverse-square force ----------
  function kepler(M, e) { var E = M; for (var i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }
  V.register('orbit', {
    params: {
      kind: KIND,
      e: { label: 'e', min: 0, max: 0.9, value: 0.5, digits: 2 },
      e2: { label: 'e', min: 0, max: 2, value: 0.5, digits: 2 },
      a: { label: 'a', min: 0.3, max: 5.5, value: 1.5, unit: 'AU', digits: 2 }
    },
    duration: 20,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), cx, cy;
      var conic = function (e, pp, u, ox, oy, color, width) {
        c.beginPath(); var first = true;
        for (var i = 0; i <= 360; i++) {
          var th = -PI + 2 * PI * i / 360, den = 1 + e * Math.cos(th);
          if (den < 0.08) { first = true; continue; }
          var r = pp / den; if (r > 12) { first = true; continue; }
          var x = ox + r * Math.cos(th) * u, y = oy - r * Math.sin(th) * u;
          if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y);
        }
        c.strokeStyle = color; c.lineWidth = width; c.stroke();
      };
      D.grid(c, w, h, 32);
      if (kind === 0 || kind === 1) {
        var e = p.e, a = 1, pp = a * (1 - e * e), u = Math.min(w, h) / 2 / 1.55, ox = w / 2 + a * e * u, oy = h / 2;
        conic(e, pp, u, ox, oy, INK, 2);
        D.dot(c, ox, oy, 6, INK); D.label(c, 'Sun', ox + 8, oy + 14, 'left');
        if (kind === 0) {
          var n = 0.9, th0 = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(kepler(n * t, e) / 2), Math.sqrt(1 - e) * Math.cos(kepler(n * t, e) / 2));
          var r0 = pp / (1 + e * Math.cos(th0)), px = ox + r0 * Math.cos(th0) * u, py = oy - r0 * Math.sin(th0) * u;
          D.dot(c, ox - 2 * a * e * u, oy, 3, MUTED);
          D.line(c, ox - a * e * u - a * u, oy, ox - a * e * u + a * u, oy, FAINT, 1, [4, 3]);
          D.line(c, ox, oy, px, py, MUTED, 1.25); D.dot(c, px, py, 6, INK);
          D.label(c, 'a = 1   b = ' + fx(Math.sqrt(1 - e * e)) + '   c = ae = ' + fx(e), 16, 18, 'left', INK);
          D.label(c, 'e = ' + fx(e) + ': the Sun sits at one focus', 16, 38);
        } else {
          var n2 = 0.9, T = 2 * PI / n2, dtw = T / 10;
          for (var k = 0; k < 4; k++) {
            var t0 = t - (k + 1) * dtw * 1.0, t1 = t - k * dtw;
            c.beginPath(); c.moveTo(ox, oy);
            for (var q = 0; q <= 24; q++) {
              var tt = t0 + (t1 - t0) * q / 24, Ea = kepler(n2 * tt, e), th = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(Ea / 2), Math.sqrt(1 - e) * Math.cos(Ea / 2)), rr = pp / (1 + e * Math.cos(th));
              c.lineTo(ox + rr * Math.cos(th) * u, oy - rr * Math.sin(th) * u);
            }
            c.closePath(); c.fillStyle = 'rgba(20,20,20,' + (0.14 - k * 0.025) + ')'; c.fill(); c.strokeStyle = FAINT; c.lineWidth = 1; c.stroke();
          }
          var E1 = kepler(n2 * t, e), th1 = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E1 / 2), Math.sqrt(1 - e) * Math.cos(E1 / 2)), r1 = pp / (1 + e * Math.cos(th1));
          D.dot(c, ox + r1 * Math.cos(th1) * u, oy - r1 * Math.sin(th1) * u, 6, INK);
          D.label(c, 'equal times, equal areas: wedges have the same area', 16, 18, 'left', INK);
          D.label(c, 'fast near the Sun, slow far away', 16, 38);
        }
      } else if (kind === 2) {
        var xr = [-1.5, 2.4], yr = [-1.5, 2.4], A = axes(w, h, xr, yr, 46), lg = Math.log10;
        D.grid(c, w, h, 32);
        D.line(c, A.X(xr[0]), A.Y(yr[0]), A.X(xr[1]), A.Y(yr[1]), FAINT, 1.25);
        [[0.387, 0.241, 'Mercury'], [0.723, 0.615, 'Venus'], [1, 1, 'Earth'], [1.524, 1.881, 'Mars'], [5.203, 11.86, 'Jupiter']].forEach(function (pl) {
          var X = A.X(lg(Math.pow(pl[0], 3))), Y = A.Y(lg(pl[1] * pl[1])); D.dot(c, X, Y, 4, INK); D.label(c, pl[2], X + 8, Y + 12, 'left');
        });
        var T2 = p.a * p.a * p.a;
        D.dot(c, A.X(lg(T2)), A.Y(lg(T2)), 6, MUTED);
        D.label(c, 'a = ' + fx(p.a) + ' AU  →  T² = a³ = ' + fx(T2, 1) + ' yr²', 60, 18, 'left', INK);
        D.label(c, 'log–log axes: all planets lie on the line T² = a³', 60, 38);
        D.label(c, 'a³ (AU³) →', A.X(2.4), A.Y(-1.5) - 12, 'right');
      } else if (kind === 3) {
        var e2 = p.e2, pp2 = 1, ext = e2 < 1 ? pp2 / (1 - e2) : 5, u2 = Math.min(w * 0.46, h * 0.46) / Math.min(ext, 5) * 0.9;
        var ox2 = e2 < 1 ? w / 2 + (pp2 / (1 - e2 * e2)) * e2 * u2 : w * 0.7, oy2 = h / 2;
        conic(e2, pp2, u2, ox2, oy2, INK, 2);
        D.dot(c, ox2, oy2, 6, INK);
        var thp;
        if (e2 < 0.995) { var Ea = kepler(0.9 * t, e2); thp = 2 * Math.atan2(Math.sqrt(1 + e2) * Math.sin(Ea / 2), Math.sqrt(1 - e2) * Math.cos(Ea / 2)); }
        else { var thm = e2 > 1.005 ? Math.acos(-1 / e2) * 0.85 : 2.7; thp = thm * Math.sin(0.5 * t); }
        var rp = pp2 / (1 + e2 * Math.cos(thp));
        D.dot(c, ox2 + rp * Math.cos(thp) * u2, oy2 - rp * Math.sin(thp) * u2, 5, MUTED);
        var kindName = e2 < 0.02 ? 'circle' : e2 < 0.995 ? 'ellipse' : e2 < 1.005 ? 'parabola' : 'hyperbola';
        D.label(c, 'e = ' + fx(e2) + ': ' + kindName, 16, 18, 'left', INK);
        D.label(c, e2 < 1 ? 'E < 0, bound' : e2 < 1.005 ? 'E = 0, just escapes' : 'E > 0, unbound', 16, 38);
      } else if (kind === 5) {
        var e5 = p.e2, p5 = 1, ext5 = e5 < 1 ? p5 / (1 - e5) : 5, u5 = Math.min(w * 0.46, h * 0.46) / Math.min(ext5, 5) * 0.9;
        var ox5 = e5 < 1 ? w / 2 + (p5 / (1 - e5 * e5)) * e5 * u5 : w * 0.7, oy5 = h / 2;
        conic(e5, p5, u5, ox5, oy5, FAINT, 1.25);
        var lim5 = e5 > 1 ? Math.acos(-1 / e5) * 0.92 : PI, th5 = -lim5 + 2 * lim5 * ((t * 0.12) % 1);
        c.beginPath(); for (var i5 = 0; i5 <= 80; i5++) { var tq = -lim5 + (th5 + lim5) * i5 / 80, rq = p5 / (1 + e5 * Math.cos(tq)); if (i5) c.lineTo(ox5 + rq * Math.cos(tq) * u5, oy5 - rq * Math.sin(tq) * u5); else c.moveTo(ox5 + rq * Math.cos(tq) * u5, oy5 - rq * Math.sin(tq) * u5); }
        c.strokeStyle = INK; c.lineWidth = 2.25; c.stroke();
        var r5 = p5 / (1 + e5 * Math.cos(th5));
        D.line(c, ox5, oy5, ox5 + r5 * Math.cos(th5) * u5, oy5 - r5 * Math.sin(th5) * u5, MUTED, 1.25); D.dot(c, ox5, oy5, 6, INK); D.dot(c, ox5 + r5 * Math.cos(th5) * u5, oy5 - r5 * Math.sin(th5) * u5, 5, INK);
        D.label(c, 'r(θ) = p / (1 + e cos θ):  θ = ' + Math.round(th5 * 180 / PI) + '°,  r = ' + fx(r5), 16, 18, 'left', INK);
        D.label(c, 'the orbit is drawn by letting θ run; the radius vector gives r', 16, 38);
      } else if (kind === 6) {
        var a6 = 1, u6 = Math.min(w, h) / 2 / 1.5 * 0.9, ox6 = w / 2, oy6 = h / 2;
        [0, 0.4, 0.7, 0.9].forEach(function (ee) {
          var p6 = a6 * (1 - ee * ee); c.beginPath();
          for (var i6 = 0; i6 <= 240; i6++) { var th6 = 2 * PI * i6 / 240, r6 = p6 / (1 + ee * Math.cos(th6)), x6 = ox6 + (r6 * Math.cos(th6) + a6 * ee) * u6, y6 = oy6 - r6 * Math.sin(th6) * u6; if (i6) c.lineTo(x6, y6); else c.moveTo(x6, y6); }
          var cur = Math.abs(ee - p.e) < 0.2; c.strokeStyle = cur ? INK : FAINT; c.lineWidth = cur ? 2.25 : 1.25; c.stroke();
        });
        D.label(c, 'same energy → same semi-major axis a = −GMm / 2E', 16, 18, 'left', INK);
        D.label(c, 'e = 0, 0.4, 0.7, 0.9: different L, different shape, same a', 16, 38);
      } else {
        var e3 = p.e2, xr4 = [-PI, PI], yr4 = [0, 3.2], A4 = axes(w, h, xr4, yr4, 36);
        D.line(c, A4.X(-PI), A4.Y(1), A4.X(PI), A4.Y(1), MUTED, 1, [4, 4]);
        D.plot(c, function (th) { return Math.max(0, 1 + e3 * Math.cos(th)); }, -PI, PI, A4.X, A4.Y, INK, 2);
        D.label(c, 'u(θ) = 1/r = (1 + e cos θ) / p   e = ' + fx(e3), 48, 18, 'left', INK);
        D.label(c, 'dashed: 1/p. u is a shifted cosine; u → 0 means r → ∞', 48, 38);
        D.label(c, '−π', A4.X(-PI) + 10, A4.Y(0) - 12, 'left'); D.label(c, '0', A4.X(0), A4.Y(0) - 12, 'center'); D.label(c, 'π', A4.X(PI) - 4, A4.Y(0) - 12, 'right'); D.label(c, '1/p', A4.X(-PI) + 10, A4.Y(1) - 12, 'left');
      }
    }
  });

  // ---------- twobody: two bodies orbiting their centre of mass ----------
  V.register('twobody', {
    params: {
      kind: KIND,
      m1: { label: 'm₁', min: 0.5, max: 5, value: 1, unit: 'kg', digits: 1 },
      m2: { label: 'm₂', min: 0.5, max: 5, value: 2, unit: 'kg', digits: 1 }
    },
    duration: 30,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), M = p.m1 + p.m2, mu = p.m1 * p.m2 / M, d = 2, th = 1.1 * t;
      var u = Math.min(w, h) / 6, ox = w / 2, oy = h / 2;
      var r1 = d * p.m2 / M, r2 = d * p.m1 / M;
      var P1 = [ox + r1 * u * Math.cos(th), oy - r1 * u * Math.sin(th)], P2 = [ox - r2 * u * Math.cos(th), oy + r2 * u * Math.sin(th)];
      var rad = function (m) { return 4 + 3.2 * Math.sqrt(m); };
      D.grid(c, w, h, 32);
      if (kind <= 1) {
        D.ring(c, ox, oy, r1 * u, FAINT, 1, [3, 4]); D.ring(c, ox, oy, r2 * u, FAINT, 1, [3, 4]);
        D.line(c, P1[0], P1[1], P2[0], P2[1], FAINT, 1.25);
        D.dot(c, P1[0], P1[1], rad(p.m1), INK); D.dot(c, P2[0], P2[1], rad(p.m2), MUTED);
        D.dot(c, ox, oy, 3, INK); D.label(c, 'CM', ox + 8, oy + 12, 'left');
        if (kind === 0) {
          D.label(c, 'both bodies circle the centre of mass', 16, 18, 'left', INK);
          D.label(c, 'heavier body: smaller circle', 16, 38);
        } else {
          var ox2 = w * 0.78, oy2 = h * 0.7, Mu = [ox2 + d * u * 0.5 * Math.cos(th), oy2 - d * u * 0.5 * Math.sin(th)];
          D.arrow(c, P2[0], P2[1], P1[0], P1[1], INK, 1.5);
          D.ring(c, ox2, oy2, d * u * 0.5, FAINT, 1, [3, 4]); D.dot(c, ox2, oy2, 4, INK); D.label(c, 'one body, mass μ', ox2, oy2 + d * u * 0.5 + 20, 'center', MUTED); D.arrow(c, ox2, oy2, Mu[0], Mu[1], INK, 1.5); D.dot(c, Mu[0], Mu[1], rad(mu), MUTED);
          D.label(c, 'relative vector r = r₁ − r₂ (arrow)', 16, 18, 'left', INK);
          D.label(c, 'equivalent: one body of mass μ = ' + fx(mu) + ' around a fixed centre', 16, 38);
        }
      } else if (kind === 2 || kind === 3) {
        var bars = kind === 2 ? [['m₁', p.m1, MUTED], ['m₂', p.m2, MUTED], ['μ', mu, INK]] : null;
        if (kind === 2) {
          var sc = (h - 90) / 5.2;
          bars.forEach(function (b, i) { var x = ox + (i - 1) * 110; c.fillStyle = b[2] === INK ? INK : 'rgba(20,20,20,0.25)'; c.fillRect(x - 28, h - 40 - b[1] * sc, 56, b[1] * sc); D.label(c, b[0] + ' = ' + fx(b[1]), x, h - 22, 'center', INK); });
          D.label(c, 'μ = m₁m₂ / (m₁ + m₂) = ' + fx(mu), 16, 18, 'left', INK);
          D.label(c, 'μ is always smaller than both masses', 16, 38);
        } else {
          var v = 1.1 * d, K = 0.5 * p.m1 * Math.pow(v * p.m2 / M, 2) + 0.5 * p.m2 * Math.pow(v * p.m1 / M, 2), Kr = 0.5 * mu * v * v, sc2 = (h - 100) / Math.max(K, Kr, 1) * 0.8;
          [['K₁ + K₂', K], ['½ μ v²', Kr]].forEach(function (b, i) { var x = ox + (i - 0.5) * 150; c.fillStyle = i ? INK : 'rgba(20,20,20,0.25)'; c.fillRect(x - 32, h - 40 - b[1] * sc2, 64, b[1] * sc2); D.label(c, b[0] + ' = ' + fx(b[1]), x, h - 22, 'center', INK); });
          D.label(c, 'in the CM frame the total kinetic energy is ½ μ v_rel²', 16, 18, 'left', INK);
          D.label(c, 'angular momentum L = μ r² ω = ' + fx(mu * d * d * 1.1), 16, 38);
        }
      } else {
        var xr = [0, 6], yr = [0, 1.1], A = axes(w, h, xr, yr, 40);
        D.grid(c, w, h, 32);
        D.line(c, A.X(0), A.Y(1), A.X(6), A.Y(1), MUTED, 1, [4, 4]); D.line(c, A.X(1), A.Y(0), A.X(1), A.Y(1.1), FAINT, 1);
        D.plot(c, function (q) { return q / (1 + q); }, 0, 6, A.X, A.Y, INK, 2);
        var q = p.m2 / p.m1; D.dot(c, A.X(Math.min(q, 6)), A.Y(q / (1 + q)), 5, INK);
        D.label(c, 'μ / m₁ = ' + fx(q / (1 + q)) + '   (m₂ / m₁ = ' + fx(q, 1) + ')', 16, 18, 'left', INK);
        D.label(c, 'm₂ ≫ m₁: μ → m₁.   m₁ = m₂: μ = m/2', 16, 38);
        D.label(c, 'm₂ / m₁', A.X(6), A.Y(0) - 12, 'right');
      }
    }
  });

  // ---------- ueff: effective potential, units GM = μ = 1 ----------
  V.register('ueff', {
    params: {
      kind: KIND,
      L: { label: 'L', min: 0.4, max: 1.5, value: 1, digits: 2 },
      E: { label: 'E', min: -0.5, max: 0.4, value: -0.25, digits: 2 },
      r: { label: 'r', min: 0.3, max: 4, value: 1.6, digits: 2 }
    },
    duration: 40,
    init: function (p) {
      var L = p.L, E = Math.max(p.E, -0.5 / (L * L) * 1.0001), a = L * L, ee = Math.sqrt(Math.max(0, 1 + 2 * E * L * L));
      return { th: 0, y: [a / (1 + ee) * 1.0001 > 0 ? a / (1 + ee) : 1, 0] };
    },
    step: function (s, dt, p) {
      var L = p.L, E = Math.max(p.E, -0.5 / (L * L) * 1.0001), a = L * L, ee = Math.sqrt(Math.max(0, 1 + 2 * E * L * L));
      var kind = Math.round(p.kind);
      if (kind === 0) {
        var r = a / (1 + ee * Math.cos(s.th));
        s.th += L / (r * r) * dt;
        if (ee >= 1 && Math.cos(s.th) < -1 / ee + 0.03) s.th = -Math.acos(-1 / ee) + 0.03;
      } else {
        // radial motion in U_eff, leapfrog
        var f = function (r) { return -1 / (r * r) + L * L / (r * r * r); };
        s.y[1] += 0.5 * dt * f(s.y[0]); s.y[0] += dt * s.y[1]; s.y[1] += 0.5 * dt * f(s.y[0]);
      }
    },
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), L = p.L, Uef = function (r) { return -1 / r + L * L / (2 * r * r); }, Umin = -1 / (2 * L * L);
      var E = Math.max(p.E, Umin * 1.0001);
      if (kind === 0) {
        var a = L * L, ee = Math.sqrt(Math.max(0, 1 + 2 * E * L * L)), ext = ee < 1 ? a / (1 - ee) : 3.2, u = Math.min(w, h) / 2 / Math.min(ext, 3.2) * 0.85;
        var ox = ee < 1 ? w / 2 + a / (1 - ee * ee) * ee * u : w * 0.3, oy = h / 2;
        D.grid(c, w, h, 32);
        c.beginPath(); var first = true;
        for (var i = 0; i <= 360; i++) { var th = -PI + 2 * PI * i / 360, den = 1 + ee * Math.cos(th); if (den < 0.1) { first = true; continue; } var rr = a / den; if (rr > 6) { first = true; continue; } var x = ox + rr * Math.cos(th) * u, y = oy - rr * Math.sin(th) * u; if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); }
        c.strokeStyle = FAINT; c.lineWidth = 1.5; c.stroke();
        var r0 = a / (1 + ee * Math.cos(s.th)), px = ox + r0 * Math.cos(s.th) * u, py = oy - r0 * Math.sin(s.th) * u;
        c.beginPath(); c.moveTo(ox, oy); for (var q = 0; q <= 20; q++) { var t2 = s.th - 0.5 * q / 20, rq = a / (1 + ee * Math.cos(t2)); c.lineTo(ox + rq * Math.cos(t2) * u, oy - rq * Math.sin(t2) * u); } c.closePath(); c.fillStyle = 'rgba(20,20,20,0.12)'; c.fill();
        D.dot(c, ox, oy, 6, INK); D.dot(c, px, py, 6, INK);
        D.label(c, 'L = r² θ̇ = ' + fx(L) + ' stays constant: motion stays in a plane', 16, 18, 'left', INK);
        D.label(c, 'shaded sector sweeps area at the constant rate L/2', 16, 38);
        return;
      }
      if (kind === 2) {
        var r = p.r, U = Uef(r), K = E - U, ox2 = w / 2, sc = (h - 90) / 1.3, y0 = h * 0.5;
        D.line(c, 30, y0, w - 30, y0, FAINT, 1);
        var bars = [['½ṙ²', Math.max(K, 0)], ['L²/2r²', L * L / (2 * r * r)], ['−1/r', -1 / r], ['E', E]];
        bars.forEach(function (b, i) { var x = ox2 + (i - 1.5) * 90, yy = y0 - b[1] * sc; c.fillStyle = i === 3 ? INK : 'rgba(20,20,20,0.25)'; c.fillRect(x - 26, Math.min(y0, yy), 52, Math.abs(yy - y0)); D.label(c, b[0] + ' ' + fx(b[1]), x, h - 22, 'center', INK); });
        D.label(c, 'E = ½ṙ² + L²/2r² − 1/r  (r = ' + fx(r) + ')', 16, 18, 'left', INK);
        D.label(c, K < 0 ? 'forbidden: E is below U_eff here' : 'radial kinetic energy = E − U_eff = ' + fx(K), 16, 38);
        return;
      }
      var xr = [0.3, 4.2], yr = [-1.6, 1.3], A = axes(w, h, xr, yr); frame(c, w, h, A, xr, yr);
      var pend = [], lab = function () { pend.push(arguments); };
      c.save(); c.beginPath(); c.rect(0, 52, w, h - 52); c.clip();
      var cf = function (r) { return L * L / (2 * r * r); }, gr = function (r) { return -1 / r; };
      if (kind === 3) {
        D.plot(c, clampF(cf, -1.7, 1.4), 0.3, 4.2, A.X, A.Y, MUTED, 1.5); D.plot(c, clampF(gr, -1.7, 1.4), 0.3, 4.2, A.X, A.Y, MUTED, 1.5);
        D.plot(c, clampF(Uef, -1.7, 1.4), 0.3, 4.2, A.X, A.Y, INK, 2.25);
        lab(c, 'U_eff = −1/r + L²/2r²  (L = ' + fx(L) + ')', 16, 18, 'left', INK);
        lab(c, 'grey: −1/r (attraction) and L²/2r² (centrifugal barrier)', 16, 38);
      } else {
        D.plot(c, clampF(Uef, -1.7, 1.4), 0.3, 4.2, A.X, A.Y, INK, 2.25);
        D.line(c, A.X(0.3), A.Y(E), A.X(4.2), A.Y(E), MUTED, 1.5, [5, 4]);
        if (kind === 4) {
          var disc = 1 + 2 * E * L * L;
          if (E < 0 && disc >= 0) {
            var r1 = (1 - Math.sqrt(disc)) / (-2 * E), r2 = (1 + Math.sqrt(disc)) / (-2 * E);
            D.dot(c, A.X(r1), A.Y(E), 5, INK); D.dot(c, A.X(r2 > 4.2 ? 4.2 : r2), A.Y(E), 5, INK);
            lab(c, 'r_min = ' + fx(r1) + '   r_max = ' + fx(r2), 16, 38);
          } else if (E >= 0) lab(c, 'E ≥ 0: unbound, one turning point', 16, 38);
          var rd = s.y[0]; if (rd > 0.3 && rd < 4.2) D.dot(c, A.X(rd), A.Y(Uef(rd)), 6, INK);
          lab(c, 'turning points: where E meets U_eff, so ṙ = 0', 16, 18, 'left', INK);
        } else {
          D.dot(c, A.X(L * L), A.Y(Umin), 5, INK);
          lab(c, 'minimum at r = L² = ' + fx(L * L) + ': the circular orbit', 16, 18, 'left', INK);
          lab(c, 'E_min = −1/(2L²) = ' + fx(Umin) + ';  above it the orbit is an ellipse', 16, 38);
        }
      }
      c.restore();
      pend.forEach(function (a) { D.label.apply(D, a); });
    }
  });

  // ---------- scatter: Coulomb / Rutherford scattering, v∞ = 1, E = 1/2 ----------
  function trace(b, d, steps) {
    var x = -14, y = b, vx = 1, vy = 0, pts = [], dt = 0.03, rmin = 1e9;
    for (var i = 0; i < steps; i++) {
      var r2 = x * x + y * y, r = Math.sqrt(r2), a = d / (r2 * r);
      vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt;
      if (r < rmin) rmin = r;
      if (i % 3 === 0) pts.push(x, y);
      if (r > 16 && i > 40) break;
    }
    return { pts: pts, rmin: rmin };
  }
  V.register('scatter', {
    params: {
      kind: KIND,
      b: { label: 'b', min: 0.3, max: 4, value: 1.5, digits: 2 },
      d: { label: 'k/2E', min: 0.5, max: 3, value: 1.2, digits: 2 }
    },
    duration: 8,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), b = p.b, d = p.d, u = Math.min(w, h) / 15, ox = w / 2, oy = h / 2;
      var theta = 2 * Math.atan2(d, b);
      D.grid(c, w, h, 32);
      if (kind === 2) {
        var xr = [0, 4], yr = [0, 185], A = axes(w, h, xr, yr, 46); frame(c, w, h, A, xr, yr);
        D.plot(c, function (x) { return 2 * Math.atan2(d, x) * 180 / PI; }, 0.02, 4, A.X, A.Y, INK, 2);
        D.line(c, A.X(b), A.Y(0), A.X(b), A.Y(theta * 180 / PI), FAINT, 1, [3, 3]); D.dot(c, A.X(b), A.Y(theta * 180 / PI), 5, INK);
        D.label(c, 'tan(θ/2) = k/(2E b):  b = ' + fx(b) + ' → θ = ' + Math.round(theta * 180 / PI) + '°', 60, 18, 'left', INK);
        D.label(c, 'small b: strong deflection;  large b: almost none', 60, 38);
        D.label(c, 'b', A.X(4), A.Y(0) - 12, 'right');
        return;
      }
      if (kind === 4) {
        var xr4 = [20, 180], yr4 = [0, 60], A4 = axes(w, h, xr4, yr4, 46); frame(c, w, h, A4, xr4, yr4);
        var sg = function (x) { var q = Math.sin(x * PI / 360); return Math.pow(d / 2, 2) / Math.pow(q, 4); };
        D.plot(c, clampF(sg, 0, 60), 20, 180, A4.X, A4.Y, INK, 2);
        D.label(c, 'dσ/dΩ = (k/4E)² / sin⁴(θ/2)', 60, 18, 'left', INK);
        D.label(c, 'huge at small angles, smallest for head-on bounce-back', 60, 38);
        D.label(c, 'θ (degrees)', A4.X(180), A4.Y(0) - 12, 'right');
        return;
      }
      D.dot(c, ox, oy, 7, INK); D.label(c, 'nucleus', ox + 10, oy + 14, 'left');
      var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; };
      var drawPath = function (bb, color, width) {
        var tr = trace(bb, d, 1400); c.beginPath();
        for (var i = 0; i < tr.pts.length; i += 2) { var px = X(tr.pts[i]), py = Y(tr.pts[i + 1]); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
        c.strokeStyle = color; c.lineWidth = width; c.stroke(); return tr;
      };
      if (kind === 3) {
        c.save(); c.beginPath(); c.rect(0, 52, w, h - 52); c.clip();
        for (var i = -3; i <= 3; i++) if (i) drawPath(i * 0.9, i < 0 ? MUTED : INK, 1.5);
        c.restore();
        D.label(c, 'a beam of particles: small b is deflected most', 16, 18, 'left', INK);
        D.label(c, 'each path is one value of the impact parameter b', 16, 38);
        return;
      }
      D.line(c, 0, Y(b), w, Y(b), FAINT, 1, [3, 4]);
      var tr = drawPath(b, INK, 2), np = tr.pts.length / 2, ip = Math.min(np - 1, Math.floor(np * Math.min(t / 6, 1)));
      D.dot(c, X(tr.pts[2 * ip]), Y(tr.pts[2 * ip + 1]), 5, INK);
      if (kind === 0) {
        D.label(c, 'repulsive 1/r² force → a hyperbolic path', 16, 18, 'left', INK);
        D.label(c, 'b = ' + fx(b) + '   deflection θ = ' + Math.round(theta * 180 / PI) + '°', 16, 38);
      } else {
        var rm = d + Math.sqrt(d * d + b * b);
        D.ring(c, ox, oy, rm * u, MUTED, 1.25, [4, 3]);
        D.label(c, 'closest approach r_min = ' + fx(rm), 16, 18, 'left', INK);
        D.label(c, 'r_min = k/2E + √((k/2E)² + b²)   (measured ' + fx(tr.rmin) + ')', 16, 38);
      }
    }
  });
})();
