/* Gus Live News - builds the page from news-data.js. Prototype for entertainment only. */
(function () {
  "use strict";
  var N = window.NEWS || {};
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Fills a .slot with a photo, or a labeled placeholder showing where the image goes.
  function fillSlot(el, src, label, hint) {
    if (!el) return;
    function placeholder() {
      el.classList.add("empty");
      el.innerHTML = '<div class="slot-label"><span class="cam" aria-hidden="true">📷</span>' + esc(label) +
        "<small>" + esc(hint || "Image slot: add a file in gus-live-news/images/ and set its name in news-data.js") + "</small></div>";
    }
    if (!src) { placeholder(); return; }
    var img = new Image();
    img.alt = label; img.loading = "lazy";
    img.onerror = placeholder;
    img.src = src;
    el.innerHTML = ""; el.appendChild(img);
  }

  function youtubeId(url) {
    var m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  }

  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  // Brand + nav
  if (N.brand) {
    $("#brand-short").textContent = N.brand.short;
    $("#brand-name").textContent = N.brand.name;
    $("#footer-brand").textContent = N.brand.name;
  }
  $("#mainnav").innerHTML = (N.nav || []).map(function (n) { return '<a href="#top">' + esc(n) + "</a>"; }).join("");

  // Latest strip (duplicated for a seamless loop)
  var latest = (N.latest || []).map(function (l) { return "<span><b>" + esc(l.time) + "</b>" + esc(l.text) + "</span>"; }).join("");
  $("#latest-track").innerHTML = latest + latest;

  // Breaking hero
  var B = N.breaking || {};
  if (B.show === false) $("#breaking-tag").classList.add("hidden");
  $("#lead-headline").innerHTML = (B.headline || []).map(function (line, i) {
    return '<span class="line' + (i === 1 ? " alt" : "") + '">' + esc(line) + "</span>";
  }).join("");
  $("#lead-summary").textContent = B.summary || "";
  $("#lead-byline").textContent = B.byline || "";
  fillSlot($("#lead-photo"), B.photo, B.photoLabel || "Lead story photo");
  $("#lead-caption").textContent = B.photoCaption || "";

  // Marquee
  var words = (N.marquee || []).map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("");
  $("#marquee-track").innerHTML = words + words + words;

  // Live updates
  $("#timeline").innerHTML = (N.updates || []).map(function (u) {
    return '<li class="' + (u.isNew ? "new" : "") + '"><time>' + esc(u.time) + "</time>" +
      (u.isNew ? '<span class="new-badge">NEW</span>' : "") +
      "<h3>" + esc(u.text) + "</h3>" + (u.detail ? "<p>" + esc(u.detail) + "</p>" : "") + "</li>";
  }).join("");

  // Top stories
  var grid = $("#story-grid");
  grid.innerHTML = (N.stories || []).map(function (s, i) {
    return '<article class="story"><div class="slot" data-i="' + i + '"></div><div class="story-body">' +
      '<span class="story-tag">' + esc(s.tag) + "</span><h3>" + esc(s.headline) + '</h3><p class="story-meta">' + esc(s.meta) + "</p></div></article>";
  }).join("");
  (N.stories || []).forEach(function (s, i) {
    fillSlot(grid.querySelector('.slot[data-i="' + i + '"]'), s.photo, "Story photo: " + s.tag);
  });

  // On air
  var A = N.onAir || {};
  $("#player-title").textContent = A.title || "";
  var vid = youtubeId(A.video);
  if (vid) {
    $("#player").innerHTML = '<iframe src="https://www.youtube.com/embed/' + vid + '" title="' + esc(A.title || "Live stream") +
      '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  }
  $("#schedule").innerHTML = (A.schedule || []).map(function (s) {
    return '<li><span class="when">' + esc(s.when) + " · " + esc(s.time) + '</span><span class="show">' + esc(s.show) + "</span></li>";
  }).join("");

  // Alerts (prototype: nothing is sent)
  if (N.alerts) { $("#alerts-title").textContent = N.alerts.title; $("#alerts-text").textContent = N.alerts.text; }
  $("#alert-form").addEventListener("submit", function (e) {
    e.preventDefault();
    toast("🎭 Prototype only: no alerts are sent. Gus Gus appreciates the enthusiasm.");
    $("#alert-email").value = "";
  });

  // Footer
  $("#footer-links").innerHTML = (N.footerLinks || []).map(function (l) { return '<a href="#top">' + esc(l) + "</a>"; }).join(" · ");
  $("#legal-name").textContent = N.legalName || "";

  // Pause motion
  var mt = $("#motion-toggle");
  mt.addEventListener("click", function () {
    var p = document.body.classList.toggle("paused");
    mt.textContent = p ? "Play motion" : "Pause motion";
    mt.setAttribute("aria-pressed", p ? "true" : "false");
  });
})();
