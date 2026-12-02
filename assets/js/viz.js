/* =========================================================
   VISUALIZACIONES INTERACTIVAS (SVG propio, sin librerías)
   Cada función recibe (contenedor, ayuda) y dibuja un gráfico
   explorable con los datos de window.DATASETS.
   ========================================================= */
(function () {
  "use strict";
  var C = { ice: "#dde8f5", cyan: "#00d9ff", blue: "#176bff", muted: "#8491a5", line: "rgba(221,232,245,.1)" };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, attrs) { var t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent); t.textContent = s; return t; }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function segButtons(opts, active, onPick, label) {
    var w = h("div", "seg"); w.setAttribute("role", "group"); w.setAttribute("aria-label", label);
    opts.forEach(function (o, i) { var b = h("button"); b.type = "button"; b.textContent = o; b.setAttribute("aria-pressed", i === active); b.onclick = function () { [].forEach.call(w.children, function (x, j) { x.setAttribute("aria-pressed", j === i) }); onPick(i); }; w.appendChild(b); });
    return w;
  }
  function readout(items) { var r = h("div", "readout"); items.forEach(function (it) { var d = h("div"); d.innerHTML = "<small>" + it[0] + "</small><b" + (it[2] ? ' class="good"' : "") + ">" + it[1] + "</b>"; r.appendChild(d); }); return r; }

  var V = {};

  /* ---------- Fraude: costo según el umbral de alerta ---------- */
  V.fraud = function (box, H) {
    var D = window.DATASETS.fraud, L = H.lang, n = D.t.length, best = 0;
    for (var i = 1; i < n; i++) if (D.cost[i] < D.cost[best]) best = i;
    var idx = best;
    var head = h("div", "panel-head"); head.appendChild(h("span", "label", L === "en" ? "Validation curve: total cost by alert threshold" : "Curva de validación: costo total según el umbral de alerta"));
    box.appendChild(head);
    var W = Math.max(300, box.clientWidth - 2), Ht = Math.round(Math.min(320, W * .55)), m = { l: 54, r: 12, t: 12, b: 30 };
    var svg = el("svg", { class: "chart", viewBox: "0 0 " + W + " " + Ht, role: "img", "aria-label": L === "en" ? "Line chart of total cost by alert threshold" : "Gráfico de líneas del costo total según el umbral" }, box);
    var maxC = Math.ceil(Math.max.apply(null, D.cost) / 10000) * 10000, x = function (v) { return m.l + (W - m.l - m.r) * Math.sqrt(v) }, y = function (v) { return m.t + (Ht - m.t - m.b) * (1 - v / maxC) };
    [0, 10000, 20000, 30000, 40000, 50000].filter(function (g) { return g <= maxC; }).forEach(function (g) { el("line", { x1: m.l, x2: W - m.r, y1: y(g), y2: y(g), class: "grid" }, svg); txt(svg, m.l - 8, y(g) + 4, "$" + (g / 1000) + "k", { "text-anchor": "end" }); });
    [0, .02, .1, .25, .5, 1].forEach(function (g) { txt(svg, x(g), Ht - 8, String(g), { "text-anchor": "middle" }); });
    var ry = y(D.rule.costo_total);
    el("line", { x1: m.l, x2: W - m.r, y1: ry, y2: ry, stroke: C.muted, "stroke-dasharray": "4 5" }, svg);
    txt(svg, W - m.r, ry - 8, (L === "en" ? "Current rule" : "Regla actual") + " $" + Math.round(D.rule.costo_total).toLocaleString(H.loc), { "text-anchor": "end", fill: C.muted });
    var d = "M" + D.t.map(function (t, i) { return x(t).toFixed(1) + "," + y(Math.min(D.cost[i], maxC)).toFixed(1) }).join("L");
    var area = el("path", { d: d + "L" + x(D.t[n - 1]) + "," + y(0) + "L" + x(D.t[0]) + "," + y(0) + "Z", fill: "url(#fg)", opacity: .5 }, svg);
    var defs = el("defs", {}, svg), lg = el("linearGradient", { id: "fg", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": C.blue, "stop-opacity": .35 }, lg); el("stop", { offset: 1, "stop-color": C.blue, "stop-opacity": 0 }, lg);
    var path = el("path", { d: d, fill: "none", stroke: C.cyan, "stroke-width": 2 }, svg);
    var len = path.getTotalLength ? path.getTotalLength() : 0;
    if (len && !H.rm) { path.style.strokeDasharray = len; path.style.strokeDashoffset = len; path.getBoundingClientRect(); path.style.transition = "stroke-dashoffset 1.6s cubic-bezier(.2,.7,.1,1)"; H.onVisible(function () { path.style.strokeDashoffset = 0; }); }
    var vline = el("line", { y1: m.t, y2: Ht - m.b, stroke: C.ice, "stroke-opacity": .35 }, svg);
    var dot = el("circle", { r: 5, fill: C.cyan, stroke: "#080b12", "stroke-width": 2 }, svg);
    var range = h("input", "range"); range.type = "range"; range.min = 0; range.max = n - 1; range.value = idx;
    range.setAttribute("aria-label", L === "en" ? "Alert threshold" : "Umbral de alerta");
    box.appendChild(range);
    var ro = h("div"); box.appendChild(ro);
    var note = h("p", "sim", L === "en" ? "Drag the slider. Measured on validation data; the headline result is on the held-out test set." : "Mové el control. Medido sobre datos de validación; el resultado principal es sobre el set de prueba."); note.style.marginTop = "12px"; box.appendChild(note);
    function upd() {
      var i = +range.value, cx = x(D.t[i]), cy = y(Math.min(D.cost[i], maxC));
      vline.setAttribute("x1", cx); vline.setAttribute("x2", cx); dot.setAttribute("cx", cx); dot.setAttribute("cy", cy);
      var diff = (D.cost[i] - D.rule.costo_total) / D.rule.costo_total;
      ro.innerHTML = ""; ro.appendChild(readout([
        [L === "en" ? "Threshold" : "Umbral", D.t[i].toFixed(3)],
        [L === "en" ? "Alerts to review" : "Alertas a revisar", D.alerts[i].toLocaleString(H.loc)],
        [L === "en" ? "Cost vs rule" : "Costo vs regla", (diff > 0 ? "+" : "−") + Math.abs(Math.round(diff * 100)) + "%", diff < 0]
      ]));
      range.setAttribute("aria-valuetext", D.t[i].toFixed(3));
    }
    range.oninput = upd; upd();
  };

  /* ---------- Bicis: una semana, real vs modelo vs baseline ---------- */
  V.bikes = function (box, H) {
    var D = window.DATASETS.bikes, L = H.lang, n = D.real.length, show = { model: true, base: true };
    var head = h("div", "panel-head"); head.appendChild(h("span", "label", L === "en" ? "Hourly trips, test week" : "Viajes por hora, semana de prueba"));
    head.appendChild(segButtons([L === "en" ? "Model + baseline" : "Modelo + baseline", L === "en" ? "Model only" : "Solo modelo"], 0, function (i) { show.base = i === 0; draw(); }, L === "en" ? "Series" : "Series"));
    box.appendChild(head);
    var W = Math.max(300, box.clientWidth - 2), Ht = Math.round(Math.min(300, W * .5)), m = { l: 44, r: 10, t: 10, b: 26 };
    var svg = el("svg", { class: "chart", viewBox: "0 0 " + W + " " + Ht, role: "img", "aria-label": L === "en" ? "Line chart of real trips, model forecast and baseline" : "Gráfico de viajes reales, pronóstico del modelo y baseline" }, box);
    var max = 5500, x = function (i) { return m.l + (W - m.l - m.r) * i / (n - 1) }, y = function (v) { return m.t + (Ht - m.t - m.b) * (1 - v / max) };
    var days = L === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    D.rain.forEach(function (r, i) { if (r > 0) el("rect", { x: x(i) - 1.5, y: m.t, width: Math.max(2, (W - m.l - m.r) / n), height: Ht - m.t - m.b, fill: C.blue, opacity: Math.min(.28, .06 + r / 40) }, svg); });
    [0, 2500, 5000].forEach(function (g) { el("line", { x1: m.l, x2: W - m.r, y1: y(g), y2: y(g), class: "grid" }, svg); txt(svg, m.l - 6, y(g) + 4, g >= 1000 ? (g / 1000) + "k" : g, { "text-anchor": "end" }); });
    days.forEach(function (dd, k) { txt(svg, x(k * 24 + 12), Ht - 6, dd, { "text-anchor": "middle" }); if (k) el("line", { x1: x(k * 24), x2: x(k * 24), y1: m.t, y2: Ht - m.b, class: "grid" }, svg); });
    function line(arr) { return "M" + arr.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1) }).join("L"); }
    var pBase = el("path", { d: line(D.base), fill: "none", stroke: C.muted, "stroke-width": 1.2, "stroke-dasharray": "3 3" }, svg);
    var pReal = el("path", { d: line(D.real), fill: "none", stroke: C.ice, "stroke-width": 1.2, "stroke-opacity": .55 }, svg);
    var pModel = el("path", { d: line(D.pred), fill: "none", stroke: C.cyan, "stroke-width": 1.8 }, svg);
    var cross = el("line", { y1: m.t, y2: Ht - m.b, stroke: C.ice, "stroke-opacity": 0 }, svg);
    var hit = el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: Ht - m.t - m.b, fill: "transparent" }, svg);
    var leg = h("div", "legend", '<span><i style="background:' + C.ice + ';opacity:.6"></i>' + (L === "en" ? "Actual" : "Real") + '</span><span><i style="background:' + C.cyan + '"></i>' + (L === "en" ? "Model" : "Modelo") + '</span><span class="lb"><i style="background:' + C.muted + '"></i>' + (L === "en" ? "Same as last week" : "Igual que la semana pasada") + '</span><span><i class="dot" style="background:' + C.blue + ';opacity:.5"></i>' + (L === "en" ? "Rain" : "Lluvia") + "</span>");
    box.appendChild(leg);
    var ro = h("div"); box.appendChild(ro);
    function show0(i) {
      var lab = D.labels[i], dt = new Date(lab.slice(0, 10) + "T00:00:00"), dname = days[(dt.getDay() + 6) % 7];
      ro.innerHTML = ""; ro.appendChild(readout([[dname + " " + lab.slice(11, 13) + ":00 · " + (L === "en" ? "actual" : "real"), D.real[i].toLocaleString(H.loc)], [L === "en" ? "Model" : "Modelo", D.pred[i].toLocaleString(H.loc), true], [L === "en" ? "Baseline" : "Baseline", D.base[i].toLocaleString(H.loc)]]));
    }
    function move(e) { var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * (W / r.width), i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / (W - m.l - m.r) * (n - 1)))); cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("stroke-opacity", .4); show0(i); }
    hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move);
    function draw() { pBase.style.opacity = show.base ? 1 : 0; leg.querySelector(".lb").style.opacity = show.base ? 1 : .3; }
    show0(9 + 24 * 2); draw();
    var note = h("p", "sim", L === "en" ? "Hover or tap the chart to read any hour." : "Pasá el cursor o tocá el gráfico para leer cualquier hora."); note.style.marginTop = "12px"; box.appendChild(note);
  };

  /* ---------- A/B: conversión por segmento con intervalo de confianza ---------- */
  V.ab = function (box, H) {
    var D = window.DATASETS.ab, L = H.lang;
    var segs = [{ k: "all", n: D.n.A + D.n.B, A: D.all.A, B: D.all.B, d: D.all.diferencia, lo: D.all.ic_bajo, hi: D.all.ic_alto, p: D.all.p_valor }].concat(D.seg.map(function (s) { return { k: s.dispositivo, n: s.n, A: s.A, B: s.B, d: s.diferencia, lo: s.ic_bajo, hi: s.ic_alto, p: s.p_valor }; }));
    var names = { all: L === "en" ? "All" : "Total", mobile: "Mobile", desktop: "Desktop", tablet: "Tablet" };
    var head = h("div", "panel-head"); head.appendChild(h("span", "label", L === "en" ? "Checkout conversion, A vs B" : "Conversión del checkout, A vs B"));
    head.appendChild(segButtons(segs.map(function (s) { return names[s.k] }), 0, function (i) { draw(i); }, L === "en" ? "Segment" : "Segmento"));
    box.appendChild(head);
    var W = Math.max(300, box.clientWidth - 2), Ht = 250, m = { l: 92, r: 24 };
    var svg = el("svg", { class: "chart", viewBox: "0 0 " + W + " " + Ht, role: "img", "aria-label": L === "en" ? "Dot plot of conversion for A and B, and the difference with its confidence interval" : "Gráfico de puntos de conversión de A y B, y la diferencia con su intervalo de confianza" }, box);
    var x1 = function (v) { return m.l + (W - m.l - m.r) * (v - .3) / .5 }; // 30%..80%
    var x2 = function (v) { return m.l + (W - m.l - m.r) * (v + .15) / .3 }; // -15..+15 pp
    txt(svg, 0, 34, L === "en" ? "Conversion" : "Conversión", { class: "t-ice" });
    [.3, .4, .5, .6, .7, .8].forEach(function (g) { el("line", { x1: x1(g), x2: x1(g), y1: 14, y2: 92, class: "grid" }, svg); txt(svg, x1(g), 108, Math.round(g * 100) + "%", { "text-anchor": "middle" }); });
    var conn = el("line", { y1: 54, y2: 54, stroke: C.ice, "stroke-opacity": .3, "stroke-width": 2 }, svg);
    var dA = el("circle", { cy: 54, r: 9, fill: C.muted }, svg), dB = el("circle", { cy: 54, r: 9, fill: C.cyan }, svg);
    var tA = txt(svg, 0, 30, "", { "text-anchor": "middle" }), tB = txt(svg, 0, 30, "", { "text-anchor": "middle", class: "t-ice" });
    txt(svg, 0, 178, L === "en" ? "Difference" : "Diferencia", { class: "t-ice" });
    [-.15, -.1, -.05, 0, .05, .1, .15].forEach(function (g) { el("line", { x1: x2(g), x2: x2(g), y1: 146, y2: 206, class: "grid", "stroke-opacity": g === 0 ? 1 : .5, stroke: g === 0 ? C.ice : undefined }, svg); txt(svg, x2(g), 224, (g > 0 ? "+" : g < 0 ? "−" : "") + Math.abs(Math.round(g * 100)) + " pp", { "text-anchor": "middle" }); });
    var ci = el("line", { y1: 176, y2: 176, stroke: C.cyan, "stroke-width": 3, "stroke-linecap": "round" }, svg);
    var dd = el("rect", { y: 168, width: 4, height: 16, rx: 1, fill: C.ice }, svg);
    var tZero = txt(svg, 0, 160, "", { "text-anchor": "middle" });
    [conn, dA, dB, ci, dd].forEach(function (e) { e.style.transition = H.rm ? "none" : "all .7s cubic-bezier(.2,.7,.1,1)"; });
    var ro = h("div"); box.appendChild(ro);
    box.appendChild(h("div", "legend", '<span><i class="dot" style="background:' + C.muted + ';border-radius:50%"></i>A, ' + (L === "en" ? "current checkout" : "checkout actual") + '</span><span><i class="dot" style="background:' + C.cyan + ';border-radius:50%"></i>B, ' + (L === "en" ? "one page" : "una página") + '</span><span><i style="background:' + C.cyan + ';height:3px"></i>' + (L === "en" ? "95% confidence interval" : "Intervalo de confianza 95%") + "</span>"));
    function pct(v) { return (v * 100).toLocaleString(H.loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%"; }
    function draw(i) {
      var s = segs[i], sig = s.p < .05;
      dA.setAttribute("cx", x1(s.A)); dB.setAttribute("cx", x1(s.B)); conn.setAttribute("x1", x1(s.A)); conn.setAttribute("x2", x1(s.B));
      tA.setAttribute("x", x1(s.A) - (s.B > s.A ? 14 : -14)); tA.setAttribute("text-anchor", s.B > s.A ? "end" : "start"); tA.textContent = "A " + pct(s.A);
      tB.setAttribute("x", x1(s.B) + (s.B > s.A ? 14 : -14)); tB.setAttribute("text-anchor", s.B > s.A ? "start" : "end"); tB.textContent = "B " + pct(s.B);
      tA.setAttribute("y", 58); tB.setAttribute("y", 58);
      ci.setAttribute("x1", x2(Math.max(-.15, s.lo))); ci.setAttribute("x2", x2(Math.min(.15, s.hi))); ci.setAttribute("stroke", sig ? C.cyan : C.muted);
      dd.setAttribute("x", x2(s.d) - 2);
      tZero.setAttribute("x", x2(0)); tZero.textContent = sig ? "" : (L === "en" ? "crosses zero: not significant" : "cruza el cero: no significativo");
      var pTxt = s.p < .001 ? "< 0.001" : s.p.toFixed(2); if (L === "es") pTxt = pTxt.replace(".", ",");
      ro.innerHTML = ""; ro.appendChild(readout([[L === "en" ? "Difference" : "Diferencia", (s.d >= 0 ? "+" : "−") + Math.abs(s.d * 100).toLocaleString(H.loc, { maximumFractionDigits: 1 }) + " pp", sig], ["p", pTxt, sig], [L === "en" ? "Sessions" : "Sesiones", s.n.toLocaleString(H.loc)]]));
    }
    draw(0);
  };

  /* ---------- Cohortes: métricas por canal ---------- */
  V.cohort = function (box, H) {
    var D = window.DATASETS.cohort, L = H.lang;
    var metrics = [
      { k: "ratio", n: "LTV/CAC", f: function (v) { return v.toLocaleString(H.loc, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + "x" }, ref: 3 },
      { k: "rep", n: L === "en" ? "Repeat purchase" : "Recompra", f: function (v) { return Math.round(v * 100) + "%" } },
      { k: "ltv", n: L === "en" ? "12-month value" : "Valor a 12 meses", f: function (v) { return "$" + Math.round(v) } },
      { k: "cac", n: "CAC", f: function (v) { return "$" + v.toLocaleString(H.loc, { maximumFractionDigits: 1 }) } }
    ];
    var head = h("div", "panel-head"); head.appendChild(h("span", "label", L === "en" ? "By acquisition channel" : "Por canal de adquisición"));
    head.appendChild(segButtons(metrics.map(function (m) { return m.n }), 0, function (i) { draw(i); }, L === "en" ? "Metric" : "Métrica"));
    box.appendChild(head);
    var W = Math.max(300, box.clientWidth - 2), rowH = 44, Ht = D.length * rowH + 34, lw = W < 460 ? 92 : 120;
    var svg = el("svg", { class: "chart", viewBox: "0 0 " + W + " " + Ht, role: "img" }, box);
    var rows = D.map(function (r, i) {
      var g = el("g", {}, svg), yy = i * rowH + 8;
      var nm = r.c === "Orgánico" && L === "en" ? "Organic" : r.c === "Referidos" && L === "en" ? "Referrals" : r.c;
      txt(g, 0, yy + 18, nm, { class: r.c === "Paid Social" ? "t-big" : "t-ice" });
      el("rect", { x: lw, y: yy + 5, width: W - lw - 70, height: 18, rx: 2, fill: "rgba(221,232,245,.04)" }, g);
      var bar = el("rect", { x: lw, y: yy + 5, width: 0, height: 18, rx: 2, fill: r.c === "Paid Social" ? C.cyan : C.blue }, g);
      bar.style.transition = H.rm ? "none" : "width .9s cubic-bezier(.2,.7,.1,1)";
      var v = txt(g, 0, yy + 19, "", { class: "t-ice" });
      return { r: r, bar: bar, v: v };
    });
    var ref = el("line", { y1: 0, y2: Ht - 26, stroke: C.ice, "stroke-dasharray": "3 4", "stroke-opacity": .6 }, svg);
    var refT = txt(svg, 0, Ht - 8, "", { class: "t-ice" });
    var note = h("p", "sim", ""); note.style.marginTop = "10px"; box.appendChild(note);
    function draw(mi) {
      var M = metrics[mi], vals = D.map(function (r) { return r[M.k] }).filter(function (v) { return v != null }), max = Math.max.apply(null, vals) * 1.05;
      var X = function (v) { return (W - lw - 70) * v / max };
      rows.forEach(function (o) { var v = o.r[M.k]; o.bar.setAttribute("width", v == null ? 0 : X(v)); o.v.setAttribute("x", lw + (v == null ? 0 : X(v)) + 8); o.v.textContent = v == null ? (L === "en" ? "no paid spend" : "sin inversión paga") : M.f(v); o.v.setAttribute("class", v == null ? "" : "t-ice"); });
      if (M.ref) { var rx = lw + X(M.ref); ref.setAttribute("x1", rx); ref.setAttribute("x2", rx); ref.style.opacity = 1; refT.setAttribute("x", rx + 6); refT.textContent = L === "en" ? "3x healthy minimum" : "mínimo sano 3x"; }
      else { ref.style.opacity = 0; refT.textContent = ""; }
      note.textContent = M.k === "ratio" ? (L === "en" ? "Paid Social is the fastest-growing channel and sits right at the limit." : "Paid Social es el canal que más crece y queda justo en el límite.") : M.k === "rep" ? (L === "en" ? "Paid Social customers buy again the least within 180 days." : "Los clientes de Paid Social son los que menos recompran en 180 días.") : "";
    }
    H.onVisible(function () { draw(0); });
  };

  /* ---------- Nova: pipeline animado ---------- */
  V.nova = function (box, H) {
    var L = H.lang, st = L === "en"
      ? [["listens", "Vosk offline, waits for “Nova”"], ["transcribes", "voice to text, on the same PC"], ["understands", "free-tier AI picks the action"], ["quota", "local counter, never exceeds the limit"], ["replies", "synthesized voice + Android action"]]
      : [["escucha", "Vosk offline, espera “Nova”"], ["transcribe", "voz a texto, en la misma PC"], ["entiende", "IA de capa gratuita decide la acción"], ["cuota", "contador local, nunca pasa el límite"], ["responde", "voz sintetizada + acción en Android"]];
    var t = h("div", "term");
    t.innerHTML = '<p class="cmd">$ <b>python nova.py --wake "Nova"</b></p><ol class="stages">' + st.map(function (s, i) { return "<li><span>" + (i + 1) + "</span><b>" + s[0] + "</b><span>" + s[1] + "</span></li>" }).join("") + "</ol>";
    box.appendChild(t);
    var lis = t.querySelectorAll("li"), i = 0, timer = null;
    function step() { lis.forEach(function (li, k) { li.classList.toggle("on", k === i) }); i = (i + 1) % lis.length; }
    step();
    if (!H.rm) H.onVisible(function () { if (!timer) timer = setInterval(step, 1300); }, function () { clearInterval(timer); timer = null; });
  };

  window.VIZ = V;
})();
