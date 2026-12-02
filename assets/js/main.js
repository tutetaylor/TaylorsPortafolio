/* =========================================================
   MAIN — idioma, intro, navegación, secciones dinámicas
   ========================================================= */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var C = window.CONTENT, LANG = "en";
  var rerender = [];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function s(key) { var d = window.I18N[LANG]; return d[key] != null ? d[key] : window.I18N.en[key] || key; }
  function tx(o) { return o == null ? "" : typeof o === "string" ? o : (o[LANG] || o.en); }
  function loc() { return LANG === "en" ? "en-US" : "es-AR"; }
  function esc(str) { return String(str).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- idioma ---------- */
  function applyLang(l) {
    LANG = l === "es" ? "es" : "en"; root.lang = LANG;
    document.querySelectorAll("[data-i18n]").forEach(function (e) { e.textContent = s(e.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (e) {
      e.dataset.i18nAttr.split(";").forEach(function (pair) { var p = pair.split(":"); e.setAttribute(p[0], s(p[1])); });
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === LANG); });
    document.querySelectorAll("[data-cv]").forEach(function (a) { a.href = C.links.cv[LANG]; });
    document.title = s("meta.title");
    var md = document.querySelector('meta[name="description"]'); if (md) md.content = s("meta.desc");
    store("mt-lang", LANG);
    var u = new URL(location.href); if (u.searchParams.get("lang")) { u.searchParams.set("lang", LANG); history.replaceState(null, "", u); }
    rerender.forEach(function (f) { f(); });
  }
  document.querySelectorAll("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { applyLang(b.dataset.lang); }); });

  /* ---------- reloj ---------- */
  function clock() { var t = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" }); document.querySelectorAll(".clock").forEach(function (c) { c.textContent = t; }); }
  clock(); setInterval(clock, 30000);

  /* ---------- visibilidad (para animar solo lo que se ve) ---------- */
  function onVisible(elm, fnIn, fnOut, once) {
    if (!("IntersectionObserver" in window)) { fnIn(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fnIn(); if (once) io.disconnect(); } else if (fnOut) fnOut(); }); }, { threshold: .25 });
    io.observe(elm);
  }

  /* ---------- 01 intro ---------- */
  var intro = document.getElementById("intro");
  function startIntro(done) {
    var seen = false; try { seen = sessionStorage.getItem("mt-intro") === "1"; } catch (e) {}
    if (RM || seen) { done(); return; }
    intro.hidden = false;
    var bar = document.getElementById("introBar"), stream = document.getElementById("introStream");
    var lines = ["03 profile", "04 capabilities", "05 projects", "06 learning", "07 contact"], k = 0, p = 0, finished = false;
    function finish() { if (finished) return; finished = true; try { sessionStorage.setItem("mt-intro", "1"); } catch (e) {} intro.classList.add("out"); setTimeout(function () { intro.hidden = true; }, 700); done(); }
    var iv = setInterval(function () { p = Math.min(1, p + .09); bar.style.transform = "scaleX(" + p + ")"; if (k < lines.length && p > (k + 1) * .17) { stream.innerHTML = lines.slice(Math.max(0, k - 2), k + 1).join("<br>"); k++; } if (p >= 1) { clearInterval(iv); setTimeout(finish, 180); } }, 90);
    document.getElementById("introSkip").addEventListener("click", function () { clearInterval(iv); finish(); });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { clearInterval(iv); finish(); document.removeEventListener("keydown", esc); } });
  }

  /* ---------- nav ---------- */
  var menuBtn = document.getElementById("menuBtn");
  function setMenu(o) { body.classList.toggle("menu-open", o); menuBtn.setAttribute("aria-expanded", o); menuBtn.setAttribute("aria-label", s(o ? "nav.close" : "nav.menu")); }
  menuBtn.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
  document.querySelectorAll("#links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  var navMap = {}; document.querySelectorAll("#links a").forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
  var secIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) Object.keys(navMap).forEach(function (k) { navMap[k].classList.toggle("on", k === e.target.id); if (k === e.target.id) navMap[k].setAttribute("aria-current", "true"); else navMap[k].removeAttribute("aria-current"); }); }); }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(function (sec) { secIO.observe(sec); });

  /* reveals */
  var rvIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".rv").forEach(function (e) { rvIO.observe(e); });

  /* ---------- 02 hero + orb ---------- */
  var orb = null, orbCanvas = document.getElementById("orb"), hero = document.getElementById("top");
  function initOrb() {
    if (!window.DataOrb || !orbCanvas.getContext) return;
    orb = window.DataOrb(orbCanvas, {
      reducedMotion: RM, pointerHost: hero,
      layout: function (W, H) { return W < 760 ? { x: W * .62, y: H * .36, r: Math.min(W * .42, 230) } : { x: W * .67, y: H * .43, r: Math.min(H * .33, W * .24, 400) }; }
    });
    var names = ["orb.s0", "orb.s1", "orb.s2"], lbl = document.getElementById("orbState");
    function upd() { lbl.textContent = s(names[orb.state]); }
    orb.onChange(upd); rerender.push(upd); upd();
    orbCanvas.addEventListener("click", function () { orb.next(); });
    orbCanvas.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); orb.next(); } });
  }

  /* scroll: progreso, parallax */
  var prog = document.getElementById("progress"), pars = [], ticking = false;
  function onScroll() {
    var y = window.scrollY, hgt = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = "scaleX(" + (hgt > 0 ? y / hgt : 0) + ")";
    if (orb) orb.setScroll(y / innerHeight);
    if (!RM) pars.forEach(function (img) { var r = img.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; img.style.transform = "translateY(" + (-4.5 - p * 4.5).toFixed(2) + "%)"; });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- 04 capacidades ---------- */
  var capFilter = "all", capSel = null;
  var STATUS = ["current", "learning", "goal", "confirm"];
  function renderFilters() {
    var f = document.getElementById("capFilters"); f.innerHTML = "";
    f.setAttribute("role", "group"); f.setAttribute("aria-label", s("cap.status"));
    ["all"].concat(STATUS).forEach(function (st) {
      var count = st === "all" ? C.capabilities.length : C.capabilities.filter(function (c) { return c.status === st; }).length;
      if (!count) return;
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", capFilter === st);
      b.innerHTML = (st === "all" ? "" : '<span class="key ' + st + '"></span>') + esc(s("cap." + st)) + ' <span style="opacity:.6">' + count + "</span>";
      b.onclick = function () { capFilter = st; renderFilters(); applyFilter(); };
      f.appendChild(b);
    });
  }
  function applyFilter() {
    var map = document.querySelector("#capMap svg"); if (!map) return;
    map.parentNode.classList.toggle("filtered", capFilter !== "all");
    map.querySelectorAll(".node").forEach(function (n) { n.classList.toggle("off", capFilter !== "all" && n.dataset.st !== capFilter); });
    map.querySelectorAll(".edge.ie").forEach(function (e) { e.classList.toggle("off", capFilter !== "all" && e.dataset.st !== capFilter); });
  }
  function renderDetail() {
    var d = document.getElementById("capDetail");
    if (capSel == null) { d.innerHTML = '<p class="empty">' + esc(s("cap.pick")) + "</p>"; return; }
    var c = C.capabilities[capSel], g = C.capabilityGroups.filter(function (x) { return x.id === c.group; })[0];
    d.innerHTML = "<h3>" + esc(tx(c.name)) + '</h3><dl><div><dt>' + esc(s("cap.status")) + '</dt><dd><span class="key ' + c.status + '"></span> ' + esc(s("cap." + c.status)) + "</dd></div><div><dt>" + esc(s("cap.area")) + "</dt><dd>" + esc(tx(g)) + "</dd></div><div><dt>" + esc(s("cap.evidence")) + "</dt><dd" + (c.status === "confirm" ? ' class="ph"' : "") + ">" + esc(tx(c.ev)) + "</dd></div></dl>";
  }
  function renderCapMap() {
    var box = document.getElementById("capMap"), NS = "http://www.w3.org/2000/svg";
    var narrow = box.clientWidth < 620;
    var groups = C.capabilityGroups, byGroup = {};
    C.capabilities.forEach(function (c, i) { (byGroup[c.group] = byGroup[c.group] || []).push(i); });
    var gap = 27, half = Math.ceil(groups.length / 2);
    function blockH(g) { return Math.max(1, (byGroup[g.id] || []).length) * gap + 46; }
    var colH = [0, 0]; groups.forEach(function (g, i) { colH[i < half ? 0 : 1] += blockH(g); });
    var W = narrow ? 420 : 940, H = narrow ? groups.reduce(function (a, g) { return a + blockH(g) + 10; }, 30) : Math.max(colH[0], colH[1]) + 40, cx = W / 2, cy = H / 2;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("role", "group"); svg.setAttribute("aria-label", s("sec.cap"));
    function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    if (!narrow) { el("circle", { cx: cx, cy: cy, r: 60, class: "halo" }); el("circle", { cx: cx, cy: cy, r: 22, fill: "none", stroke: "rgba(0,217,255,.35)" }); el("circle", { cx: cx, cy: cy, r: 5, fill: "#dde8f5" }); var ct = el("text", { x: cx, y: cy + 42, "text-anchor": "middle", fill: "#dde8f5", "font-family": "Space Grotesk, Inter, sans-serif", "font-size": 13 }); ct.textContent = "Mateo Taylor"; }
    var yCur = [20 + (H - 40 - colH[0]) / 2, 20 + (H - 40 - colH[1]) / 2], yN = 20;
    groups.forEach(function (g, gi) {
      var items = byGroup[g.id] || [], side = narrow ? 1 : (gi < half ? -1 : 1), col = gi < half ? 0 : 1, bh = blockH(g);
      var top = narrow ? yN : yCur[col]; if (narrow) yN += bh + 10; else yCur[col] += bh;
      var hx = narrow ? 30 : cx + side * 150, hy = top + 30 + (items.length - 1) * gap / 2 + 8;
      var ix = narrow ? 150 : cx + side * 260;
      if (!narrow) el("path", { d: "M" + cx + "," + cy + " C" + (cx + side * 70) + "," + cy + " " + (hx - side * 70) + "," + hy + " " + hx + "," + hy, fill: "none", class: "edge" });
      items.forEach(function (ci, k) {
        var c = C.capabilities[ci], ny = top + 38 + k * gap, nx = ix;
        el("path", { d: "M" + hx + "," + hy + " C" + (hx + side * 50) + "," + hy + " " + (nx - side * 50) + "," + ny + " " + nx + "," + ny, fill: "none", class: "edge ie", "data-st": c.status });
        var gN = el("g", { class: "node " + c.status + (capSel === ci ? " sel" : ""), tabindex: 0, role: "button", "data-st": c.status, "aria-label": tx(c.name) + ", " + s("cap." + c.status) });
        el("circle", { cx: nx, cy: ny, r: 11, class: "ring" }, gN);
        el("circle", { cx: nx, cy: ny, r: 4.5, class: "dot" }, gN);
        var t = el("text", { x: nx + side * 14, y: ny + 4, "text-anchor": side < 0 ? "end" : "start" }, gN); t.textContent = tx(c.name);
        function pick() { capSel = ci; svg.querySelectorAll(".node").forEach(function (n) { n.classList.remove("sel"); }); gN.classList.add("sel"); renderDetail(); if (narrow) document.getElementById("capDetail").scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" }); }
        gN.addEventListener("click", pick); gN.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      });
      var hub = el("g", { class: "hub" });
      el("circle", { cx: hx, cy: hy, r: 9 }, hub);
      el("circle", { cx: hx, cy: hy, r: 3, fill: "#176bff" }, hub);
      var ht = el("text", { x: narrow ? hx - 8 : hx, y: narrow ? top + 14 : hy - 18, "text-anchor": narrow ? "start" : "middle" }, hub); ht.textContent = tx(g);
    });
    box.innerHTML = ""; box.appendChild(svg); applyFilter();
  }

  /* ---------- 05 proyectos ---------- */
  function renderProjects() {
    var list = document.getElementById("projList"); list.innerHTML = ""; pars = [];
    C.projects.forEach(function (p, i) {
      var art = document.createElement("article"); art.className = "proj"; art.id = "p-" + p.id;
      var vis = document.createElement("div"); vis.className = "proj-vis";
      var txtEl = document.createElement("div"); txtEl.className = "proj-txt";
      var links = "";
      if (p.demo) links += '<a class="btn sm" href="' + p.demo + '"' + (/^https?:/.test(p.demo) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(p.demoLabel || s("proj.demo")) + "</a>";
      if (p.repo) links += '<a class="btn sm" href="' + p.repo + '" target="_blank" rel="noopener">' + esc(s("proj.repo")) + "</a>";
      else links += '<span class="sim">' + esc(s("proj.private")) + "</span>";
      txtEl.innerHTML = '<span class="proj-idx" aria-hidden="true">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<p class="label">' + esc(tx(p.cat)) + "</p><h3>" + esc(tx(p.name)) + '</h3><p class="desc">' + esc(tx(p.desc)) + "</p>" +
        "<dl><div><dt>" + esc(s("proj.problem")) + "</dt><dd>" + esc(tx(p.problem)) + "</dd></div><div><dt>" + esc(s("proj.approach")) + "</dt><dd>" + esc(tx(p.approach)) + "</dd></div>" +
        "<div><dt>" + esc(s("proj.findings")) + '</dt><dd class="find' + (p.findings.placeholder ? " ph" : "") + '">' + esc(tx(p.findings)) + "</dd></div>" +
        "<div><dt>" + esc(s("proj.tech")) + '</dt><dd><div class="tags">' + p.tech.map(function (t) { return "<span>" + esc(tx(t)) + "</span>"; }).join("") + "</div></dd></div></dl>" +
        (p.simulated ? '<p class="sim" style="margin-top:18px">' + esc(s("proj.sim")) + "</p>" : "") +
        '<div class="links2">' + links + "</div>";
      art.appendChild(vis); art.appendChild(txtEl); list.appendChild(art);
      if (p.viz && window.VIZ[p.viz]) {
        var panel = document.createElement("div"); panel.className = "panel"; vis.appendChild(panel);
        var q = [], seen = false;
        try {
          window.VIZ[p.viz](panel, { lang: LANG, loc: loc(), rm: RM, onVisible: function (fi, fo) { if (seen && !fo) { fi(); return; } q.push([fi, fo]); } });
          onVisible(panel, function () { seen = true; q.forEach(function (f) { f[0](); }); }, function () { q.forEach(function (f) { if (f[1]) f[1](); }); });
        } catch (err) { panel.innerHTML = '<p class="sim">' + esc(s("err.chart")) + "</p>"; if (window.console) console.error(err); }
      } else if (p.cover) {
        vis.innerHTML = '<div class="cover-img"><img src="' + p.cover + '" alt="' + esc(tx(p.name)) + '" loading="lazy" width="1200" height="750"></div>';
        pars.push(vis.querySelector("img"));
      }
    });
    var more = document.getElementById("moreBuilds");
    more.innerHTML = '<p class="label">' + esc(s("proj.more")) + "</p><ul>" + C.moreBuilds.map(function (b) { return "<li>" + (b.url ? '<a class="ul" href="' + b.url + '" target="_blank" rel="noopener"><b>' + esc(b.name) + "</b></a>" : "<b>" + esc(b.name) + "</b>") + "<small>" + esc(tx(b.note)) + "</small></li>"; }).join("") + "</ul>";
  }

  /* ---------- 06 recorrido ---------- */
  var jrSel = null, NOW = 2026.92;
  function renderJourney() {
    var box = document.getElementById("jrScroll"), NS = "http://www.w3.org/2000/svg";
    var W = 1240, x0 = 170, x1 = W - 20, Y0 = 2016, Y1 = 2031, BK = 2024.5, xb = x0 + (x1 - x0) * .26, x = function (v) { return v <= BK ? x0 + (xb - x0) * (v - Y0) / (BK - Y0) : xb + (x1 - xb) * (v - BK) / (Y1 - BK); };
    var lanes = ["edu", "cert", "build", "next"], rowH = 30, top = 44, lanePad = 22;
    // asignar sub-filas por carril sin superponer etiquetas
    var rows = {}, layout = [];
    C.journey.forEach(function (it, i) {
      var st = x(it.start), en = x(it.end == null ? NOW : it.end), lab = tx(it), lw = lab.length * 6.4, flip = Math.max(en, st) + 10 + lw > W - 4, sx = flip ? st - 12 - lw : st, endX = flip ? Math.max(en, st) + 6 : Math.max(en, st) + 10 + lw;
      var lr = rows[it.lane] = rows[it.lane] || []; var r = 0; while (lr[r] != null && lr[r] > sx - 8) r++; lr[r] = endX;
      layout.push({ i: i, it: it, st: st, en: en, r: r, flip: flip });
    });
    var laneY = {}, yy = top; lanes.forEach(function (l) { laneY[l] = yy; yy += Math.max(1, (rows[l] || []).length) * rowH + lanePad; });
    var H = yy + 10;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "jr-svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("role", "group"); svg.setAttribute("aria-label", s("sec.journey"));
    function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    var defs = el("defs", {}), pat = el("pattern", { id: "hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "rgba(23,107,255,.18)", "stroke-width": 2 }, pat);
    el("rect", { x: x(NOW), y: 24, width: x1 - x(NOW), height: H - 24, fill: "url(#hatch)" });
    for (var yr = Y0; yr <= Y1; yr++) { el("line", { x1: x(yr), x2: x(yr), y1: 24, y2: H, stroke: "rgba(221,232,245," + (yr % 5 === 0 ? .12 : .05) + ")" }); if ((yr % 2 === 0 || yr >= 2025) && yr < Y1) { var t = el("text", { x: x(yr) + 4, y: 16, class: "yr" }); t.textContent = yr; } }
    el("line", { x1: x(NOW), x2: x(NOW), y1: 4, y2: H, stroke: "#00d9ff", "stroke-width": 1.5 });
    var nt = el("text", { x: x(NOW) - 6, y: 34, "text-anchor": "end", fill: "#00d9ff" }); nt.textContent = s("jr.now");
    lanes.forEach(function (l) { var t = el("text", { x: 0, y: laneY[l] + 18, class: "lane-l" }); t.textContent = s("jr." + l); el("line", { x1: 0, x2: W, y1: laneY[l] - 8, y2: laneY[l] - 8, stroke: "rgba(221,232,245,.07)" }); });
    layout.forEach(function (o) {
      var it = o.it, y = laneY[it.lane] + o.r * rowH + 14, ongoing = it.end == null, point = !ongoing && it.end - it.start < .05;
      var g = el("g", { class: "item" + (jrSel === o.i ? " sel" : ""), tabindex: 0, role: "button", "aria-label": tx(it) + ", " + tx(it.state) });
      var col = it.placeholder ? "#8491a5" : it.lane === "next" ? "#176bff" : ongoing ? "#00d9ff" : "#176bff";
      if (point) el("circle", { cx: o.st, cy: y, r: 5, fill: it.placeholder ? "none" : col, stroke: col, "stroke-dasharray": it.placeholder ? "2 2" : "", class: "mk" }, g);
      else {
        var gradId = "g" + o.i;
        if (ongoing) { var lg = el("linearGradient", { id: gradId }, defs); el("stop", { offset: 0, "stop-color": col }, lg); el("stop", { offset: 1, "stop-color": col, "stop-opacity": .25 }, lg); }
        el("rect", { x: o.st, y: y - 4, width: Math.max(6, (it.planned ? x(NOW) : o.en) - o.st), height: 8, rx: 4, fill: ongoing ? "url(#" + gradId + ")" : col, class: "mk" }, g);
        if (it.planned) el("rect", { x: x(NOW), y: y - 4, width: o.en - x(NOW), height: 8, rx: 4, fill: "none", stroke: col, "stroke-dasharray": "3 3" }, g);
        if (ongoing) el("circle", { cx: o.en, cy: y, r: 3.5, fill: "#00d9ff" }, g);
      }
      var lt = el("text", o.flip ? { x: o.st - 12, y: y + 4, "text-anchor": "end", class: "it" } : { x: Math.max(o.en, o.st) + 10, y: y + 4, class: "it" }, g); lt.textContent = tx(it);
      if (it.placeholder) lt.setAttribute("fill", "#00d9ff");
      function pick() { jrSel = o.i; svg.querySelectorAll(".item").forEach(function (n) { n.classList.remove("sel"); }); g.classList.add("sel"); renderJrDetail(); }
      g.addEventListener("click", pick); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    box.innerHTML = ""; box.appendChild(svg); renderJrDetail();
    // en pantallas angostas, arrancar mostrando "hoy"
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = (x(NOW) / W) * box.scrollWidth - box.clientWidth * .6;
  }
  function renderJrDetail() {
    var d = document.getElementById("jrDetail");
    if (jrSel == null) { d.innerHTML = '<p class="label">' + esc(s("jr.pick")) + "</p><div></div>"; return; }
    var it = C.journey[jrSel];
    d.innerHTML = '<p class="label">' + esc(s("jr." + it.lane)) + "</p><div><h3" + (it.placeholder ? ' class="ph"' : "") + ">" + esc(tx(it)) + "</h3><p>" + esc(tx(it.state)) + "</p></div>";
  }

  /* ---------- 07 contacto: consulta SQL ---------- */
  var Q = { reason: 0, topic: 0, channel: 0 };
  function renderQuery() {
    var q = document.getElementById("query");
    function v(k, n) { return '<button type="button" class="val" data-k="' + k + '" aria-label="' + esc(s("ct." + k) + ": " + s("q." + k + "." + Q[k])) + '">' + esc(s("q." + k + "." + Q[k])) + "</button>"; }
    q.innerHTML = '<div class="row"><span class="kw">SELECT</span>' + v("reason") + '</div><div class="row"><span class="kw">FROM</span><span>mateo_taylor</span></div><div class="row"><span class="kw">WHERE</span><span class="op">topic =</span>' + v("topic") + '</div><div class="row"><span class="kw">VIA</span>' + v("channel") + '<span class="op">;</span></div>';
    q.querySelectorAll(".val").forEach(function (b) { b.addEventListener("click", function () { var k = b.dataset.k; Q[k] = (Q[k] + 1) % (k === "channel" ? 2 : 3); renderQuery(); var nb = document.querySelector('.val[data-k="' + k + '"]'); if (nb) nb.focus(); }); });
  }
  document.getElementById("qRun").addEventListener("click", function () {
    var out = document.getElementById("qOut"), reason = s("q.reason." + Q.reason), topic = s("q.topic." + Q.topic);
    var subj = s("mail.subject").replace("{reason}", reason).replace("{topic}", topic), bodyT = s("mail.body").replace("{reason}", reason).replace("{topic}", topic);
    out.className = "out ok"; out.textContent = Q.channel === 0 ? s("ct.result") : s("ct.resultLi");
    setTimeout(function () {
      if (Q.channel === 0) location.href = "mailto:" + C.links.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(bodyT);
      else window.open(C.links.linkedin, "_blank", "noopener");
    }, RM ? 0 : 500);
  });
  document.getElementById("copyMail").addEventListener("click", function () {
    var lbl = document.getElementById("copyLbl");
    function done(msg) { lbl.textContent = msg; setTimeout(function () { lbl.textContent = C.links.email; }, 2200); }
    if (navigator.clipboard) navigator.clipboard.writeText(C.links.email).then(function () { done(s("ct.copied")); }, function () { done(s("ct.copyFail")); });
    else done(s("ct.copyFail"));
  });

  /* ---------- cursor + botones magnéticos (solo desktop) ---------- */
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && !RM) {
    body.classList.add("has-cur");
    var cur = document.getElementById("cur"), cx = 0, cy = 0, tx0 = 0, ty0 = 0;
    window.addEventListener("mousemove", function (e) { tx0 = e.clientX; ty0 = e.clientY; cur.classList.add("on"); }, { passive: true });
    document.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    (function loop() { cx += (tx0 - cx) * .25; cy += (ty0 - cy) * .25; cur.style.transform = "translate(" + cx + "px," + cy + "px)"; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", function (e) { cur.classList.toggle("big", !!e.target.closest("a,button,[role=button],input,#orb")); });
    document.querySelectorAll(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .16) + "px," + ((e.clientY - r.top - r.height / 2) * .24) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- re-render al cambiar el ancho ---------- */
  var lastW = window.innerWidth, rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; renderCapMap(); renderProjects(); } }, 200); });

  /* ---------- init ---------- */
  rerender.push(renderFilters, renderCapMap, renderDetail, renderProjects, renderJourney, renderQuery);
  var qp = new URLSearchParams(location.search).get("lang");
  applyLang(qp === "en" || qp === "es" ? qp : (store("mt-lang") || "en"));
  if (window.DataField) window.DataField(document.getElementById("finale"), RM);
  startIntro(function () {
    requestAnimationFrame(function () { hero.classList.add("live"); });
    initOrb(); onScroll();
  });
})();
