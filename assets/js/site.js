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
