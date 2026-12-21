/* ==========================================================================
   GusHarmony.com  -  shared script
   Builds the ticker, nav, footer and every card from data.js, then wires up
   countdowns, toasts, money rain and the Gus Gus Matchmaker.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.GUS || {};
  var page = document.body.getAttribute("data-page") || "home";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function rand(min, max) { return Math.random() * (max - min) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function money(n) {
    var whole = Math.abs(n - Math.round(n)) < 0.001;
    return "$" + (whole ? Math.round(n).toLocaleString("en-US") : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }
  function gavels(n) { return new Array(n + 1).join("🔨"); }
  function stars(n) { return new Array(n + 1).join("⭐"); }
  function initialsOf(name) {
    var parts = String(name).replace(/[^A-Za-zÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean);
    if (!parts.length) return "GG";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }
  function photo(src, initials, alt, extraClass, eager, inner) {
    return '<div class="photo ' + (extraClass || "") + '" data-photo="' + src + '" data-initials="' + initials +
      '" data-alt="' + String(alt).replace(/"/g, "&quot;") + '"' + (eager ? ' data-eager="1"' : "") + ">" + (inner || "") + "</div>";
  }

  /* Loads each [data-photo]; if the file is missing, swaps in a green-and-gold monogram tile. */
  function hydratePhotos(root) {
    $$("[data-photo]:not([data-ready])", root).forEach(function (el) {
      el.setAttribute("data-ready", "1");
      var src = el.getAttribute("data-photo");
      var initials = el.getAttribute("data-initials") || "GG";
      if (src === "avatar") {
        var a = document.createElement("div");
        a.className = "avatar-default";
        a.setAttribute("role", "img");
        a.setAttribute("aria-label", (el.getAttribute("data-alt") || "Profile") + " (no photo)");
        a.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="19"/><path d="M12 100c0-22 17-36 38-36s38 14 38 36z"/></svg>';
        el.appendChild(a);
        return;
      }
      var img = new Image();
      img.alt = el.getAttribute("data-alt") || "";
      img.decoding = "async";
      var pos = el.getAttribute("data-pos") || (el.parentNode && el.parentNode.getAttribute && el.parentNode.getAttribute("data-pos"));
      if (pos) img.style.objectPosition = pos;
      if (!el.getAttribute("data-eager")) img.loading = "lazy";
      img.onerror = function () {
        img.remove();
        var m = document.createElement("div");
        m.className = "monogram";
        m.setAttribute("role", "img");
        m.setAttribute("aria-label", img.alt || initials);
        m.innerHTML = "<b></b><small></small>";
        m.firstChild.textContent = initials;
        m.lastChild.textContent = src.indexOf("images/people") === 0 || src.indexOf("images/stock") === 0 ? "" : src;
        el.appendChild(m);
      };
      img.src = src;
      el.insertBefore(img, el.firstChild);
    });
  }

  /* ---------- toast + money rain ---------- */
  var toastBox = document.createElement("div");
  toastBox.className = "toasts";
  toastBox.setAttribute("aria-live", "polite");
  document.body.appendChild(toastBox);

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    toastBox.appendChild(t);
    while (toastBox.children.length > 3) toastBox.removeChild(toastBox.firstChild);
    setTimeout(function () {
      t.classList.add("out");
      setTimeout(function () { t.remove(); }, 320);
    }, 3200);
  }

  function rain(emojis, count) {
    if (reduceMotion) return;
    emojis = emojis || ["💵", "💸", "🪙", "💚"];
    count = count || 34;
    var existing = $$(".rain").length;
    if (existing > 110) return;
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.className = "rain";
      s.textContent = pick(emojis);
      s.style.setProperty("--x", rand(0, 98).toFixed(1) + "%");
      s.style.setProperty("--s", Math.round(rand(20, 42)) + "px");
      s.style.setProperty("--d", rand(2.2, 4.2).toFixed(2) + "s");
      s.style.setProperty("--delay", rand(0, 0.9).toFixed(2) + "s");
      s.style.setProperty("--sway", Math.round(rand(-90, 90)) + "px");
      s.style.setProperty("--spin", Math.round(rand(-720, 720)) + "deg");
      s.addEventListener("animationend", function (e) { e.target.remove(); });
      document.body.appendChild(s);
    }
  }

  var bidCount = 0;
  function bidToast() {
    var list = D.bidToasts || ["💸 Bid received! Gus Gus is counting the cash."];
    toast(bidCount === 0 ? list[0] : pick(list));
    bidCount++;
    rain();
  }

  /* ---------- ticker + nav + footer ---------- */
  function buildChrome() {
    var top = $("#site-top");
    if (top) {
      var items = (D.ticker || []).map(function (t) { return "<span>" + t + "</span>"; }).join("");
      var links = [
        ["index.html", "Home", "home"],
        ["auctions.html", "Live Auctions", "auctions"],
        ["sold.html", "Sold Out", "sold"]
      ].map(function (l) {
        return '<li><a href="' + l[0] + '"' + (page === l[2] ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>";
      }).join("");
      top.innerHTML =
        '<div class="ticker" role="region" aria-label="Gus Gus news ticker">' +
          '<div class="ticker-label"><i></i><span>Gus News</span></div>' +
          '<div class="ticker-track">' + items + items.replace(/<span>/g, '<span aria-hidden="true">') + "</div>" +
        "</div>" +
        '<header class="nav"><div class="container nav-inner">' +
          '<a class="logo" href="index.html" aria-label="GusHarmony.com home"><span class="logo-coin" aria-hidden="true">$</span>' +
          '<span class="logo-text">Gus<em>Harmony</em>.com</span></a>' +
          '<button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
          '<ul class="nav-links" id="nav-links">' + links +
            '<li><a class="btn btn-gold" href="index.html#matchmaker">Let Gus Gus Pick <span class="heartbeat">💚</span></a></li></ul>' +
        "</div></header>";
      var toggle = $(".nav-toggle", top), menu = $("#nav-links", top);
      toggle.addEventListener("click", function () {
        var open = menu.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
      $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }); });
    }

    var foot = $("#site-footer");
    if (foot) {
      foot.innerHTML =
        '<footer class="footer"><div class="container">' +
          '<div class="footer-grid">' +
            '<div><a class="logo" href="index.html"><span class="logo-coin" aria-hidden="true">$</span><span class="logo-text">Gus<em>Harmony</em>.com</span></a>' +
              '<p class="about">The world\'s greatest matchmaker and love auctioneer, Gus Heredia, known to friends, family and the entire room as <b>Gus Gus</b>. The coolest man alive.</p></div>' +
            '<div><h4>Explore</h4><ul><li><a href="index.html">Home</a></li><li><a href="auctions.html">Live Auctions</a></li><li><a href="sold.html">Sold Out: Hall of Fame</a></li><li><a href="index.html#matchmaker">Let Gus Gus Pick 💚</a></li></ul></div>' +
            '<div><h4>Customer Care</h4><ul>' +
              '<li><a class="joke" href="#" data-toast="📣 GUS GUS! (Did that work? Gus Gus heard it.)">Customer Service: yell "GUS GUS!"</a></li>' +
              '<li><a class="joke" href="#" data-toast="😂 Refunds: lol. Gus Gus appreciates your sense of humor.">Refunds: lol</a></li>' +
              '<li><a class="joke" href="#" data-toast="🕰️ Office hours: whenever Gus Gus feels like it. Right now Gus Gus feels like it.">Office hours: whenever Gus Gus feels like it</a></li>' +
            "</ul></div>" +
          "</div>" +
          '<p class="fine">A private, just-for-fun parody. No humans were actually sold. All bids are paid in laughs.</p>' +
        "</div></footer>";
      $$(".joke", foot).forEach(function (a) {
        a.addEventListener("click", function (e) { e.preventDefault(); toast(a.getAttribute("data-toast")); rain(["💚", "🪙"], 14); });
      });
    }
  }

  /* ---------- HOME: hero decorations ---------- */
  function buildHeroDecor() {
    $$("[data-stack]").forEach(function (el) {
      var n = parseInt(el.getAttribute("data-stack"), 10) || 6, h = "";
      for (var i = 0; i < n; i++) h += '<i style="--k:' + i + '"></i>';
      el.innerHTML = h;
    });
    var f = $(".floaties");
    if (f) {
      var spots = [
        ["💵", "2%", "10%", 2.4], ["🪙", "96%", "4%", 1.7], ["💚", "99%", "34%", 2.0], ["💸", "1%", "46%", 2.2],
        ["🪙", "6%", "74%", 1.6], ["💵", "97%", "62%", 2.4], ["💚", "14%", "26%", 1.4]
      ];
      f.innerHTML = spots.map(function (s, i) {
        return '<span aria-hidden="true" style="left:' + s[1] + ";top:" + s[2] + ";--fs:" + s[3] + "rem;--dur:" + (6 + (i % 4)) + "s;--del:-" + i * 0.9 + 's">' + s[0] + "</span>";
      }).join("");
    }
  }

  /* ---------- HOME: dimensions, stories ---------- */
  function renderDimensions() {
    var box = $("#dim-grid");
    if (!box) return;
    box.innerHTML = (D.dimensions || []).map(function (d, i) {
      return '<article class="dim reveal d' + (i % 3 + 1) + '"><div class="ic" aria-hidden="true">' + d.icon + "</div><h3>" + d.name + "</h3><p>" + d.joke +
        '</p><div class="meter" role="img" aria-label="' + d.name + ": " + d.score + ' out of 100"><i style="--v:' + d.score + '%"></i></div>' +
        '<div class="score"><span>Gus-patibility</span><span>' + (d.score === 100 ? "100%+" : d.score + "%") + "</span></div></article>";
    }).join("");
  }

  function renderGallery() {
    var box = $("#gallery");
    if (!box) return;
    box.innerHTML = (D.gallery || []).map(function (g, i) {
      return '<figure class="g-item' + (g.big ? " big" : "") + ' reveal d' + (i % 3 + 1) + '"' + (g.pos ? ' data-pos="' + g.pos + '"' : "") + ">" + photo(g.photo, g.initials, g.caption, "") +
        "<figcaption>" + g.caption + "</figcaption></figure>";
    }).join("");
  }

  function renderStories() {
    var box = $("#stories");
    if (!box) return;
    box.innerHTML = (D.couples || []).map(function (c, i) {
      return '<article class="story reveal d' + (i % 3 + 1) + '">' +
        photo(c.photo, c.initials, c.names + ", a Gus-approved couple", "", false, '<span class="sold-chip">💚 MATCHED</span>') +
        '<div class="story-body"><h3>' + c.names + "</h3><p>" + c.caption + '</p><div class="stars" aria-label="5 gavels out of 5">' + gavels(5) + "</div></div></article>";
    }).join("");
  }

  /* ---------- AUCTIONS ---------- */
  var timers = [];
  function fmtClock(sec) {
    sec = Math.max(0, sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return [h, m, s].map(function (v) { return String(v).padStart(2, "0"); }).join(":");
  }

  function renderLots() {
    var box = $("#lots");
    if (!box) return;
    var lots = D.lots || [];
    box.innerHTML = lots.map(function (l, i) {
      var cls = "lot reveal" + (l.layout ? " " + l.layout : "");
      var feat = l.layout === "feature";
      return '<article class="' + cls + '" data-lot="' + i + '"' + (l.pos ? ' data-pos="' + l.pos + '"' : "") + ">" +
        photo(l.photo, l.initials, l.name + ", " + l.nick, "", false,
          '<span class="rank" aria-label="Rank ' + (i + 1) + '">#' + (i + 1) + "</span>" +
          '<span class="live"><i></i>LIVE</span>' +
          '<span class="ribbon">' + l.nick + "</span>") +
        '<div class="lot-body">' +
          (feat ? '<span class="top-lot">' + (l.badge || "👑 Top Lot Tonight") + "</span>" : "") +
          "<h3>" + l.name + "</h3>" +
          '<p class="bio">' + l.bio + "</p>" +
          '<div class="bidline"><div class="bid-amt"><small>Current highest bid</small>' + money(l.bid) +
            (l.bidNote ? "<em>" + l.bidNote + "</em>" : "") + '</div><div class="gavels" aria-label="' + l.gavels + ' gavels out of 5">' + gavels(l.gavels) + "</div></div>" +
          '<div class="timer">⏱ Gavel drops in <b data-countdown="' + i + '">' + fmtClock(l.ends) + "</b></div>" +
          '<button class="btn btn-gold btn-block' + (feat ? " btn-lg" : "") + '" type="button" data-bid="' + i + '">Place Bid 🔨</button>' +
        "</div></article>";
    }).join("");
    $$("[data-bid]", box).forEach(function (b) { b.addEventListener("click", bidToast); });

    timers = lots.map(function (l) { return Date.now() + l.ends * 1000; });
    function tick() {
      $$("[data-countdown]", box).forEach(function (el) {
        var i = +el.getAttribute("data-countdown");
        var left = Math.round((timers[i] - Date.now()) / 1000);
        if (left <= 0) {
          timers[i] = Date.now() + Math.round(rand(1800, 7200)) * 1000;
          left = Math.round((timers[i] - Date.now()) / 1000);
          var t = el.parentNode; t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
          toast("🔨 Going once… going twice… Gus Gus is just getting started. Timer reset!");
        }
        el.textContent = fmtClock(left);
      });
    }
    setInterval(tick, 1000);
  }

  function renderLeaderboard() {
    var body = $("#leaderboard");
    if (!body) return;
    var medals = ["🥇", "🥈", "🥉"];
    body.innerHTML = (D.lots || []).map(function (l, i) {
      return '<tr><td class="rk">' + (medals[i] || "#" + (i + 1)) + (i < 3 ? " #" + (i + 1) : "") + '</td><td class="nm">' + l.name + '</td><td class="nk">' + l.nick +
        '</td><td class="num">' + money(l.bid) + (l.bidNote ? ' <span style="font-family:var(--ff-body);font-weight:500;font-size:.78rem;display:block;color:var(--green-700)">' + l.bidNote + "</span>" : "") +
        '</td><td class="gavels" aria-label="' + l.gavels + ' of 5 gavels">' + gavels(l.gavels) + "</td></tr>";
    }).join("");
    var total = (D.lots || []).reduce(function (a, l) { return a + l.bid; }, 0);
    var tb = $("#board-total"); if (tb) tb.textContent = money(total);
    var s1 = $("#stat-lots"); if (s1) s1.textContent = (D.lots || []).length;
    var s2 = $("#stat-total"); if (s2) s2.textContent = money(total);
  }

  /* ---------- SOLD ---------- */
  function renderSold() {
    var box = $("#sold-lots");
    if (!box) return;
    var items = D.sold || [];
    box.innerHTML = items.map(function (l, i) {
      var feat = l.layout === "feature";
      return '<article class="lot reveal' + (l.layout ? " " + l.layout : "") + '"' + (l.pos ? ' data-pos="' + l.pos + '"' : "") + ">" +
        photo(l.photo, l.initials, l.name + ", " + l.nick, "", false,
          '<span class="rank">#' + (i + 1) + "</span>" +
          '<span class="stamp" aria-hidden="true">SOLD</span>' +
          '<span class="ribbon">' + l.nick + "</span>") +
        '<div class="lot-body">' +
          (feat ? '<span class="top-lot">👑 Record-Breaking Sale</span>' : "") +
          "<h3>" + l.name + "</h3>" +
          '<p class="bio">' + l.bio + "</p>" +
          '<div class="bought">💚 <span>Bought by <b>' + l.buyer + "</b></span></div>" +
          '<div class="bidline"><div class="bid-amt hammer"><small>Final hammer price</small>' + money(l.price) + "</div></div>" +
          '<button class="btn btn-gold btn-block' + (feat ? " btn-lg" : "") + '" type="button" data-congrats>Congratulate 🎉</button>' +
        "</div></article>";
    }).join("");
    $$("[data-congrats]", box).forEach(function (b) {
      b.addEventListener("click", function () { toast(pick(D.congratsToasts || ["🎉 Congratulations sent!"])); rain(["🎉", "💚", "💵", "🥂"], 30); });
    });

    var rows = $("#sold-rows");
    if (rows) {
      rows.innerHTML = items.map(function (l, i) {
        return '<tr><td class="rk">#' + (i + 1) + '</td><td class="nm">' + l.name + '<br><span class="nk">' + l.nick + '</span></td><td>' + l.buyer + '</td><td class="num">' + money(l.price) + "</td></tr>";
      }).join("");
    }
    var total = items.reduce(function (a, l) { return a + l.price; }, 0);
    ["#sold-total", "#sold-total-big", "#sold-total-hero"].forEach(function (s) { var el = $(s); if (el) el.textContent = money(total); });
    var c = $("#sold-count"); if (c) c.textContent = items.length;
  }

  /* ---------- MATCHMAKER ---------- */
  function setupMatchmaker() {
    var form = $("#mm-form");
    if (!form) return;
    var input = $("#mm-name"), stage = $("#mm-stage"), busy = false, last = "";
    var pool = (D.lots || []).slice();
    var ethanTries = 0, yariTries = 0;
    var yariNames = ["yarimendoza", "yaritzelmendoza", "yardsaleyarimendoza", "yardsaleyaritzelmendoza"];
    var reserved = ["ethangramly", "yardsaleyaritzelmendoza"];
    var yariLines = [
      "Gus Gus didn't even blink. Yari + Ethan. 100% destiny, 0% yard sale.",
      "Gus Gus checked again. Still Ethan. The $5,000,000 Heartthrob is all yours.",
      "Press that button all you want. Gus Gus already decided: Ethan.",
      "The most valuable lot in the building, matched with the NOT-a-yard-sale-price queen. Gus Gus is crying.",
      "The gavel has spoken. Ethan. Case closed. Gus Gus is booking the venue."
    ];
    var goBtn = $("button[type=submit]", form);
    var goLabel = goBtn.innerHTML;
    function lockState() {
      var picked = !!$("input[name=sex]:checked", form);
      goBtn.classList.toggle("locked", !picked);
      goBtn.setAttribute("aria-disabled", picked ? "false" : "true");
      goBtn.innerHTML = picked ? goLabel : "🔒 Pick Guy or Girl first";
    }
    $$("input[name=sex]", form).forEach(function (r) {
      r.addEventListener("change", function () { $("#mm-sex", form).classList.remove("shake"); lockState(); });
    });
    lockState();
    function norm(v) { return String(v).toLowerCase().replace(/[^a-z]/g, ""); }
    function findLot(n) { for (var k = 0; k < pool.length; k++) { if (pool[k].name === n) return pool[k]; } return null; }
    var ethanLines = [
      "Gus Gus didn't even need the 29½ dimensions for this one. 100% destiny.",
      "Gus Gus checked again. Still Yari. Gus Gus is never wrong.",
      "You can press that button all day. Gus Gus already decided: Yari.",
      "The $5,000,000 Heartthrob + the NOT-a-yard-sale-price queen. Gus Gus calls it the deal of the century.",
      "Gus Gus asked the gavel. The gavel said Yari. Case closed."
    ];

    function idle() {
      stage.innerHTML = '<div class="mm-idle"><span class="big-emoji" aria-hidden="true">🔨</span>Type your first and last name, hit the button, and let Gus Gus do what Gus Gus does best.</div>';
    }
    idle();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var name = input.value.trim().replace(/\s+/g, " ");
      var words = name.split(" ").filter(function (w) { return /[A-Za-zÀ-ÿ]{2,}/.test(w); });
      if (words.length < 2) {
        input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
        input.focus();
        toast(name ? "✋ You have to put your first AND last name. Gus Gus doesn't do first-name-only." : "🎤 You have to put your first and last name so Gus Gus can size you up!");
        return;
      }
      var sexEl = $("input[name=sex]:checked", form);
      var sexBox = $("#mm-sex", form);
      if (!sexEl) {
        sexBox.classList.remove("shake"); void sexBox.offsetWidth; sexBox.classList.add("shake");
        toast("🤔 Gus Gus needs to know: are you a guy or a girl?");
        return;
      }
      var mySex = sexEl.value;
      busy = true;
      var btn = $("button[type=submit]", form); btn.disabled = true; btn.style.opacity = ".7";

      var msgs = D.thinking || ["Gus Gus is thinking…"], mi = 0;
      stage.innerHTML = '<div class="mm-think"><span class="gavel" aria-hidden="true">🔨</span><p></p></div>';
      var p = $("p", stage);
      function setMsg() { p.textContent = msgs[mi % msgs.length].replace(/…$/, ""); mi++; }
      setMsg();
      var msgTimer = setInterval(setMsg, 700);

      setTimeout(function () {
        clearInterval(msgTimer);
        var isEthan = norm(name) === "ethangramly" && mySex === "m";
        var isYari = yariNames.indexOf(norm(name)) !== -1 && mySex === "f";
        var want = mySex === "m" ? "f" : "m";
        var cands = pool.filter(function (p) { return p.sex === want && norm(p.name) !== norm(name) && reserved.indexOf(norm(p.name)) === -1; });
        if (!cands.length) cands = pool.filter(function (p) { return reserved.indexOf(norm(p.name)) === -1; });
        var yari = findLot("Yard Sale Yaritzel Mendoza");
        var ethan = findLot("Ethan Gramly");
        var m, score, line;
        if (isEthan && yari) {
          m = yari; score = 100;
          line = ethanLines[ethanTries % ethanLines.length]; ethanTries++;
        } else if (isYari && ethan) {
          m = ethan; score = 100;
          line = yariLines[yariTries % yariLines.length]; yariTries++;
        } else {
          var idx, tries = 0;
          do { idx = Math.floor(Math.random() * cands.length); tries++; }
          while (cands.length > 1 && tries < 50 && cands[idx].name === last);
          last = cands[idx].name;
          m = cands[idx];
          score = Math.round(rand(88, 100));
          line = pick(D.oneLiners || ["Gus Gus gives this match 5 gavels out of 5."]);
        }

        stage.innerHTML =
          '<div class="match">' + photo(m.photo, m.initials, m.name, "") +
          "<div>" +
            '<small class="pre"></small><h3></h3><div class="nick"></div>' +
            '<div class="score-line"><span class="pct">0%</span><span class="pct-label">Gus-patible</span></div>' +
            '<p class="oneliner"></p>' +
            '<div class="gavels" aria-label="5 gavels out of 5">' + gavels(5) + "</div>" +
            '<div class="actions" style="margin-top:1rem"><a class="btn btn-gold" href="auctions.html">Bid on this match 🔨</a>' +
            '<button class="btn btn-dark" type="button" id="mm-again">Try again 💚</button></div>' +
          "</div></div>";
        hydratePhotos(stage);
        $(".pre", stage).textContent = "Gus Gus pairs " + name + " with…";
        $("h3", stage).textContent = m.name;
        $(".nick", stage).textContent = m.nick;
        $(".oneliner", stage).textContent = line;
        var pct = $(".pct", stage);
        if (reduceMotion) { pct.textContent = score + "%"; }
        else {
          var start = performance.now();
          (function step(now) {
            var t = Math.min(1, (now - start) / 1100);
            pct.textContent = Math.round(score * (1 - Math.pow(1 - t, 3))) + "%";
            if (t < 1) requestAnimationFrame(step);
          })(start);
        }
        rain(["💵", "💵", "💵", "💚"], 40);
        $("#mm-again", stage).addEventListener("click", function () {
          if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event("submit", { cancelable: true }));
        });
        busy = false; btn.disabled = false; btn.style.opacity = "";
      }, 2400);
    });
  }

  /* ---------- fade in on scroll ---------- */
  function setupReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- go ---------- */
  buildChrome();
  buildHeroDecor();
  renderDimensions();
  renderGallery();
  renderStories();
  renderLots();
  renderLeaderboard();
  renderSold();
  setupMatchmaker();
  hydratePhotos(document);
  setupReveal();

  // Any element with data-bid / data-toast outside the generated cards
  $$("[data-toast]:not(.joke)").forEach(function (el) {
    el.addEventListener("click", function () { toast(el.getAttribute("data-toast")); });
  });

  window.GusSite = { toast: toast, rain: rain };
})();
