// Simulations for systems of particles, non-inertial frames and rigid bodies. Loaded after viz.js.
// 'kind' picks the view; set it with data-params="kind=3" and hide it with data-hide="kind".
(function () {
  'use strict';
  var V = window.NewtViz, D = V.draw, INK = D.colors.ink, MUTED = D.colors.muted, FAINT = D.colors.faint;
  var KIND = { label: 'view', min: 0, max: 20, value: 0, step: 1, digits: 0 };
  var PI = Math.PI;
  function fx(v, d) { return v.toFixed(d == null ? 2 : d); }
  function axes(w, h, xr, yr, pl, pb) {
    pl = pl == null ? 40 : pl; pb = pb == null ? 28 : pb;
    var sx = (w - pl - 16) / (xr[1] - xr[0]), sy = (h - pb - 16) / (yr[1] - yr[0]);
    return { X: function (x) { return pl + (x - xr[0]) * sx; }, Y: function (y) { return h - pb - (y - yr[0]) * sy; } };
  }
  function box(c, x, y, wd, ht, fill, stroke) { c.fillStyle = fill; c.fillRect(x, y, wd, ht); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.25; c.strokeRect(x, y, wd, ht); } }
  function bar(c, x, y0, val, sc, label, w, col, h) { var y1 = y0 - val * sc; c.fillStyle = col; c.fillRect(x - w / 2, Math.min(y0, y1), w, Math.abs(y1 - y0)); D.label(c, label, x, h - 22, 'center', INK); }

  // ---------- cmass: centre of mass, momentum, kinetic energy split ----------
  V.register('cmass', {
    params: {
      kind: KIND,
      m1: { label: 'm₁', min: 0.5, max: 4, value: 1, unit: 'kg', digits: 1 },
      m2: { label: 'm₂', min: 0.5, max: 4, value: 2, unit: 'kg', digits: 1 },
      m3: { label: 'm₃', min: 0.5, max: 4, value: 1, unit: 'kg', digits: 1 }
    },
    duration: 8,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), u = Math.min(w, h) / 6.5, ox = w / 2, oy = h / 2;
      var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; }, rad = function (m) { return 4 + 3.4 * Math.sqrt(m); };
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var P = [[-2, -1, p.m1], [2, -0.6, p.m2], [0.3, 1.8, p.m3]], M = p.m1 + p.m2 + p.m3, cx = 0, cy = 0;
        P.forEach(function (q) { cx += q[0] * q[2] / M; cy += q[1] * q[2] / M; });
        P.forEach(function (q) { D.line(c, X(q[0]), Y(q[1]), X(cx), Y(cy), FAINT, 1, [3, 3]); });
        P.forEach(function (q, i) { D.dot(c, X(q[0]), Y(q[1]), rad(q[2]), i ? MUTED : INK); D.label(c, 'm' + (i + 1) + ' = ' + fx(q[2], 1), X(q[0]) + 12, Y(q[1]) - 14, 'left'); });
        D.line(c, X(cx) - 8, Y(cy), X(cx) + 8, Y(cy), INK, 2); D.line(c, X(cx), Y(cy) - 8, X(cx), Y(cy) + 8, INK, 2);
        D.label(c, 'R = Σ mᵢrᵢ / M = (' + fx(cx) + ', ' + fx(cy) + ')', 16, 18, 'left', INK);
        D.label(c, 'the cross sits closer to the heavier bodies', 16, 38);
      } else if (kind === 1) {
        var m1 = p.m1, m2 = p.m2, v1 = [1.4, 0.5], v2 = [-0.6, 0.3], MM = m1 + m2, V = [(m1 * v1[0] + m2 * v2[0]) / MM, (m1 * v1[1] + m2 * v2[1]) / MM];
        var a = [-2.6 + v1[0] * t, -1.2 + v1[1] * t], b = [2.4 + v2[0] * t, -0.8 + v2[1] * t], cm = [(m1 * a[0] + m2 * b[0]) / MM, (m1 * a[1] + m2 * b[1]) / MM];
        D.line(c, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), FAINT, 1, [3, 3]);
        D.dot(c, X(a[0]), Y(a[1]), rad(m1), INK); D.dot(c, X(b[0]), Y(b[1]), rad(m2), MUTED);
        D.arrow(c, X(a[0]), Y(a[1]), X(a[0] + v1[0]), Y(a[1] + v1[1]), INK, 1.5); D.arrow(c, X(b[0]), Y(b[1]), X(b[0] + v2[0]), Y(b[1] + v2[1]), MUTED, 1.5);
        D.line(c, X(cm[0]) - 7, Y(cm[1]), X(cm[0]) + 7, Y(cm[1]), INK, 2); D.line(c, X(cm[0]), Y(cm[1]) - 7, X(cm[0]), Y(cm[1]) + 7, INK, 2);
        D.arrow(c, X(cm[0]), Y(cm[1]), X(cm[0] + 1.5 * V[0]), Y(cm[1] + 1.5 * V[1]), INK, 2.5);
        D.label(c, 'V = P / M = (' + fx(V[0]) + ', ' + fx(V[1]) + ')  — constant', 16, 18, 'left', INK);
        D.label(c, 'the cross (CM) moves in a straight line at constant speed', 16, 38);
      } else {
        var u1 = 2, u2 = -0.5, MT = p.m1 + p.m2, Vc = (p.m1 * u1 + p.m2 * u2) / MT;
        var K = 0.5 * p.m1 * u1 * u1 + 0.5 * p.m2 * u2 * u2, Kc = 0.5 * MT * Vc * Vc, Ki = K - Kc, sc = (h - 110) / Math.max(K, 1) * 0.85, y0 = h - 52;
        bar(c, ox - 130, y0, K, sc, 'K = ' + fx(K), 56, 'rgba(20,20,20,0.25)', h); bar(c, ox, y0, Kc, sc, 'K_cm = ' + fx(Kc), 56, INK, h); bar(c, ox + 130, y0, Ki, sc, 'K_int = ' + fx(Ki), 56, 'rgba(20,20,20,0.55)', h);
        D.label(c, 'K = ½ M V² + K_internal  (speeds +2 and −0.5 m/s)', 16, 18, 'left', INK);
        D.label(c, 'only the internal part can change in a collision', 16, 38);
      }
    }
  });

  // ---------- cmmotion: CM follows the external force only ----------
  V.register('cmmotion', {
    params: {
      kind: KIND,
      m1: { label: 'm₁', min: 0.5, max: 4, value: 1, unit: 'kg', digits: 1 },
      m2: { label: 'm₂', min: 0.5, max: 4, value: 2, unit: 'kg', digits: 1 }
    },
    duration: function (p) { return Math.round(p.kind) === 1 ? 4.2 : 3.2; },
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), xr = [0, 6], yr = [-0.4, 3.2], A = axes(w, h, xr, yr, 24, 24), g = kind === 1 ? 0 : 2, m1 = p.m1, m2 = p.m2, M = m1 + m2;
      var vx = 1.5, vy = kind === 1 ? 0.8 : 3, cmAt = function (tt) { return [0.4 + vx * tt, Math.max(0.2, 0.3 + vy * tt - 0.5 * g * tt * tt)]; };
      D.grid(c, w, h, 32); D.line(c, A.X(0), A.Y(0), A.X(6), A.Y(0), FAINT, 1.25);
      // path of the CM
      c.beginPath(); for (var i = 0; i <= 60; i++) { var q = cmAt(3.2 * i / 60); if (i) c.lineTo(A.X(q[0]), A.Y(q[1])); else c.moveTo(A.X(q[0]), A.Y(q[1])); } c.strokeStyle = FAINT; c.lineWidth = 1.25; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
      var cm = cmAt(t);
      if (kind <= 1) {
        var ang = 2.2 * t, sep = 1 + 0.3 * Math.cos(3 * t), d1 = m2 / M * sep, d2 = m1 / M * sep;
        var a = [cm[0] + d1 * Math.cos(ang), cm[1] + d1 * Math.sin(ang)], b = [cm[0] - d2 * Math.cos(ang), cm[1] - d2 * Math.sin(ang)];
        D.line(c, A.X(a[0]), A.Y(a[1]), A.X(b[0]), A.Y(b[1]), MUTED, 1.5);
        D.dot(c, A.X(a[0]), A.Y(a[1]), 4 + 3.4 * Math.sqrt(m1), INK); D.dot(c, A.X(b[0]), A.Y(b[1]), 4 + 3.4 * Math.sqrt(m2), MUTED);
        D.line(c, A.X(cm[0]) - 6, A.Y(cm[1]), A.X(cm[0]) + 6, A.Y(cm[1]), INK, 2); D.line(c, A.X(cm[0]), A.Y(cm[1]) - 6, A.X(cm[0]), A.Y(cm[1]) + 6, INK, 2);
        D.label(c, kind === 0 ? 'M R̈ = M g: the CM follows the parabola of a single body' : 'no external force: the CM moves in a straight line', 16, 18, 'left', INK);
        D.label(c, 'the bodies spin and stretch, but internal forces cannot move the CM', 16, 38);
      } else {
        var te = 1.0, cols = [INK, MUTED, 'rgba(20,20,20,0.45)'], ms = [m1, m2, 1], MT = m1 + m2 + 1;
        if (t < te) {
          D.dot(c, A.X(cm[0]), A.Y(cm[1]), 7, INK);
        } else {
          var ce = cmAt(te), U = [[-1.1, 0.5], [0.8, -0.3], [0, 0]]; U[2] = [-(m1 * U[0][0] + m2 * U[1][0]), -(m1 * U[0][1] + m2 * U[1][1])];
          var vcx = vx, vcy = vy - g * te, dt = t - te;
          for (var k = 0; k < 3; k++) {
            var px = ce[0] + (vcx + U[k][0]) * dt, py = ce[1] + (vcy + U[k][1]) * dt - 0.5 * g * dt * dt;
            if (py < 0.15) py = 0.15; D.dot(c, A.X(px), A.Y(py), 4 + 3.4 * Math.sqrt(ms[k]), cols[k]);
          }
        }
        D.line(c, A.X(cm[0]) - 7, A.Y(cm[1]), A.X(cm[0]) + 7, A.Y(cm[1]), INK, 2); D.line(c, A.X(cm[0]), A.Y(cm[1]) - 7, A.X(cm[0]), A.Y(cm[1]) + 7, INK, 2);
        D.label(c, t < te ? 'a shell flies along a parabola' : 'it explodes: fragments fly apart, the CM (cross) does not change course', 16, 18, 'left', INK);
        D.label(c, 'internal forces from the explosion cancel in the sum', 16, 38);
      }
    }
  });

  // ---------- rocket ----------
  V.register('rocket', {
    params: {
      kind: KIND,
      ve: { label: 'v_e', min: 1, max: 4, value: 2.5, unit: 'km/s', digits: 1 },
      mr: { label: 'm₀/m_f', min: 1.2, max: 10, value: 4, digits: 1 },
      tb: { label: 't_burn', min: 20, max: 300, value: 120, step: 5, unit: 's', digits: 0 },
      n: { label: 'stages', min: 1, max: 3, value: 2, step: 1, digits: 0 }
    },
    duration: 8,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), ve = p.ve, mr = p.mr;
      D.grid(c, w, h, 32);
      if (kind === 3) {
        var burn = 6, tt = Math.min(t, burn), m0 = 1, mf = 1 / 4, m = m0 - (m0 - mf) * tt / burn, vv = ve * Math.log(m0 / m), cx = w * 0.5, base = h * 0.5 + 20;
        var ht = 40 * Math.sqrt(m / m0) + 20;
        c.save(); c.translate(cx, base); box(c, -12, -ht, 24, ht, '#fff', INK);
        c.beginPath(); c.moveTo(-12, -ht); c.lineTo(0, -ht - 18); c.lineTo(12, -ht); c.closePath(); c.fillStyle = INK; c.fill();
        if (t < burn) for (var i = 0; i < 14; i++) { var ph = (t * 3 + i / 14) % 1; D.dot(c, (i % 3 - 1) * 4 * ph, 6 + ph * 54, 2.2 * (1 - ph) + 0.6, MUTED); }
        c.restore();
        D.arrow(c, cx + 40, base - ht / 2, cx + 40, base - ht / 2 - vv * 22, INK, 2.5);
        D.label(c, 'm = ' + fx(m) + ' m₀   v = ' + fx(vv) + ' km/s', 16, 18, 'left', INK);
        D.label(c, 'burning fuel makes the rocket lighter, so the same thrust accelerates it more', 16, 38);
        return;
      }
      if (kind === 0) {
        var xr = [1, 10], yr = [0, 10], A = axes(w, h, xr, yr, 44); D.line(c, A.X(1), A.Y(0), A.X(10), A.Y(0), FAINT, 1);
        D.plot(c, function (x) { return ve * Math.log(x); }, 1, 10, A.X, A.Y, INK, 2);
        D.line(c, A.X(mr), A.Y(0), A.X(mr), A.Y(ve * Math.log(mr)), FAINT, 1, [3, 3]); D.dot(c, A.X(mr), A.Y(ve * Math.log(mr)), 5, INK);
        D.label(c, 'Δv = v_e ln(m₀/m_f) = ' + fx(ve * Math.log(mr)) + ' km/s', 60, 18, 'left', INK);
        D.label(c, 'doubling the mass ratio adds a fixed ' + fx(ve * Math.LN2) + ' km/s', 60, 38);
        D.label(c, 'm₀ / m_f', A.X(10), A.Y(0) - 12, 'right');
      } else if (kind === 1) {
        var ideal = ve * Math.log(mr), loss = 0.00981 * p.tb, net = ideal - loss, ox = w / 2, sc = (h - 110) / 12, y0 = h - 52;
        bar(c, ox - 130, y0, ideal, sc, 'ideal ' + fx(ideal), 56, 'rgba(20,20,20,0.25)', h); bar(c, ox, y0, loss, sc, 'g·t = ' + fx(loss), 56, 'rgba(20,20,20,0.55)', h); bar(c, ox + 130, y0, Math.max(net, 0), sc, 'net ' + fx(net), 56, INK, h);
        D.label(c, 'with gravity: Δv = v_e ln(m₀/m_f) − g t_burn (km/s)', 16, 18, 'left', INK);
        D.label(c, 'a slower burn loses more to gravity', 16, 38);
      } else {
        var n = Math.round(p.n), per = ve * Math.log(mr), sc2 = (h - 110) / (3 * ve * Math.log(10)) * 0.9, y1 = h - 52, ox2 = w / 2;
        for (var i = 0; i < n; i++) { var y = y1 - i * per * sc2; c.fillStyle = i % 2 ? 'rgba(20,20,20,0.55)' : INK; c.fillRect(ox2 - 40, y - per * sc2, 80, per * sc2 - 1); D.label(c, 'stage ' + (i + 1) + ': ' + fx(per), ox2 + 100, y - per * sc2 / 2, 'left', INK); }
        D.label(c, n + ' stage' + (n > 1 ? 's' : '') + ' → total Δv = ' + fx(n * per) + ' km/s', 16, 18, 'left', INK);
        D.label(c, 'dropping empty tanks lets every stage start with the same mass ratio', 16, 38);
      }
    }
  });

  // ---------- collide: 1D collision of two carts ----------
  V.register('collide', {
    params: {
      kind: KIND,
      m1: { label: 'm₁', min: 0.5, max: 4, value: 1, unit: 'kg', digits: 1 },
      m2: { label: 'm₂', min: 0.5, max: 4, value: 2, unit: 'kg', digits: 1 },
      v1: { label: 'v₁', min: 0.5, max: 3, value: 2, unit: 'm/s', digits: 1 },
      v2: { label: 'v₂', min: -2, max: 1, value: 0, unit: 'm/s', digits: 1 },
      e: { label: 'e', min: 0, max: 1, value: 1, digits: 2 }
    },
    duration: 7,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), m1 = p.m1, m2 = p.m2, M = m1 + m2, e = p.e, Vc = (m1 * p.v1 + m2 * p.v2) / M;
      var v1 = p.v1, v2 = p.v2, shift = kind === 1 ? Vc : 0, u1 = v1 - shift, u2 = v2 - shift;
      var n1 = ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / M - shift, n2 = ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / M - shift;
      var w1 = 0.5 + 0.18 * m1, w2 = 0.5 + 0.18 * m2, a0 = -4, b0 = 2.2, gap = b0 - a0 - (w1 + w2) / 2, rel = u1 - u2, tc = rel > 0 ? gap / rel : 1e9;
      var u = (w - 40) / 12, ox = w / 2 + (kind === 1 ? 0 : 0), ty = h * 0.58;
      var pos = function (x0, uu, nn, tt) { return tt < tc ? x0 + uu * tt : x0 + uu * tc + nn * (tt - tc); };
      var x1 = pos(a0, u1, n1, t), x2 = pos(b0, u2, n2, t);
      if (kind === 1) { var xc = (m1 * (a0 + u1 * Math.min(t, tc)) + m2 * (b0 + u2 * Math.min(t, tc))) / M; x1 -= xc; x2 -= xc; }
      D.grid(c, w, h, 32); D.line(c, 20, ty, w - 20, ty, FAINT, 1.25);
      var X = function (x) { return ox + x * u; };
      box(c, X(x1) - w1 / 2 * u, ty - w1 * u * 0.9, w1 * u, w1 * u * 0.9, INK, null);
      box(c, X(x2) - w2 / 2 * u, ty - w2 * u * 0.9, w2 * u, w2 * u * 0.9, 'rgba(20,20,20,0.35)', null);
      var K0 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, K1 = 0.5 * m1 * n1 * n1 + 0.5 * m2 * n2 * n2;
      D.label(c, 'before: v₁ = ' + fx(u1) + ', v₂ = ' + fx(u2) + '    after: v₁′ = ' + fx(n1) + ', v₂′ = ' + fx(n2) + ' m/s', 16, 18, 'left', INK);
      D.label(c, 'p = ' + fx(m1 * u1 + m2 * u2) + ' kg·m/s (conserved)   K: ' + fx(K0) + ' → ' + fx(K1) + ' J', 16, 38, 'left', K1 < K0 - 0.01 ? INK : MUTED);
    }
  });

  // ---------- accfb: accelerating frames ----------
  V.register('accfb', {
    params: { kind: KIND, A: { label: 'a_frame', min: 0, max: 9, value: 4, unit: 'm/s²', digits: 1 } },
    duration: 12,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), g = 9.81;
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var eq = Math.atan2(p.A, g), th = eq * (1 - Math.exp(-0.5 * t) * Math.cos(2.6 * t)), px = w / 2, py = h * 0.2, L = h * 0.42;
        box(c, px - 130, py - 10, 260, h * 0.6, 'rgba(20,20,20,0.04)', FAINT);
        D.line(c, px - 130, py, px + 130, py, INK, 2);
        var bx = px + L * Math.sin(th), by = py + L * Math.cos(th);
        D.line(c, px, py, bx, by, INK, 1.5); D.dot(c, bx, by, 9, INK);
        var k = 8; D.arrow(c, bx, by, bx, by + g * k, MUTED, 2); D.arrow(c, bx, by, bx - p.A * k, by, MUTED, 2);
        D.label(c, 'mg', bx + 8, by + g * k - 4, 'left'); D.label(c, '−ma', bx - p.A * k - 4, by - 12, 'right');
        D.arrow(c, px + 150, py + 20, px + 150 + p.A * 6, py + 20, INK, 2); D.label(c, 'a', px + 150 + p.A * 6 + 8, py + 20, 'left', INK);
        D.label(c, 'in the car: gravity + fictitious force −ma → tilt θ = ' + Math.round(eq * 180 / PI) + '°', 16, 18, 'left', INK);
        D.label(c, 'tan θ = a / g;  effective g = ' + fx(Math.hypot(p.A, g), 1) + ' m/s²', 16, 38);
      } else {
        var tt = t % 3, gh = 0.5 * 4 * tt * tt, bw = 110, top = h * 0.14, hh = h * 0.7;
        [[w * 0.27, 'rocket, accelerating up'], [w * 0.73, 'standing on a planet']].forEach(function (b, i) {
          box(c, b[0] - bw / 2, top, bw, hh, 'rgba(20,20,20,0.03)', MUTED);
          D.line(c, b[0] - bw / 2, top + hh, b[0] + bw / 2, top + hh, INK, 2);
          D.dot(c, b[0], top + 22 + Math.min(gh * 22, hh - 44), 8, INK);
          D.label(c, b[1], b[0], top + hh + 18, 'center', i ? MUTED : INK);
        });
        D.label(c, 'inside a closed box you cannot tell the two apart', 16, 18, 'left', INK);
        D.label(c, 'both balls fall to the floor with the same acceleration', 16, 38);
      }
    }
  });

  // ---------- rotf: rotating frames ----------
  V.register('rotf', {
    params: { kind: KIND, w: { label: 'Ω', min: 0.2, max: 2, value: 0.9, unit: 'rad/s', digits: 1 } },
    duration: 9,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), W = p.w, u = Math.min(w, h) / 5.4, ox = w / 2, oy = h / 2, ph = W * t;
      D.grid(c, w, h, 32);
      if (kind === 0) {
        D.arrow(c, ox, oy, ox + 2.2 * u, oy, FAINT, 1.5); D.arrow(c, ox, oy, ox, oy - 2.2 * u, FAINT, 1.5);
        var ex = [Math.cos(ph), Math.sin(ph)], ey = [-Math.sin(ph), Math.cos(ph)];
        D.arrow(c, ox, oy, ox + 2 * u * ex[0], oy - 2 * u * ex[1], INK, 2); D.arrow(c, ox, oy, ox + 2 * u * ey[0], oy - 2 * u * ey[1], INK, 2);
        D.label(c, "x'", ox + 2.25 * u * ex[0], oy - 2.25 * u * ex[1], 'center', INK); D.label(c, "y'", ox + 2.25 * u * ey[0], oy - 2.25 * u * ey[1], 'center', INK);
        var A = [1.4, 0.9]; D.arrow(c, ox, oy, ox + A[0] * u, oy - A[1] * u, MUTED, 2.5);
        var ax = A[0] * ex[0] + A[1] * ex[1], ay = A[0] * ey[0] + A[1] * ey[1];
        D.label(c, 'fixed vector A (inertial frame): components in the rotating axes change', 16, 18, 'left', INK);
        D.label(c, "A_x' = " + fx(ax) + "   A_y' = " + fx(ay) + '   (frame turns at Ω)', 16, 38);
      } else if (kind === 1) {
        var r = 1.6, px = ox + r * u * Math.cos(ph), py = oy - r * u * Math.sin(ph);
        D.ring(c, ox, oy, r * u, FAINT, 1, [3, 4]); D.dot(c, ox, oy, 4, INK); D.line(c, ox, oy, px, py, MUTED, 1.5);
        D.dot(c, px, py, 8, INK);
        D.arrow(c, px, py, px - 0.9 * u * Math.cos(ph) * 0.9, py + 0.9 * u * Math.sin(ph) * 0.9, INK, 2); D.label(c, 'tension', px - 1.05 * u * Math.cos(ph), py + 1.05 * u * Math.sin(ph), 'center', INK);
        D.arrow(c, px, py, px + 0.9 * u * Math.cos(ph) * W * 0.8, py - 0.9 * u * Math.sin(ph) * W * 0.8, MUTED, 2); D.label(c, 'm Ω² r', px + 1.15 * u * Math.cos(ph) * W * 0.8, py - 1.15 * u * Math.sin(ph) * W * 0.8, 'center');
        D.label(c, 'inertial frame: tension is the centripetal force', 16, 18, 'left', INK);
        D.label(c, 'rotating frame: the mass is at rest — tension balances the centrifugal force m Ω² r', 16, 38);
      } else {
        var u2 = Math.min(w / 2, h) / 5.2, c1 = w * 0.27, c2 = w * 0.73, v = 1.1, al = 0.4, tt = Math.min(t, 4.2);
        [[c1, 'inertial frame'], [c2, 'rotating frame']].forEach(function (b, i) {
          D.ring(c, b[0], oy, 2.4 * u2, FAINT, 1); D.dot(c, b[0], oy, 3, INK); D.label(c, b[1], b[0], oy + 2.7 * u2, 'center', i ? MUTED : INK);
        });
        c.beginPath(); for (var i = 0; i <= 60; i++) { var q = tt * i / 60, x = v * q * Math.cos(al), y = v * q * Math.sin(al); if (i) c.lineTo(c1 + x * u2, oy - y * u2); else c.moveTo(c1 + x * u2, oy - y * u2); } c.strokeStyle = INK; c.lineWidth = 1.75; c.stroke();
        c.beginPath(); for (var j = 0; j <= 60; j++) { var q2 = tt * j / 60, X = v * q2 * Math.cos(al), Y = v * q2 * Math.sin(al), a2 = -W * q2, rx = X * Math.cos(a2) - Y * Math.sin(a2), ry = X * Math.sin(a2) + Y * Math.cos(a2); if (j) c.lineTo(c2 + rx * u2, oy - ry * u2); else c.moveTo(c2 + rx * u2, oy - ry * u2); } c.strokeStyle = INK; c.lineWidth = 1.75; c.stroke();
        var X2 = v * tt * Math.cos(al), Y2 = v * tt * Math.sin(al), a3 = -W * tt;
        D.dot(c, c1 + X2 * u2, oy - Y2 * u2, 5, INK); D.dot(c, c2 + (X2 * Math.cos(a3) - Y2 * Math.sin(a3)) * u2, oy - (X2 * Math.sin(a3) + Y2 * Math.cos(a3)) * u2, 5, INK);
        D.label(c, 'a puck slides freely: straight line in the inertial frame,', 16, 18, 'left', INK);
        D.label(c, 'a curve in the rotating frame — the Coriolis and centrifugal forces', 16, 38);
      }
    }
  });

  // ---------- earthcor: Coriolis on Earth ----------
  V.register('earthcor', {
    params: {
      kind: KIND,
      lat: { label: 'latitude', min: 0, max: 90, value: 48, step: 1, unit: '°', digits: 0 },
      hh: { label: 'drop height', min: 10, max: 500, value: 200, step: 10, unit: 'm', digits: 0 }
    },
    duration: 10,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), phi = p.lat * PI / 180, OM = 7.292e-5;
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var R = Math.min(w, h) * 0.34, ox = w * 0.42, oy = h / 2;
        D.ring(c, ox, oy, R, INK, 1.5); D.line(c, ox, oy - R * 1.35, ox, oy + R * 1.35, FAINT, 1, [4, 4]); D.arrow(c, ox, oy + R * 1.1, ox, oy - R * 1.35, MUTED, 2); D.label(c, 'Ω', ox + 10, oy - R * 1.3, 'left');
        D.line(c, ox - R, oy, ox + R, oy, FAINT, 1);
        var px = ox + R * Math.cos(phi), py = oy - R * Math.sin(phi); D.dot(c, px, py, 6, INK);
        var nx = [-Math.sin(phi), Math.cos(phi)], zx = [Math.cos(phi), Math.sin(phi)], L = 60;
        D.arrow(c, px, py, px + zx[0] * L * Math.sin(phi) * 1.0, py - zx[1] * L * Math.sin(phi), INK, 2);
        D.arrow(c, px, py, px + nx[0] * L * Math.cos(phi), py - nx[1] * L * Math.cos(phi), MUTED, 2);
        D.label(c, 'latitude ' + Math.round(p.lat) + '°', 16, 18, 'left', INK);
        D.label(c, 'vertical part Ω sin φ = ' + fx(Math.sin(phi)) + ' Ω (dark),  horizontal Ω cos φ = ' + fx(Math.cos(phi)) + ' Ω (grey)', 16, 38);
      } else if (kind === 1) {
        var xr = [0, 90], yr = [0, 1.15], A = axes(w, h, xr, yr, 46); D.line(c, A.X(0), A.Y(0), A.X(90), A.Y(0), FAINT, 1);
        D.plot(c, function (x) { return Math.sin(x * PI / 180); }, 0, 90, A.X, A.Y, INK, 2);
        D.line(c, A.X(p.lat), A.Y(0), A.X(p.lat), A.Y(Math.sin(phi)), FAINT, 1, [3, 3]); D.dot(c, A.X(p.lat), A.Y(Math.sin(phi)), 5, INK);
        D.label(c, 'f = 2 Ω sin φ = ' + (2 * OM * Math.sin(phi) * 1e4).toFixed(2) + '×10⁻⁴ s⁻¹ at ' + Math.round(p.lat) + '°', 60, 18, 'left', INK);
        D.label(c, 'zero at the equator, largest at the poles; air turns right in the north, left in the south', 60, 38);
        D.label(c, 'latitude (°)', A.X(90), A.Y(0) - 12, 'right');
      } else if (kind === 2) {
        var xr2 = [0, 500], yr2 = [0, 18], A2 = axes(w, h, xr2, yr2, 46), g = 9.81;
        var dev = function (H) { return 2 / 3 * Math.sqrt(2 * H * H * H / g) * OM * Math.cos(phi) * 100; };
        D.line(c, A2.X(0), A2.Y(0), A2.X(500), A2.Y(0), FAINT, 1);
        D.plot(c, dev, 0, 500, A2.X, A2.Y, INK, 2);
        D.line(c, A2.X(p.hh), A2.Y(0), A2.X(p.hh), A2.Y(dev(p.hh)), FAINT, 1, [3, 3]); D.dot(c, A2.X(p.hh), A2.Y(dev(p.hh)), 5, INK);
        D.label(c, 'dropped from ' + Math.round(p.hh) + ' m at ' + Math.round(p.lat) + '°: lands ' + fx(dev(p.hh), 1) + ' cm east', 60, 18, 'left', INK);
        D.label(c, 'deflection grows as h^(3/2); zero at the poles', 60, 38);
        D.label(c, 'h (m)', A2.X(500), A2.Y(0) - 12, 'right');
      } else {
        var cx = w / 2, cy = h / 2, len = Math.min(w, h) * 0.36, rate = 2 * PI * Math.sin(phi) / 10, ang = -rate * t + 0.0;
        D.ring(c, cx, cy, len * 1.1, FAINT, 1);
        var sw = Math.sin(t * 5) * len;
        D.line(c, cx - len * Math.cos(ang), cy - len * Math.sin(ang), cx + len * Math.cos(ang), cy + len * Math.sin(ang), FAINT, 1.5, [4, 4]);
        D.dot(c, cx + sw * Math.cos(ang), cy + sw * Math.sin(ang), 8, INK);
        var T = p.lat > 0.5 ? 24 / Math.sin(phi) : Infinity;
        D.label(c, 'Foucault pendulum, top view, 1 day = 10 s on screen', 16, 18, 'left', INK);
        D.label(c, isFinite(T) ? 'the swing plane turns once in ' + fx(T, 1) + ' h at ' + Math.round(p.lat) + '°' : 'at the equator the plane does not turn', 16, 38);
      }
    }
  });

  // ---------- rigid: rigid-body kinematics ----------
  V.register('rigid', {
    params: {
      kind: KIND,
      v: { label: 'v_cm', min: 0, max: 2, value: 1, unit: 'm/s', digits: 1 },
      w: { label: 'ω', min: 0, max: 3, value: 1.4, unit: 'rad/s', digits: 1 },
      al: { label: 'α', min: -1, max: 2, value: 0.8, unit: 'rad/s²', digits: 1 },
      w0: { label: 'ω₀', min: 0, max: 3, value: 0.5, unit: 'rad/s', digits: 1 }
    },
    duration: 6,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind);
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var u = (w - 120) / 6, L = 1.8, y0 = h / 2, x0 = 60 + 0.5 * u;
        var rod = function (xc, ang, col, wd, dash) { var dx = Math.cos(ang) * L / 2 * u, dy = Math.sin(ang) * L / 2 * u; D.line(c, xc - dx, y0 + dy, xc + dx, y0 - dy, col, wd, dash); };
        var xc = x0 + p.v * t * u * 0.8, ang = p.w * t;
        for (var k = 1; k <= 5; k++) { var tg = t - k * 0.45; if (tg > 0) rod(x0 + p.v * tg * u * 0.8, p.w * tg, FAINT, 1.5); }
        rod(xc, 0, MUTED, 1.5, [4, 4]); rod(xc, ang, INK, 3); D.dot(c, xc, y0, 4, INK);
        D.label(c, 'dashed: translation of the CM only   solid: translation + rotation', 16, 18, 'left', INK);
        D.label(c, "Chasles' theorem: any rigid motion = CM translation + rotation about the CM", 16, 38);
      } else if (kind === 1) {
        var ox = w / 2, oy = h / 2, u2 = Math.min((w - 140) / 6.4, (h - 80) / 6.4), th = p.w * t;
        D.dot(c, ox, oy, 5, INK); D.line(c, ox, oy, ox + 3.2 * u2 * Math.cos(th), oy - 3.2 * u2 * Math.sin(th), INK, 3);
        D.ring(c, ox, oy, 3.2 * u2, FAINT, 1, [3, 4]);
        [1, 2, 3].forEach(function (r) { var px = ox + r * u2 * Math.cos(th), py = oy - r * u2 * Math.sin(th), vx = -Math.sin(th), vy = -Math.cos(th); D.dot(c, px, py, 5, MUTED); D.arrow(c, px, py, px + vx * p.w * r * 9, py + vy * p.w * r * 9, INK, 2); D.label(c, 'v = ' + fx(p.w * r, 1), px + 10, py - 14, 'left'); });
        D.label(c, 'fixed axis: every point turns with the same ω', 16, 18, 'left', INK);
        D.label(c, 'speed v = ωr grows with the distance from the axis', 16, 38);
      } else {
        var xr = [0, 6], yr = [-1, 14], A = axes(w, h, xr, yr, 44), th2 = function (x) { return p.w0 * x + 0.5 * p.al * x * x; }, om = function (x) { return p.w0 + p.al * x; };
        D.line(c, A.X(0), A.Y(0), A.X(6), A.Y(0), FAINT, 1);
        D.plot(c, th2, 0, 6, A.X, A.Y, INK, 2); D.plot(c, om, 0, 6, A.X, A.Y, MUTED, 1.75);
        D.dot(c, A.X(t), A.Y(th2(t)), 5, INK); D.dot(c, A.X(t), A.Y(om(t)), 5, MUTED);
        D.label(c, 'θ = ω₀t + ½αt² = ' + fx(th2(t)) + ' rad (dark)   ω = ω₀ + αt = ' + fx(om(t)) + ' rad/s (grey)', 60, 18, 'left', INK);
        D.label(c, 'same equations as x, v, a with constant acceleration', 60, 38);
      }
    }
  });

  // ---------- inertia: moment of inertia ----------
  V.register('inertia', {
    params: {
      kind: KIND,
      n: { label: 'slices', min: 2, max: 30, value: 8, step: 1, digits: 0 },
      d: { label: 'd', min: 0, max: 2, value: 0.8, unit: 'L', digits: 2 }
    },
    duration: 9,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind);
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var n = Math.round(p.n), L = 1, M = 1, ox = 50, wd = w - 100, y0 = h * 0.42, sum = 0;
        D.line(c, ox + wd / 2, y0 - 38, ox + wd / 2, y0 + 12, MUTED, 1, [3, 3]);
        for (var i = 0; i < n; i++) {
          var x = -L / 2 + L * (i + 0.5) / n, dm = M / n, v = x * x * dm; sum += v;
          c.fillStyle = 'rgba(20,20,20,0.18)'; c.fillRect(ox + wd * i / n + 1, y0 - 8, wd / n - 2, 16);
          var bh = v / (L * L / 4 * M / n) * 70; c.fillStyle = INK; c.fillRect(ox + wd * i / n + 2, y0 + 30 + 70 - bh, wd / n - 4, bh);
        }
        D.label(c, 'I ≈ Σ x² Δm = ' + fx(sum, 4) + ' M L²   (exact: ' + fx(1 / 12, 4) + ')', 16, 18, 'left', INK);
        D.label(c, 'top: slices of the rod. bars: each slice’s x² Δm; more slices → exact integral', 16, 38);
      } else if (kind === 1) {
        var S = [['hoop', 1], ['hollow sphere', 2 / 3], ['disk / cylinder', 1 / 2], ['solid sphere', 2 / 5]], ox2 = w / 2, y1 = h - 52, sc = (h - 110), hi = Math.floor(t / 2) % S.length;
        S.forEach(function (q, i) { var x = ox2 + (i - 1.5) * 105; c.fillStyle = i === hi ? INK : 'rgba(20,20,20,0.25)'; c.fillRect(x - 28, y1 - q[1] * sc, 56, q[1] * sc); D.label(c, q[0], x, h - 22, 'center', i === hi ? INK : MUTED); D.label(c, fx(q[1], 2), x, y1 - q[1] * sc - 12, 'center', INK); });
        D.label(c, 'I = k m R² about the symmetry axis: more mass far out → larger k', 16, 18, 'left', INK);
        D.label(c, 'a hoop resists spinning the most, a solid sphere the least', 16, 38);
      } else {
        var xr = [0, 2], yr = [0, 4.2], A = axes(w, h, xr, yr, 44), I = function (x) { return 1 / 12 + x * x; };
        D.line(c, A.X(0), A.Y(0), A.X(2), A.Y(0), FAINT, 1);
        D.plot(c, I, 0, 2, A.X, A.Y, INK, 2);
        D.line(c, A.X(0), A.Y(1 / 12), A.X(2), A.Y(1 / 12), MUTED, 1, [4, 4]);
        D.line(c, A.X(p.d), A.Y(0), A.X(p.d), A.Y(I(p.d)), FAINT, 1, [3, 3]); D.dot(c, A.X(p.d), A.Y(I(p.d)), 5, INK);
        D.label(c, 'I = I_cm + M d² = ' + fx(I(p.d), 3) + ' M L²  (d = ' + fx(p.d) + ' L)', 60, 18, 'left', INK);
        D.label(c, 'dashed: I_cm = M L²/12 — the smallest value, through the centre of mass', 60, 38);
        D.label(c, 'd / L', A.X(2), A.Y(0) - 12, 'right');
      }
    }
  });

  // ---------- rollke: rolling without slipping ----------
  V.register('rollke', {
    params: {
      kind: KIND,
      k: { label: 'k = I/mR²', min: 0, max: 1, value: 0.5, digits: 2 },
      th: { label: 'slope θ', min: 5, max: 40, value: 20, step: 1, unit: '°', digits: 0 },
      mu: { label: 'μ_s', min: 0.05, max: 0.8, value: 0.3, digits: 2 }
    },
    duration: 7,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind), k = p.k, th = p.th * PI / 180;
      D.grid(c, w, h, 32);
      if (kind === 0) {
        var Tr = 1 / (1 + k), Ro = k / (1 + k), ox = w / 2, y1 = h - 52, sc = h - 120;
        bar(c, ox - 70, y1, Tr, sc, 'translation ' + Math.round(100 * Tr) + '%', 70, INK, h); bar(c, ox + 70, y1, Ro, sc, 'rotation ' + Math.round(100 * Ro) + '%', 70, 'rgba(20,20,20,0.35)', h);
        D.label(c, 'rolling KE = ½ m v² (1 + k):  shares of the total energy', 16, 18, 'left', INK);
        D.label(c, 'k = 0 is a sliding block, 0.4 a solid sphere, 0.5 a disk, 1 a hoop', 16, 38);
      } else if (kind === 1) {
        var items = [['block', 0, INK], ['sphere', 0.4, MUTED], ['disk', 0.5, MUTED], ['hoop', 1, MUTED]], g = 9.81, ca = Math.cos(th), sa = Math.sin(th);
        var len = Math.min(w - 120, (h - 110) / sa), x0 = 40, y0 = 60;
        items.forEach(function (q, i) {
          var lane = i * 16, a = g * sa / (1 + q[1]), d = Math.min(0.5 * a * t * t * 24, len - 14);
          var sx = x0 - sa * lane * 0 , sy = y0 + lane;
          D.line(c, sx, sy, sx + ca * len, sy + sa * len, FAINT, 1.25);
          D.dot(c, sx + ca * (d + 8) + sa * 0, sy + sa * (d + 8) - 8, 6, q[2]);
          D.label(c, q[0], sx + ca * len + 10, sy + sa * len - 4, 'left', i ? MUTED : INK);
        });
        D.label(c, 'a = g sin θ / (1 + k): the block wins, then sphere, disk, hoop', 16, 18, 'left', INK);
        D.label(c, 'mass and size do not matter, only the shape factor k', 16, 38);
      } else if (kind === 2) {
        var xr = [0, 45], yr = [0, 0.9], A = axes(w, h, xr, yr, 44), need = function (x) { return Math.tan(x * PI / 180) * k / (1 + k); };
        D.line(c, A.X(0), A.Y(0), A.X(45), A.Y(0), FAINT, 1);
        D.plot(c, need, 0, 45, A.X, A.Y, INK, 2); D.line(c, A.X(0), A.Y(p.mu), A.X(45), A.Y(p.mu), MUTED, 1.5, [5, 4]);
        var lim = Math.atan(p.mu * (1 + k) / Math.max(k, 1e-6)) * 180 / PI; if (lim < 45) { D.dot(c, A.X(lim), A.Y(p.mu), 5, INK); D.label(c, 'slips beyond ' + Math.round(lim) + '°', A.X(lim) - 8, A.Y(p.mu) - 14, 'right', INK); }
        D.dot(c, A.X(p.th), A.Y(need(p.th)), 5, INK);
        D.label(c, 'friction needed f/N = k tan θ / (1+k) = ' + fx(need(p.th)) + ' (solid)', 60, 18, 'left', INK);
        D.label(c, 'dashed: the most static friction available, μ_s = ' + fx(p.mu) + '; above it the body slips', 60, 38);
        D.label(c, 'θ (degrees)', A.X(45), A.Y(0) - 12, 'right');
      } else {
        var xr3 = [0, 1.2], yr3 = [0, 1.1], A3 = axes(w, h, xr3, yr3, 44);
        D.line(c, A3.X(0), A3.Y(0), A3.X(1.2), A3.Y(0), FAINT, 1);
        D.plot(c, function (x) { return 1 / (1 + x); }, 0, 1.2, A3.X, A3.Y, INK, 2);
        [['block', 0], ['sphere', 0.4], ['disk', 0.5], ['hoop', 1]].forEach(function (q) { D.dot(c, A3.X(q[1]), A3.Y(1 / (1 + q[1])), 4, MUTED); D.label(c, q[0], A3.X(q[1]) + 8, A3.Y(1 / (1 + q[1])) - 12, 'left'); });
        D.dot(c, A3.X(k), A3.Y(1 / (1 + k)), 6, INK);
        D.label(c, 'a = g sin θ / (1 + I/mR²):  a / (g sin θ) = ' + fx(1 / (1 + k)) + ' at k = ' + fx(k), 60, 18, 'left', INK);
        D.label(c, 'the more mass far out, the slower it rolls down', 60, 38);
        D.label(c, 'k = I / m R²', A3.X(1.2), A3.Y(0) - 12, 'right');
      }
    }
  });

  // ---------- statics ----------
  V.register('statics', {
    params: {
      kind: KIND,
      W: { label: 'W', min: 1, max: 10, value: 4, unit: 'N', digits: 1 },
      x: { label: 'x', min: 0.2, max: 3.8, value: 1.2, unit: 'm', digits: 1 },
      px: { label: 'pivot', min: 0, max: 4, value: 0, unit: 'm', digits: 1 },
      m1: { label: 'm₁', min: 1, max: 6, value: 3, unit: 'kg', digits: 1 },
      d1: { label: 'd₁', min: 0.5, max: 2, value: 1.2, unit: 'm', digits: 1 },
      m2: { label: 'm₂', min: 1, max: 6, value: 2, unit: 'kg', digits: 1 },
      vtx: { label: 'hang from vertex', min: 0, max: 2, value: 0, step: 1, digits: 0 }
    },
    duration: 12,
    draw: function (c, w, h, s, p, t) {
      var kind = Math.round(p.kind);
      D.grid(c, w, h, 32);
      if (kind === 0 || kind === 1) {
        var L = 4, ox = 50, u = (w - 100) / L, y0 = h * 0.45, Wb = 2;
        var RB = (p.W * p.x + Wb * 2) / L, RA = p.W + Wb - RB;
        D.line(c, ox, y0, ox + L * u, y0, INK, 5);
        c.fillStyle = INK; [[0, RA], [L, RB]].forEach(function (q) { c.beginPath(); c.moveTo(ox + q[0] * u, y0 + 4); c.lineTo(ox + q[0] * u - 10, y0 + 22); c.lineTo(ox + q[0] * u + 10, y0 + 22); c.closePath(); c.fill(); });
        var k = 12;
        D.arrow(c, ox + p.x * u, y0 - 36 - p.W * k + 36, ox + p.x * u, y0 - 4, MUTED, 2.5); D.label(c, 'W = ' + fx(p.W, 1), ox + p.x * u + 8, y0 - 36 - p.W * k + 28, 'left');
        D.arrow(c, ox + 2 * u, y0 - 4 - Wb * k, ox + 2 * u, y0 - 4, MUTED, 2); D.label(c, 'beam ' + Wb, ox + 2 * u + 8, y0 - Wb * k, 'left');
        D.arrow(c, ox, y0 + 24 + RA * k, ox, y0 + 24, INK, 2.5); D.arrow(c, ox + L * u, y0 + 24 + RB * k, ox + L * u, y0 + 24, INK, 2.5);
        D.label(c, 'R_A = ' + fx(RA), ox + 12, y0 + 36 + RA * k, 'left', INK); D.label(c, 'R_B = ' + fx(RB), ox + L * u - 12, y0 + 36 + RB * k, 'right', INK);
        if (kind === 0) {
          D.label(c, 'ΣF: R_A + R_B − W − W_beam = ' + fx(RA + RB - p.W - Wb, 2), 16, 18, 'left', INK);
          D.label(c, 'Στ about A: R_B·4 − W·x − W_beam·2 = ' + fx(RB * L - p.W * p.x - Wb * 2, 2), 16, 38);
        } else {
          var P = p.px, tq = [RA * (0 - P), -p.W * (p.x - P), -Wb * (2 - P), RB * (L - P)];
          D.dot(c, ox + P * u, y0 - 12, 6, INK); D.label(c, 'pivot', ox + P * u, y0 - 28, 'center', INK);
          D.label(c, 'torques about the pivot: ' + tq.map(function (q) { return fx(q, 1); }).join(' + ') + ' = ' + fx(tq[0] + tq[1] + tq[2] + tq[3], 2), 16, 18, 'left', INK);
          D.label(c, 'the sum is zero wherever you put the pivot', 16, 38);
        }
      } else if (kind === 2) {
        var m1 = p.m1, d1 = p.d1, m2 = p.m2, d2 = m1 * d1 / m2, tq2 = m1 * d1 - m2 * Math.min(d2, 2), ang = 0, ox2 = w / 2, y2 = h * 0.5, u2 = (w - 140) / 4.4;
        var dd2 = 1.4; ang = Math.atan((m1 * d1 - m2 * dd2) / 40) ;
        var bx1 = ox2 - d1 * u2 * Math.cos(ang), by1 = y2 - d1 * u2 * Math.sin(ang), bx2 = ox2 + dd2 * u2 * Math.cos(ang), by2 = y2 + dd2 * u2 * Math.sin(ang);
        D.line(c, bx1, by1, bx2, by2, INK, 5); c.fillStyle = INK; c.beginPath(); c.moveTo(ox2, y2 + 4); c.lineTo(ox2 - 12, y2 + 28); c.lineTo(ox2 + 12, y2 + 28); c.closePath(); c.fill();
        D.dot(c, bx1, by1 - 12, 5 + 3 * Math.sqrt(m1), MUTED); D.dot(c, bx2, by2 - 12, 5 + 3 * Math.sqrt(m2), MUTED);
        D.label(c, 'balance needs m₁ d₁ = m₂ d₂, so d₂ = ' + fx(d2) + ' m (here d₂ = 1.4 m)', 16, 18, 'left', INK);
        D.label(c, Math.abs(m1 * d1 - m2 * dd2) < 0.05 ? 'balanced' : (m1 * d1 > m2 * dd2 ? 'left side goes down' : 'right side goes down'), 16, 38);
      } else {
        var T = [[0, 0], [3, 0], [0, 2]], cg = [1, 2 / 3], pv = T[Math.round(p.vtx)], u3 = Math.min(w, h) / 6.5, ox3 = w / 2, oy3 = h * 0.18;
        // rotation that puts the CG straight below the pivot
        var dx = cg[0] - pv[0], dy = cg[1] - pv[1], eq = -PI / 2 - Math.atan2(dy, dx), ang3 = eq * (1 - Math.exp(-0.6 * t) * Math.cos(3 * t));
        var rot = function (q) { var x = q[0] - pv[0], y = q[1] - pv[1]; return [ox3 + (x * Math.cos(ang3) - y * Math.sin(ang3)) * u3, oy3 - (x * Math.sin(ang3) + y * Math.cos(ang3)) * u3]; };
        c.beginPath(); T.forEach(function (q, i) { var r = rot(q); if (i) c.lineTo(r[0], r[1]); else c.moveTo(r[0], r[1]); }); c.closePath(); c.fillStyle = 'rgba(20,20,20,0.10)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.75; c.stroke();
        D.line(c, ox3, oy3, ox3, h - 10, MUTED, 1, [4, 4]);
        var rc = rot(cg); D.dot(c, rc[0], rc[1], 5, INK); D.dot(c, ox3, oy3, 4, INK);
        D.label(c, 'hung from a vertex, the body turns until its centre of gravity (dot) is below the pivot', 16, 18, 'left', INK);
        D.label(c, 'try each vertex: the plumb line (dashed) always passes through the same point', 16, 38);
      }
    }
  });
})();
