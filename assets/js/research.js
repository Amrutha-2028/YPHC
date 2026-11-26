/* Renders research papers from papers.js.
   - [data-paper-list]  full list with covers and a details dialog (Research page)
   - [data-paper-index] short linked list (home page), limited by data-limit */
(function () {
  "use strict";

  var papers = window.YPHC_PAPERS || [];

  var icon = {
    arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    external: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 3h4v4M13 3L7 9"/></svg>'
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function cover(paper) {
    var box = el("div", "paper-cover");
    if (paper.image) {
      var img = el("img");
      img.src = paper.image;
      img.alt = "";
      img.loading = "lazy";
      box.appendChild(img);
    } else {
      box.appendChild(el("div", "cover-type cover-" + (paper.cover || "blue"), paper.field));
    }
    return box;
  }

  function meta(paper) {
    var p = el("p", "paper-meta");
    var lead = el("strong", null, paper.lead);
    p.append("Lead: ", lead);
    if (paper.team) p.append(document.createElement("br"), "Team: " + paper.team);
    return p;
  }

  /* ---- home page index ---- */
  document.querySelectorAll("[data-paper-index]").forEach(function (list) {
    var limit = parseInt(list.getAttribute("data-limit"), 10) || papers.length;
    papers.slice(0, limit).forEach(function (paper) {
      var li = el("li");
      var a = el("a");
      a.href = paper.link;
      a.target = "_blank";
      a.rel = "noopener";
      var text = el("div");
      text.append(el("span", "paper-field", paper.field), el("h3", null, paper.title));
      var m = el("p", "paper-meta", "Lead: " + paper.lead);
      text.appendChild(m);
      var go = el("span", "go");
      go.innerHTML = icon.external;
      a.append(text, go);
      a.setAttribute("aria-label", paper.title + ", opens the paper in a new tab");
      li.appendChild(a);
      list.appendChild(li);
    });
  });

  /* ---- research page list + dialog ---- */
  var list = document.querySelector("[data-paper-list]");
  if (!list) return;

  var dialog = document.getElementById("paper-dialog");
  var lastTrigger = null;

  function openPaper(paper, trigger) {
    lastTrigger = trigger;
    dialog.querySelector("[data-field]").textContent = paper.field;
    dialog.querySelector("[data-title]").textContent = paper.title;
    var metaHolder = dialog.querySelector("[data-meta]");
    metaHolder.replaceChildren(meta(paper));
    dialog.querySelector("[data-summary]").textContent = paper.summary;
    dialog.querySelector("[data-link]").href = paper.link;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else window.open(paper.link, "_blank", "noopener");
  }

  if (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    dialog.addEventListener("close", function () { if (lastTrigger) lastTrigger.focus(); });
  }

  papers.forEach(function (paper) {
    var li = el("li", "paper");
    li.appendChild(cover(paper));

    var body = el("div");
    body.append(el("span", "paper-field", paper.field), el("h3", null, paper.title), meta(paper));
    li.appendChild(body);

    var actions = el("div", "paper-actions");
    var more = el("button", "btn btn-secondary btn-sm", "Read summary");
    more.type = "button";
    more.addEventListener("click", function () { openPaper(paper, more); });
    var open = el("a", "btn btn-primary btn-sm");
    open.href = paper.link;
    open.target = "_blank";
    open.rel = "noopener";
    open.innerHTML = "Open paper " + icon.external;
    open.setAttribute("aria-label", "Open paper: " + paper.title + " (new tab)");
    actions.append(more, open);
    li.appendChild(actions);

    list.appendChild(li);
  });

  var count = document.querySelector("[data-paper-count]");
  if (count) count.textContent = papers.length;
})();
