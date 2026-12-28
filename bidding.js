/* ==========================================================================
   GusHarmony.com  -  live shared bidding (play money only)
   Everyone's bids live in one small database. This file shows them, places
   bids, and lets Gus Gus call the action. All rules are enforced by the
   database (supabase/schema.sql), so nothing here can be used to cheat.
   ========================================================================== */
(function () {
  "use strict";

  var API = "https://gopzkdcbrnrzqcorizrd.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_A43XqbS21T9HGJ_3480CVw_Y60Rzvnz"; // public by design, safe to share
  var EMOJIS = ["🦄", "🐯", "🦅", "🐸", "🐙", "🦖", "🌮", "🥑", "🍕", "🎸", "🚀", "👑"];
  var POLL_MS = 3000;

  var G = window.GusSite, D = window.GUS || {};
  var booth = document.getElementById("booth");
  if (!G || !booth) return;

  var state = null;          // last full answer from the database
  var clockSkew = 0;         // database clock minus this device's clock, in seconds
  var busy = false, fails = 0, pending = null, pollTimer = null, rolledOver = false;
  var lastSpoke = 0, calledOut = "";
  var saved = load();        // { token, leads, round, muted }
  var lots = {};             // lot id -> { data, card, drawn }

  (D.lots || []).forEach(function (l) {
    var id = G.lotId(l.name);
    lots[id] = { data: l, card: document.querySelector('[data-lot="' + id + '"]'), drawn: "" };
  });

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function key(s) { return String(s).toLowerCase().replace(/[^a-z]/g, ""); }
  function now() { return Date.now() / 1000 + clockSkew; }
  function first(name) { return String(name).split(" ")[0]; }
  function load() { try { return JSON.parse(localStorage.getItem("gus-paddle")) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem("gus-paddle", JSON.stringify(saved)); } catch (e) { /* private browsing: paddle lasts until the tab closes */ } }

  /* $5,100,000 -> $5.1M, but only when nothing gets rounded away. */
  function short(n) {
    var big = n >= 1e6 ? [n / 1e6, "M"] : n >= 1e4 ? [n / 1e3, "K"] : null;
    if (!big || Math.abs(big[0] * 100 - Math.round(big[0] * 100)) > 1e-6) return G.money(n);
    return "$" + (+big[0].toFixed(2)) + big[1];
  }
  function who(b) { return b.emoji + " " + b.name + (b.number ? ", Paddle " + b.number : ""); }

  function call(fn, args) {
    var stop = new AbortController();
    var t = setTimeout(function () { stop.abort(); }, 10000);
    return fetch(API + fn, {
      method: "POST", signal: stop.signal, body: JSON.stringify(args || {}),
      headers: { apikey: KEY, "Content-Type": "application/json" }
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).finally(function () { clearTimeout(t); });
  }

  /* A wooden gavel knock, only ever after the visitor taps something. */
  var audio = null;
  function knock(times) {
    if (saved.muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      for (var i = 0; i < times; i++) {
        var t = audio.currentTime + i * 0.17, o = audio.createOscillator(), g = audio.createGain();
        o.type = "triangle"; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.09);
        g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.15);
      }
    } catch (e) { /* no sound on this device */ }
  }

  /* ---------- the booth: Gus Gus on the mic + your paddle ---------- */
  booth.innerHTML =
    '<div class="caller"><img src="images/gus.jpg" alt="Gus Gus, your auctioneer" width="96" height="96">' +
      '<div class="bubble"><b>Gus Gus on the mic</b><p id="caller-line">Warming up the microphone…</p></div></div>' +
    '<div class="my-paddle" id="my-paddle"></div><p class="sr-only" role="status" id="caller-status"></p>';

  function say(line, isBid) {
    var p = $("#caller-line");
    p.textContent = line;
    lastSpoke = Date.now();
    var b = p.parentNode; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    if (isBid) $("#caller-status").textContent = line;
  }

  var idleLines = [
    "Don't be shy. Gus Gus can see you hovering over that button.",
    "Somebody's future spouse is going for less than a used boat. Just saying.",
    "Gus Gus accepts bids, compliments and casseroles.",
    "Your paddle is not a fan. Raise it.",
    "Remember, folks: you can't put a price on love. But Gus Gus did, and it's right there on the card.",
    "Gus Gus has seen faster hands at a potluck. Let's go!"
  ];

  function announce(id, lot) {
    var b = lot.recent[0], next = short(lot.price + lot.step), name = first(lots[id].data.name);
    say(G.pick([
      "I have " + G.money(b.amount) + " for " + name + " from " + who(b) + "! Do I hear " + next + "?",
      who(b) + " says " + G.money(b.amount) + " for " + name + "! Who's got " + next + "? Anybody? Cousin? Anybody?",
      "WOW! " + G.money(b.amount) + " for " + name + "! " + who(b) + " came to play. " + next + " takes it back!",
      "Gus Gus heard " + G.money(b.amount) + " for " + name + " and Gus Gus got goosebumps. Nice one, " + b.name + "!"
    ]), true);
  }

  function drawPaddle() {
    var box = $("#my-paddle"), me = state && state.me;
    var html = me
      ? '<div class="paddle-face" aria-hidden="true"><span>' + esc(me.emoji) + "</span><b>" + me.number + "</b></div>" +
        '<div><small>Paddle ' + me.number + " · " + esc(me.name) + "</small><strong>" + G.money(me.available) + "</strong>" +
        '<span class="gb">Gus Bucks ready to bid' + (me.leads.length ? " · winning " + me.leads.length : "") + "</span></div>"
      : '<div class="paddle-face empty" aria-hidden="true"><span>✋</span><b>?</b></div>' +
        '<div><small>Play money only</small><button class="btn btn-gold" type="button" data-join>Grab a paddle 🏓</button>' +
        '<span class="gb">' + (state ? "You start with " + short(state.budget) + " in Gus Bucks" : "Free, takes five seconds") + "</span></div>";
    html += '<button class="mute" type="button" data-mute aria-pressed="' + !!saved.muted + '" aria-label="Mute the gavel sound">' + (saved.muted ? "🔇" : "🔊") + "</button>";
    if (box.innerHTML !== html) box.innerHTML = html;
  }

  /* ---------- cards ---------- */
  function winningBy(lot) {
    var me = state.me, top = lot.recent[0];
    if (!me || !top) return false;
    return top.number ? top.number === me.number : key(top.name) === key(me.name);
  }

  function drawRaise(id, lot) {
    var me = state.me, box = $("[data-raise]", lots[id].card), html;
    var min = lot.price + lot.step, cash = me ? me.available : state.budget;
    function button(cls, amount, label, extra) {
      return '<button type="button" class="' + cls + '" data-amount="' + amount + '" aria-label="Bid ' + G.money(amount) + " on " + lots[id].data.name + '"' + (extra || "") + ">" + label + "</button>";
    }
    if (me && key(me.name) === key(lots[id].data.name)) html = '<p class="note">🪞 That\'s you! Sit back and watch them fight over you.</p>';
    else if (winningBy(lot)) html = '<p class="note win">👑 You\'re winning! Gus Gus is already writing the toast.</p>';
    else if (min > cash) html = '<p class="note">💸 The next bid is ' + G.money(min) + ". You have " + G.money(cash) + ". Gus Gus hands out $1,000,000 more every day.</p>";
    else {
      html = button("btn btn-gold btn-block", min, "Bid " + G.money(min) + " 🔨");
      var jumps = [5, 20].map(function (k) { return +(lot.price + lot.step * k).toFixed(2); }).filter(function (a) { return a < cash; });
      if (jumps.length) html += '<div class="jumps">' + jumps.map(function (a) { return button("chip", a, "Jump to " + short(a)); }).join("") + "</div>";
      if (cash > min) html += button("all-in", cash, "🤑 GUS GUS, TAKE MY MONEY", ' data-allin');
    }
    var at = $$("button", box).indexOf(document.activeElement);
    box.innerHTML = html;
    if (at > -1) { var again = $$("button", box)[at]; if (again) again.focus(); }
  }

  function drawLots() {
    var order = Object.keys(lots).filter(function (id) { return state.lots[id]; });
    order.forEach(function (id) { lots[id].data.bid = state.lots[id].price; });
    order.sort(function (a, b) { return state.lots[b].price - state.lots[a].price; });
    order.forEach(function (id, i) {
      var lot = state.lots[id], L = lots[id], me = state.me;
      var look = [i, lot.price, lot.bids, me && me.number, me && me.available, state.budget].join("|");
      if (!L.card || L.drawn === look) return;
      var fresh = L.drawn && L.price !== lot.price;
      L.drawn = look; L.price = lot.price;
      var price = $("[data-price]", L.card), rank = $(".rank", L.card);
      price.textContent = G.money(lot.price);
      rank.textContent = "#" + (i + 1); rank.setAttribute("aria-label", "Rank " + (i + 1));
      $("[data-bidders]", L.card).innerHTML = lot.recent.length
        ? "<small>" + lot.bids + (lot.bids === 1 ? " bid" : " bids") + " this round</small><ol>" + lot.recent.slice(0, 3).map(function (b) {
            return "<li><span>" + esc(b.emoji + " " + b.name) + "</span><b>" + short(b.amount) + "</b></li>";
          }).join("") + "</ol>"
        : "<p>No bids yet. Gus Gus set the opening price. Be the first!</p>";
      drawRaise(id, lot);
      if (fresh) { L.card.classList.remove("slammed"); void L.card.offsetWidth; L.card.classList.add("slammed"); }
    });
    G.renderLeaderboard();
  }

  /* Four bids in two minutes from at least two people sets the card on fire. */
  function drawFire() {
    Object.keys(lots).forEach(function (id) {
      var r = state.lots[id] && state.lots[id].recent, card = lots[id].card;
      if (!r || !card) return;
      var names = {}; r.slice(0, 4).forEach(function (b) { names[b.name + b.number] = 1; });
      var war = r.length >= 4 && r[3].at > now() - 120 && Object.keys(names).length > 1;
      if (war && !card.classList.contains("war")) say("🔥 BIDDING WAR over " + first(lots[id].data.name) + "! Somebody hold Gus Gus's jacket!", true);
      card.classList.toggle("war", war);
      $(".live", card).innerHTML = war ? "🔥 BIDDING WAR" : "<i></i>LIVE";
    });
  }

  /* ---------- last Sunday's winners ---------- */
  function winnerRows(list) {
    return '<ul class="won">' + list.map(function (w) {
      var l = lots[w.lot] && lots[w.lot].data;
      return "<li>" + (l ? '<img src="' + esc(l.photo) + '" alt="" loading="lazy"' + (l.pos ? ' style="object-position:' + l.pos + '"' : "") + ">" : "") +
        "<div><b>" + esc(w.lotName) + "</b><span>SOLD to " + esc(who(w)) + "</span></div><strong>" + G.money(w.amount) + "</strong></li>";
    }).join("") + "</ul>";
  }
  function drawWinners() {
    var box = document.getElementById("winners");
    var html = state.winners.length ? '<div class="winners"><h2>🏆 Last Sunday\'s winners</h2>' + winnerRows(state.winners) + "</div>" : "";
    if (box.innerHTML !== html) box.innerHTML = html;
  }

  /* ---------- pop-ups ---------- */
  var join = document.createElement("dialog");
  join.className = "gus-dialog"; join.setAttribute("aria-labelledby", "join-title");
  join.innerHTML =
    '<form method="dialog" novalidate><h2 id="join-title">Grab a paddle 🏓</h2>' +
    "<p>Gus Gus hands you <b data-budget></b> in Gus Bucks, plus $1,000,000 more every day. It's play money. Nobody pays anything.</p>" +
    '<label for="join-name">What should Gus Gus yell?</label>' +
    '<input id="join-name" type="text" maxlength="24" autocomplete="name" placeholder="First and last name">' +
    '<fieldset><legend>Pick your lucky charm</legend><div class="charms">' +
    EMOJIS.map(function (e, i) { return '<label><input type="radio" name="charm" value="' + e + '"' + (i ? "" : " checked") + "><span>" + e + "</span></label>"; }).join("") +
    '</div></fieldset><p class="fineprint">Anyone with the link to this site can see the name you type.</p>' +
    '<p class="err" role="alert"></p>' +
    '<button class="btn btn-gold btn-block" type="submit">Give me my paddle!</button>' +
    '<button class="plain" type="button" data-close>Maybe later</button></form>';
  document.body.appendChild(join);

  var sold = document.createElement("dialog");
  sold.className = "gus-dialog sold-night"; sold.setAttribute("aria-label", "Auction results");
  document.body.appendChild(sold);

  var alertBox = document.createElement("div");
  alertBox.className = "outbid"; alertBox.hidden = true; alertBox.setAttribute("role", "alert");
  document.body.appendChild(alertBox);

  function openJoin() {
    if (!state) { G.toast("🎤 Gus Gus is still setting up. Try again in a second."); return; }
    $("[data-budget]", join).textContent = G.money(state.budget);
    $(".err", join).textContent = "";
    if (!join.open) join.showModal();
    $("#join-name").focus();
  }

  $("form", join).addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var err = $(".err", join), name = $("#join-name").value.trim();
    if (name.length < 2) { err.textContent = "Gus Gus needs a name to yell."; $("#join-name").focus(); return; }
    busy = true; err.textContent = "";
    call("gus_join", { p_name: name, p_emoji: $("input[name=charm]:checked", join).value }).then(function (r) {
      if (!r.ok) { err.textContent = r.message; return; }
      saved.token = r.token; saved.leads = []; save();
      var next = pending; pending = null;
      join.close();
      return refresh(true).then(function () {
        busy = false;
        G.toast(r.emoji + " Paddle " + r.number + " is in the building! Welcome, " + r.name + ".");
        if (next) return bid(next.id, next.amount);
      });
    }).catch(function () { err.textContent = "That didn't go through. Check your connection and try again."; })
      .finally(function () { busy = false; });
  });
  join.addEventListener("close", function () { if (!busy) pending = null; });
  join.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) join.close(); });
  sold.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) sold.close(); });

  function showSold() {
    if (!state.winners.length || join.open || sold.open) return;
    var mine = state.winners.filter(function (w) { return state.me && w.number === state.me.number; });
    sold.innerHTML = '<div class="big-stamp">SOLD!</div><h2 tabindex="-1" autofocus>' +
      (mine.length ? "You won " + esc(mine.map(function (w) { return first(w.lotName); }).join(", ")) + "! 💍" : "The gavel has dropped.") +
      "</h2><p>" + (mine.length ? "Gus Gus is renting a tux." : "Congratulations to the winners. Gus Gus is crying into a napkin.") + " A new round is open right now.</p>" +
      winnerRows(state.winners) + '<button class="btn btn-gold btn-block" type="button" data-close>Start the next round 🔨</button>';
    sold.showModal();
    sold.scrollTop = 0; // open on the stamp, not on the button at the bottom
    G.rain(["💵", "💍", "💚", "🥂", "🎉"], 60);
  }

  function showOutbid(ids) {
    var id = ids[0], lot = state.lots[id], b = lot.recent[0], min = lot.price + lot.step;
    var canBid = state.me && state.me.available >= min;
    alertBox.innerHTML = "<p><b>😱 " + esc(who(b)) + " just stole " + esc(first(lots[id].data.name)) + "!</b><span>" +
      G.money(b.amount) + (ids.length > 1 ? ", and you lost " + (ids.length - 1) + " more" : "") + ". Your Gus Bucks are back in your pocket.</span></p>" +
      (canBid ? '<button class="btn btn-gold" type="button" data-back="' + id + '" data-amount="' + min + '">Bid back ' + short(min) + "</button>" : "") +
      '<button class="x" type="button" data-hide aria-label="Dismiss">✕</button>';
    alertBox.hidden = false;
  }

  /* ---------- talking to the database ---------- */
  function version(s) { return +String(s.version).split(":")[0]; }

  function apply(s) {
    fails = 0;
    clockSkew = s.now - Date.now() / 1000;
    document.body.classList.remove("bids-paused");
    if (s.same || (state && version(s) < version(state))) return;
    var old = state; state = s;

    if (saved.token && !s.me) {
      saved.token = null; saved.leads = []; save();
      G.toast("🏓 Your paddle was cleared. Grab a new one any time!");
    }

    // Did somebody outbid us, just now or while we were away?
    var lost = [];
    if (s.me) {
      if (saved.round === s.closes) {
        lost = (saved.leads || []).filter(function (id) {
          return s.me.leads.indexOf(id) === -1 && s.lots[id] && s.lots[id].recent.length;
        });
      }
      saved.leads = s.me.leads;
    }
    var newRound = saved.round && saved.round !== s.closes;
    saved.round = s.closes; save();

    drawPaddle(); drawLots(); drawWinners();

    if (old && old.closes === s.closes) {
      var fresh = Object.keys(s.lots).filter(function (id) { return lots[id] && old.lots[id] && s.lots[id].price > old.lots[id].price; });
      fresh.sort(function (a, b) { return s.lots[b].recent[0].at - s.lots[a].recent[0].at; });
      if (fresh.length) announce(fresh[0], s.lots[fresh[0]]);
    } else if (!old) {
      say(G.pick(idleLines));
    }
    drawFire();
    if (lost.length) showOutbid(lost); else if (newRound) alertBox.hidden = true;
    if (newRound) showSold();
  }

  function refresh(full) {
    return call("gus_state", { p_token: saved.token || null, p_version: full || !state ? null : state.version })
      .then(apply)
      .catch(function () {
        fails++;
        if (fails < 2 && state) return;
        document.body.classList.add("bids-paused");
        say("Gus Gus stepped out for a burrito. Bidding is paused, but he'll be right back.");
        if (!state) Object.keys(lots).forEach(function (id) {
          if (lots[id].card) $("[data-raise]", lots[id].card).innerHTML = '<p class="note">🌯 Bidding is paused. Hang tight!</p>';
        });
      });
  }

  function loop() {
    clearTimeout(pollTimer);
    if (document.hidden) return;
    refresh().finally(function () {
      clearTimeout(pollTimer);
      pollTimer = setTimeout(loop, fails ? Math.min(60000, POLL_MS * Math.pow(2, fails)) : POLL_MS);
    });
  }

  function bid(id, amount) {
    if (!saved.token) { pending = { id: id, amount: amount }; openJoin(); return; }
    if (busy) return;
    busy = true; document.body.classList.add("bidding");
    return call("gus_bid", { p_token: saved.token, p_lot: id, p_amount: amount }).then(function (r) {
      if (r.code === "no_paddle") { saved.token = null; save(); pending = { id: id, amount: amount }; return refresh(true).then(openJoin); }
      if (r.state) apply(r.state);
      if (!r.ok) { G.toast("✋ " + r.message); return; }
      alertBox.hidden = true;
      knock(r.counter ? 3 : 2);
      if (r.counter) {
        say("Hold everything! " + first(r.rival) + " just found " + G.money(r.counter) + " in the couch cushions!", true);
        G.toast("💘 Nice try! Nobody else gets " + first(lots[id].data.name) + ". " + first(r.rival) + " beat you with " + G.money(r.counter) + ".");
        G.rain(["💘", "💖", "💸"], 24);
      } else {
        G.toast(G.pick(D.bidToasts || ["💸 Bid received!"]));
        G.rain();
      }
    }).catch(function () {
      G.toast("📡 Gus Gus didn't catch that. Check the card before you bid again.");
      return refresh(true);
    }).finally(function () { busy = false; document.body.classList.remove("bidding"); });
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-join")) return openJoin();
    if (b.hasAttribute("data-hide")) { alertBox.hidden = true; return; }
    if (b.hasAttribute("data-mute")) { saved.muted = !saved.muted; save(); drawPaddle(); $("[data-mute]").focus(); knock(1); return; }
    if (b.hasAttribute("data-back")) return void bid(b.getAttribute("data-back"), +b.getAttribute("data-amount"));
    var card = b.closest("[data-lot]");
    if (!card || !b.hasAttribute("data-amount")) return;
    if (b.hasAttribute("data-allin") && saved.token && !b.classList.contains("sure")) {
      b.classList.add("sure"); b.textContent = "😳 All " + short(+b.getAttribute("data-amount")) + "? Tap again!";
      setTimeout(function () { if (b.isConnected) { b.classList.remove("sure"); b.textContent = "🤑 GUS GUS, TAKE MY MONEY"; } }, 4000);
      return;
    }
    bid(card.getAttribute("data-lot"), +b.getAttribute("data-amount"));
  });

  /* ---------- the clock ---------- */
  function tick() {
    if (!state) return;
    var left = Math.max(0, Math.ceil(state.closes - now()));
    var d = Math.floor(left / 86400);
    var text = (d ? d + "d " : "") + [Math.floor(left % 86400 / 3600), Math.floor(left % 3600 / 60), left % 60]
      .map(function (v) { return String(v).padStart(2, "0"); }).join(":");
    $$("[data-countdown]").forEach(function (el) { el.textContent = text; });
    document.body.classList.toggle("final-minute", left > 0 && left <= 60);

    var shout = left > 60 || !left ? "" : left > 30 ? "GOING ONCE! One minute left, people!" : left > 10 ? "GOING TWICE! Speak now or stay single!" : "LAST CHANCE! Gus Gus is raising the gavel!";
    if (shout && shout !== calledOut) say("🔨 " + shout, true);
    calledOut = shout;
    if (!left && !rolledOver) { rolledOver = true; setTimeout(loop, 600); }
    if (left) rolledOver = false;

    if (!shout && !fails && Date.now() - lastSpoke > 14000) say(G.pick(idleLines));
    drawFire();
  }

  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); });
  drawPaddle();
  loop();
  setInterval(tick, 1000);
})();
