// Tavern Quest frontend, reads LIVE state from the Onyx testnet.
// Every number on the page comes from vm/qeval calls against the realm.
// The page never looks empty: skeletons show while data loads, and if the
// live fetch fails or is slow, the last known board from the realm is
// shown instead, clearly labelled, never presented as live data.
(function () {
  "use strict";

  var REALM = "gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest";
  var RPC = "https://rpc.onyx.testnets.gno.land:443";
  var GNOWEB = "https://onyx.testnets.gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest";
  var TIMEOUT_MS = 8000;

  // Last known values, copied from the realm itself, used only when the
  // live testnet fetch fails or times out. They are always labelled as
  // last known, never as live. Quest data matches seedQuests() in
  // realm/tavernquest/tavernquest.gno exactly. Stats, leaderboard and
  // tales match the last successful live read of the realm.
  var FALLBACK_STATS = { adventurers: 1, questsDone: 1, goldTipped: 0, potionsBrewed: 0 };
  var FALLBACK_QUESTS = [
    { id: 1, name: "Rat Cellar Cleanup", desc: "The cellar rats have unionised. Clear them out before they eat the winter stores.", minLevel: 1, gold: 25, xp: 30, hpCost: 10, ingredient: "Ember Pepper" },
    { id: 2, name: "Mushroom Forage at Dawn", desc: "Gather glowcaps in the misty woods before the sun burns the dew away.", minLevel: 1, gold: 30, xp: 35, hpCost: 10, ingredient: "Moonpetal" },
    { id: 3, name: "The Lost Lute", desc: "A bard left their enchanted lute in the haunted hollow. Bring it home.", minLevel: 2, gold: 45, xp: 50, hpCost: 15, ingredient: "Honey" },
    { id: 4, name: "Brew the Perfect Ale", desc: "The tavern keeper challenges you to brew an ale worthy of the Gnome King's table.", minLevel: 2, gold: 50, xp: 55, hpCost: 15, ingredient: "Frogspawn" },
    { id: 5, name: "Escort the Spice Merchant", desc: "Guard old Marla and her cinnamon cart through bandit woods to the next village.", minLevel: 3, gold: 80, xp: 80, hpCost: 20, ingredient: "Bat Wing" },
    { id: 6, name: "The Dragon's Tab", desc: "A dragon drank the tavern dry and left without paying. Collect the tab. Good luck.", minLevel: 4, gold: 150, xp: 120, hpCost: 30, ingredient: "Dragon Scale" }
  ];
  var FALLBACK_BOARD = [
    { name: "Mira", class: "Ranger", level: 1, xp: 30, questsDone: 1, gold: 95 }
  ];
  var FALLBACK_TALES = [
    "Mira the Ranger bellies up to the bar. A new legend begins!",
    "Mira completed Rat Cellar Cleanup (+25 gold, +30 XP, found Ember Pepper)"
  ];

  function $(id) { return document.getElementById(id); }

  function hex(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var h = s.charCodeAt(i).toString(16);
      out += h.length < 2 ? "0" + h : h;
    }
    return out;
  }

  function b64decode(b64) {
    // Browser atob handles standard base64; the RPC may return url-safe chars.
    var norm = b64.replace(/-/g, "+").replace(/_/g, "/");
    while (norm.length % 4) norm += "=";
    var bin = atob(norm);
    var out = "";
    for (var i = 0; i < bin.length; i++) out += String.fromCharCode(bin.charCodeAt(i));
    return decodeURIComponent(escape(out));
  }

  // qeval returns values in Gno syntax, e.g. ("{...}" string).
  // Our read-API functions return JSON strings, so unwrap the outer
  // Go-quoted string and JSON-parse the inside.
  function unwrapGnoString(raw) {
    var m = raw.match(/^\("((?:\\.|[^"\\])*)" string\)$/s);
    if (!m) return null;
    return m[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\").replace(/\\n/g, "\n");
  }

  function qeval(expr) {
    var url = RPC + "/abci_query?path=%22vm%2Fqeval%22&data=0x" + hex(expr);
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    return fetch(url, { signal: controller.signal }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("RPC HTTP " + res.status);
      return res.json();
    }).then(function (json) {
      var resp = (json.result && json.result.response) || {};
      resp = resp.ResponseBase || resp;
      if (resp.Error || resp.Log && /error/i.test(resp.Log || "")) {
        throw new Error(resp.Log || "qeval error");
      }
      if (!resp.Data) throw new Error("empty qeval response");
      return unwrapGnoString(b64decode(resp.Data));
    }).catch(function (err) {
      clearTimeout(timer);
      if (err && err.name === "AbortError") throw new Error("timed out after 8 seconds");
      throw err;
    });
  }

  function qjson(fn) {
    return qeval(REALM + "." + fn).then(function (s) {
      if (s === null) throw new Error("could not parse qeval result for " + fn);
      return JSON.parse(s);
    });
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // state: "live", "warn" (partly live), "off" (all fallback)
  function setLive(state, text) {
    var dot = $("live-dot"), label = $("live-text");
    dot.className = "dot " + state;
    label.textContent = text;
  }

  function renderStats(s) {
    $("stat-adventurers").textContent = s.adventurers;
    $("stat-quests").textContent = s.questsDone;
    $("stat-tipped").textContent = s.goldTipped;
    $("stat-brewed").textContent = s.potionsBrewed;
    ["stat-adventurers", "stat-quests", "stat-tipped", "stat-brewed"].forEach(function (id) {
      $(id).classList.remove("skeleton-num");
    });
  }

  function renderQuests(list) {
    var tb = document.querySelector("#quests tbody");
    if (!list.length) { tb.innerHTML = '<tr><td colspan="7" class="muted">No quests on the board yet.</td></tr>'; return; }
    tb.innerHTML = list.map(function (q) {
      return "<tr><td>" + q.id + "</td><td><b>" + esc(q.name) + "</b><br><span class='muted'>" +
        esc(q.desc) + "</span></td><td data-label='Level'>" + q.minLevel + "</td><td data-label='Gold'>" + q.gold +
        "</td><td data-label='XP'>" + q.xp + "</td><td data-label='HP'>" + q.hpCost + "</td><td data-label='Find'>" + esc(q.ingredient) + "</td></tr>";
    }).join("");
  }

  function renderBoard(list, fallback) {
    var el = $("leaderboard");
    var note = fallback ? '<li class="fallback-note">Last known legends, live data unavailable.</li>' : "";
    if (!list.length) { el.innerHTML = note + '<li class="muted">No legends yet. Be the first to belly up to the bar.</li>'; return; }
    var medals = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];
    el.innerHTML = note + list.map(function (a, i) {
      var medal = medals[i] || ("#" + (i + 1));
      return "<li>" + medal + " <b>" + esc(a.name) + "</b> the " + esc(a.class) +
        ", level " + a.level + ", " + a.xp + " XP, " + a.questsDone +
        " quests, " + a.gold + " gold</li>";
    }).join("");
  }

  function renderTales(list, fallback) {
    var el = $("tales");
    var note = fallback ? '<li class="fallback-note">Last known tales, live data unavailable.</li>' : "";
    if (!list.length) { el.innerHTML = note + '<li class="muted">The fire crackles. The tales have not begun.</li>'; return; }
    el.innerHTML = note + list.slice().reverse().map(function (t) {
      return "<li>" + esc(t) + "</li>";
    }).join("");
  }

  // Skeleton markup, matching the shape of the real content so the layout
  // does not shift when data arrives.
  var SKEL_ROW = '<tr class="skeleton-row" aria-hidden="true"><td><span class="skel-line" style="width:18px"></span></td><td><span class="skel-line" style="width:70%"></span><span class="skel-line short"></span></td><td><span class="skel-line" style="width:22px"></span></td><td><span class="skel-line" style="width:30px"></span></td><td><span class="skel-line" style="width:30px"></span></td><td><span class="skel-line" style="width:26px"></span></td><td><span class="skel-line" style="width:70px"></span></td></tr>';
  var SKEL_ITEM = '<li class="skeleton-item" aria-hidden="true"><span class="skel-line"></span></li>';

  function showSkeletons() {
    var tb = document.querySelector("#quests tbody");
    var rows = "";
    for (var i = 0; i < 6; i++) rows += SKEL_ROW;
    tb.innerHTML = rows;
    $("leaderboard").innerHTML = SKEL_ITEM + SKEL_ITEM + SKEL_ITEM;
    $("tales").innerHTML = SKEL_ITEM + SKEL_ITEM + SKEL_ITEM;
    ["stat-adventurers", "stat-quests", "stat-tipped", "stat-brewed"].forEach(function (id) {
      var el = $(id);
      el.textContent = "";
      el.classList.add("skeleton-num");
    });
    $("board-status").textContent = "Loading the live board from the realm.";
    $("board-status").classList.remove("is-last-known");
    $("stats-status").textContent = "Loading live numbers from the realm.";
    $("stats-status").classList.remove("is-last-known");
    $("retry-live").hidden = true;
    setLive("idle", "Connecting to the Onyx testnet…");
  }

  function showRetry() {
    var btn = $("retry-live");
    btn.hidden = false;
    btn.disabled = false;
    btn.textContent = "Retry live fetch";
  }

  function load() {
    showSkeletons();
    // Each dataset is fetched on its own, so one slow or flaky call does
    // not take down the whole page. Anything that fails or times out
    // after 8 seconds falls back to the last known values, labelled.
    Promise.allSettled([
      qjson("StatsJSON()"), qjson("QuestsJSON()"),
      qjson("LeaderboardJSON()"), qjson("TalesJSON()")
    ]).then(function (r) {
      var failed = [];
      if (r[0].status === "fulfilled" && r[0].value && typeof r[0].value.adventurers === "number") {
        renderStats(r[0].value);
        $("stats-status").textContent = "Live from the realm, fetched just now.";
      } else {
        failed.push("stats");
        renderStats(FALLBACK_STATS);
        $("stats-status").textContent = "Last known values, live data unavailable.";
        $("stats-status").classList.add("is-last-known");
      }
      if (r[1].status === "fulfilled" && Array.isArray(r[1].value) && r[1].value.length) {
        renderQuests(r[1].value);
        $("board-status").textContent = "Live board, fetched just now from the realm.";
      } else {
        failed.push("quests");
        renderQuests(FALLBACK_QUESTS);
        $("board-status").textContent = "Last known board, live data unavailable";
        $("board-status").classList.add("is-last-known");
      }
      if (r[2].status === "fulfilled" && Array.isArray(r[2].value)) {
        renderBoard(r[2].value, false);
      } else {
        failed.push("leaderboard");
        renderBoard(FALLBACK_BOARD, true);
      }
      if (r[3].status === "fulfilled" && Array.isArray(r[3].value)) {
        renderTales(r[3].value, false);
      } else {
        failed.push("tales");
        renderTales(FALLBACK_TALES, true);
      }
      if (!failed.length) {
        setLive("live", "Live on the Onyx testnet, data fetched just now from " + REALM);
      } else if (failed.length < 4) {
        setLive("warn", "Live data partly unavailable (" + failed.join(", ") + "), showing the last known values for those parts. Retry below.");
        showRetry();
      } else {
        setLive("off", "Testnet unreachable right now, showing the last known board. Live data unavailable. Retry below.");
        showRetry();
      }
    });
  }

  function init() {
    $("play-link").href = GNOWEB;
    $("gnoweb-link").href = GNOWEB;
    $("realm-path").textContent = REALM;
    $("retry-live").addEventListener("click", function () {
      var btn = $("retry-live");
      btn.disabled = true;
      btn.textContent = "Retrying…";
      load();
    });
    load();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
