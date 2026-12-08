/* KINORA AGENCY OS — sales page v2 */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------------- i18n ---------------- */
  var DICT = window.I18N || {};
  var EN = {};
  $$("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); if (!(k in EN)) EN[k] = el.innerHTML; });
  EN["meta.title"] = doc.title;
  EN["meta.desc"] = $('meta[name="description"]').content;
  EN["og.title"] = $('meta[property="og:title"]').content;
  EN["og.desc"] = $('meta[property="og:description"]').content;
  EN["seal.text"] = $("#sealText").textContent;
  EN["seal.days"] = $("#sealDays").textContent;
  DICT.en = EN;
  var LANGS = ["en", "pt-BR", "es"];
  var current = "en";

  function pick() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q && LANGS.indexOf(q) > -1) return q;
    } catch (e) {}
    try {
      var s = localStorage.getItem("kinora-lang");
      if (s && LANGS.indexOf(s) > -1) return s;
    } catch (e) {}
    var list = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i]).toLowerCase();
      if (l.indexOf("pt") === 0) return "pt-BR";
      if (l.indexOf("es") === 0) return "es";
      if (l.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  function apply(lang) {
    var d = DICT[lang] || EN;
    current = lang;
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      var v = d[k] != null ? d[k] : EN[k];
      if (v != null && el.innerHTML !== v) el.innerHTML = v;
    });
    root.lang = lang;
    doc.title = d["meta.title"] || EN["meta.title"];
    $('meta[name="description"]').content = d["meta.desc"] || EN["meta.desc"];
    $('meta[property="og:title"]').content = d["og.title"] || EN["og.title"];
    $('meta[property="og:description"]').content = d["og.desc"] || EN["og.desc"];
    $("#sealText").textContent = d["seal.text"] || EN["seal.text"];
    $("#sealDays").textContent = d["seal.days"] || EN["seal.days"];
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    // ES: extra pain line, language question first open
    $$(".es-only").forEach(function (el) { el.hidden = lang !== "es"; });
    var fl = $("#faqLang"), first = $("#acc details");
    if (lang === "es") { first.open = false; fl.open = true; } else { fl.open = false; first.open = true; }
    $$(".ans").forEach(function (a) { a.style.height = ""; });
    if (window.__demoRestart) window.__demoRestart();
  }

  $$("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      var l = b.getAttribute("data-lang");
      try { localStorage.setItem("kinora-lang", l); } catch (e) {}
      apply(l);
    });
  });
  apply(pick());

  /* ---------------- reveal on view ---------------- */
  $$(".beat,.pains li,.run,.card,.tr,.cost-q,.cost-a,.warn,.seal-row,.strip-cap").forEach(function (el) { el.classList.add("rv"); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add("in");
      io.unobserve(el);
      if (el.hasAttribute("data-count")) count(el);
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
  var revealEls = $$(".reveal-lines,.rv,.tree,.files,.receipt,[data-count]");
  revealEls.forEach(function (el) { io.observe(el); });
  // safety net: anything already scrolled past is shown at once (fast scrolling, jumps from the menu)
  var sweep = function () {
    revealEls.forEach(function (el) {
      if (el.classList.contains("in")) return;
      if (el.getBoundingClientRect().top < innerHeight * 0.92) { el.classList.add("in"); io.unobserve(el); if (el.hasAttribute("data-count")) count(el); }
    });
  };
  addEventListener("scroll", sweep, { passive: true }); addEventListener("load", sweep);
  // staggered bento
  var bio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var tiles = $$(".tile", e.target);
      tiles.forEach(function (t, i) { setTimeout(function () { t.classList.add("in"); }, reduce ? 0 : i * 70); });
      bio.unobserve(e.target);
    });
  }, { threshold: 0.08 });
  bio.observe($(".bento"));
  $$(".files li").forEach(function (li, i) { li.style.transitionDelay = (i * 25) + "ms"; });
  $$(".tree li").forEach(function (li, i) { li.style.transitionDelay = (i * 30) + "ms"; });

  function fmt(n) {
    var sep = current === "en" ? "," : ".";
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }
  function count(el) {
    var to = +el.getAttribute("data-count"), pre = el.getAttribute("data-prefix") || "";
    if (reduce) { el.textContent = pre + fmt(to); return; }
    var t0 = performance.now(), dur = to > 100 ? 1600 : 900;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- hero window straightening ---------------- */
  var session = $("#session");
  function tilt() {
    if (reduce) return;
    var r = session.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.9) - 0.45));
    var k = Math.min(1, p * 1.6);
    session.style.setProperty("--rx", (7 * (1 - k)).toFixed(2) + "deg");
    session.style.setProperty("--ry", (-6 * (1 - k)).toFixed(2) + "deg");
    session.style.setProperty("--sc", (0.985 + 0.015 * k).toFixed(3));
  }

  /* ---------------- loop ring ---------------- */
  var ring = $("#ring"), prog = $("#ringProg"), steps = $$(".st");
  var FILES = ["01-research/", "00-brand-base/BRAND-BASE.md", "memory/APPROVED.md", "02-copy/ · 03-pages/ · 04-video/", "REVIEW-*.md", "memory/"];
  function setRing(i) {
    ring.setAttribute("data-active", i);
    prog.style.strokeDashoffset = 942.5 * (1 - (i + 1) / 6);
    $$(".node", ring).forEach(function (n) {
      var k = +n.getAttribute("data-n");
      n.classList.toggle("lit", k <= i);
      n.classList.toggle("cur", k === i);
    });
    $("#ringN").textContent = "0" + (i + 1);
    var h = steps[i].querySelector("h3").textContent.replace(/\.$/, "");
    $("#ringW").textContent = h;
    $("#ringF").textContent = FILES[i];
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
  }
  setRing(0);
  var sio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) setRing(+e.target.getAttribute("data-i")); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach(function (s) { sio.observe(s); });

  /* ---------------- buy bar ---------------- */
  var bar = $("#buybar"), hero = $(".hero"), fin = $("#final"), price = $("#price");
  var navEl = $("#nav"), toneSecs = $$("main > section, footer");
  function navTone() {
    var y = 44, tone = "dark";
    for (var i = 0; i < toneSecs.length; i++) {
      var s = toneSecs[i]; if (s.hidden) continue;
      var r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        if (/\b(light|paper|sand|signal)\b/.test(s.className)) tone = "light";
        break;
      }
    }
    navEl.setAttribute("data-tone", tone);
  }
  function onScroll() {
    tilt();
    navTone();
    var hb = hero.getBoundingClientRect().bottom, fr = fin.getBoundingClientRect().top, pr = price.getBoundingClientRect();
    var vh = window.innerHeight;
    var inPrice = pr.top < vh * 0.6 && pr.bottom > vh * 0.3;
    bar.classList.toggle("show", hb < 80 && fr > vh && !inPrice);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------- FAQ smooth height ---------------- */
  $$("#acc details").forEach(function (d) {
    var s = d.querySelector("summary"), a = d.querySelector(".ans");
    s.addEventListener("click", function (ev) {
      if (reduce) return;
      ev.preventDefault();
      if (d.open) {
        a.style.height = a.scrollHeight + "px";
        requestAnimationFrame(function () {
          a.style.transition = "height .4s cubic-bezier(.2,.7,.2,1)";
          a.style.height = "0px";
        });
        setTimeout(function () { d.open = false; a.style.height = ""; a.style.transition = ""; }, 400);
      } else {
        d.open = true;
        var h = a.scrollHeight;
        a.style.height = "0px";
        requestAnimationFrame(function () {
          a.style.transition = "height .45s cubic-bezier(.2,.7,.2,1)";
          a.style.height = h + "px";
        });
        setTimeout(function () { a.style.height = ""; a.style.transition = ""; }, 460);
      }
    });
  });

  /* ---------------- lightbox ---------------- */
  var lb = $("#lightbox"), lbImg = $("#lbImg");
  $$(".zoom").forEach(function (z) {
    z.addEventListener("click", function () {
      lbImg.src = z.getAttribute("data-src");
      lbImg.alt = (z.querySelector("img") || {}).alt || "";
      if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    });
  });
  $(".lb-x").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  /* ---------------- marquee: duplicate track ---------------- */
  var track = $(".track");
  if (track && !reduce) {
    $$(".shot", track).forEach(function (f) {
      var c = f.cloneNode(true); c.setAttribute("aria-hidden", "true");
      $$("button", c).forEach(function (b) { b.tabIndex = -1; b.addEventListener("click", function () {
        lbImg.src = b.getAttribute("data-src"); lb.showModal();
      }); });
      track.appendChild(c);
    });
  }

  /* ---------------- HERO DEMO ---------------- */
  var stepsUI = $$("#steps li"), filesUI = $$("#files li"), cnt = $("#cnt"), typed = $("#typed");
  var approveBtn = $("#approveBtn"), cursor = $("#cursor"), stage = $(".s-stage");
  var ORDER = ["look", "decide", "approve", "make", "check", "remember"];
  var token = 0, visible = true, approveResolve = null;
  var FLAGS = ["s-dir", "s-scan", "s-hit1", "s-hit2", "s-hit3", "s-save1", "s-save2", "s-save3", "s-w", "s-cur", "s-m", "s-c"];

  function sleep(ms, t) {
    return new Promise(function (res, rej) {
      var left = ms, last = performance.now();
      (function tick() {
        if (t !== token) return rej("x");
        var now = performance.now();
        if (visible && !doc.hidden) left -= now - last;
        last = now;
        if (left <= 0) return res();
        setTimeout(tick, Math.min(60, left));
      })();
    });
  }
  function flag(c, on) { session.classList.toggle(c, on !== false); }
  function phase(p) {
    session.setAttribute("data-phase", p);
    var idx = ORDER.indexOf(p);
    stepsUI.forEach(function (li, i) { li.classList.toggle("done", i < idx); li.classList.toggle("on", i === idx); });
    if (p === "remember") stepsUI[5].classList.add("done");
  }
  function showFiles(k) {
    filesUI.forEach(function (li) {
      if (li.getAttribute("data-f") === k) {
        li.classList.add("in", "fresh");
        setTimeout(function () { li.classList.remove("fresh"); }, 1300);
      }
    });
  }
  function reset() {
    FLAGS.forEach(function (c) { flag(c, false); });
    filesUI.forEach(function (li) { li.classList.remove("in", "fresh"); });
    cnt.textContent = "0";
    approveBtn.classList.remove("pressed");
    phase("look");
    stepsUI[0].classList.remove("on");
  }
  function finalState() {
    reset();
    FLAGS.forEach(function (c) { flag(c, true); });
    flag("s-cur", false);
    filesUI.forEach(function (li) { li.classList.add("in"); });
    cnt.textContent = "411";
    typed.textContent = (DICT[current] || EN)["demo.user"] || EN["demo.user"];
    phase("remember");
  }
  function countTo(n, dur, t) {
    var t0 = performance.now();
    (function step(now) {
      if (t !== token) return;
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 2);
      cnt.textContent = Math.round(n * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function placeCursor(x, y) {
    cursor.style.setProperty("--cx", x + "px");
    cursor.style.setProperty("--cy", y + "px");
  }

  async function run() {
    var t = ++token;
    try {
      reset();
      var text = (DICT[current] || EN)["demo.user"] || EN["demo.user"];
      typed.textContent = "";
      await sleep(500, t);
      for (var i = 0; i < text.length; i++) { typed.textContent = text.slice(0, i + 1); await sleep(32, t); }
      await sleep(350, t);
      flag("s-dir");
      await sleep(1100, t);
      // LOOK
      phase("look"); showFiles("look");
      flag("s-scan");
      countTo(411, 2300, t);
      setTimeout(function () { if (t === token) flag("s-hit1"); }, 700);
      setTimeout(function () { if (t === token) { flag("s-hit2"); flag("s-save1"); } }, 1100);
      setTimeout(function () { if (t === token) { flag("s-hit3"); flag("s-save2"); } }, 1500);
      setTimeout(function () { if (t === token) flag("s-save3"); }, 1900);
      await sleep(3000, t);
      // DECIDE
      phase("decide"); showFiles("decide");
      await sleep(80, t); flag("s-w");
      await sleep(2500, t);
      // APPROVE — the agency stops
      phase("approve");
      var sr = stage.getBoundingClientRect();
      placeCursor(sr.width - 30, sr.height - 20);
      await sleep(900, t);
      flag("s-cur");
      var br = approveBtn.getBoundingClientRect();
      placeCursor(br.left - sr.left + br.width * 0.55, br.top - sr.top + br.height * 0.55);
      await Promise.race([sleep(1600, t), new Promise(function (r) { approveResolve = r; })]);
      approveResolve = null;
      if (t !== token) return;
      approveBtn.classList.add("pressed");
      await sleep(260, t);
      flag("s-cur", false);
      showFiles("approve");
      // MAKE
      phase("make"); showFiles("make");
      await sleep(60, t); flag("s-m");
      await sleep(2300, t);
      // CHECK
      phase("check"); showFiles("check"); flag("s-c");
      await sleep(1900, t);
      // REMEMBER
      phase("remember");
      await sleep(3200, t);
      run();
    } catch (e) { /* cancelled */ }
  }
  approveBtn.addEventListener("click", function () {
    if (session.getAttribute("data-phase") === "approve" && approveResolve) approveResolve();
  });
  $("#replay").addEventListener("click", function () { if (reduce) return finalState(); run(); });
  window.__demoRestart = function () { if (reduce) finalState(); else run(); };

  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.05 }).observe(session);
  if (reduce) finalState(); else run();
})();
