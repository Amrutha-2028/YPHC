/* Shared behaviour for every YPHC page */
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- header: border on scroll ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- mobile navigation ---- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (e) { if (e.matches) setOpen(false); });
  }

  /* ---- footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- figures count up once, when they come into view ---- */
  var counters = document.querySelectorAll("[data-count]");
  var format = function (n) { return n.toLocaleString("en-US"); };
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var start = null;
      var step = function (t) {
        if (!start) start = t;
        var p = Math.min((t - start) / 1400, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = "0"; io.observe(el); });
  }


  /* ---- hero headline: cycle through words (21st.dev style animated hero) ---- */
  document.querySelectorAll("[data-rotator]").forEach(function (rot) {
    var words = rot.querySelectorAll(".rotator-word");
    if (words.length < 2 || reduceMotion) return;
    var i = 0;
    words[0].classList.add("is-current");
    rot.classList.add("is-running");
    setInterval(function () {
      if (document.hidden) return;
      words[i].classList.remove("is-current");
      words[i].classList.add("is-leaving");
      var prev = words[i];
      setTimeout(function () { prev.classList.remove("is-leaving"); }, 700);
      i = (i + 1) % words.length;
      words[i].classList.add("is-current");
    }, 2400);
  });

  /* ---- container scroll: a screen that tilts flat as it scrolls into view ---- */
  var tilts = document.querySelectorAll("[data-scroll-tilt]");
  if (tilts.length && !reduceMotion) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      tilts.forEach(function (el) {
        var r = el.getBoundingClientRect();
        // 0 when the top of the card enters at the bottom, 1 when it reaches 15% from the top
        var p = (vh - r.top) / (vh * 0.85);
        p = Math.max(0, Math.min(1, p));
        el.style.setProperty("--tilt", (1 - p).toFixed(3));
      });
    };
    var onTilt = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onTilt, { passive: true });
    window.addEventListener("resize", onTilt);
  }

  /* ---- star field behind the home hero (drawn once) ---- */
  document.querySelectorAll("canvas[data-stars]").forEach(function (cv) {
    var draw = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = cv.clientWidth, h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      var ctx = cv.getContext("2d");
      ctx.scale(dpr, dpr);
      var seed = 7;
      var rand = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      var n = Math.round((w * h) / 2600);
      for (var k = 0; k < n; k++) {
        var x = rand() * w, y = rand() * h, big = rand() > 0.94;
        ctx.globalAlpha = 0.25 + rand() * 0.6;
        ctx.fillStyle = rand() > 0.85 ? "#cfe3ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, big ? 1.3 : 0.6 + rand() * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    draw();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(draw, 200); });
  });

  /* ---- world map: swap the <img> for inline SVG so it can be styled and animated ---- */
  window.YPHC = window.YPHC || {};
  window.YPHC.inlineMap = function (holder) {
    var img = holder.querySelector("img");
    if (!img || !window.fetch) return Promise.reject();
    return fetch(img.getAttribute("src"))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (text) {
        var doc = new DOMParser().parseFromString(text, "image/svg+xml");
        var svg = doc.documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== "svg") throw new Error("bad svg");
        svg.setAttribute("aria-label", img.getAttribute("alt"));
        img.replaceWith(document.importNode(svg, true));
        return holder.querySelector("svg");
      });
  };

  var heroMap = document.querySelector("[data-hero-map]");
  if (heroMap) {
    window.YPHC.inlineMap(heroMap).then(function (svg) {
      if (reduceMotion) return;
      var reach = Array.prototype.slice.call(svg.querySelectorAll(".reach"));
      // light countries west to east
      var order = {};
      reach.forEach(function (p) {
        var name = p.getAttribute("data-name");
        var x = p.getBBox().x;
        order[name] = order[name] === undefined ? x : Math.min(order[name], x);
      });
      var names = Object.keys(order).sort(function (a, b) { return order[a] - order[b]; });
      reach.forEach(function (p) { p.style.setProperty("--i", names.indexOf(p.getAttribute("data-name"))); });
      heroMap.classList.add("is-live");
    }).catch(function () { /* the static image stays */ });
  }
})();
