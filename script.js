/* ================= NOUNA · site 2 ================= */
(function () {
  "use strict";

  var S = window.SITE || {};
  var NS = "http://www.w3.org/2000/svg";
  var CODE = "2010725";
  var unlocked = false;
  var typed = false;

  function $(id) { return document.getElementById(id); }
  function txt(id, v) { var el = $(id); if (el && v) el.textContent = v; }

  /* ---------- كلام فيه [[كلمة]] ---------- */
  function hl(str) {
    var out = "", re = /\[\[(.+?)\]\]/g, last = 0, m, i = 0;
    str = str || "";
    while ((m = re.exec(str)) !== null) {
      out += str.slice(last, m.index);
      out += '<span class="hl' + (i % 2 ? " alt" : "") + '">' + m[1] + "</span>";
      last = m.index + m[0].length;
      i++;
    }
    return out + str.slice(last);
  }

  /* ---------- 1) الفتحة ---------- */
  function fillOpening() {
    var o = S.opening || {};
    txt("openEyebrow", o.eyebrow);
    txt("openBrand", o.brand);
    txt("openTagline", o.tagline);
    txt("cta", o.cta);
  }

  /* ---------- 2) الكيبورد ---------- */
  var buf = "";

  function buildKeypad() {
    var g = S.gate || {};
    txt("gateEyebrow", g.eyebrow);
    txt("gateTitle", g.title);
    txt("gateHint", g.hint);

    var dots = $("dots"), i;
    for (i = 0; i < (g.digits || 7); i++) {
      var d = document.createElement("span");
      d.className = "dot";
      dots.appendChild(d);
    }

    var pad = $("keypad");
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"];
    for (i = 0; i < keys.length; i++) {
      (function (k) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "key" + (k === "clear" || k === "del" ? " fn" : "");
        b.textContent = k === "clear" ? "مسح" : (k === "del" ? "⌫" : k);
        b.addEventListener("click", function () { press(k); });
        pad.appendChild(b);
      })(keys[i]);
    }
  }

  function paintDots() {
    var ds = $("dots").children, i;
    for (i = 0; i < ds.length; i++) {
      if (i < buf.length) ds[i].className = "dot on"; else ds[i].className = "dot";
    }
  }

  function press(k) {
    if (unlocked) return;
    var max = (S.gate && S.gate.digits) || 7;
    var err = $("gateErr");
    if (k === "clear") { buf = ""; paintDots(); err.textContent = ""; err.className = "err"; return; }
    if (k === "del") { buf = buf.slice(0, -1); paintDots(); err.textContent = ""; err.className = "err"; return; }
    if (buf.length >= max) return;
    buf += k;
    paintDots();
    err.textContent = "";
    err.className = "err";
    if (buf.length === max) setTimeout(check, 190);
  }

  function check() {
    if (buf === CODE) {
      var err = $("gateErr");
      err.textContent = (S.gate && S.gate.ok) || "صح";
      err.className = "err ok";
      setTimeout(unlock, 620);
    } else {
      var e = $("gateErr"), ds = $("dots");
      e.textContent = (S.gate && S.gate.error) || "غلط";
      e.className = "err";
      ds.className = "dots shake bad";
      setTimeout(function () {
        buf = "";
        paintDots();
        ds.className = "dots";
      }, 620);
    }
  }

  /* ---------- 3) فتح العالم ---------- */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    var op = $("opening");
    if (op) {
      op.className = "scene opening gone";
      setTimeout(function () { if (op.parentNode) op.parentNode.removeChild(op); }, 1000);
    }
    var gate = $("gate");
    if (gate) gate.className = "scene gate gone";
    document.body.className = "open";
    window.scrollTo(0, 0);
    setTimeout(function () { if (gate.parentNode) gate.parentNode.removeChild(gate); }, 1000);
    startMusic();
    setTimeout(revealCheck, 60);
  }

  /* ---------- 4) الظهور بالسكرول ---------- */
  var io = null;

  function revealCheck() {
    var els = document.querySelectorAll(".reveal"), i;
    for (i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) els[i].className += " in";
    }
  }

  function setupReveal() {
    if (!("IntersectionObserver" in window)) {
      var els = document.querySelectorAll(".reveal"), i;
      for (i = 0; i < els.length; i++) els[i].className += " in";
      return;
    }
    io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.className += " in";
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    var list = document.querySelectorAll(".reveal"), i;
    for (i = 0; i < list.length; i++) io.observe(list[i]);

    var tree = $("s-tree"), letter = $("s-letter");
    var io2 = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        if (entries[i].target.id === "s-tree") growTree();
        if (entries[i].target.id === "s-letter") typeLetter();
        io2.unobserve(entries[i].target);
      }
    }, { threshold: 0.25 });
    if (tree) io2.observe(tree);
    if (letter) io2.observe(letter);
  }

  /* ---------- 5) شجرة القلب ---------- */
  function rng(seed) {
    var s = seed;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function flower(cx, cy, r, tone, rot, delay) {
    var outer = document.createElementNS(NS, "g");
    outer.setAttribute("transform", "translate(" + cx.toFixed(1) + "," + cy.toFixed(1) + ") rotate(" + rot.toFixed(0) + ")");
    var inner = document.createElementNS(NS, "g");
    inner.setAttribute("class", "bloom");
    inner.style.animationDelay = delay + "ms";
    for (var i = 0; i < 5; i++) {
      var p = document.createElementNS(NS, "path");
      var d = "M0,0 C" + (-r * 0.52).toFixed(2) + "," + (-r * 0.18).toFixed(2) +
              " " + (-r * 0.46).toFixed(2) + "," + (-r * 1.02).toFixed(2) +
              " 0," + (-r * 1.08).toFixed(2) +
              " C" + (r * 0.46).toFixed(2) + "," + (-r * 1.02).toFixed(2) +
              " " + (r * 0.52).toFixed(2) + "," + (-r * 0.18).toFixed(2) + " 0,0 Z";
      p.setAttribute("d", d);
      p.setAttribute("fill", tone);
      p.setAttribute("transform", "rotate(" + (i * 72) + ")");
      p.setAttribute("stroke", "rgba(150,80,74,.22)");
      p.setAttribute("stroke-width", (r * 0.05).toFixed(2));
      inner.appendChild(p);
    }
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("r", (r * 0.33).toFixed(2));
    c.setAttribute("fill", "#C97F6F");
    c.setAttribute("opacity", "0.85");
    inner.appendChild(c);
    var c2 = document.createElementNS(NS, "circle");
    c2.setAttribute("r", (r * 0.14).toFixed(2));
    c2.setAttribute("fill", "#8E4F4B");
    c2.setAttribute("opacity", "0.55");
    inner.appendChild(c2);
    outer.appendChild(inner);
    return outer;
  }

  var TREE = { blooms: [], revealed: 0, built: false, done: false, timer: null };

  /* الشجرة بتكبر مع الوقت، وكل لمسة بتطلّع ورد ونقط نور */
  function growTree() {
    var svg = $("treeSvg");
    if (!svg) return;
    if (!TREE.built) { TREE.built = true; buildTree(); }
    svg.setAttribute("class", "tree on");
    if (TREE.done || TREE.timer) return;
    TREE.timer = setInterval(function () {
      if (TREE.done) { clearInterval(TREE.timer); TREE.timer = null; return; }
      revealBlooms(2);
    }, 1500);
  }

  /* قلب بارامتري — بنحط الورد على حدوده فيبان القلب بخفة */
  function heartXY(t) {
    var a = t * Math.PI * 2;
    var x = 16 * Math.pow(Math.sin(a), 3);
    var y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return { x: x, y: y };
  }

  /* نقاط موزعة بالتساوي على طول منحنى القلب */
  function heartRing(n, scale) {
    var out = [], prev = null, total = 0, i;
    var samples = [];
    for (i = 0; i <= 480; i++) {
      var p = heartXY(i / 480);
      if (prev) total += Math.sqrt((p.x - prev.x) * (p.x - prev.x) + (p.y - prev.y) * (p.y - prev.y));
      samples.push({ x: p.x, y: p.y, d: total });
      prev = p;
    }
    var si = 0;
    for (i = 0; i < n; i++) {
      var target = total * (i + 0.5) / n;
      while (si < samples.length - 1 && samples[si].d < target) si++;
      out.push({ x: samples[si].x * scale, y: samples[si].y * scale });
    }
    return out;
  }

  function buildTree() {
    var canopy = $("canopy");
    if (!canopy) return;
    var rand = rng(20200725);
    var tones = ["#EE9A8C", "#E0726A", "#F6B79C", "#FFD2B4", "#CC655F"];
    var pts = [];
    var i, j;

    /* حلقة القلب الخارجية */
    var ring = heartRing(26, 0.93);
    for (i = 0; i < ring.length; i++) {
      pts.push({
        x: ring[i].x * 0.075 + (rand() - 0.5) * 0.012,
        y: ring[i].y * 0.074 + (rand() - 0.5) * 0.012,
        r: 7.4 + rand() * 3,
        tone: tones[Math.floor(rand() * tones.length)]
      });
    }

    /* حلقة جوّانية أصغر — القلب يبان مليان بخفة */
    var inner = heartRing(13, 0.70);
    for (i = 0; i < inner.length; i++) {
      pts.push({
        x: inner[i].x * 0.075 + (rand() - 0.5) * 0.02,
        y: inner[i].y * 0.074 + (rand() - 0.5) * 0.02,
        r: 5.6 + rand() * 2.4,
        tone: tones[Math.floor(rand() * tones.length)]
      });
    }

    /* قلب القلب */
    for (i = 0; i < 4; i++) {
      var a2 = rand() * Math.PI * 2;
      var rr = rand() * 0.26;
      pts.push({ x: Math.cos(a2) * rr, y: Math.sin(a2) * rr + 0.06, r: 4.6 + rand() * 1.6, tone: tones[Math.floor(rand() * tones.length)] });
    }

    /* الأكبر ورا، والصغير قدام */
    pts.sort(function (a, b) { return b.r - a.r; });

    for (var k = 0; k < pts.length; k++) {
      var p2 = pts[k];
      var cx = 200 + p2.x * 118;
      var cy = 154 - p2.y * 104;
      var el = flower(cx, cy, p2.r, p2.tone, rand() * 360, 0);
      canopy.appendChild(el);
      TREE.blooms.push(el.querySelector(".bloom"));
    }

    /* ورد غامق شوية عند الطرف تحت */
    for (var j2 = 0; j2 < 4; j2++) {
      var el2 = flower(200 + (j2 - 1.5) * 11, 240 + Math.abs(j2 - 1.5) * 9, 4.4 + rand() * 2.2, "#C4736C", rand() * 360, 0);
      canopy.appendChild(el2);
      TREE.blooms.push(el2.querySelector(".bloom"));
    }

    revealBlooms(6);
  }

  function revealBlooms(n) {
    var from = TREE.revealed;
    var to = Math.min(TREE.blooms.length, from + n);
    for (var i = from; i < to; i++) {
      (function (el, delay) {
        setTimeout(function () { el.classList.add("on"); }, delay);
      })(TREE.blooms[i], (i - from) * 55);
    }
    TREE.revealed = to;
    if (TREE.revealed >= TREE.blooms.length && !TREE.done) {
      TREE.done = true;
      if (TREE.timer) { clearInterval(TREE.timer); TREE.timer = null; }
      addDots(5);
    }
  }

  /* نقط نور جوه القلب */
  function dotPoint() {
    for (var i = 0; i < 60; i++) {
      var x = Math.random() * 2.2 - 1.1;
      var y = Math.random() * 2.2 - 1.1;
      var t = x * x + y * y - 1;
      if (t * t * t - x * x * y * y * y > -0.02) continue;
      return { x: 200 + x * 112, y: 178 - y * 100 };
    }
    return { x: 200, y: 170 };
  }

  function addDots(n) {
    var g = $("dots");
    if (!g) return;
    for (var i = 0; i < n; i++) {
      var p = dotPoint();
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", p.x.toFixed(1));
      c.setAttribute("cy", p.y.toFixed(1));
      c.setAttribute("r", (3.8 + Math.random() * 3.2).toFixed(1));
      c.setAttribute("fill", "url(#dotG)");
      c.setAttribute("class", "dot");
      g.appendChild(c);
      (function (el, delay) {
        setTimeout(function () { el.classList.add("on"); }, delay);
      })(c, i * 90);
    }
  }

  function tapTree(e) {
    var wrap = $("treeWrap");
    if (!wrap) return;
    var ring = $("tapRing");
    if (ring && e && e.clientX) {
      var r = wrap.getBoundingClientRect();
      ring.style.left = (e.clientX - r.left) + "px";
      ring.style.top = (e.clientY - r.top) + "px";
      ring.classList.remove("go");
      void ring.offsetWidth;
      ring.classList.add("go");
    }
    revealBlooms(4);
    addDots(1);
  }

  function makePetals() {
    var box = $("petals");
    if (!box || box.children.length) return;
    for (var i = 0; i < 9; i++) {
      var d = document.createElement("span");
      d.className = "fp";
      d.style.left = (6 + Math.random() * 86) + "%";
      d.style.width = d.style.height = (6 + Math.random() * 6).toFixed(0) + "px";
      d.style.background = i % 2 ? "#E9B3A8" : "#D08A81";
      d.style.animationDuration = (7 + Math.random() * 6).toFixed(1) + "s";
      d.style.animationDelay = (Math.random() * 8).toFixed(1) + "s";
      box.appendChild(d);
    }
  }

  /* ---------- 6) العداد ---------- */
  var startMs = 0;

  function setupCounter() {
    var c = S.counter || {};
    txt("countEyebrow", c.eyebrow);
    txt("countTitle", c.title);
    txt("countFoot", c.foot);
    var labs = c.labels || ["يوم", "ساعة", "دقيقة", "ثانية"];
    for (var i = 0; i < 4; i++) txt("cLab" + i, labs[i]);
    startMs = new Date(c.start || "2026-12-02T00:00:00").getTime();
    tick();
    setInterval(tick, 1000);
  }

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }

  function tick() {
    var diff = Date.now() - startMs;
    if (diff < 0) diff = 0;
    var s = Math.floor(diff / 1000);
    var days = Math.floor(s / 86400); s -= days * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    txt("cDays", "" + days);
    txt("cHours", pad2(h));
    txt("cMins", pad2(m));
    txt("cSecs", pad2(s));
  }

  /* ---------- 7) الرسالة ---------- */
  function typeLetter() {
    if (typed) return;
    typed = true;
    var L = S.letter || {};
    var body = $("letterBody");
    var lines = L.lines || [];
    var i = 0;

    function finish() {
      var cl = $("letterClose");
      if (cl) cl.className = "l-close show";
    }

    function line() {
      if (i >= lines.length) { setTimeout(finish, 380); return; }
      var p = document.createElement("p");
      var span = document.createElement("span");
      var caret = document.createElement("span");
      caret.className = "caret";
      p.appendChild(span);
      p.appendChild(caret);
      body.appendChild(p);
      var t = lines[i], ci = 0;
      (function step() {
        if (ci >= t.length) {
          caret.parentNode.removeChild(caret);
          i++;
          setTimeout(line, 300);
          return;
        }
        span.textContent += t.charAt(ci);
        ci++;
        setTimeout(step, 24 + Math.random() * 26);
      })();
    }
    line();
  }

  /* ---------- 8) الكروت ---------- */
  function buildCards() {
    var cards = document.querySelectorAll(".notecard");
    for (var i = 0; i < cards.length; i++) {
      (function (b, idx) {
        var data = (S.cards || [])[idx] || {};
        var t = b.querySelector(".nc-title");
        if (t) t.textContent = data.title || "";
        b.addEventListener("click", function () { openModal(data.title, data.note); });
      })(cards[i], i);
    }

    var row = $("littles");
    var littles = S.littleCards || [];
    for (var j = 0; j < littles.length; j++) {
      (function (d) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "little";
        b.innerHTML = '<i></i><span>' + (d.title || "") + "</span>";
        b.addEventListener("click", function () { openModal(d.title, d.note); });
        row.appendChild(b);
      })(littles[j]);
    }
  }

  var modal = null;
  function openModal(title, note) {
    if (!modal) modal = $("modal");
    $("mTitle").textContent = title || "";
    $("mNote").textContent = note || "";
    modal.className = "modal open";
    modal.setAttribute("aria-hidden", "false");
  }
  function closeModal() {
    if (!modal) modal = $("modal");
    modal.className = "modal";
    modal.setAttribute("aria-hidden", "true");
  }

  /* ---------- 9) الصور ---------- */
  function buildWall() {
    var w = S.wall || {};
    txt("wallEyebrow", w.eyebrow);
    txt("wallTitle", w.title);
    var box = $("wall");
    var photos = w.photos || [];
    for (var i = 0; i < photos.length; i++) {
      var fig = document.createElement("figure");
      fig.className = "polaroid reveal";
      var img = document.createElement("img");
      img.src = photos[i].src;
      img.alt = "";
      img.loading = "lazy";
      var cap = document.createElement("figcaption");
      cap.textContent = photos[i].caption || "";
      fig.appendChild(img);
      fig.appendChild(cap);
      box.appendChild(fig);
    }
  }

  /* ---------- 10) الصوت ---------- */
  var song = null, muted = false, started = false;

  function startMusic() {
    song = $("song");
    if (!song) return;
    song.volume = 0;
    attempt(true);
  }

  function attempt(first) {
    if (!song) return;
    var p = song.play();
    if (p && p.then) {
      p.then(function () {
        started = true;
        if (!muted) fade(0.42);
        var btn = $("mute");
        if (btn) btn.className = "mute";
      })["catch"](function () {
        if (first) {
          var go = function () {
            document.removeEventListener("pointerdown", go, true);
            document.removeEventListener("touchstart", go, true);
            document.removeEventListener("keydown", go, true);
            attempt(false);
          };
          document.addEventListener("pointerdown", go, true);
          document.addEventListener("touchstart", go, true);
          document.addEventListener("keydown", go, true);
        }
      });
    } else {
      started = true;
      fade(0.42);
    }
  }

  var fadeTimer = null;
  function fade(target) {
    if (!song) return;
    if (fadeTimer) clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      var v = song.volume;
      if (Math.abs(v - target) < 0.03) { song.volume = target; clearInterval(fadeTimer); fadeTimer = null; return; }
      song.volume = v + (target > v ? 0.04 : -0.04);
    }, 90);
  }

  function setupMute() {
    var btn = $("mute");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!song) song = $("song");
      if (muted || song.paused) {
        muted = false;
        attempt(false);
        btn.className = "mute";
      } else {
        muted = true;
        song.pause();
        btn.className = "mute off";
      }
    });
  }

  /* ---------- تشغيل ---------- */
  function init() {
    fillOpening();
    buildKeypad();
    buildCards();
    buildWall();
    setupCounter();
    setupReveal();
    setupMute();

    var q = S.quote || {};
    $("qLine1").innerHTML = hl(q.line1);
    $("qLine2").innerHTML = hl(q.line2);
    txt("qSign", q.sign);

    var t = S.tree || {};
    txt("treeEyebrow", t.eyebrow);
    txt("treeTitle", t.title);
    txt("treeNote", t.note);

    var su = S.sun || {};
    txt("sunEyebrow", su.eyebrow);
    txt("sunTitle", su.title);
    txt("sunNote", su.note);

    var mo = S.moon || {};
    txt("moonEyebrow", mo.eyebrow);
    txt("moonTitle", mo.title);
    txt("moonNote", mo.note);

    var tw = $("treeWrap");
    if (tw) tw.addEventListener("click", tapTree);

    var L = S.letter || {};
    txt("letterEyebrow", L.eyebrow);
    txt("letterGreet", L.greeting);
    txt("letterSign", L.sign);
    txt("letterClose", L.closing);

    var f = S.footer || {};
    txt("footLine", f.line);
    txt("footHeart", f.heart);
    txt("footAgain", f.again);
    $("footAgain").addEventListener("click", function () {
      window.scrollTo(0, 0);
      location.reload();
    });

    $("cta").addEventListener("click", function () {
      var o = $("opening");
      o.className = "scene opening gone";
      var g = $("gate");
      g.className = "scene gate";
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 1000);
      if (!song) { song = $("song"); song.volume = 0; }
      attempt(false);
    });

    $("modalBg").addEventListener("click", closeModal);
    $("modalX").addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    window.addEventListener("scroll", revealCheck, false);

    /* محاولة تشغيل الموسيقى أول ما الصفحة تفتح */
    window.setTimeout(function () { if (!song) startMusic(); }, 400);

    /* أدوات للمعاينة */
    window.NOUNA = {
      unlock: unlock,
      typeLetter: typeLetter,
      growTree: growTree,
      tapTree: tapTree,
      goto: function (id) {
        var el = $(id);
        if (el) {
          var y = el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - 10;
          window.scrollTo(0, y);
        }
        revealCheck();
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
