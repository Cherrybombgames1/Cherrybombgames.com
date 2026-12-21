/* Cherry Bomb Games — funnel logic.
   Settings live in site-config.js. Nothing here needs editing to go live. */
(function () {
  "use strict";
  var C = window.CBG_CONFIG || {};
  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} },
    lget: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    lset: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  var qs = new URLSearchParams(window.location.search);

  /* ---------- attribution: remember where the visitor came from ---------- */
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref", "fbclid"].forEach(function (k) {
    var v = qs.get(k);
    if (v) store.lset("cbg_" + k, v.slice(0, 80));
  });
  function attributionTag() {
    // Stripe client_reference_id: letters, numbers, dashes, underscores; max 200 chars.
    var parts = ["utm_source", "utm_campaign", "utm_content", "ref"].map(function (k) {
      return (store.lget("cbg_" + k) || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
    });
    var tag = parts.join("__").replace(/^_+|_+$/g, "");
    return tag || "direct";
  }

  /* ---------- Meta Pixel (only if an ID is set) ---------- */
  function track() { if (window.fbq) window.fbq.apply(null, arguments); }
  if (C.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.metaPixelId);
    window.fbq("track", "PageView");
  }

  /* ---------- email capture -> Kit ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll("form[data-kit]").forEach(function (form) {
    form.action = "https://app.kit.com/forms/" + C.kitFormId + "/subscriptions";
    form.method = "post";
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var msg = form.querySelector(".form-msg");
      var btn = form.querySelector("button[type=submit]");
      var email = (form.querySelector("input[type=email]").value || "").trim();
      if (form.querySelector(".hp input") && form.querySelector(".hp input").value) return; // bot
      if (!EMAIL_RE.test(email)) {
        msg.textContent = "That email looks off. Mind checking it?";
        msg.className = "form-msg err";
        return;
      }
      if (C.previewMode) { // design preview: skip the real Kit signup
        store.lset("cbg_email", email);
        window.location.href = "thanks.html?email=" + encodeURIComponent(email);
        return;
      }
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = "Sneaking you in…";
      msg.textContent = ""; msg.className = "form-msg";
      var data = new FormData(form);
      data.set("email_address", email);
      fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && (!res.j.status || res.j.status === "success" || res.j.status === "quarantined")) {
            store.lset("cbg_email", email);
            store.set("cbg_just_joined", "1");
            window.location.href = "thanks.html?email=" + encodeURIComponent(email);
          } else {
            throw new Error((res.j && res.j.errors && res.j.errors.messages && res.j.errors.messages[0]) || "Signup failed");
          }
        })
        .catch(function () {
          // Network or CORS problem: fall back to a normal form post so the signup is never lost.
          store.lset("cbg_email", email);
          btn.textContent = label; btn.disabled = false;
          HTMLFormElement.prototype.submit.call(form);
        });
    });
  });

  /* ---------- reservation buttons -> Stripe Payment Link ---------- */
  function reserveUrl() {
    if (!C.stripeReserveLink) return "";
    var u;
    try { u = new URL(C.stripeReserveLink); } catch (e) { return ""; }
    var email = qs.get("email") || store.lget("cbg_email");
    if (email) u.searchParams.set("prefilled_email", email);
    u.searchParams.set("client_reference_id", attributionTag());
    return u.toString();
  }
  document.querySelectorAll("[data-reserve]").forEach(function (a) {
    var url = reserveUrl();
    var price = "$" + (C.reservePrice || 1);
    a.querySelectorAll("[data-price]").forEach(function (s) { s.textContent = price; });
    if (url) {
      a.href = url;
      a.addEventListener("click", function () {
        track("track", "InitiateCheckout", { value: C.reservePrice || 1, currency: "USD", content_name: "vip_reservation" });
      });
    } else {
      a.removeAttribute("href");
      a.classList.add("is-disabled");
      a.setAttribute("aria-disabled", "true");
      a.innerHTML = "Reservations open soon";
      var note = document.querySelector("[data-reserve-note]");
      if (note) note.hidden = false;
    }
  });
  document.querySelectorAll("[data-price]").forEach(function (s) { s.textContent = "$" + (C.reservePrice || 1); });
  document.querySelectorAll("[data-ig]").forEach(function (a) { a.href = C.instagram; });
  [["kickstarterUrl", "data-ks"], ["facebookUrl", "data-fb"]].forEach(function (p) {
    var url = C[p[0]];
    if (!url || !/^https:\/\//.test(url)) return;
    document.querySelectorAll("[" + p[1] + "]").forEach(function (el) { el.hidden = false; });
    document.querySelectorAll("[" + p[1] + "-link]").forEach(function (a) { a.href = url; });
  });
  document.querySelectorAll("[data-contact]").forEach(function (a) { a.href = "mailto:" + C.contactEmail; a.textContent = a.textContent || C.contactEmail; });
  document.querySelectorAll("[data-msrp]").forEach(function (s) { s.textContent = C.msrp; });
  var yr = document.querySelector("[data-year]"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- prefill email on reserve page ---------- */
  var known = qs.get("email") || store.lget("cbg_email");
  document.querySelectorAll("[data-email-echo]").forEach(function (el) { if (known) { el.textContent = known; el.parentElement.hidden = false; } });

  /* ---------- page-specific pixel events ---------- */
  var page = document.body.getAttribute("data-page");
  if (page === "confirmed" && !store.lget("cbg_purchase_tracked")) {
    store.lset("cbg_purchase_tracked", "1");
    track("track", "Purchase", { value: C.reservePrice || 1, currency: "USD", content_name: "vip_reservation" });
  }
  // Lead fires on the thanks page (not before navigating away) so the pixel request isn't lost.
  // Also covers people Kit redirects here after a no-JavaScript signup.
  if (page === "thanks" && !store.lget("cbg_lead_tracked")) {
    store.lset("cbg_lead_tracked", "1");
    track("track", "Lead", { content_name: "waitlist" });
  }
  if (page === "confirmed" || page === "thanks") confetti(page === "confirmed" ? 70 : 34);

  /* ---------- share link ---------- */
  var share = document.querySelector("[data-share-input]");
  if (share) {
    var link = "https://cherrybombgames.com/?utm_source=friend&utm_medium=share";
    share.value = link;
    var copyBtn = document.querySelector("[data-share-copy]");
    copyBtn.addEventListener("click", function () {
      var done = function () { copyBtn.textContent = "Copied!"; setTimeout(function () { copyBtn.textContent = "Copy link"; }, 1800); };
      if (navigator.share) {
        navigator.share({ title: "Cheese & Crackers", text: "This card game has no turns. Everyone grabs at once. Get on the list:", url: link }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(link).then(done, function () { share.select(); });
      } else { share.select(); document.execCommand("copy"); done(); }
    });
  }

  /* ---------- confetti (cheese + crackers) ---------- */
  function confetti(n) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    var bits = ["🧀", "🧀", "🐭", "✨", "🧀"];
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i");
      s.textContent = bits[i % bits.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDuration = 2.2 + Math.random() * 2.4 + "s";
      s.style.animationDelay = Math.random() * 0.9 + "s";
      s.style.fontSize = 18 + Math.random() * 18 + "px";
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 6000);
  }

  /* ---------- reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- hero cards: tap to pop on touch screens ---------- */
  document.querySelectorAll(".fan-card").forEach(function (c) {
    c.addEventListener("click", function () { var t = document.querySelector(c.getAttribute("data-jump")); if (t) t.scrollIntoView({ behavior: "smooth" }); });
  });

  /* ---------- mini game: "Can you escape?" ---------- */
  var game = document.getElementById("game");
  if (game) miniGame(game);

  function miniGame(root) {
    var IMG = "assets/img/";
    var board = root.querySelector(".board");
    var clock = root.querySelector(".hud-clock");
    var log = root.querySelector(".game-log");
    var overlay = root.querySelector(".game-overlay");
    var needs = root.querySelectorAll(".need");
    var LIMIT = 30;
    var escapes = ["escape-hole", "escape-window", "escape-pipe", "escape-trash"];
    var timer = null, left = LIMIT, start = 0, busy = false, hand, playing = false;

    function deck() {
      // 24 cards: 4 escape types x 2, 3 cheese, 3 crackers, 1 knockout, 1 mouse trap, 1 block, rest clutter
      var d = [];
      escapes.forEach(function (e) { d.push(e, e); });
      d.push("cheese", "cheese", "cheese", "crackers", "crackers", "crackers", "knockout", "mouse-trap", "block");
      var clutter = ["clutter-cat", "clutter-nap", "clutter-squish", "clutter-swim", "clutter-spill", "clutter-tired", "clutter-resist"];
      while (d.length < 24) d.push(clutter[d.length % clutter.length]);
      for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t; }
      return d;
    }
    function say(t) { log.textContent = t; }
    function setNeed(i, card) {
      needs[i].classList.add("got");
      needs[i].style.backgroundImage = "url(" + IMG + "card-" + card + ".webp)";
    }
    function build() {
      board.innerHTML = "";
      hand = { escape: null, escapeCount: 0, cheese: false, crackers: false };
      needs.forEach(function (n) { n.classList.remove("got"); n.style.backgroundImage = ""; });
      deck().forEach(function (card) {
        var b = document.createElement("button");
        b.className = "tile"; b.type = "button"; b.setAttribute("aria-label", "Face-down card");
        b.dataset.card = card;
        b.innerHTML = '<span class="flip"><span class="face back"><img src="' + IMG + 'card-back.webp" alt=""></span>' +
          '<span class="face front"><img src="' + IMG + "card-" + card + '.webp" alt="" loading="lazy"></span></span>';
        b.addEventListener("click", function () { pick(b); });
        board.appendChild(b);
      });
    }
    function done() { return hand.escapeCount >= 2 && hand.cheese && hand.crackers; }
    function pick(tile) {
      if (!playing || busy || tile.classList.contains("up")) return;
      var card = tile.dataset.card;
      tile.classList.add("up");
      tile.setAttribute("aria-label", card.replace(/-/g, " "));
      var keep = false;
      if (card.indexOf("escape") === 0) {
        if (!hand.escape) { hand.escape = card; hand.escapeCount = 1; setNeed(0, card); keep = true; say("Escape card! Find its twin."); }
        else if (card === hand.escape && hand.escapeCount < 2) { hand.escapeCount = 2; setNeed(1, card); keep = true; say("Matching escapes. Now the snacks."); }
        else say("Wrong escape route. You need a matching pair.");
      } else if (card === "cheese") {
        if (!hand.cheese) { hand.cheese = true; setNeed(2, card); keep = true; say("Cheese secured. 🧀"); } else say("You already have cheese. Greedy.");
      } else if (card === "crackers") {
        if (!hand.crackers) { hand.crackers = true; setNeed(3, card); keep = true; say("Crackers in hand."); } else say("One cracker is plenty.");
      } else if (card === "knockout") {
        say("KNOCKOUT! You're frozen for 3 seconds…"); busy = true; tile.classList.add("zap");
        setTimeout(function () { busy = false; say("Back in the game. Go go go."); }, 3000);
      } else if (card === "mouse-trap") {
        say("MOUSE TRAP! Your hand got smacked. Start over!"); tile.classList.add("zap");
        hand = { escape: null, escapeCount: 0, cheese: false, crackers: false };
        needs.forEach(function (n) { n.classList.remove("got"); n.style.backgroundImage = ""; });
        board.querySelectorAll(".tile.taken").forEach(function (t) { t.classList.remove("taken", "up"); });
      } else if (card === "block") {
        say("Block card. Nobody can mess with you… for now.");
      } else {
        say("Clutter. That card does nothing. That's the trap.");
      }
      if (keep) setTimeout(function () { tile.classList.add("taken"); }, 450);
      else if (card !== "mouse-trap") setTimeout(function () { tile.classList.remove("up", "zap"); }, 900);
      else setTimeout(function () { tile.classList.remove("up", "zap"); }, 1200);
      if (done()) win();
    }
    function tick() {
      left = Math.max(0, LIMIT - (Date.now() - start) / 1000);
      clock.textContent = left.toFixed(1) + "s";
      clock.classList.toggle("low", left < 8);
      if (left <= 0) lose();
    }
    function begin() {
      build(); overlay.hidden = true; playing = true; busy = false; say("Flip cards. Grab what you need.");
      start = Date.now(); clearInterval(timer); timer = setInterval(tick, 100); tick();
      track("trackCustom", "MiniGameStart");
    }
    function end() { playing = false; clearInterval(timer); }
    function win() {
      end();
      var t = ((Date.now() - start) / 1000).toFixed(1);
      store.lset("cbg_best", Math.min(parseFloat(store.lget("cbg_best") || "999"), parseFloat(t)));
      show("CHEESE & CRACKERS!", "You escaped in " + t + " seconds. In the real game your friends are grabbing the same cards, at the same time, and one of them has a Mouse Trap.", true);
      track("trackCustom", "MiniGameWin", { seconds: t });
      confetti(40);
    }
    function lose() {
      end();
      show("Eliminated.", "Caught red-pawed. The sand ran out and you're still in the kitchen. That's how most first rounds go.", false);
    }
    function show(title, text, won) {
      overlay.querySelector("h3").textContent = title;
      overlay.querySelector("p").textContent = text;
      overlay.querySelector("[data-game-start]").textContent = won ? "Beat your time" : "Try again";
      overlay.hidden = false;
      var cta = overlay.querySelector("[data-game-cta]"); if (cta) cta.hidden = false;
    }
    root.querySelectorAll("[data-game-start]").forEach(function (b) { b.addEventListener("click", begin); });
    build();
    clock.textContent = LIMIT.toFixed(1) + "s";
  }
})();
