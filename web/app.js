// Tavern Quest frontend, reads LIVE state from the Onyx testnet.
// Every number on the page comes from vm/qeval calls against the realm.
// If the testnet is unreachable, the page says so instead of faking data.
(function () {
  "use strict";

  var REALM = "gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest";
  var RPC = "https://rpc.onyx.testnets.gno.land:443";
  var GNOWEB = "https://onyx.testnets.gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest";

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
    return fetch(url).then(function (res) {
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

  function setLive(ok, text) {
    var dot = $("live-dot"), label = $("live-text");
    dot.className = "dot " + (ok ? "live" : "off");
    label.textContent = text;
  }

  function renderStats(s) {
    $("stat-adventurers").textContent = s.adventurers;
    $("stat-quests").textContent = s.questsDone;
    $("stat-tipped").textContent = s.goldTipped;
    $("stat-brewed").textContent = s.potionsBrewed;
  }

  function renderQuests(list) {
    var tb = document.querySelector("#quests tbody");
    if (!list.length) { tb.innerHTML = '<tr><td colspan="7" class="muted">No quests on the board yet.</td></tr>'; return; }
    tb.innerHTML = list.map(function (q) {
      return "<tr><td>" + q.id + "</td><td><b>" + esc(q.name) + "</b><br><span class='muted'>" +
        esc(q.desc) + "</span></td><td>" + q.minLevel + "</td><td>" + q.gold +
        "</td><td>" + q.xp + "</td><td>" + q.hpCost + "</td><td>" + esc(q.ingredient) + "</td></tr>";
    }).join("");
  }

  function renderBoard(list) {
    var el = $("leaderboard");
    if (!list.length) { el.innerHTML = '<li class="muted">No legends yet. Be the first to belly up to the bar.</li>'; return; }
    var medals = ["🥇", "🥈", "🥉"];
    el.innerHTML = list.map(function (a, i) {
      var medal = medals[i] || ("#" + (i + 1));
      return "<li>" + medal + " <b>" + esc(a.name) + "</b> the " + esc(a.class) +
        ", level " + a.level + ", " + a.xp + " XP, " + a.questsDone +
        " quests, " + a.gold + " gold</li>";
    }).join("");
  }

  function renderTales(list) {
    var el = $("tales");
    if (!list.length) { el.innerHTML = '<li class="muted">The fire crackles. The tales have not begun.</li>'; return; }
    el.innerHTML = list.slice().reverse().map(function (t) {
      return "<li>" + esc(t) + "</li>";
    }).join("");
  }

  function load() {
    $("play-link").href = GNOWEB;
    $("gnoweb-link").href = GNOWEB;
    $("realm-path").textContent = REALM;
    Promise.all([qjson("StatsJSON()"), qjson("QuestsJSON()"), qjson("LeaderboardJSON()"), qjson("TalesJSON()")])
      .then(function (r) {
        renderStats(r[0]); renderQuests(r[1]); renderBoard(r[2]); renderTales(r[3]);
        setLive(true, "Live on the Onyx testnet, data fetched just now from " + REALM);
      })
      .catch(function (err) {
        setLive(false, "Testnet unreachable right now (" + err.message + "), showing no data rather than fake numbers. Try the gnoweb link above.");
      });
  }

  document.addEventListener("DOMContentLoaded", load);
})();
