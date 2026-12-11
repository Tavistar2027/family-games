// ערב משחקים: מסך הטלוויזיה. מחזיק חדר אחד לכל הערב, והמשחקים נרשמים אליו.
(function () {
  const { esc, SFX, Music } = FG;
  const st = FG.store("party");
  const app = document.getElementById("app");
  const BASE = window.PARTY_BASE != null ? window.PARTY_BASE : "../";
  document.documentElement.classList.add("tv");

  const HOLIDAYS = [
    ["none", "כללי, בלי חג", "🎲"], ["hanukkah", "חנוכה", "🕎"], ["purim", "פורים", "🎭"], ["pesach", "פסח", "🍷"],
    ["tishrei", "ראש השנה וסוכות", "🍎"], ["shavuot", "שבועות", "🌾"]
  ];
  const TEAMS = [
    { n: "הכחולים", c: "#4f8ef7", e: "💙" }, { n: "הכתומים", c: "#f39a3b", e: "🧡" },
    { n: "הירוקים", c: "#2fbf8f", e: "💚" }, { n: "הסגולים", c: "#a970ff", e: "💜" }
  ];
  const games = {}, order = [];
  window.PARTY = { register(g) { games[g.id] = g; order.push(g.id); }, HOLIDAYS };

  const S = {
    phase: "lobby", code: null, online: false, gen: 0, k: 0,
    players: st.get("players", {}),
    set: Object.assign({ game: null, mode: "solo", teams: 2, holiday: "none", aud: "mixed", gs: {} }, st.get("setv") === 2 ? st.get("set", {}) : { game: (st.get("set", {}) || {}).game || null }),
    views: {}, inbox: null, bonus: {}, gained: {}, round: null
  };
  Object.values(S.players).forEach(p => { p.score = 0; p.online = false; });
  const conns = {};
  const saveSet = () => { st.set("set", S.set); st.set("setv", 2); };

  // ---------- רשת ----------
  let peer = null, idTries = 0;
  function startPeer() {
    const code = S.code || st.get("code", null) || String(1000 + Math.floor(Math.random() * 9000));
    peer = new Peer(FG.PREFIX + code, FG.peerOptions());
    peer.on("open", () => { S.code = code; S.online = true; idTries = 0; st.set("code", code); if (S.phase === "lobby") render(); });
    peer.on("connection", conn => {
      conn.on("data", d => onData(conn, d));
      conn.on("close", () => onClose(conn));
      conn.on("error", () => onClose(conn));
    });
    peer.on("disconnected", () => { S.online = false; if (S.phase === "lobby") render(); setTimeout(() => { if (peer && !peer.destroyed) peer.reconnect(); }, 2000); });
    peer.on("error", e => {
      if (e.type === "unavailable-id") {
        // אחרי מעבר דף הקוד הישן עוד תפוס כמה שניות. מחכים, כדי שהטלפונים יחזרו לבד.
        peer.destroy(); idTries++;
        if (idTries > 24) { S.code = null; st.set("code", null); }
        setTimeout(startPeer, 2500);
      } else if (["network", "server-error", "socket-error", "socket-closed"].includes(e.type)) {
        S.online = false; if (S.phase === "lobby") render();
        setTimeout(() => { if (peer.destroyed) startPeer(); else if (peer.disconnected) peer.reconnect(); }, 3000);
      }
    });
  }
  function joinUrl() {
    const base = new URL(BASE + "play/", location.href).href.split("?")[0];
    const sp = new URLSearchParams(location.search), qp = new URLSearchParams();
    qp.set("c", S.code || ""); if (sp.get("peer")) qp.set("peer", sp.get("peer"));
    return base + "?" + qp.toString();
  }
  function sendRaw(pid, msg) { const c = conns[pid]; if (c && c.open) { try { c.send(msg); } catch (e) {} } }
  function push(pid) { sendRaw(pid, viewFor(pid)); }
  function pushAll() { Object.keys(conns).forEach(push); }

  function onData(conn, d) {
    if (!d || typeof d !== "object") return;
    if (d.t === "hello") {
      const pid = String(d.pid || "").slice(0, 40); if (!pid) return;
      const name = String(d.name || "").trim().slice(0, 14) || "שחקן";
      const av = String(d.av || "🙂").slice(0, 8);
      if (conns[pid] && conns[pid] !== conn) { try { conns[pid].close(); } catch (e) {} }
      conn.pid = pid; conns[pid] = conn;
      const isNew = !S.players[pid];
      S.players[pid] = Object.assign(S.players[pid] || { score: 0, joined: Date.now() }, { pid, name, av, online: true });
      if (S.players[pid].team == null || S.players[pid].team >= S.set.teams) S.players[pid].team = smallestTeam(pid);
      savePlayers();
      if (isNew) SFX.join();
      push(pid);
      if (S.phase === "lobby") render(); else updateCount();
    } else if (d.t === "live") {
      const pid = conn.pid; if (!pid || !S.onLive) return;
      S.onLive(pid, d);
    } else if (d.t === "home") {
      if (conn.pid && conn.pid === bossPid() && S.phase !== "lobby") { const mm = document.getElementById("modal"); if (mm) mm.remove(); backToLobby(); }
    } else if (d.t === "in") {
      const pid = conn.pid; if (!pid || !S.inbox) return;
      S.inbox(pid, d);
    }
  }
  function onClose(conn) {
    if (conn.pid && conns[conn.pid] === conn) {
      delete conns[conn.pid];
      const p = S.players[conn.pid]; if (p) p.online = false;
      if (S.phase === "lobby") render(); else updateCount();
    }
  }
  function savePlayers() {
    const keep = {};
    Object.values(S.players).forEach(p => { keep[p.pid] = { pid: p.pid, name: p.name, av: p.av, team: p.team, joined: p.joined }; });
    st.set("players", keep);
  }
  const players = () => Object.values(S.players).sort((a, b) => (a.joined || 0) - (b.joined || 0));
  const online = () => players().filter(p => p.online);
  function smallestTeam(skip) {
    const cnt = Array(S.set.teams).fill(0);
    players().forEach(p => { if (p.pid !== skip && p.team != null && p.team < S.set.teams) cnt[p.team]++; });
    return cnt.indexOf(Math.min(...cnt));
  }
  function shuffleTeams() {
    const ps = shuffle(players()); ps.forEach((p, i) => p.team = i % S.set.teams); savePlayers();
  }

  // ---------- צדדים: קבוצות או כל אחד לעצמו ----------
  const teamMode = () => S.set.mode === "teams";
  function sides() {
    if (teamMode()) {
      return TEAMS.slice(0, S.set.teams).map((t, i) => ({ key: "t" + i, name: t.n, color: t.c, emoji: t.e, team: i, members: players().filter(p => p.team === i).map(p => p.pid) }))
        .filter(s => s.members.length);
    }
    return players().map(p => ({ key: p.pid, name: p.name, emoji: p.av, color: null, members: [p.pid] }));
  }
  const sideOf = pid => teamMode() ? "t" + (S.players[pid] ? S.players[pid].team : 0) : pid;
  function sideScore(sd) {
    let sum = 0; sd.members.forEach(pid => sum += (S.players[pid] ? S.players[pid].score : 0));
    if (teamMode()) { // קבוצה קטנה לא נענשת: ממוצע הקבוצות כפול הממוצע שלה
      const all = sides(), avg = all.reduce((t, s) => t + s.members.length, 0) / Math.max(1, all.length);
      sum = Math.round(sum * avg / Math.max(1, sd.members.length));
    }
    return sum + (S.bonus[sd.key] || 0);
  }
  function rankedSides() { return sides().map(s => Object.assign(s, { score: sideScore(s) })).sort((a, b) => b.score - a.score); }
  function rankOfSide(key) { const r = rankedSides(), me = r.find(s => s.key === key); return me ? 1 + r.filter(s => s.score > me.score).length : 0; }

  // ---------- מה כל טלפון רואה ----------
  function viewFor(pid) {
    const p = S.players[pid] || {};
    const sk = sideOf(pid), sd = sides().find(s => s.key === sk);
    const head = { name: p.name, av: p.av, game: S.set.game && games[S.set.game] ? games[S.set.game].title : "MAZE",
      side: teamMode() && sd ? { n: sd.name, c: sd.color } : null, score: sd ? sideScore(sd) : 0 };
    let v = S.views[pid] || S.views["*"] || { v: "wait", k: "lobby", emoji: p.av, title: "נכנסת, " + (p.name || "") + "!", sub: "מחכים שכולם יצטרפו. מסתכלים על הטלוויזיה 📺" };
    v = Object.assign({}, v);
    if (v.endAt) { v.ms = Math.max(0, v.endAt - Date.now()); delete v.endAt; }
    if (S.phase !== "lobby" && pid === bossPid()) v.boss = 1;
    return Object.assign(head, v);
  }
  function setView(target, view) {
    const list = target === "*" ? players().map(p => p.pid) : Array.isArray(target) ? target : [target];
    if (target === "*") { S.views = {}; S.views["*"] = view; }
    else list.forEach(pid => S.views[pid] = typeof view === "function" ? view(pid) : view);
    list.forEach(push);
  }

  // ---------- עזרים ----------
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function norm(s) {
    return String(s || "").replace(/[֑-ׇ]/g, "").replace(/[״"'׳`\-–_.,!?;:()]/g, " ").trim().replace(/\s+/g, " ")
      .replace(/ך/g, "כ").replace(/ם/g, "מ").replace(/ן/g, "נ").replace(/ף/g, "פ").replace(/ץ/g, "צ").toLowerCase();
  }
  // בוחר פריטים לפי החג והקהל, ולא חוזר על מה שהיה בערבים הקודמים
  function pick(list, n, key, opts) {
    const h = S.set.holiday, aud = S.set.aud;
    const fits = it => (aud === "adults" ? !it.kids : aud === "family" ? !it.ad : !it.ad && !it.kids) && (!opts || !opts.filter || opts.filter(it));
    const isH = it => it.h && (Array.isArray(it.h) ? it.h.includes(h) : it.h === h);
    const ok = list.map((it, i) => Object.assign({ _i: i }, typeof it === "string" ? { w: it } : it)).filter(fits);
    const hol = ok.filter(isH), gen = ok.filter(it => !it.h);
    let used = new Set(st.get("used-" + key, []));
    const fresh = a => { const f = a.filter(it => !used.has(it._i)); return f.length ? f : a; };
    let A = shuffle(fresh(hol)), B = shuffle(fresh(gen));
    const out = [], share = opts && opts.share != null ? opts.share : 0.5;
    while (out.length < n && (A.length || B.length)) {
      const takeH = A.length && (!B.length || Math.random() < share);
      out.push((takeH ? A : B).shift());
    }
    out.forEach(it => used.add(it._i));
    if (used.size > ok.length * 0.8) used = new Set(out.map(it => it._i));
    st.set("used-" + key, [...used]);
    return out;
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function guard(g) { if (g !== S.gen) throw new Error("stopped"); }

  // ---------- טיימר ואיסוף תשובות ----------
  let timerId = null, finishNow = null;
  function updateCount() {
    const el = document.getElementById("acount"); if (!el || !S.collecting) return;
    const c = S.collecting, tot = c.who.filter(pid => S.players[pid] && (S.players[pid].online || c.ans[pid] !== undefined)).length;
    el.innerHTML = tot ? "<b>" + Object.keys(c.ans).length + "</b> מתוך " + tot : "";
    if (c.onCount) c.onCount();
  }
  function collect(o) {
    const g = S.gen;
    return new Promise(resolve => {
      const key = "k" + (++S.k), ans = {}, who = o.who || players().map(p => p.pid);
      const ms = o.ms || 30000, endAt = Date.now() + ms, grace = o.grace != null ? o.grace : 1200;
      S.collecting = { who, ans, onCount: o.onCount };
      who.forEach(pid => S.views[pid] = Object.assign({ k: key }, o.view(pid), { key, endAt, sent: false }));
      players().forEach(p => { if (!who.includes(p.pid)) S.views[p.pid] = Object.assign({ k: key + "w" }, o.idle ? o.idle(p.pid) : { v: "wait", emoji: "👀", title: "מסתכלים על הטלוויזיה" }); });
      pushAll();
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        clearInterval(timerId); Music.hurry(false); S.inbox = null; S.collecting = null; finishNow = null;
        if (g === S.gen) resolve(ans);
      };
      finishNow = finish;
      S.inbox = (pid, d) => {
        if (d.key !== key || !who.includes(pid) || ans[pid] !== undefined) return;
        const val = d.val;
        const chk = o.check ? o.check(pid, val, ans) : null;
        if (chk && chk.err) { S.views[pid] = Object.assign({}, S.views[pid], { err: chk.err, errN: (S.views[pid].errN || 0) + 1 }); push(pid); return; }
        ans[pid] = chk && chk.val !== undefined ? chk.val : val;
        if (o.onIn) o.onIn(pid, ans[pid], ans);
        else SFX.answerIn();
        S.views[pid] = Object.assign({}, S.views[pid], { sent: true, err: "" }); push(pid);
        updateCount();
        if (o.any) return finish();
        const waiting = who.filter(q => S.players[q] && S.players[q].online && ans[q] === undefined);
        if (!waiting.length) setTimeout(finish, 600);
      };
      let lastSec = Math.ceil(ms / 1000);
      clearInterval(timerId);
      timerId = setInterval(() => {
        const left = endAt - Date.now(), sec = Math.max(0, Math.ceil(left / 1000));
        const el = document.getElementById("secs"), wax = document.getElementById("wax");
        if (el) el.textContent = sec;
        if (wax) { wax.style.width = (100 * Math.max(0, left) / ms) + "%"; wax.classList.toggle("hurry", sec <= 5); }
        Music.hurry(sec <= 5 && left > 0);
        if (sec !== lastSec && sec > 0 && (o.ticks !== false || sec <= 5)) { sec <= 5 ? SFX.tock() : SFX.tick(); }
        if (sec === 0 && lastSec > 0) { SFX.timeup(); if (o.onTimeUp) o.onTimeUp(); }
        lastSec = sec;
        if (left <= -grace) finish();
      }, 100);
      setTimeout(() => { const b = document.getElementById("skip"); if (b) b.onclick = finish; updateCount(); }, 0);
      if (!who.length) setTimeout(finish, 300); // אין מי שיענה (למשל משחק לבד)
    });
  }
  // סיבוב חי: טיימר + הודעות "live" מהטלפונים, עד שנגמר הזמן או שקוראים ל-end()
  function liveRound(o) {
    const g = S.gen;
    return new Promise(resolve => {
      const key = "k" + (++S.k), ms = o.ms, endAt = Date.now() + ms;
      players().forEach(p => S.views[p.pid] = Object.assign({ k: key + p.pid }, o.view(p.pid), { key, endAt }));
      pushAll();
      let done = false;
      const end = () => { if (done) return; done = true; clearInterval(timerId); Music.hurry(false); S.onLive = null; S.inbox = null; finishNow = null; if (g === S.gen) resolve(); };
      finishNow = end;
      S.onLive = (pid, d) => { if (d.key === key && o.onLive) o.onLive(pid, d.val, end); };
      S.inbox = (pid, d) => { if (d.key === key && o.onLive) o.onLive(pid, d.val, end, true); };
      let lastSec = Math.ceil(ms / 1000);
      clearInterval(timerId);
      timerId = setInterval(() => {
        const left = endAt - Date.now(), sec = Math.max(0, Math.ceil(left / 1000));
        const el = document.getElementById("secs"), wax = document.getElementById("wax");
        if (el) el.textContent = sec;
        if (wax) { wax.style.width = (100 * Math.max(0, left) / ms) + "%"; wax.classList.toggle("hurry", sec <= 10); }
        if (sec !== lastSec && sec > 0 && sec <= 5) SFX.tock();
        if (sec === 0 && lastSec > 0) SFX.timeup();
        lastSec = sec;
        if (left <= -600) end();
      }, 100);
      setTimeout(() => { const b = document.getElementById("skip"); if (b) b.onclick = end; }, 0);
    });
  }
  // עדכון תצוגה של טלפון אחד בלי לצייר אותו מחדש (אותו k)
  function patchView(pid, patch) { if (!S.views[pid]) return; S.views[pid] = Object.assign({}, S.views[pid], patch); push(pid); }
  const timerRow = (label) => '<div class="timerow"><div class="secs" id="secs"></div><div class="candlebar"><div class="wax" id="wax" style="width:100%"></div></div>' +
    '<div class="answered" id="acount"></div><button class="btn ghost" id="skip">' + (label || "מספיק, ממשיכים ⏭") + "</button></div>";

  function waitNext(id) {
    const g = S.gen;
    return new Promise(res => {
      const b = document.getElementById(id || "next");
      if (!b) return res();
      b.onclick = () => { SFX.tap(); if (g === S.gen) res(); };
    });
  }

  // ---------- ניקוד ----------
  function add(pid, pts) { const p = S.players[pid]; if (!p || !pts) return; p.score += pts; S.gained[pid] = (S.gained[pid] || 0) + pts; }
  function addSide(key, pts) { S.bonus[key] = (S.bonus[key] || 0) + pts; S.gainedSide[key] = (S.gainedSide[key] || 0) + pts; }
  function sideGain(sd) {
    let g = sd.members.reduce((t, pid) => t + (S.gained[pid] || 0), 0);
    if (teamMode()) { const all = sides(), avg = all.reduce((t, s) => t + s.members.length, 0) / Math.max(1, all.length); g = Math.round(g * avg / Math.max(1, sd.members.length)); }
    return g + (S.gainedSide[sd.key] || 0);
  }
  function resetGains() { S.gained = {}; S.gainedSide = {}; }

  // ---------- תצוגה ----------
  function top(right) {
    const g = games[S.set.game];
    const mini = rankedSides().slice(0, teamMode() ? 4 : 0).map(s => '<span class="tscore" style="--tc:' + s.color + '">' + esc(s.name) + " <b>" + s.score + "</b></span>").join("");
    return '<div class="top"><span class="brand">' + (g ? g.icon + " " + esc(g.title) : "") + '</span><span class="tscores">' + (right ? '<span class="tround">' + right + "</span>" : "") + mini + '</span><span class="topspace"></span></div>';
  }
  function tv(html, cls) {
    document.body.classList.remove("inlobby");
    app.innerHTML = '<div class="screen pscreen-tv ' + (cls || "") + ' enter">' + html.replace(/(^|[\s>"(])\+(\d+)/g, "$1\u2066+$2\u2069") + "</div>";
    const cc = document.getElementById("ccode"); if (cc) cc.textContent = S.code ? "קוד " + S.code : "";
  }
  function scoreboard(title, last) {
    const rs = rankedSides();
    const rows = rs.slice(0, 12).map((s, i) => {
      const g = sideGain(s);
      return '<div class="row ' + (i === 0 ? "r1" : "") + '" style="animation-delay:' + (i * .06) + "s;" + (s.color ? "--tc:" + s.color : "") + '"><span class="rk">' + rankOfSide(s.key) + '</span><span class="av">' + esc(s.emoji) + '</span><span class="nm">' + esc(s.name) +
        (g ? '<span class="plus">+' + g + "</span>" : "") + '</span><span class="sc">' + s.score + "</span></div>";
    }).join("");
    tv(top() + "<h2>" + esc(title || "מי מוביל?") + "</h2>" + '<div class="board' + (teamMode() ? " teams" : "") + '">' + rows + "</div>" +
      '<div class="navrow"><span></span><button class="btn big" id="next">' + (last ? "לתוצאות! 🏆" : "ממשיכים") + "</button></div>", "scscreen");
    players().forEach(p => {
      const sk = sideOf(p.pid), sd = sides().find(s => s.key === sk);
      S.views[p.pid] = { v: "wait", k: "sc" + S.k, emoji: rankOfSide(sk) === 1 ? "🥇" : "⭐", title: "מקום " + rankOfSide(sk), sub: (sd ? sideScore(sd) : 0) + " נקודות" + (teamMode() && sd ? " לקבוצת " + sd.name : "") };
    });
    pushAll();
    resetGains();
    return waitNext();
  }

  // ---------- זרימה ----------
  function ctx() {
    const g = S.gen;
    return {
      get players() { return players(); }, online, sides, sideOf, teamMode: teamMode(), set: S.set, gs: S.set.gs[S.set.game] || {},
      shuffle, norm, pick, sleep: ms => sleep(ms).then(() => guard(g)), esc, SFX, Music, add, addSide, resetGains, sideGain, rankedSides,
      tv, top, timerRow, collect: o => collect(o).then(a => { guard(g); return a; }), next: id => waitNext(id).then(() => guard(g)),
      round: o => liveRound(o).then(() => guard(g)), patch: patchView,
      show: setView, scoreboard: (t, l) => scoreboard(t, l).then(() => guard(g)), name: pid => S.players[pid] ? S.players[pid].name : "", av: pid => S.players[pid] ? S.players[pid].av : "",
      player: pid => S.players[pid], skip: () => finishNow && finishNow(),
      teamOf: pid => { const sd = sides().find(s => s.key === sideOf(pid)); return sd; },
      holiday: S.set.holiday, adults: S.set.aud === "adults", aud: S.set.aud
    };
  }
  async function startGame() {
    const G = games[S.set.game]; if (!G) return;
    if (!players().length) return;
    if (G.min && players().length < G.min) { alertBox("צריך לפחות " + G.min + " שחקנים למשחק הזה"); return; }
    SFX.unlock(); FG.wakeLock();
    S.gen++; S.phase = "game"; S.bonus = {}; resetGains();
    players().forEach(p => p.score = 0);
    try {
      await G.run(ctx());
      await finale();
    } catch (e) { if (e.message !== "stopped") { console.error(e); backToLobby(); } }
  }
  async function finale() {
    S.phase = "final";
    const rs = rankedSides(), g = games[S.set.game];
    const pod = (s, k) => s ? '<div class="pod p' + k + '" style="' + (s.color ? "--tc:" + s.color : "") + '"><div class="av">' + esc(s.emoji) + '</div><div class="nm">' + esc(s.name) + '</div><div class="pt">' + s.score + ' נק׳</div><div class="block">' + k + "</div></div>" : "";
    tv(top() + "<h2>" + esc((g && g.finalTitle) || "והמנצחים הם…") + "</h2>" + '<div class="podium">' + pod(rs[1], 2) + pod(rs[0], 1) + pod(rs[2], 3) + "</div>" +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:1.5vh">' + (rs.length > 3 ? '<div class="rest">' + rs.slice(3).map(s => "<span>" + rankOfSide(s.key) + ". " + esc(s.emoji) + " " + esc(s.name) + "</span>").join("") + "</div>" : "") +
      '<div style="display:flex;gap:1rem"><button class="btn" id="again">עוד סיבוב!</button><button class="btn ghost" id="lobby">⬅ לבחירת משחק</button></div></div>', "fnscreen");
    players().forEach(p => {
      const r = rankOfSide(sideOf(p.pid));
      S.views[p.pid] = { v: "wait", k: "final" + S.gen, emoji: ["🥇", "🥈", "🥉"][r - 1] || "🌟", title: "מקום " + r, sub: teamMode() ? "כל הכבוד לקבוצה! 🎉" : "כל הכבוד! 🎉" };
    });
    pushAll();
    Music.level(0.15); SFX.drum();
    setTimeout(() => { SFX.fanfare(); FG.confetti(7000); Music.level(1); }, 2900);
    document.getElementById("again").onclick = () => startGame();
    document.getElementById("lobby").onclick = backToLobby;
  }
  function backToLobby() {
    S.gen++; clearInterval(timerId); Music.hurry(false); S.inbox = null; S.collecting = null;
    S.phase = "lobby"; S.views = {}; players().forEach(p => p.score = 0); S.bonus = {};
    Music.level(1); render(); pushAll();
  }
  function alertBox(t) {
    const m = document.createElement("div"); m.className = "modal"; m.id = "modal";
    m.innerHTML = '<div class="sheet" style="width:auto;text-align:center"><h2>' + esc(t) + '</h2><div class="row2" style="justify-content:center"><button class="btn" id="ok">הבנתי</button></div></div>';
    document.body.appendChild(m); m.querySelector("#ok").onclick = () => m.remove();
  }

  // ---------- לובי ----------
  const shownChips = new Set();
  function opt(k, label, list) {
    return '<div class="seg" role="group" aria-label="' + esc(label) + '"><span class="seglab">' + esc(label) + "</span>" + list.map(([v, t]) =>
      '<button type="button" class="' + (String(S.set[k]) === String(v) ? "on" : "") + '" data-set="' + k + '" data-v="' + v + '">' + t + "</button>").join("") + "</div>";
  }
  function renderLobby() {
    if (!S.set.game || !games[S.set.game]) S.set.game = order[0];
    const ps = players();
    const chip = p => '<div class="pchip ' + (p.online ? "" : "off") + (shownChips.has(p.pid) ? "" : " new") + '" ' + (teamMode() ? 'data-move="' + esc(p.pid) + '" title="לחיצה מעבירה קבוצה"' : "") + '><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span>" +
      '<button class="x" data-kick="' + esc(p.pid) + '" aria-label="הסרת ' + esc(p.name) + '">✕</button></div>';
    let who;
    if (!ps.length) who = '<div class="empty">מחכים לשחקנים 👋</div>';
    else if (teamMode()) {
      who = '<div class="teamcols" style="--n:' + S.set.teams + '">' + TEAMS.slice(0, S.set.teams).map((t, i) =>
        '<div class="teamcol" style="--tc:' + t.c + '"><h3>' + t.e + " " + t.n + '</h3><div class="tlist">' + ps.filter(p => p.team === i).map(chip).join("") + "</div></div>").join("") + "</div>" +
        '<div class="muted small">לחיצה על שחקן מעבירה אותו לקבוצה הבאה · <button class="link" id="shuf">🔀 ערבוב קבוצות</button></div>';
    } else who = '<div class="pgrid">' + ps.map(chip).join("") + "</div>";
    const g = games[S.set.game];
    const GC = { pingpong: "#ff7a59", together: "#13b9a0", oneline: "#4d7cfe", halfhalf: "#ff4f8b", whowrote: "#8b5cf6", dictionary: "#f59e0b", closest: "#ef4444", blanks: "#22b35e" };
    app.innerHTML = '<div class="screen hub3">' +
      '<header class="hhead"><h1 class="logo mz" title="MAZE · מה זה?"><svg class="mzlogo" viewBox="-30 -40 490 190" role="img" aria-label="MAZE"><defs><g id="mzL" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 125V0H37V62H63V0H100V125"/><path d="M130 125V0H220V125M130 66H220"/><path d="M250 0H340V62H250V125H340"/><path d="M460 0H370V125H460M370 62H440"/></g></defs><g transform="scale(.82)"><use href="#mzL" stroke="#1c0b1e" stroke-width="34" transform="translate(0,9)"/><use href="#mzL" stroke="#1c0b1e" stroke-width="34"/><use href="#mzL" stroke="#ffd23f" stroke-width="18"/><use href="#mzL" stroke="#1c0b1e" stroke-width="3" stroke-dasharray="2 12" opacity=".55"/><circle class="mzdot" cx="0" cy="125" r="15" fill="#ff4f8b" stroke="#1c0b1e" stroke-width="6"/><g transform="translate(490,40)"><circle r="30" fill="#fff" stroke="#1c0b1e" stroke-width="7"/><text y="15" text-anchor="middle" font-weight="900" font-size="44" fill="#1c0b1e" font-family="Rubik">?</text></g></g></svg></h1>' +
      '<button type="button" class="joinchip" id="joinchip" title="להגדלת הקוד"><span class="qr" id="qr"></span><span class="jc"><small>הצטרפות מהטלפון</small><b>' + (S.code ? esc(S.code) : "····") + "</b></span></button>" +
      '<div class="avrow">' + (ps.length ? ps.map(p => '<span class="avb' + (p.online ? "" : " off") + '"' + (teamMode() ? ' data-move="' + esc(p.pid) + '" style="--tc:' + TEAMS[p.team || 0].c + '"' : "") + ' title="' + esc(p.name) + '">' + esc(p.av) + "<i>" + esc(p.name) + "</i></span>").join("") : '<span class="avwait">מחכים לשחקנים…</span>') + "</div>" +
      '<a class="plink" href="' + BASE + 'personal/">🔒</a><span class="topspace"></span></header>' +
      '<div class="gcenter"><section class="gcards">' + order.map(id => { const G = games[id]; return '<button type="button" class="gcard2 ' + (id === S.set.game ? "on" : "") + '" style="--gc:' + (GC[id] || "#8b5cf6") + '" data-game="' + id + '"><span class="gi">' + G.icon + '</span><b>' + esc(G.title) + "</b></button>"; }).join("") + "</section>" +
      '<div class="gobar"><div class="gsel"><b>' + g.icon + " " + esc(g.title) + "</b><span>" + esc(g.short) + '</span></div><button type="button" class="btn ghost setbtn" id="setbtn" title="הגדרות משחק">⚙️</button><button class="btn big" id="start" ' + (ps.length ? "" : "disabled") + ">" + (ps.length ? "מתחילים!" : "מחכים לשחקנים") + "</button></div></div>";
    document.getElementById("joinchip").onclick = showJoin;
    ps.forEach(p => shownChips.add(p.pid));
    drawQR();
    app.querySelectorAll("[data-game]").forEach(b => b.onclick = () => { S.set.game = b.dataset.game; saveSet(); SFX.tap(); render(); });
    app.querySelectorAll("[data-set]").forEach(b => b.onclick = () => {
      const k = b.dataset.set; let v = b.dataset.v; if (k === "teams") v = Number(v);
      S.set[k] = v; saveSet(); SFX.tap();
      if (k === "teams" || (k === "mode" && v === "teams")) players().forEach(p => { if (p.team == null || p.team >= S.set.teams) p.team = smallestTeam(p.pid); });
      if (k === "teams") shuffleTeams();
      render(); pushAll();
    });
    app.querySelectorAll("[data-move]").forEach(b => b.onclick = e => {
      if (e.target.closest("[data-kick]")) return;
      const p = S.players[b.dataset.move]; p.team = ((p.team || 0) + 1) % S.set.teams; savePlayers(); SFX.tap(); render(); push(p.pid);
    });
    const sh = document.getElementById("shuf"); if (sh) sh.onclick = () => { shuffleTeams(); SFX.whoosh(); render(); pushAll(); };
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => {
      const pid = b.dataset.kick; if (conns[pid]) { try { conns[pid].close(); } catch (e) {} delete conns[pid]; }
      delete S.players[pid]; savePlayers(); render();
    });
    document.getElementById("start").onclick = showRules;
    document.getElementById("setbtn").onclick = openSettings;
  }
  const defOf = s => typeof s.def === "function" ? s.def(S.set) : s.def;
  function gsOf(G, fresh) {
    return S.set.gs[G.id] = Object.assign({}, ...(G.settings || []).map(s => ({ [s.k]: defOf(s) })), S.set.gs[G.id] || {}, ...(fresh ? (G.settings || []).filter(s => s.fresh).map(s => ({ [s.k]: defOf(s) })) : []));
  }
  const AUDS = [["mixed", "🙂 כולם ביחד"], ["family", "🧒 משפחה עם ילדים"], ["adults", "🍷 מבוגרים"]];
  function setSummary() {
    const h = HOLIDAYS.find(x => x[0] === S.set.holiday) || HOLIDAYS[0], a = AUDS.find(x => x[0] === S.set.aud) || AUDS[0];
    return [teamMode() ? "👥 " + S.set.teams + " קבוצות" : "👤 כל אחד לעצמו", h[2] + " " + h[1], a[1]].map(t => "<i>" + esc(t) + "</i>").join("");
  }
  function openSettings() {
    let m = document.getElementById("modal");
    if (!m) { m = document.createElement("div"); m.className = "modal"; m.id = "modal"; document.body.appendChild(m); m.onclick = e => { if (e.target === m) m.remove(); }; }
    const G = games[S.set.game] || games[order[0]], gs = gsOf(G);
    m.innerHTML = '<div class="sheet setsheet"><h2>⚙️ הגדרות משחק</h2><div class="hubopts">' +
      opt("mode", "איך משחקים", [["solo", "👤 כל אחד לעצמו"], ["teams", "👥 בקבוצות"]]) +
      (teamMode() ? opt("teams", "כמה קבוצות", [[2, "2"], [3, "3"], [4, "4"]]) : "") +
      opt("holiday", "נושא", HOLIDAYS.map(h => [h[0], h[2] + " " + h[1]])) +
      opt("aud", "מי משחק", AUDS) + "</div>" +
      (G.settings && G.settings.length ? '<h3 class="gsh">' + G.icon + " " + esc(G.title) + '</h3><div class="hubopts">' + G.settings.map(st2 => '<div class="seg"><span class="seglab">' + esc(st2.label) + "</span>" + st2.opts.map(([v, t]) =>
        '<button type="button" class="' + (String(gs[st2.k]) === String(v) ? "on" : "") + '" data-gs="' + st2.k + '" data-v="' + v + '">' + t + "</button>").join("") + "</div>").join("") + "</div>" : "") +
      '<div class="row2" style="justify-content:center"><button class="btn" id="setok">סגירה</button></div></div>';
    m.querySelectorAll("[data-set]").forEach(b => b.onclick = () => {
      const k = b.dataset.set; let v = b.dataset.v; if (k === "teams") v = Number(v);
      S.set[k] = v; saveSet(); SFX.tap();
      if (k === "teams" || (k === "mode" && v === "teams")) players().forEach(p => { if (p.team == null || p.team >= S.set.teams) p.team = smallestTeam(p.pid); });
      if (k === "teams") shuffleTeams();
      if (k === "aud") Object.values(games).forEach(g2 => gsOf(g2, true));
      saveSet(); if (S.phase === "lobby") render(); pushAll(); openSettings();
    });
    m.querySelectorAll("[data-gs]").forEach(b => b.onclick = () => { const v = b.dataset.v; gs[b.dataset.gs] = isNaN(Number(v)) ? v : Number(v); saveSet(); SFX.tap(); openSettings(); });
    m.querySelector("#setok").onclick = () => m.remove();
  }
  function showJoin() {
    const m = document.createElement("div"); m.className = "modal"; m.id = "modal";
    m.innerHTML = '<div class="sheet joinsheet"><h2>מצטרפים מהטלפון 📱</h2><div class="bigqr" id="bigqr"></div><p>סורקים, או נכנסים לאתר ומקלידים את הקוד</p><div class="code">' + esc(S.code || "") + '</div><button class="btn" id="jok">סגירה</button></div>';
    document.body.appendChild(m); m.onclick = e => { if (e.target === m) m.remove(); }; m.querySelector("#jok").onclick = () => m.remove();
    try { const q = qrcode(0, "M"); q.addData(joinUrl()); q.make(); m.querySelector("#bigqr").innerHTML = q.createSvgTag({ scalable: true, margin: 0 }); } catch (e) {}
  }
  function drawQR() {
    const box = document.getElementById("qr"); if (!box || !S.code) return;
    try { const q = qrcode(0, "M"); q.addData(joinUrl()); q.make(); box.innerHTML = q.createSvgTag({ scalable: true, margin: 0 }); } catch (e) {}
  }

  // ---------- מסך חוקים + הגדרות של המשחק ----------
  function showRules() {
    const G = games[S.set.game];
    S.phase = "rules"; SFX.unlock(); FG.wakeLock();
    gsOf(G);
    const draw = () => {
      app.innerHTML = '<div class="screen rules enter"><div class="rulecard intro"><div class="ricon">' + G.icon + "</div><h1>" + esc(G.title) + "</h1>" +
        '<p class="tagline">' + esc(G.short) + "</p>" +
        '</div><div class="navrow"><span class="row2"><button class="btn ghost" id="back">⬅ חזרה</button><button class="btn ghost" id="gset">⚙️ הגדרות</button></span><button class="btn big" id="go">יאללה, מתחילים!</button></div></div>';
      document.getElementById("gset").onclick = openSettings;
      document.getElementById("back").onclick = () => { S.phase = "lobby"; render(); };
      document.getElementById("go").onclick = startGame;
    };
    draw();
    setView("*", { v: "wait", k: "rules-" + G.id, emoji: G.icon, title: G.title, sub: G.short });
  }

  function render() { document.body.classList.toggle("inlobby", S.phase === "lobby"); if (S.phase === "lobby") renderLobby(); }

  document.addEventListener("keydown", e => {
    if (document.getElementById("modal") || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
    if (e.key === "Escape" && S.phase !== "lobby") { if (confirmStop()) backToLobby(); return; }
    if (e.key === " " || e.key === "Enter") {
      const b = document.getElementById(S.phase === "lobby" ? "start" : S.phase === "rules" ? "go" : "next") || document.getElementById("skip") || document.getElementById("again");
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });
  function confirmStop() { return true; }

  // כפתור קבוע לחזרה ללובי (בחירת משחק) מכל מסך
  function askHome() {
    if (S.phase === "lobby" || document.getElementById("modal")) return;
    const m = document.createElement("div"); m.className = "modal"; m.id = "modal";
    m.innerHTML = '<div class="sheet" style="width:auto;text-align:center"><h2>לחזור למסך הבית?</h2><p>המשחק ייעצר. השחקנים נשארים מחוברים עם אותו קוד.</p><div class="row2" style="justify-content:center"><button class="btn" id="y">כן, למסך הבית</button><button class="btn ghost" id="n">לא, ממשיכים</button></div></div>';
    document.body.appendChild(m); m.querySelector("#y").onclick = () => { m.remove(); backToLobby(); }; m.querySelector("#n").onclick = () => m.remove();
  }
  function mountHomeBtn() {
    const b = document.createElement("button"); b.className = "homebtn"; b.type = "button"; b.textContent = "🏠 למסך הבית";
    b.title = "חזרה למסך הבית לבחירת משחק"; b.onclick = askHome;
    const ui = document.querySelector(".soundui") || document.body;
    const cc = document.createElement("span"); cc.id = "ccode"; cc.className = "ccode";
    ui.appendChild(cc); ui.appendChild(b);
  }
  // מי יכול לעצור מהטלפון: השחקן/ית הראשון/ה שמחובר/ת
  const bossPid = () => { const o = online(); return o.length ? o[0].pid : null; };

  function init() {
    const want = new URLSearchParams(location.search).get("g");
    if (want && games[want]) { S.set.game = want; saveSet(); }
    const hol = new URLSearchParams(location.search).get("h");
    if (hol && HOLIDAYS.some(h => h[0] === hol)) { S.set.holiday = hol; saveSet(); }
    FG.mountSoundUI({ music: true });
    mountHomeBtn();
    render(); startPeer();
  }
  window.addEventListener("DOMContentLoaded", init);

  // ציור מהטלפון כ־SVG (קווים יחסיים 0..1000)
  PARTY.drawingSVG = function (d, opts) {
    opts = opts || {};
    const asp = (d && d.a) || 1, H = Math.round(1000 * asp);
    const strokes = (d && d.s) || [];
    let total = 0;
    const lens = strokes.map(s => { let L = 0; for (let i = 2; i < s.p.length; i += 2) L += Math.hypot(s.p[i] - s.p[i - 2], s.p[i + 1] - s.p[i - 1]); total += L; return L; });
    const dur = opts.dur || 0; let t = 0;
    const paths = strokes.map((s, i) => {
      if (!s.p || s.p.length < 2) return "";
      let dd = "M" + s.p[0] + " " + s.p[1];
      for (let j = 2; j < s.p.length; j += 2) dd += "L" + s.p[j] + " " + s.p[j + 1];
      if (s.p.length === 2) dd += "l0.1 0";
      const anim = dur ? ' pathLength="1" class="drawin" style="animation-duration:' + Math.max(.15, dur * lens[i] / Math.max(1, total)).toFixed(2) + "s;animation-delay:" + t.toFixed(2) + 's"' : "";
      if (dur) t += Math.max(.15, dur * lens[i] / Math.max(1, total));
      return '<path d="' + dd + '" stroke="' + esc(s.c || "#2b2340") + '" stroke-width="' + (s.w || 10) + '"' + anim + "/>";
    }).join("");
    return '<svg class="drawing" viewBox="0 0 1000 ' + H + '" preserveAspectRatio="xMidYMid meet" fill="none" stroke-linecap="round" stroke-linejoin="round">' + paths + "</svg>";
  };
})();
