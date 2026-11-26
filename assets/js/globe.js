/* Home page hero: interactive 3D globe showing the countries where YPHC has members.
   Loads the globe library only when WebGL is available; otherwise the flat map stays. */
(function () {
  "use strict";

  var wrap = document.querySelector("[data-globe]");
  if (!wrap) return;

  var stage = wrap.querySelector(".globe-stage");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(pointer: coarse)").matches;

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }
  if (!hasWebGL()) { wrap.classList.add("is-fallback"); return; }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Guam is too small for the country outlines, so it is drawn as a point
  var extraPoints = [{ name: "Guam", lat: 13.44, lng: 144.79 }];

  function centroids(features) {
    return features.map(function (f) {
      return { name: f.properties.name, lat: f.properties.lat, lng: f.properties.lng };
    }).concat(extraPoints);
  }

  // A simple collaboration network: each country links to two others across the map
  function buildArcs(places) {
    var sorted = places.slice().sort(function (a, b) { return a.lng - b.lng; });
    var arcs = [];
    sorted.forEach(function (p, i) {
      [5, 11].forEach(function (step) {
        var q = sorted[(i + step) % sorted.length];
        arcs.push({ startLat: p.lat, startLng: p.lng, endLat: q.lat, endLng: q.lng, delay: (i * 397) % 3000 });
      });
    });
    return arcs;
  }

  function init(geo) {
    var features = geo.features;
    var places = centroids(features);
    var hovered = null;

    var globe = new window.Globe(stage, {
      rendererConfig: { antialias: true, alpha: true, powerPreference: "low-power" },
      animateIn: !reduceMotion
    })
      .backgroundColor("rgba(0,0,0,0)")
      .globeImageUrl("assets/img/earth-blue-marble.jpg")
      .showAtmosphere(true)
      .atmosphereColor("#6fb1ff")
      .atmosphereAltitude(0.22)
      .polygonsData(features)
      .polygonAltitude(function (d) { return d === hovered ? 0.035 : 0.012; })
      .polygonCapColor(function (d) { return d === hovered ? "rgba(152, 214, 102, 0.95)" : "rgba(116, 190, 72, 0.6)"; })
      .polygonSideColor(function () { return "rgba(116, 190, 72, 0.25)"; })
      .polygonStrokeColor(function () { return "rgba(220, 245, 200, 0.9)"; })
      .polygonsTransitionDuration(300)
      .polygonLabel(function (d) { return '<div class="globe-tip">' + d.properties.name + "</div>"; })
      .onPolygonHover(function (d) {
        hovered = d || null;
        globe.polygonAltitude(globe.polygonAltitude());
        globe.polygonCapColor(globe.polygonCapColor());
        stage.style.cursor = d ? "pointer" : "grab";
      })
      .pointsData(extraPoints)
      .pointColor(function () { return "#98d666"; })
      .pointAltitude(0.02)
      .pointRadius(0.6)
      .pointLabel(function (d) { return '<div class="globe-tip">' + d.name + "</div>"; })
      .ringsData(places)
      .ringColor(function () { return function (t) { return "rgba(152, 214, 102," + (1 - t) * 0.8 + ")"; }; })
      .ringMaxRadius(3.2)
      .ringPropagationSpeed(reduceMotion ? 0 : 1.6)
      .ringRepeatPeriod(2400)
      .arcsData(buildArcs(places))
      .arcColor(function () { return ["rgba(140, 194, 245, 0.08)", "rgba(140, 194, 245, 0.85)", "rgba(152, 214, 102, 0.08)"]; })
      .arcStroke(0.45)
      .arcAltitudeAutoScale(0.42)
      .arcDashLength(0.45)
      .arcDashGap(1.6)
      .arcDashInitialGap(function (d) { return d.delay / 1000; })
      .arcDashAnimateTime(reduceMotion ? 0 : 4200);

    // Brighter, slightly glossy ocean
    var mat = globe.globeMaterial();
    if (mat) { mat.shininess = 12; if (mat.specular) mat.specular.set("#1f3f66"); }

    var controls = globe.controls();
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.55;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.75;

    // On phones, dragging the globe would trap page scrolling, so it only turns by itself
    if (coarse) {
      controls.enabled = false;
      globe.enablePointerInteraction(false);
    }

    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    globe.pointOfView({ lat: 22, lng: 60, altitude: 2.15 }, 0);

    function size() {
      var r = stage.getBoundingClientRect();
      globe.width(r.width).height(r.height);
    }
    size();
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(stage);
    else window.addEventListener("resize", size);

    globe.onGlobeReady(function () { wrap.classList.add("is-ready"); });

    // Stop rendering while the hero is off screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) globe.resumeAnimation(); else globe.pauseAnimation(); });
      }).observe(wrap);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) globe.pauseAnimation(); else globe.resumeAnimation();
    });
  }

  var start = function () {
    Promise.all([
      loadScript("assets/vendor/globe.gl-2.46.2.min.js"),
      fetch("assets/data/reach-countries.geojson").then(function (r) { return r.json(); })
    ]).then(function (res) { init(res[1]); })
      .catch(function () { wrap.classList.add("is-fallback"); });
  };

  // Let the page paint first, then bring in the globe
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
