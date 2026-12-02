/* نبض · الموقع التفاعلي (نسخة المدينة)
   - اللغة، شريط التقدّم، ظهور الأقسام عند النزول، العدّادات.
   - مشهد الواجهة: رادار أمام باب، موجات تعبر، وخلف الباب ثلاثة أشخاص يتنفّسون (رسم توضيحي بأرقام غرفة حقيقية).
   - العرض الحي: خرائط رادار حقيقية لتسع غرف خلف باب، من assets/data.js. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;
  var D = window.NABD_DATA || null;
  var DEG = Math.PI / 180;
  function isEn() { return doc.classList.contains("en"); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function bi(ar, en) { return '<span class="ar">' + ar + '</span><span class="en">' + en + '</span>'; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }

  /* ---------- اللغة ---------- */
  function setLang(l) {
    doc.classList.toggle("en", l === "en");
    doc.lang = l; doc.dir = l === "en" ? "ltr" : "rtl";
    try { localStorage.setItem("nabd-lang", l); } catch (e) {}
    try { var u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(null, "", u); } } catch (e) {}
    document.dispatchEvent(new CustomEvent("nabd:lang"));
  }
  var langBtn = $("#lang");
  if (langBtn) langBtn.addEventListener("click", function () { setLang(isEn() ? "ar" : "en"); });

  /* ---------- الشريط العلوي وشريط التقدّم ---------- */
  var topBar = $("#top"), prog = $("#prog"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0, h = doc.scrollHeight - innerHeight;
      if (topBar) topBar.classList.toggle("sh", y > 10);
      if (prog) prog.style.transform = "scaleX(" + (h > 0 ? clamp(y / h, 0, 1) : 0).toFixed(4) + ")";
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var navLinks = $$(".nav a[data-sec]");
  if (hasIO && navLinks.length) {
    var navMap = {};
    navLinks.forEach(function (a) { navMap[a.getAttribute("data-sec")] = a; });
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = navMap[e.target.id]; if (!a || !e.isIntersecting) return;
        navLinks.forEach(function (x) { x.classList.remove("cur"); }); a.classList.add("cur");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) nio.observe(s); });
  }

  /* ---------- ظهور الأقسام ---------- */
  var rvs = $$(".rv");
  if (!hasIO || reduce) rvs.forEach(function (el) { el.classList.add("in"); });
  else {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    rvs.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- العدّادات ---------- */
  function fmt(v, dec) { return v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function countUp(el) {
    var to = +el.getAttribute("data-to"), dec = +(el.getAttribute("data-dec") || 0), t0 = performance.now(), dur = 1700;
    (function f(now) {
      var k = clamp((now - t0) / dur, 0, 1);
      el.textContent = fmt(to * easeOut(k), dec);
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  if (hasIO && !reduce) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; cio.unobserve(e.target); countUp(e.target); });
    }, { threshold: 0.5 });
    $$("[data-to]").forEach(function (el) { el.textContent = fmt(0, +(el.getAttribute("data-dec") || 0)); cio.observe(el); });
  }

  /* ---------- رسوم صغيرة في بطاقات النتائج ---------- */
  var d9 = $("#doors9");
  if (d9) for (var i9 = 0; i9 < 9; i9++) { var s9 = document.createElement("span"); s9.style.setProperty("--i", i9); d9.appendChild(s9); }
  var d22 = $("#dots22");
  if (d22) for (var i22 = 0; i22 < 22; i22++) { var s22 = document.createElement("span"); s22.style.setProperty("--i", i22); if (i22 < 16) s22.className = "on"; d22.appendChild(s22); }
  var ww = $("#wallWave");
  if (ww && D && D.wall && D.wall.wave) {
    var wv = D.wall.wave, mx = 0, pth = "";
    wv.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); });
    for (var k = 0; k < wv.length; k++) {
      pth += (k ? "L" : "M") + (k / (wv.length - 1) * 440).toFixed(1) + " " + (45 - wv[k] / mx * 38).toFixed(1);
    }
    ww.innerHTML = '<path class="base" d="M0 45H440"/><path d="' + pth + '" pathLength="1"/>';
  }

  /* ---------- أرقام المصادر: تفتح قائمة المصادر وتنزل للمصدر ---------- */
  function openSource(id) {
    var el = document.getElementById(id); if (!el) return false;
    var d = el.closest ? el.closest("details") : null;
    if (d && !d.open) d.open = true;
    setTimeout(function () { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }, 30);
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#s"]') : null;
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    if (/^s\d+$/.test(id) && openSource(id)) { e.preventDefault(); try { history.replaceState(null, "", "#" + id); } catch (x) {} }
  });
  if (/^#s\d+$/.test(location.hash)) openSource(location.hash.slice(1));
  if (location.hash === "#sources") { var sd = $(".srcs-d"); if (sd) sd.open = true; }

  /* ---------- مقطع «الفكرة في 40 ثانية» في نافذة ---------- */
  (function videoModal() {
    var m = $("#vmodal"), v = $("#vplayer"); if (!m || !v) return;
    var closeBtn = $(".vclose", m), back = null, hideT = 0;
    function open(e) {
      if (e) e.preventDefault();
      back = document.activeElement; clearTimeout(hideT);
      m.hidden = false; requestAnimationFrame(function () { m.classList.add("on"); });
      doc.style.overflow = "hidden";
      try { v.currentTime = 0; } catch (x) {}
      // بالصوت عند الضغط؛ ولو منع المتصفح الصوت (فتح تلقائي من الرابط #video) يشتغل صامتًا
      v.muted = false;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { v.muted = true; var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); });
      closeBtn.focus();
    }
    function close() {
      if (m.hidden) return;
      m.classList.remove("on"); v.pause(); doc.style.overflow = "";
      hideT = setTimeout(function () { m.hidden = true; }, 300);
      if (back && back.focus) back.focus();
      if (location.hash === "#video") try { history.replaceState(null, "", location.pathname + location.search); } catch (x) {}
    }
    $$("[data-video]").forEach(function (b) { b.addEventListener("click", open); });
    closeBtn.addEventListener("click", close);
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    if (location.hash === "#video") open();
  })();

  /* ---------- نسخ الرقم والبريد ---------- */
  var toast = $("#toast"), toastT = 0;
  function showToast(msg) {
    if (!toast) return; toast.textContent = msg; toast.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove("on"); }, 1900);
  }
  function fallbackCopy(v) {
    try {
      var t = document.createElement("textarea"); t.value = v; t.setAttribute("readonly", "");
      t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      var ok = document.execCommand("copy"); document.body.removeChild(t); return ok;
    } catch (e) { return false; }
  }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy"), done = function () { showToast((isEn() ? "Copied: " : "تم النسخ: ") + v); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { if (fallbackCopy(v)) done(); });
      else if (fallbackCopy(v)) done();
    });
  });

  /* =====================================================================
     مشهد الواجهة: رادار أمام باب، وخلفه ثلاثة أشخاص يتنفّسون
     ===================================================================== */
  (function heroScene() {
    var hero = $("#hero"), cv = $("#heroCv"), stage = $("#stage");
    if (!hero || !cv || !stage || !cv.getContext) return;
    var ctx = cv.getContext("2d"), status = $("#stageStatus"), foot = $(".stage-foot", stage);
    var chips = $$(".pchip", stage), modeBtns = $$(".mode", stage);
    // الأماكن توضيحية، وأرقام التنفّس من غرفتين حقيقيتين: مفتوحة (m29) وخلف باب (m29-2)، لنفس الأشخاص الثلاثة
    var P = chips.map(function (c, i) {
      var r = [+c.getAttribute("data-r0"), +c.getAttribute("data-r1")];
      return { x: +c.getAttribute("data-x"), y: +c.getAttribute("data-y"), h: +c.getAttribute("data-h"), rates: r, rate: r[0], ph: i * 2.1, chip: c, on: false };
    });
    var RAD = { x: 0, y: -0.36, z: 1.05 };
    var ROOM = { x0: -2.1, x1: 2.1, y1: 3.3, h: 2.2 };
    var DOOR = { x0: -0.46, x1: 0.46, h: 2.0 };
    var PIV = { x: 0, y: 1.35, z: 0.85 };
    var PITCH = 0.52, CYCLE = 10.5;
    var W = 0, H = 0, dpr = 1, OX = 0, OY = 0, F = 400, Dc = 6.8;
    var yaw = 0, yawT = 0, pitch = PITCH, pitchT = PITCH, pointer = false;
    var anchors = [], t0 = performance.now(), raf = 0, visible = true, hiddenAt = 0, lastPhase = -1;
    var mode = 0, wallFrom = 0, wallTo = 0, wallStart = -1e9, modeStart = performance.now(), userPicked = false;
    var dust = [];
    for (var q = 0; q < 34; q++) dust.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.4, s: 0.004 + Math.random() * 0.012, a: 0.08 + Math.random() * 0.22 });

    function wallK(now) { return wallFrom + (wallTo - wallFrom) * easeOut((now - wallStart) / 950); }
    function proj(x, y, z) {
      var px = x - PIV.x, py = y - PIV.y, pz = z - PIV.z;
      var c = Math.cos(yaw), s = Math.sin(yaw);
      var rx = px * c - py * s, ry = px * s + py * c;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var depth = ry * cp - pz * sp + Dc, up = ry * sp + pz * cp, kk = F / depth;
      return [OX + rx * kk, OY - up * kk];
    }
    function measureAnchors() {
      var hr = hero.getBoundingClientRect();
      anchors = chips.map(function (c) { var b = c.getBoundingClientRect(); return [b.left - hr.left + b.width / 2, b.bottom - hr.top]; });
    }
    function layout() {
      var hr = hero.getBoundingClientRect(), r = stage.getBoundingClientRect();
      if (!hr.width || !r.width) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hr.width; H = hr.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var sx = r.left - hr.left, sy = r.top - hr.top, sw = r.width, sh = r.height, fb = foot.getBoundingClientRect();
      var topLim = sy + sh * 0.07, botLim = fb.top - hr.top - 4;
      var keepYaw = yaw, keepPitch = pitch; yaw = 0; pitch = PITCH; F = 1; OX = 0; OY = 0;
      var pts = [[ROOM.x0, 0, ROOM.h], [ROOM.x1, 0, ROOM.h], [ROOM.x0, 0, 0], [ROOM.x1, 0, 0], [ROOM.x0, ROOM.y1, ROOM.h], [ROOM.x1, ROOM.y1, ROOM.h], [RAD.x, RAD.y, 0]];
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      pts.forEach(function (p) { var v = proj(p[0], p[1], p[2]); minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]); minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]); });
      yaw = keepYaw; pitch = keepPitch;
      var availH = Math.max(80, botLim - topLim);
      F = Math.min(sw * 0.97 / (maxX - minX), availH / (maxY - minY));
      OX = sx + sw / 2 - (minX + maxX) / 2 * F;
      OY = topLim + availH / 2 - (minY + maxY) / 2 * F;
      measureAnchors();
    }
    function line(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    function poly(pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
    function arcPts(r, z) {
      var out = [];
      for (var a = -72; a <= 72; a += 3) {
        var x = RAD.x + r * Math.sin(a * DEG), y = RAD.y + r * Math.cos(a * DEG);
        out.push(y < 0.03 || x < ROOM.x0 || x > ROOM.x1 || y > ROOM.y1 ? null : proj(x, y, z));
      }
      return out;
    }
    function strokePts(pts) {
      ctx.beginPath(); var pen = false;
      pts.forEach(function (p) { if (!p) { pen = false; return; } if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } });
      ctx.stroke();
    }
    function drawFloor() {
      var c = [proj(ROOM.x0, 0, 0), proj(ROOM.x1, 0, 0), proj(ROOM.x1, ROOM.y1, 0), proj(ROOM.x0, ROOM.y1, 0)];
      poly(c);
      var g = ctx.createLinearGradient(0, c[2][1], 0, c[0][1]);
      g.addColorStop(0, "rgba(10,44,56,0.10)"); g.addColorStop(1, "rgba(16,78,92,0.40)");
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1;
      for (var x = -2; x <= 2.001; x += 0.5) { ctx.strokeStyle = "rgba(53,232,214,0.07)"; line(proj(x, 0, 0), proj(x, ROOM.y1, 0)); }
      for (var y = 0.5; y < ROOM.y1; y += 0.5) { ctx.strokeStyle = "rgba(53,232,214," + (0.1 - y * 0.02).toFixed(3) + ")"; line(proj(ROOM.x0, y, 0), proj(ROOM.x1, y, 0)); }
    }
    function drawBack() {
      var b0 = proj(ROOM.x0, ROOM.y1, 0), b1 = proj(ROOM.x1, ROOM.y1, 0), b2 = proj(ROOM.x1, ROOM.y1, ROOM.h), b3 = proj(ROOM.x0, ROOM.y1, ROOM.h);
      poly([b0, b1, b2, b3]); ctx.fillStyle = "rgba(8,34,44,0.28)"; ctx.fill();
      ctx.strokeStyle = "rgba(53,232,214,0.16)"; ctx.lineWidth = 1; ctx.stroke();
      line(proj(ROOM.x0, 0, 0), b0); line(proj(ROOM.x1, 0, 0), b1);
      ctx.strokeStyle = "rgba(53,232,214,0.10)";
      line(proj(ROOM.x0, 0, ROOM.h), b3); line(proj(ROOM.x1, 0, ROOM.h), b2);
    }
    var WSP = 1.25, WGAP = 1.15, WN = 5;
    function drawWaves(t) {
      var span = WGAP * WN;
      for (var i = 0; i < WN; i++) {
        var r = (t * WSP + i * WGAP) % span;
        if (r < 0.4 || r > 4.7) continue;
        var a = Math.pow(1 - r / 4.7, 1.2) * 0.8;
        ctx.lineWidth = 1.7; ctx.strokeStyle = "rgba(53,232,214," + a.toFixed(3) + ")";
        strokePts(arcPts(r, 0.02));
        ctx.lineWidth = 1; ctx.strokeStyle = "rgba(53,232,214," + (a * 0.32).toFixed(3) + ")";
        strokePts(arcPts(r, 1.1));
      }
    }
    function doorGlow(t) {
      var span = WGAP * WN, g = 0;
      for (var i = 0; i < WN; i++) { var r = (t * WSP + i * WGAP) % span; g = Math.max(g, Math.exp(-Math.pow((r - 0.5) / 0.28, 2))); }
      return g;
    }
    function blob(p, a, br) {
      var c = proj(p.x, p.y, 0.01), ex = proj(p.x + 0.55, p.y, 0.01), ey = proj(p.x, p.y + 0.55, 0.01);
      var rx = Math.abs(ex[0] - c[0]) * (1 + 0.12 * br), ry = Math.max(2, Math.abs(ey[1] - c[1])) * (1 + 0.12 * br);
      ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, ry / rx);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, "rgba(170,255,244," + (0.6 * a).toFixed(3) + ")");
      g.addColorStop(0.35, "rgba(53,232,214," + (0.32 * a).toFixed(3) + ")");
      g.addColorStop(1, "rgba(53,232,214,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
    }
    function person(p, a, br) {
      var f = proj(p.x, p.y, 0), hd = proj(p.x, p.y, p.h);
      var Hs = f[1] - hd[1]; if (Hs < 8) return;
      var x = f[0], top = hd[1], kk = Hs / p.h, sh = 0.235 * kk * (1 + 0.03 * br), wa = Hs * 0.052;
      ctx.save(); ctx.globalAlpha = a;
      var cy = top + Hs * 0.3, rg = Hs * (0.2 + 0.06 * br);
      var gr = ctx.createRadialGradient(x, cy, 0, x, cy, rg);
      gr.addColorStop(0, "rgba(246,188,69," + (0.3 + 0.25 * br).toFixed(3) + ")"); gr.addColorStop(1, "rgba(246,188,69,0)");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, cy, rg, 0, 7); ctx.fill();
      ctx.lineWidth = Math.max(1, Hs * 0.011); ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(130,248,236,0.92)"; ctx.fillStyle = "rgba(53,232,214,0.11)";
      ctx.shadowColor = "rgba(53,232,214,0.65)"; ctx.shadowBlur = Math.min(14, Hs * 0.08);
      var hr = Hs * 0.068; ctx.beginPath(); ctx.arc(x, top + hr, hr, 0, 7); ctx.fill(); ctx.stroke();
      var nY = top + Hs * 0.155, shY = top + Hs * 0.2, hipY = top + Hs * 0.53, legY = f[1], hand = top + Hs * 0.5;
      ctx.beginPath();
      ctx.moveTo(x + Hs * 0.035, nY);
      ctx.quadraticCurveTo(x + sh, nY + Hs * 0.004, x + sh + wa * 0.2, shY);
      ctx.lineTo(x + sh + wa * 0.35, hand);
      ctx.quadraticCurveTo(x + sh + wa * 0.1, hand + Hs * 0.035, x + sh - wa * 0.6, hand);
      ctx.lineTo(x + sh - wa * 0.8, shY + Hs * 0.07);
      ctx.lineTo(x + sh * 0.62, hipY);
      ctx.lineTo(x + sh * 0.58, legY - Hs * 0.012);
      ctx.quadraticCurveTo(x + sh * 0.4, legY + Hs * 0.006, x + Hs * 0.022, legY - Hs * 0.012);
      ctx.lineTo(x + Hs * 0.012, hipY + Hs * 0.06);
      ctx.lineTo(x - Hs * 0.012, hipY + Hs * 0.06);
      ctx.lineTo(x - Hs * 0.022, legY - Hs * 0.012);
      ctx.quadraticCurveTo(x - sh * 0.4, legY + Hs * 0.006, x - sh * 0.58, legY - Hs * 0.012);
      ctx.lineTo(x - sh * 0.62, hipY);
      ctx.lineTo(x - sh + wa * 0.8, shY + Hs * 0.07);
      ctx.lineTo(x - sh + wa * 0.6, hand);
      ctx.quadraticCurveTo(x - sh - wa * 0.1, hand + Hs * 0.035, x - sh - wa * 0.35, hand);
      ctx.lineTo(x - sh - wa * 0.2, shY);
      ctx.quadraticCurveTo(x - sh, nY + Hs * 0.004, x - Hs * 0.035, nY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // الجدار والباب يطلعان من الأرض في وضع «خلف الباب» (k من 0 إلى 1)
    function drawFront(glow, k) {
      if (k <= 0.01) return;
      var hh = ROOM.h * k, dh = DOOR.h * k;
      ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5);
      poly([proj(ROOM.x0, 0, 0), proj(DOOR.x0, 0, 0), proj(DOOR.x0, 0, dh), proj(DOOR.x1, 0, dh), proj(DOOR.x1, 0, 0), proj(ROOM.x1, 0, 0), proj(ROOM.x1, 0, hh), proj(ROOM.x0, 0, hh)]);
      ctx.fillStyle = "rgba(10,44,56,0.36)"; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(53,232,214,0.07)";
      for (var z = 0.38; z < hh; z += 0.38) {
        if (z < dh) { line(proj(ROOM.x0, 0, z), proj(DOOR.x0, 0, z)); line(proj(DOOR.x1, 0, z), proj(ROOM.x1, 0, z)); }
        else line(proj(ROOM.x0, 0, z), proj(ROOM.x1, 0, z));
      }
      ctx.strokeStyle = "rgba(53,232,214,0.34)"; ctx.lineWidth = 1.3;
      poly([proj(ROOM.x0, 0, 0), proj(ROOM.x1, 0, 0), proj(ROOM.x1, 0, hh), proj(ROOM.x0, 0, hh)]); ctx.stroke();
      var dp = [proj(DOOR.x0, 0, 0), proj(DOOR.x1, 0, 0), proj(DOOR.x1, 0, dh), proj(DOOR.x0, 0, dh)];
      poly(dp); ctx.fillStyle = "rgba(192,138,91," + (0.2 + 0.28 * glow).toFixed(3) + ")"; ctx.fill();
      ctx.save(); ctx.shadowColor = "rgba(246,188,69," + (0.2 + 0.6 * glow).toFixed(3) + ")"; ctx.shadowBlur = 6 + 14 * glow;
      ctx.strokeStyle = "rgba(230,180,130,0.95)"; ctx.lineWidth = 1.7; ctx.stroke(); ctx.restore();
      if (k > 0.9) {
        ctx.strokeStyle = "rgba(230,180,130,0.35)"; ctx.lineWidth = 1;
        var ix0 = DOOR.x0 + 0.1, ix1 = DOOR.x1 - 0.1;
        poly([proj(ix0, 0, 1.12 * k), proj(ix1, 0, 1.12 * k), proj(ix1, 0, 1.9 * k), proj(ix0, 0, 1.9 * k)]); ctx.stroke();
        poly([proj(ix0, 0, 0.12 * k), proj(ix1, 0, 0.12 * k), proj(ix1, 0, 0.95 * k), proj(ix0, 0, 0.95 * k)]); ctx.stroke();
        var hd = proj(DOOR.x1 - 0.09, 0, 1.02 * k); ctx.fillStyle = "#F3D9A0"; ctx.beginPath(); ctx.arc(hd[0], hd[1], Math.max(2, F * 0.004), 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    function drawRadar(t) {
      var c = proj(RAD.x, RAD.y, RAD.z);
      ctx.strokeStyle = "rgba(246,188,69,0.45)"; ctx.lineWidth = 1.3;
      [[-0.2, -0.16], [0.2, -0.16], [0, 0.12]].forEach(function (l) { line(c, proj(RAD.x + l[0], RAD.y + l[1], 0)); });
      var ph = (t * 1.25) % 1, rr = F * 0.012 + ph * F * 0.07;
      ctx.strokeStyle = "rgba(246,188,69," + ((1 - ph) * 0.7).toFixed(3) + ")"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(c[0], c[1], rr, 0, 7); ctx.stroke();
      var a = proj(RAD.x - 0.15, RAD.y, RAD.z + 0.1), b = proj(RAD.x + 0.15, RAD.y, RAD.z - 0.1);
      var w = b[0] - a[0], h = b[1] - a[1];
      ctx.save(); ctx.shadowColor = "rgba(246,188,69,0.8)"; ctx.shadowBlur = 16;
      var g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, "#FFD77A"); g.addColorStop(1, "#D9952C");
      ctx.fillStyle = g; ctx.beginPath();
      var rad = Math.min(w, h) * 0.25;
      ctx.moveTo(a[0] + rad, a[1]); ctx.lineTo(b[0] - rad, a[1]); ctx.quadraticCurveTo(b[0], a[1], b[0], a[1] + rad);
      ctx.lineTo(b[0], b[1] - rad); ctx.quadraticCurveTo(b[0], b[1], b[0] - rad, b[1]); ctx.lineTo(a[0] + rad, b[1]);
      ctx.quadraticCurveTo(a[0], b[1], a[0], b[1] - rad); ctx.lineTo(a[0], a[1] + rad); ctx.quadraticCurveTo(a[0], a[1], a[0] + rad, a[1]);
      ctx.fill(); ctx.restore();
      ctx.fillStyle = "#1B1203"; ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.5, h * 0.18), 0, 7); ctx.fill();
    }
    function brackets(p, e) {
      var f = proj(p.x, p.y, 0), hd = proj(p.x, p.y, p.h), Hs = f[1] - hd[1];
      var cx = f[0], cy = (f[1] + hd[1]) / 2, s = 1 + (1 - easeOut(e)) * 0.9;
      var hw = Hs * 0.3 * s, hh = Hs * 0.58 * s, L = Math.min(hw, hh) * 0.38;
      ctx.save(); ctx.globalAlpha = clamp(e * 1.6, 0, 1) * (e >= 1 ? 0.5 : 1);
      ctx.strokeStyle = "#F6BC45"; ctx.lineWidth = 1.6;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
        var x0 = cx + c[0] * hw, y0 = cy + c[1] * hh;
        ctx.beginPath(); ctx.moveTo(x0, y0 - c[1] * L); ctx.lineTo(x0, y0); ctx.lineTo(x0 - c[0] * L, y0); ctx.stroke();
      });
      ctx.restore();
    }
    function leader(p, a, anc) {
      if (!anc) return;
      var hd = proj(p.x, p.y, p.h + 0.1);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "rgba(246,188,69,0.6)"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(anc[0], anc[1] + 2); ctx.lineTo(hd[0], hd[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#F6BC45"; ctx.beginPath(); ctx.arc(hd[0], hd[1], 2.6, 0, 7); ctx.fill();
      ctx.restore();
    }
    function marker(p, a, now) {
      var c = proj(p.x, p.y, 0.01), ph = (now / 1000 * p.rate / 60 + p.ph) % 1;
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = "rgba(246,188,69," + ((1 - ph) * 0.8).toFixed(3) + ")"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(c[0], c[1], 6 + ph * 16, (6 + ph * 16) * 0.42, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = "#F6BC45"; ctx.beginPath(); ctx.ellipse(c[0], c[1], 4.5, 2.2, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    var STAT = [
      [["يرسل موجات رادار في الغرفة…", "Sending radar waves into the room…"], ["يلتقط حركة الصدور…", "Picking up chest motion…"],
       ["يحدد مكان كل شخص…", "Locating each person…"], ["تنفّس كل شخص ونبضه، عن بُعد", "Each person’s breathing and heart, at a distance"]],
      [["يرسل موجات رادار عبر الباب…", "Sending radar waves through the door…"], ["يلتقط حركة الصدور خلف الباب…", "Picking up chest motion behind the door…"],
       ["يحدد مكان كل شخص…", "Locating each person…"], ["تنفّس كل شخص خلف الباب، بالرقم", "Each person’s breathing behind the door, as a number"]]
    ];
    var T_BLOB = 1.6, T_LOCK = 3.0, STEP = 0.55;
    function order() { return isEn() ? [0, 1, 2] : [2, 1, 0]; }
    function setStatus(i) {
      var key = mode * 10 + i;
      if (key === lastPhase || !status) return; lastPhase = key;
      status.innerHTML = "<i></i>" + bi(STAT[mode][i][0], STAT[mode][i][1]);
    }
    function frame(now) {
      raf = 0;
      if (!reduce && !userPicked && now - modeStart > CYCLE * 1000) setMode(1 - mode, false);
      var t = reduce ? 60 : (now - t0) / 1000;
      if (!pointer) { yawT = Math.sin(now / 5200) * 0.075; pitchT = PITCH; }
      yaw += (yawT - yaw) * 0.045; pitch += (pitchT - pitch) * 0.045;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#7FEFE3";
      dust.forEach(function (d) {
        var y = (d.y - (reduce ? 0 : now / 1000 * d.s)) % 1; if (y < 0) y += 1;
        ctx.globalAlpha = d.a; ctx.beginPath(); ctx.arc(d.x * W, y * H, d.r, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
      var wk = reduce ? (mode === 1 ? 1 : 0) : wallK(now);
      drawFloor();
      drawWaves(t);
      var ord = order(), lockedAll = true, phase = t < T_BLOB ? 0 : t < T_LOCK ? 1 : 2;
      var st = P.map(function (p, i) {
        var k = ord.indexOf(i);
        var aB = easeOut((t - T_BLOB - k * 0.35) / 0.9), eL = clamp((t - T_LOCK - k * STEP) / 0.7, 0, 1);
        var br = 0.5 + 0.5 * Math.sin(2 * Math.PI * p.rate / 60 * (now / 1000) + p.ph);
        if (eL < 1) lockedAll = false;
        return { p: p, aB: aB, eL: eL, br: br };
      });
      if (lockedAll) phase = 3;
      setStatus(phase);
      st.forEach(function (s) { if (s.aB > 0) blob(s.p, s.aB, s.br); });
      drawBack();
      st.slice().sort(function (a, b) { return b.p.y - a.p.y; }).forEach(function (s) {
        var a = 0.12 * s.aB + 0.88 * easeOut(s.eL);
        if (a > 0.01) person(s.p, a, s.br);
        if (s.eL >= 1) marker(s.p, 1, now);
      });
      drawFront(doorGlow(t), wk);
      drawRadar(t);
      st.forEach(function (s, i) {
        if (s.eL > 0) {
          if (s.eL < 1 || t < T_LOCK + 3 * STEP + 1.6) brackets(s.p, s.eL);
          leader(s.p, easeOut(s.eL), anchors[i]);
        }
        var on = s.eL >= 0.85;
        if (on !== s.p.on) { s.p.on = on; s.p.chip.classList.toggle("on", on); }
      });
      var prog = (userPicked || reduce) ? 0 : clamp((now - modeStart) / (CYCLE * 1000), 0, 1);
      modeBtns.forEach(function (b, k) { var bar = b.querySelector("i"); if (bar) bar.style.width = (k === mode ? prog * 100 : 0).toFixed(1) + "%"; });
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    function restart() {
      t0 = performance.now(); lastPhase = -1;
      P.forEach(function (p) { p.on = false; p.chip.classList.remove("on"); });
    }
    function setMode(m, user) {
      var now = performance.now();
      if (user) userPicked = true;
      if (m !== mode) { wallFrom = wallK(now); wallTo = m === 1 ? 1 : 0; wallStart = now; mode = m; }
      stage.classList.toggle("m0", m === 0); stage.classList.toggle("m1", m === 1);
      modeBtns.forEach(function (b, k) { b.classList.toggle("on", k === m); b.setAttribute("aria-selected", k === m ? "true" : "false"); });
      P.forEach(function (p) { p.rate = p.rates[m]; p.chip.style.setProperty("--per", (60 / p.rate).toFixed(2) + "s"); });
      modeStart = now; restart(); measureAnchors();
      if (reduce) frame(now); else start();
    }
    modeBtns.forEach(function (b) { b.addEventListener("click", function () { setMode(+b.getAttribute("data-mode"), true); }); });
    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      pointer = true;
      var r = hero.getBoundingClientRect();
      yawT = ((e.clientX - r.left) / r.width - 0.5) * 0.32;
      pitchT = PITCH + ((e.clientY - r.top) / r.height - 0.5) * 0.12;
    });
    hero.addEventListener("pointerleave", function () { pointer = false; });
    if (hasIO) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            if (!visible && hiddenAt && performance.now() - hiddenAt > 2500) { restart(); modeStart = performance.now(); }
            visible = true; start();
          } else { visible = false; hiddenAt = performance.now(); }
        });
      }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden && visible) start(); });
    var rt = 0;
    function relayout() { clearTimeout(rt); rt = setTimeout(function () { layout(); if (reduce) frame(performance.now()); }, 60); }
    addEventListener("resize", relayout);
    if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(hero);
    document.addEventListener("nabd:lang", function () { lastPhase = -1; relayout(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    var qm = null; try { qm = new URLSearchParams(location.search).get("mode"); } catch (e) {}
    layout();
    if (qm === "door") setMode(1, true); else setMode(0, false);
    if (qm === "door") { wallFrom = wallTo = 1; }
    start();
  })();

  /* =====================================================================
     العرض الحي: خرائط رادار حقيقية لتسع غرف خلف باب
     ===================================================================== */
  (function demo() {
    var box = $("#demo");
    if (!box) return;
    if (!D || !D.rooms || !D.rooms.length) { box.style.display = "none"; return; }
    var cv = $("#demoCv"), ctx = cv.getContext("2d"), list = $("#rooms"), ppl = $("#dPeople"), st = $("#dStatus");
    var cmpBtn = $("#cmpBtn"), rep = $("#replayBtn");
    var RMAX = 4.2, AMAX = 75, REV = 1.7;
    D.rooms.forEach(function (r) {
      var s = atob(r.e), u = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      r.E = u;
    });
    // ألوان الخريطة: داكن ← تيل ← أبيض (مثل البوستر)
    var LUT = new Uint8Array(256 * 3);
    var stops = [[0, [9, 33, 44]], [0.3, [10, 72, 84]], [0.6, [22, 152, 154]], [0.82, [74, 226, 211]], [1, [228, 255, 249]]];
    for (var i = 0; i < 256; i++) {
      var db = i / 255 * 24 - 24, tt = Math.pow(clamp((db + 20) / 20, 0, 1), 1.4), j = 0;
      while (j < stops.length - 2 && tt > stops[j + 1][0]) j++;
      var A = stops[j], B = stops[j + 1], f = (tt - A[0]) / (B[0] - A[0]);
      for (var c = 0; c < 3; c++) LUT[i * 3 + c] = Math.round(A[1][c] + (B[1][c] - A[1][c]) * f);
    }
    var W = 0, H = 0, dpr = 1, ax = 0, ay = 0, R = 0, cache = {}, raf = 0, vis = false, started = false, t0 = 0, cmp = false, revT = 0, narrow = false;
    var cur = 0;
    D.rooms.forEach(function (r, k) { if (r.id === "m29-2") cur = k; });

    function layout() {
      var w = cv.clientWidth || (cv.parentNode && cv.parentNode.clientWidth) || 0;
      if (!w) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      narrow = w < 560; W = w;
      if (narrow) { R = (W / 2 - 10) / Math.sin(AMAX * DEG); H = Math.round(R + 34 + 46); }
      else { H = Math.round(w * 0.62); R = Math.min(H - 70, (W / 2 - 34) / Math.sin(AMAX * DEG)); }
      cv.style.height = H + "px"; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ax = W / 2; ay = H - 30; cache = {};
      return true;
    }
    function P(r, deg) { return [ax + Math.sin(deg * DEG) * r / RMAX * R, ay - Math.cos(deg * DEG) * r / RMAX * R]; }
    function fan(rr) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.arc(ax, ay, rr, (-90 - AMAX) * DEG, (-90 + AMAX) * DEG); ctx.closePath(); }
    function heat(room) {
      if (cache[room.id]) return cache[room.id];
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      var g = c.getContext("2d"), img = g.createImageData(c.width, c.height), d = img.data;
      var E = room.E, na = room.na, nd = room.nd, a0 = room.a0, da = room.da, d0 = room.d0, dd = room.dd;
      var S = dpr, kk = RMAX / R, cw = c.width;
      var y0 = Math.max(0, Math.floor((ay - R) * S) - 2), y1 = Math.min(c.height, Math.ceil(ay * S));
      var x0 = Math.max(0, Math.floor((ax - R) * S) - 2), x1 = Math.min(cw, Math.ceil((ax + R) * S) + 2);
      for (var py = y0; py < y1; py++) {
        var y = (ay - py / S) * kk; if (y <= 0) continue;
        for (var px = x0; px < x1; px++) {
          var x = (px / S - ax) * kk, r = Math.sqrt(x * x + y * y); if (r > RMAX) continue;
          var th = Math.atan2(x, y) / DEG; if (th < -AMAX || th > AMAX) continue;
          var v = 0;
          if (r >= d0) {
            var ia = (th - a0) / da, ir = (r - d0) / dd, i0 = ia | 0, j0 = ir | 0;
            if (i0 >= 0 && j0 >= 0 && i0 < na - 1 && j0 < nd - 1) {
              var fa = ia - i0, fr = ir - j0, b = i0 * nd + j0;
              v = (E[b] * (1 - fa) + E[b + nd] * fa) * (1 - fr) + (E[b + 1] * (1 - fa) + E[b + nd + 1] * fa) * fr;
            }
          }
          var o = (py * cw + px) * 4, li = (v | 0) * 3;
          d[o] = LUT[li]; d[o + 1] = LUT[li + 1]; d[o + 2] = LUT[li + 2]; d[o + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0); cache[room.id] = c; return c;
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function grid() {
      ctx.save();
      ctx.setLineDash([5, 7]); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(150,225,232,0.24)";
      for (var r = 1; r <= 4; r++) { ctx.beginPath(); ctx.arc(ax, ay, r / RMAX * R, (-90 - AMAX) * DEG, (-90 + AMAX) * DEG); ctx.stroke(); }
      ctx.setLineDash([]); fan(R); ctx.strokeStyle = "rgba(53,232,214,0.28)"; ctx.stroke();
      ctx.fillStyle = "rgba(170,200,208,0.9)"; ctx.font = "500 " + (narrow ? 10.5 : 12) + "px 'IBM Plex Sans Arabic',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (var k = 1; k <= 4; k++) { var p = narrow ? P(k - 0.18, -66) : P(k, -81); ctx.fillText(k + (isEn() ? " m" : " م"), p[0], p[1]); }
      var dw = Math.min(W * 0.6, R * 1.4), fs = narrow ? 11.5 : 13;
      ctx.fillStyle = "#B98154"; rr(ax - dw / 2, ay - 4, dw, 8, 4); ctx.fill();
      ctx.fillStyle = "rgba(226,180,134,0.95)"; ctx.font = "600 " + fs + "px 'IBM Plex Sans Arabic',sans-serif"; ctx.textAlign = "left";
      ctx.fillText(isEn() ? "Door" : "الباب", ax + dw / 2 + 7, ay);
      ctx.fillStyle = "#F6BC45"; rr(ax - 22, ay + 8, 44, 11, 4); ctx.fill();
      ctx.fillStyle = "rgba(246,188,69,0.9)"; ctx.font = "600 " + (fs - 1) + "px 'IBM Plex Sans Arabic',sans-serif"; ctx.textAlign = "right";
      ctx.fillText(isEn() ? "Radar" : "الرادار", ax - 30, ay + 14);
      ctx.restore();
    }
    function marks(room, tt, now) {
      room.p.forEach(function (p, i) {
        if (cmp) {
          var q = P(p.tr, p.td);
          ctx.save(); ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(225,248,249,0.95)";
          ctx.beginPath(); ctx.arc(q[0], q[1], 17, 0, 7); ctx.stroke();
          if (p.er != null) { var e = P(p.er, p.ed); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(225,248,249,0.4)"; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
          ctx.restore();
        }
        if (p.er == null) return;
        var a = clamp((tt - i * 0.2) / 0.45, 0, 1); if (a <= 0) return;
        var m = P(p.er, p.ed), sure = p.c >= 0.5, mr = narrow ? 9 : 11.5;
        if (sure && !reduce) {
          var ph = (now / 1000 * p.v / 60 + i * 0.3) % 1;
          ctx.save(); ctx.globalAlpha = a * (1 - ph) * 0.75; ctx.strokeStyle = "#F6BC45"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(m[0], m[1], mr + ph * (narrow ? 15 : 24), 0, 7); ctx.stroke(); ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = a;
        ctx.lineWidth = narrow ? 2.4 : 3; ctx.strokeStyle = "#041119"; ctx.fillStyle = sure ? "#F6BC45" : "#9C7A3A";
        ctx.beginPath(); ctx.arc(m[0], m[1], mr, 0, 7); ctx.stroke(); ctx.fill();
        ctx.fillStyle = "#1B1203"; ctx.font = "700 " + (narrow ? 10.5 : 12.5) + "px 'IBM Plex Sans Arabic',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), m[0], m[1] + 0.5);
        ctx.restore();
      });
    }
    function draw(now) {
      raf = 0;
      if (!W && !layout()) return;
      var room = D.rooms[cur], t = reduce ? 99 : (now - t0) / 1000, e = clamp(t / REV, 0, 1), ee = easeOut(e);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      fan(R); ctx.fillStyle = "rgb(9,33,44)"; ctx.fill();
      var hc = heat(room);
      ctx.save(); fan(Math.max(0.5, R * ee)); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(hc, 0, 0); ctx.restore();
      if (e < 1) {
        ctx.save(); ctx.strokeStyle = "rgba(246,188,69,0.9)"; ctx.lineWidth = 2.5; ctx.shadowColor = "rgba(246,188,69,0.8)"; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(ax, ay, Math.max(1, R * ee), (-90 - AMAX) * DEG, (-90 + AMAX) * DEG); ctx.stroke(); ctx.restore();
      }
      grid();
      if (e >= 1) marks(room, t - REV, now);
      if (vis && !reduce) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    function peopleWord(n, en) {
      if (en) return n === 1 ? "1 person" : n + " people";
      return n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n + " أشخاص";
    }
    function truth(p, sure) {
      var belt = "<bdi>" + p.b.toFixed(1) + "</bdi>", s;
      if (sure) s = bi("الحزام الطبي: " + belt + " ", "Medical belt: " + p.b.toFixed(1) + " ") +
        (p.ok ? '<span class="y">' + bi("✓ صحيح", "✓ right") + "</span>" : '<span class="x">' + bi("✗ خطأ", "✗ wrong") + "</span>");
      else s = bi("سكت نبض هنا: قراءته <bdi>" + p.v.toFixed(1) + "</bdi> والحزام " + belt + " ", "NABD held back: its reading " + p.v.toFixed(1) + ", the belt " + p.b.toFixed(1) + " ") +
        '<span class="y">' + (p.ok ? bi("(كانت صحيحة)", "(it was right)") : bi("(كانت ستخطئ، فسكوته صحيح)", "(it would have been wrong, so holding back was right)")) + "</span>";
      if (p.cm != null) s += "<br>" + bi("المكان: ضمن <bdi>" + p.cm + "</bdi> سم من الحقيقي", "Position: within " + p.cm + " cm of the true spot");
      return s;
    }
    function cards(room) {
      ppl.innerHTML = "";
      room.p.forEach(function (p, i) {
        var sure = p.c >= 0.5, lv = clamp(Math.round(p.c * 4), 1, 4), dist = (p.er != null ? p.er : p.tr).toFixed(1), bars = "";
        for (var k = 0; k < 4; k++) bars += "<i" + (k < lv ? ' class="f"' : "") + "></i>";
        var el = document.createElement("div"); el.className = "person";
        el.innerHTML = '<div class="ph"><i>' + (i + 1) + "</i>" + bi("شخص " + (i + 1), "Person " + (i + 1)) +
          "<em>" + bi("على بُعد <bdi>" + dist + "</bdi> م", dist + " m away") + "</em></div>" +
          (sure ? '<div class="pv"><b>' + p.v.toFixed(1) + "</b><small>" + bi("نفَس في الدقيقة", "breaths/min") + "</small></div>"
                : '<div class="pv uns"><b>' + bi("غير مؤكد", "Not sure") + "</b><small>" + bi("يستمع أكثر", "keeps listening") + "</small></div>") +
          '<div class="tr"><span>' + bi("الثقة", "Trust") + "</span>" + bars + "</div>" +
          '<div class="truth">' + truth(p, sure) + "</div>";
        ppl.appendChild(el);
      });
    }
    function run(i) {
      cur = i;
      $$(".room", list).forEach(function (b, k) { b.classList.toggle("sel", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      var room = D.rooms[i];
      cards(room);
      st.innerHTML = "<span>" + bi("يستمع خلف الباب…", "Listening behind the door…") + "</span>";
      t0 = performance.now(); started = true;
      clearTimeout(revT);
      revT = setTimeout(function () {
        st.innerHTML = "<span>" + bi("في هذه الغرفة " + peopleWord(room.n) + " خلف الباب", "This room: " + peopleWord(room.n, true) + " behind the door") + "</span>";
        $$(".person", ppl).forEach(function (c, k) { setTimeout(function () { c.classList.add("show"); }, 170 * k); });
      }, reduce ? 0 : REV * 1000);
      kick();
    }
    D.rooms.forEach(function (room, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "room"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<svg width="20" height="30" viewBox="0 0 60 92" aria-hidden="true"><rect x="3" y="3" width="54" height="86" rx="4" fill="#C08A5B"/><rect x="11" y="11" width="38" height="30" rx="2" fill="none" stroke="#E8BD90" stroke-width="3" opacity=".55"/><rect x="11" y="49" width="38" height="32" rx="2" fill="none" stroke="#E8BD90" stroke-width="3" opacity=".55"/><circle cx="48" cy="47" r="4" fill="#F3D9A0"/></svg>' +
        "<span><b>" + bi("غرفة " + (i + 1), "Room " + (i + 1)) + "</b><small>" + bi(peopleWord(room.n), peopleWord(room.n, true)) + "</small></span>";
      b.addEventListener("click", function () { run(i); });
      list.appendChild(b);
    });
    cmpBtn.addEventListener("click", function () {
      cmp = !cmp; box.classList.toggle("cmp", cmp); cmpBtn.setAttribute("aria-pressed", cmp ? "true" : "false"); kick();
    });
    rep.addEventListener("click", function () { run(cur); });
    function onVis(v) {
      if (v === vis && started) return;
      vis = v;
      if (v) { if (!started) { layout(); run(cur); } else kick(); }
    }
    // يبدأ العرض أول ما تظهر الخريطة على الشاشة (مراقب + فحص يدوي عند النزول احتياطًا)
    function inView() {
      var r = cv.getBoundingClientRect(), vh = window.innerHeight || doc.clientHeight;
      return r.width > 0 && r.bottom > 40 && r.top < vh - 40;
    }
    function poll() { var v = inView(); if (v !== vis || (v && !started)) onVis(v); }
    if (hasIO) new IntersectionObserver(function (es) { es.forEach(function (e) { onVis(e.isIntersecting); }); }, { threshold: 0.15 }).observe(cv);
    addEventListener("scroll", function () { setTimeout(poll, 0); }, { passive: true });
    setTimeout(poll, 0);
    var rt = 0;
    addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { var w = W; layout(); if (W !== w || true) kick(); }, 80); });
    document.addEventListener("nabd:lang", function () { kick(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (started) kick(); });
    layout();
    $$(".room", list).forEach(function (b, k) { b.classList.toggle("sel", k === cur); });
  })();
})();
