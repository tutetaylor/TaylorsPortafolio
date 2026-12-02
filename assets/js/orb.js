/* =========================================================
   DATA ORB — esfera de partículas propia (canvas 2D, sin librerías)
   Estados: 0 conocimiento (esfera conectada), 1 datos crudos
   (nube dispersa), 2 órbitas (anillos alrededor de un núcleo).
   ========================================================= */
(function () {
  "use strict";
  var TAU = Math.PI * 2;

  function makeSprite(r, rgb) {
    var c = document.createElement("canvas"); c.width = c.height = r * 2;
    var g = c.getContext("2d"), gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, "rgba(" + rgb + ",1)"); gr.addColorStop(.25, "rgba(" + rgb + ",.55)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); return c;
  }

  function Orb(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var RM = !!opts.reducedMotion;
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var lowPower = (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 760;
    var N = lowPower ? 700 : 1400;
    var K = 2; // vecinos por partícula
    var P = new Float32Array(N * 3), B = new Float32Array(N * 3), R = new Float32Array(N * 3), O = new Float32Array(N * 3);
    var phase = new Float32Array(N), speed = new Float32Array(N), lag = new Float32Array(N), hot = new Uint8Array(N);
    var links = [];
    var state = 0, linkA = 0, t0 = performance.now();
    var W = 0, H = 0, CX = 0, CY = 0, RAD = 1;
    var ay = .4, ax = -.25, tAx = -.25, tAy = 0, mx = -1e4, my = -1e4, visible = true, scrollF = 0;
    var listeners = [];
    var glowC = makeSprite(14, "0,217,255"), glowB = makeSprite(14, "23,107,255");

    // base: esfera fibonacci con una capa interior leve
    for (var i = 0; i < N; i++) {
      var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), th = i * 2.399963229728653;
      var shell = i % 9 === 0 ? .78 + Math.random() * .12 : 1;
      B[i * 3] = Math.cos(th) * r * shell; B[i * 3 + 1] = y * shell; B[i * 3 + 2] = Math.sin(th) * r * shell;
      // crudo: nube gaussiana alargada, como una tabla sin ordenar
      var g1 = gauss(), g2 = gauss(), g3 = gauss();
      R[i * 3] = g1 * 1.15 + (Math.random() - .5) * .6; R[i * 3 + 1] = g2 * .55; R[i * 3 + 2] = g3 * .9;
      // órbitas: 4 anillos inclinados + núcleo
      var ring = i % 5;
      if (ring === 4) { var a = Math.random() * TAU, b = Math.acos(2 * Math.random() - 1), rr = .32 * Math.cbrt(Math.random());
        O[i * 3] = Math.sin(b) * Math.cos(a) * rr; O[i * 3 + 1] = Math.cos(b) * rr; O[i * 3 + 2] = Math.sin(b) * Math.sin(a) * rr; }
      else { var ang = (Math.floor(i / 5) / (N / 5)) * TAU + ring * .7 + (Math.random() - .5) * .02, rad = [.62, .82, 1.02, 1.2][ring] + (Math.random() - .5) * .03, tilt = [.3, -.55, .9, -.15][ring], spin = [0, 1.1, 2.2, 3.1][ring];
        var x0 = Math.cos(ang) * rad, z0 = Math.sin(ang) * rad, y0 = 0;
        var y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
        O[i * 3] = x0 * Math.cos(spin) - z1 * Math.sin(spin); O[i * 3 + 1] = y1; O[i * 3 + 2] = x0 * Math.sin(spin) + z1 * Math.cos(spin); }
      phase[i] = Math.random() * TAU; speed[i] = .4 + Math.random() * .9; lag[i] = .03 + Math.random() * .05;
      hot[i] = Math.random() < .045 ? 1 : 0;
      // arranque: datos crudos lejanos, para que el orbe "se arme" al cargar
      P[i * 3] = R[i * 3] * 2.4; P[i * 3 + 1] = R[i * 3 + 1] * 2.4 + 1.2; P[i * 3 + 2] = R[i * 3 + 2] * 2.4;
    }
    if (RM) for (i = 0; i < N * 3; i++) P[i] = B[i];
    // vecinos cercanos en la esfera (una sola vez)
    (function () {
      var step = lowPower ? 1 : 1;
      for (var i = 0; i < N; i += step) {
        var best = [], bx = B[i * 3], by = B[i * 3 + 1], bz = B[i * 3 + 2];
        for (var j = i + 1; j < N; j++) {
          var dx = B[j * 3] - bx, dy = B[j * 3 + 1] - by, dz = B[j * 3 + 2] - bz, d = dx * dx + dy * dy + dz * dz;
          if (d < .02) { best.push([d, j]); }
        }
        best.sort(function (a, b) { return a[0] - b[0] });
        for (var k = 0; k < Math.min(K, best.length); k++) links.push(i, best[k][1]);
      }
    })();
    var SX = new Float32Array(N), SY = new Float32Array(N), SZ = new Float32Array(N);

    function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
    function target() { return state === 0 ? B : state === 1 ? R : O; }

    function resize() {
      var r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (opts.layout) { var L = opts.layout(W, H); CX = L.x; CY = L.y; RAD = L.r; }
      else { CX = W / 2; CY = H / 2; RAD = Math.min(W, H) * .36; }
      if (RM) draw(performance.now());
    }

    function draw(now) {
      var t = (now - t0) / 1000, T = target();
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax), fov = 3.4;
      var lift = scrollF * RAD * .5, scale = RAD * (1 + scrollF * .25);
      var wob = RM ? 0 : (state === 1 ? .05 : .018);
      ctx.clearRect(0, 0, W, H);
      // halo atmosférico
      var hg = ctx.createRadialGradient(CX, CY - lift, RAD * .1, CX, CY - lift, RAD * 1.55);
      hg.addColorStop(0, "rgba(23,107,255,.16)"); hg.addColorStop(.55, "rgba(11,45,103,.12)"); hg.addColorStop(1, "rgba(8,11,18,0)");
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);

      for (var i = 0; i < N; i++) {
        var k = i * 3;
        if (!RM) { var e = lag[i]; P[k] += (T[k] - P[k]) * e; P[k + 1] += (T[k + 1] - P[k + 1]) * e; P[k + 2] += (T[k + 2] - P[k + 2]) * e; }
        var w = 1 + Math.sin(t * speed[i] + phase[i]) * wob;
        var x = P[k] * w, y = P[k + 1] * w, z = P[k + 2] * w;
        if (state === 2 && !RM) { var oa = t * .12 * (1 + (i % 5) * .15), co = Math.cos(oa), so = Math.sin(oa), x2 = x * co - z * so; z = x * so + z * co; x = x2; }
        var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        var s = fov / (fov + z2), px = CX + x1 * s * scale, py = CY - lift + y1 * s * scale;
        var dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy;
        if (d2 < 12000) { var d = Math.sqrt(d2) || 1, f = (1 - d / 110) * 26; px += dx / d * f; py += dy / d * f; }
        SX[i] = px; SY[i] = py; SZ[i] = z2;
      }
      // conexiones (sólo en estado esfera, se desvanecen al cambiar)
      linkA += ((state === 0 ? 1 : 0) - linkA) * (RM ? 1 : .05);
      ctx.globalCompositeOperation = "lighter";
      if (linkA > .02) {
        var maxL = RAD * .2, maxL2 = maxL * maxL;
        for (var pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          for (var l = 0; l < links.length; l += 2) {
            var a = links[l], b = links[l + 1], front = (SZ[a] + SZ[b]) < 0;
            if (front !== (pass === 1)) continue;
            var ddx = SX[a] - SX[b], ddy = SY[a] - SY[b];
            if (ddx * ddx + ddy * ddy > maxL2) continue;
            ctx.moveTo(SX[a], SY[a]); ctx.lineTo(SX[b], SY[b]);
          }
          ctx.strokeStyle = pass ? "rgba(0,217,255," + (.22 * linkA).toFixed(3) + ")" : "rgba(23,107,255," + (.12 * linkA).toFixed(3) + ")";
          ctx.lineWidth = .6; ctx.stroke();
        }
      }
      // partículas
      for (i = 0; i < N; i++) {
        var zz = SZ[i], depth = Math.max(0, Math.min(1, (1 - zz) / 2)), al = (.22 + depth * .78) * (1 - scrollF * .6), sz = (lowPower ? 1.5 : 1.7) * (fov / (fov + zz));
        if (depth > .55) ctx.fillStyle = "rgba(" + (Math.round(120 - depth * 120)) + "," + Math.round(170 + depth * 47) + ",255," + al.toFixed(3) + ")";
        else ctx.fillStyle = "rgba(23,107,255," + (al * .9).toFixed(3) + ")";
        ctx.fillRect(SX[i] - sz / 2, SY[i] - sz / 2, sz, sz);
        if (hot[i] && depth > .45) { var gs = 10 + depth * 10; ctx.globalAlpha = al * .75; ctx.drawImage(depth > .7 ? glowC : glowB, SX[i] - gs / 2, SY[i] - gs / 2, gs, gs); ctx.globalAlpha = 1; }
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function loop(now) {
      if (visible && !document.hidden) {
        ay += .0018 + tAy * .012; ax += (tAx - ax) * .05;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    }
    var raf;
    resize();
    window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(canvas);
    if (RM) draw(performance.now()); else raf = requestAnimationFrame(loop);

    var host = opts.pointerHost || canvas;
    host.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      tAy = (mx / W - .5); tAx = -.25 + (my / H - .5) * .55;
      if (RM) draw(performance.now());
    }, { passive: true });
    host.addEventListener("pointerleave", function () { mx = my = -1e4; tAy = 0; tAx = -.25; if (RM) draw(performance.now()); });

    return {
      setState: function (s) { state = s; for (var i = 0; i < N; i++) lag[i] = .025 + Math.random() * .045; if (RM) { var T = target(); for (i = 0; i < N * 3; i++) P[i] = T[i]; draw(performance.now()); } listeners.forEach(function (f) { f(state) }); },
      next: function () { this.setState((state + 1) % 3); },
      get state() { return state; },
      onChange: function (f) { listeners.push(f); },
      setScroll: function (f) { scrollF = Math.max(0, Math.min(1, f)); if (RM) draw(performance.now()); }
    };
  }

  /* Campo final del contacto: una superficie de datos que ondula */
  function Field(canvas, reducedMotion) {
    var ctx = canvas.getContext("2d"), DPR = Math.min(window.devicePixelRatio || 1, 2), W, H, vis = false, t0 = performance.now();
    function size() { var r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); frame(performance.now()); }
    function frame(now) {
      var t = reducedMotion ? 0 : (now - t0) / 1000; ctx.clearRect(0, 0, W, H);
      var cols = Math.round(W / 14), rows = 22;
      for (var r = 0; r < rows; r++) {
        var depth = r / (rows - 1), yBase = H * (.18 + depth * .86), amp = 10 + depth * 26, sp = 2 + depth * 3.2;
        ctx.fillStyle = "rgba(" + (depth > .6 ? "0,217,255" : "23,107,255") + "," + (.15 + depth * .55).toFixed(2) + ")";
        for (var c = 0; c < cols; c++) {
          var x = (c / (cols - 1)) * W, y = yBase + Math.sin(c * .18 + t * .9 + r * .5) * amp * .5 + Math.cos(c * .07 - t * .6) * amp * .5;
          ctx.fillRect(x, y, 1 + depth * 1.2, 1 + depth * 1.2);
        }
      }
    }
    function loop(now) { if (vis && !document.hidden) frame(now); requestAnimationFrame(loop); }
    size(); window.addEventListener("resize", size);
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(canvas);
    if (!reducedMotion) requestAnimationFrame(loop);
  }

  window.DataOrb = Orb;
  window.DataField = Field;
})();
