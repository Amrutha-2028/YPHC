/* Impact page: interactive reach map linked to the country list */
(function () {
  "use strict";

  var holder = document.querySelector("[data-reach-map]");
  if (!holder || !window.YPHC) return;

  var tip = holder.querySelector(".map-tip");
  var chips = document.querySelectorAll(".country[data-country]");

  function highlight(svg, name, on) {
    svg.querySelectorAll('.reach[data-name="' + name + '"]').forEach(function (p) { p.classList.toggle("is-active", on); });
    chips.forEach(function (c) { if (c.getAttribute("data-country") === name) c.classList.toggle("is-active", on); });
  }

  function placeTip(svg, name, clientX, clientY) {
    var box = holder.getBoundingClientRect();
    if (clientX === undefined) {
      var parts = svg.querySelectorAll('.reach[data-name="' + name + '"]');
      if (!parts.length) return;
      var r = parts[0].getBoundingClientRect();
      clientX = r.left + r.width / 2;
      clientY = r.top;
    }
    tip.textContent = name;
    tip.style.left = clientX - box.left + "px";
    tip.style.top = clientY - box.top + "px";
    tip.classList.add("is-visible");
  }

  window.YPHC.inlineMap(holder).then(function (svg) {
    svg.addEventListener("mousemove", function (e) {
      var p = e.target.closest(".reach");
      svg.querySelectorAll(".reach.is-active").forEach(function (a) { a.classList.remove("is-active"); });
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      if (!p) { tip.classList.remove("is-visible"); return; }
      var name = p.getAttribute("data-name");
      highlight(svg, name, true);
      placeTip(svg, name, e.clientX, e.clientY);
    });
    svg.addEventListener("mouseleave", function () {
      tip.classList.remove("is-visible");
      svg.querySelectorAll(".reach.is-active").forEach(function (a) { a.classList.remove("is-active"); });
      chips.forEach(function (c) { c.classList.remove("is-active"); });
    });

    chips.forEach(function (chip) {
      var name = chip.getAttribute("data-country");
      var on = function () { highlight(svg, name, true); placeTip(svg, name); };
      var off = function () { highlight(svg, name, false); tip.classList.remove("is-visible"); };
      chip.addEventListener("mouseenter", on);
      chip.addEventListener("mouseleave", off);
      chip.addEventListener("focus", on);
      chip.addEventListener("blur", off);
    });
  }).catch(function () { /* static image stays */ });
})();
