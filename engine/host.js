// מסך הטלוויזיה: מנהל את המשחק ומקבל תשובות מהטלפונים
(function () {
  const G = window.GAME;
  const BANK = (window.QUESTIONS || []).map((q, i) => Object.assign({ id: "b" + i }, q));
  const { esc, SHAPES, SFX, Music } = FG;
  const st = FG.store(G.id);
  const app = document.getElementById("app");
  document.documentElement.classList.add("tv");
  if (G.theme) document.body.classList.add("theme-" + G.theme);

  const S = {
    phase: "lobby", code: null, online: false,
    players: st.get("players", {}),
    settings: Object.assign({ count: 15, level: "mix", time: 20, speed: true, custom: true }, G.defaults || {}, st.get("settings", {})),
    qs: [], qi: -1, order: [], correctPos: 0, startedAt: 0, duration: 0, readMs: 0, answers: {}, localOk: {}, gained: {}, timerId: null, readT: null
  };
  Object.values(S.players).forEach(p => { p.score = 0; p.online = !!p.local; });
  const conns = {};

  // ---------- רשת ----------
  let peer = null, idTries = 0;
  function randCode() { return String(1000 + Math.floor(Math.random() * 9000)); }
  function startPeer() {
    const code = S.code || st.get("code", null) || randCode();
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
        peer.destroy(); idTries++;
        if (idTries > 3) { S.code = null; st.set("code", null); }
        setTimeout(startPeer, 2500);
      } else if (["network", "server-error", "socket-error", "socket-closed"].includes(e.type)) {
        S.online = false; if (S.phase === "lobby") render();
        setTimeout(() => { if (peer.destroyed) startPeer(); else if (peer.disconnected) peer.reconnect(); }, 3000);
      }
    });
  }
  function joinUrl() {
    const base = new URL("../play/", location.href).href.split("?")[0];
    const sp = new URLSearchParams(location.search), qp = new URLSearchParams();
    qp.set("c", S.code || ""); if (sp.get("peer")) qp.set("peer", sp.get("peer"));
    return base + "?" + qp.toString();
  }
  function send(pid, msg) { const c = conns[pid]; if (c && c.open) { try { c.send(msg); } catch (e) {} } }
  function broadcast() { Object.keys(conns).forEach(pid => send(pid, stateFor(pid))); }

  function onData(conn, d) {
    if (!d || typeof d !== "object") return;
    if (d.t === "hello") {
      const pid = String(d.pid || "").slice(0, 40); if (!pid) return;
      const name = String(d.name || "").trim().slice(0, 14) || "שחקן";
      const av = String(d.av || "🙂").slice(0, 8);
      if (conns[pid] && conns[pid] !== conn) { try { conns[pid].close(); } catch (e) {} }
      conn.pid = pid; conns[pid] = conn;
      const isNew = !S.players[pid];
      S.players[pid] = Object.assign(S.players[pid] || { score: 0 }, { pid, name, av, online: true, local: false });
      savePlayers();
      if (isNew) SFX.join();
      send(pid, stateFor(pid));
      if (S.phase === "lobby") render();
    } else if (d.t === "answer") {
      const pid = conn.pid; if (!pid) return;
      if (S.phase !== "question" || d.qn !== S.qi || S.answers[pid]) return;
      const i = Number(d.i); if (!(i >= 0 && i < S.order.length)) return;
      S.answers[pid] = { i, ms: Date.now() - S.startedAt };
      SFX.answerIn();
      send(pid, stateFor(pid));
      updateCount();
      const waiting = phonePlayers().filter(p => p.online && !S.answers[p.pid]);
      if (!waiting.length) setTimeout(reveal, 700);
    }
  }
  function onClose(conn) {
    if (conn.pid && conns[conn.pid] === conn) {
      delete conns[conn.pid];
      const p = S.players[conn.pid]; if (p) p.online = false;
      if (S.phase === "lobby") render();
    }
  }
  function savePlayers() {
    const keep = {};
    Object.values(S.players).forEach(p => { keep[p.pid] = { pid: p.pid, name: p.name, av: p.av, local: !!p.local }; });
    st.set("players", keep);
  }
  const players = () => Object.values(S.players);
  const phonePlayers = () => players().filter(p => !p.local);

  // ---------- מה כל טלפון רואה ----------
  function rankOf(pid) { const sc = S.players[pid] ? S.players[pid].score : 0; return 1 + players().filter(p => p.score > sc).length; }
  function stateFor(pid) {
    const p = S.players[pid] || {};
    const base = { title: G.title, theme: G.theme || "", name: p.name, av: p.av, score: p.score || 0 };
    const q = S.qs[S.qi];
    if (S.phase === "read") return Object.assign(base, { t: "read", n: S.qi + 1, total: S.qs.length, q: q.q });
    if (S.phase === "question") {
      return Object.assign(base, { t: "question", qn: S.qi, n: S.qi + 1, total: S.qs.length, q: q.q, opts: S.order.map(k => q.a[k]),
        remain: Math.max(0, S.duration - (Date.now() - S.startedAt)), answered: S.answers[pid] ? S.answers[pid].i : null });
    }
    if (S.phase === "reveal" || S.phase === "scores") {
      const a = S.answers[pid];
      return Object.assign(base, { t: "reveal", n: S.qi + 1, total: S.qs.length, correctText: q.a[0], correctPos: S.correctPos,
        answered: a ? a.i : null, ok: (S.gained[pid] || 0) > 0, gained: S.gained[pid] || 0, rank: rankOf(pid), count: players().length });
    }
    if (S.phase === "final") return Object.assign(base, { t: "final", rank: rankOf(pid), count: players().length });
    return Object.assign(base, { t: "lobby" });
  }

  // ---------- בחירת שאלות ----------
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function customQs() { return st.get("custom", []).map((q, i) => Object.assign({ id: "c" + i, c: G.customLabel || "שאלות שלנו", d: q.d || 2 }, q)); }
  function pickQuestions() {
    const s = S.settings;
    const pool = BANK.slice(), mine = s.custom ? customQs() : [];
    const n = Math.min(s.count, pool.length + mine.length);
    let used = new Set(st.get("used", []));
    let fresh = pool.filter(q => !used.has(q.id));
    if (fresh.length < n - mine.length) { used = new Set(); fresh = pool; }
    const W = { kids: { 1: 6, 2: 3, 3: 0.4 }, mix: { 1: 3, 2: 3, 3: 2 }, hard: { 1: 1, 2: 3, 3: 4 } }[s.level] || { 1: 1, 2: 1, 3: 1 };
    const picked = mine.slice(0, n), cand = shuffle(fresh);
    while (picked.length < n && cand.length) {
      const tot = cand.reduce((t, q) => t + (W[q.d] || 1), 0);
      let r = Math.random() * tot, k = 0;
      for (; k < cand.length - 1; k++) { r -= (W[cand[k].d] || 1); if (r <= 0) break; }
      picked.push(cand.splice(k, 1)[0]);
    }
    picked.forEach(q => used.add(q.id)); st.set("used", [...used]);
    const out = shuffle(picked);
    if (G.levels) out.sort((a, b) => (a.d || 2) - (b.d || 2) + (Math.random() - .5) * 2.2);
    return out;
  }

  // ---------- זרימת המשחק ----------
  function startGame() {
    SFX.unlock(); FG.wakeLock();
    if (!players().length) return;
    S.qs = pickQuestions(); S.qi = -1;
    players().forEach(p => { p.score = 0; });
    nextQuestion();
  }
  function nextQuestion() {
    clearInterval(S.timerId); clearTimeout(S.readT);
    S.qi++;
    if (S.qi >= S.qs.length) return finish();
    const q = S.qs[S.qi];
    S.phase = "read"; S.tvPick = null; S.answers = {}; S.localOk = {}; S.gained = {};
    S.readMs = Math.min(8000, Math.max(3500, 2000 + q.q.length * 60));
    Music.level(1);
    render(); broadcast();
    S.readT = setTimeout(showAnswers, S.readMs);
  }
  function showAnswers() {
    if (S.phase !== "read") return;
    const q = S.qs[S.qi];
    S.order = shuffle(q.a.map((_, i) => i));
    S.correctPos = S.order.indexOf(0);
    S.duration = S.settings.time * 1000; S.startedAt = Date.now();
    S.phase = "question"; render(); broadcast();
    SFX.open(); Music.level(0.35);
    let lastSec = Math.ceil(S.duration / 1000);
    S.timerId = setInterval(() => {
      const left = S.duration - (Date.now() - S.startedAt);
      const sec = Math.max(0, Math.ceil(left / 1000));
      const el = document.getElementById("secs"), wax = document.getElementById("wax");
      if (el) el.textContent = sec;
      if (wax) { wax.style.width = (100 * Math.max(0, left) / S.duration) + "%"; wax.classList.toggle("hurry", sec <= 5); }
      if (sec !== lastSec && sec > 0) { sec <= 5 ? SFX.tock() : SFX.tick(); } Music.hurry(sec <= 5 && left > 0);
      lastSec = sec;
      if (left <= 0) { Music.hurry(false); SFX.timeup(); reveal(); }
    }, 100);
  }
  function points(a) {
    if (!S.settings.speed) return 1000;
    const frac = Math.min(1, a.ms / S.duration);
    return Math.round((1000 - 500 * frac) / 10) * 10;
  }
  function reveal() {
    if (S.phase !== "question") return;
    clearInterval(S.timerId);
    S.phase = "reveal";
    let anyOk = false;
    phonePlayers().forEach(p => {
      const a = S.answers[p.pid];
      const g = a && a.i === S.correctPos ? points(a) : 0;
      if (g) anyOk = true;
      S.gained[p.pid] = g; p.score += g;
    });
    SFX.reveal();
    if (S.tvPick != null) setTimeout(S.tvPick === S.correctPos ? SFX.good : SFX.bad, 900);
    else if (anyOk) setTimeout(SFX.good, 900);
    Music.level(1);
    render(); broadcast();
  }
  function toggleLocal(pid) {
    const p = S.players[pid]; if (!p || !p.local || S.phase !== "reveal") return;
    const g = S.settings.speed ? 750 : 1000;
    if (S.localOk[pid]) { p.score -= g; S.gained[pid] = 0; delete S.localOk[pid]; }
    else { p.score += g; S.gained[pid] = g; S.localOk[pid] = true; SFX.good(); }
    render();
  }
  function showScores() { S.phase = "scores"; render(); broadcast(); SFX.tap(); }
  function finish() {
    clearInterval(S.timerId); clearTimeout(S.readT);
    S.phase = "final"; render(); broadcast(); Music.level(0.15); SFX.drum();
    setTimeout(() => { SFX.fanfare(); FG.confetti(7000); Music.level(1); }, 2900);
  }
  function backToLobby() { clearInterval(S.timerId); clearTimeout(S.readT); S.phase = "lobby"; players().forEach(p => p.score = 0); render(); broadcast(); }

  // ---------- ציור ----------
  function top(right) {
    let dots = "";
    if (S.qs.length && S.phase !== "lobby") {
      const n = S.qs.length;
      if (n <= 10) for (let i = 0; i < n; i++) dots += '<i class="' + (i < S.qi ? "done" : i === S.qi ? "now" : "") + '"></i>';
      else dots = "שאלה " + (S.qi + 1) + " מתוך " + n;
    }
    return '<div class="top"><span class="brand">' + esc(G.title) + '</span><span class="prog" aria-label="שאלה ' + (S.qi + 1) + " מתוך " + S.qs.length + '">' + dots + "</span><span>" + (right || "") + "</span></div>";
  }
  const sortedPlayers = () => players().slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const artFor = q => ART.forCategory(q.c, G.theme);
  const heroArt = () => G.theme === "birthday" ? ART.cake : ART.menorah(8, true);

  const shownChips = new Set();
  function renderLobby() {
    const ps = players();
    app.innerHTML = '<div class="screen lobby">' +
      '<div class="welcome"><div class="art">' + heroArt() + "</div>" +
      "<h1>" + esc(G.title) + "</h1><p>" + esc(G.subtitle || "") + "</p>" +
      '<div class="joinbox"><div class="qr" id="qr"></div><div class="how">' +
      "<b>מצטרפים מהטלפון</b><span>סורקים את הריבוע<br>או מקלידים את הקוד:</span>" +
      '<div class="code">' + (S.code ? esc(S.code) : "····") + "</div>" +
      '<span class="net ' + (S.online ? "" : "off") + '">' + (S.online ? "" : "מתחבר…") + "</span></div></div></div>" +
      '<div class="who"><h2>מי משחק? <span>' + (ps.length ? ps.length + " שחקנים" : "") + "</span></h2>" +
      (ps.length ? '<div class="pgrid">' + ps.map(p =>
        '<div class="pchip ' + (p.online ? "" : "off") + (shownChips.has(p.pid) ? "" : " new") + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span>" +
        '<button class="x" data-kick="' + esc(p.pid) + '" aria-label="הסרת ' + esc(p.name) + '">✕</button></div>').join("") + "</div>"
        : '<div class="empty">כאן יופיעו השחקנים 👋<br>כל אחד סורק את הקוד בטלפון</div>') +
      '<div class="lobbybtns"><button class="btn big" id="start" ' + (ps.length ? "" : "disabled") + ">מתחילים!</button>" +
      '<button class="btn ghost" id="setup">⚙️ הגדרות</button></div></div></div>';
    ps.forEach(p => shownChips.add(p.pid));
    drawQR();
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => {
      const pid = b.dataset.kick; if (conns[pid]) { try { conns[pid].close(); } catch (e) {} delete conns[pid]; }
      delete S.players[pid]; savePlayers(); render();
    });
    document.getElementById("start").onclick = startGame;
    document.getElementById("setup").onclick = openSettings;
  }
  function drawQR() {
    const box = document.getElementById("qr"); if (!box || !S.code) return;
    try { const q = qrcode(0, "M"); q.addData(joinUrl()); q.make(); box.innerHTML = q.createSvgTag({ scalable: true, margin: 0 }); } catch (e) {}
  }

  function tile(q, pos, cls, extra) {
    return '<button type="button" class="ans c' + pos + " " + (cls || "") + '" data-pos="' + pos + '"><span class="txt">' + esc(q.a[S.order[pos]]) + "</span>" + (extra || "") + "</button>";
  }
  function renderRead() {
    const q = S.qs[S.qi];
    app.innerHTML = '<div class="screen readscreen">' + top("") +
      '<div class="readcard" id="readcard" style="cursor:pointer"><div class="qart">' + artFor(q) + '</div><div class="qtext">' + esc(q.q) + "</div></div>" +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:1.4vh"><div class="readhint">קוראים את השאלה… התשובות מגיעות</div>' +
      '<div class="readbar"><i style="animation-duration:' + S.readMs + 'ms"></i></div></div></div>';
    document.getElementById("readcard").onclick = () => { clearTimeout(S.readT); showAnswers(); };
  }
  function answeredCount() { return Object.keys(S.answers).length; }
  function updateCount() {
    const el = document.getElementById("acount");
    const tot = phonePlayers().filter(p => p.online || S.answers[p.pid]).length;
    if (el) el.innerHTML = tot ? "<b>" + answeredCount() + "</b> מתוך " + tot + " ענו" : "";
  }
  function qcard(q) {
    return '<div class="qcard"><div class="qart">' + artFor(q) + '</div><div class="qtext">' + esc(q.q) + "</div></div>";
  }
  function renderQuestion() {
    const q = S.qs[S.qi];
    const left = Math.max(0, S.duration - (Date.now() - S.startedAt));
    app.innerHTML = '<div class="screen qscreen">' + top("") + qcard(q) +
      '<div class="timerow"><div class="secs" id="secs">' + Math.ceil(left / 1000) + '</div><div class="candlebar"><div class="wax" id="wax" style="width:' + (100 * left / S.duration) + '%"></div></div>' +
      '<div class="answered" id="acount"></div><button class="btn ghost" id="skip">לחשוף ⏭</button></div>' +
      '<div class="answers">' + q.a.map((_, pos) => tile(q, pos)).join("") + "</div></div>";
    updateCount();
    document.getElementById("skip").onclick = reveal;
    app.querySelectorAll("[data-pos]").forEach(b => b.onclick = () => { S.tvPick = Number(b.dataset.pos); reveal(); });
  }
  function renderReveal() {
    const q = S.qs[S.qi];
    const votes = [0, 0, 0, 0]; Object.values(S.answers).forEach(a => votes[a.i]++);
    const last = S.qi >= S.qs.length - 1;
    const hasPhones = phonePlayers().length > 0;
    const ok = players().filter(p => S.gained[p.pid] > 0);
    const locals = players().filter(p => p.local);
    app.innerHTML = '<div class="screen rvscreen">' + top("") + qcard(q) +
      '<div class="answers">' + q.a.map((_, pos) => tile(q, pos, pos === S.correctPos ? "win" : pos === S.tvPick ? "wrong" : "dim",
        hasPhones ? '<span class="votes">' + votes[pos] + "</span>" : "")).join("") + "</div>" +
      '<div class="footer"><div class="info">' +
      (q.f ? '<div class="fact">' + ART.bulb + "<span>" + esc(q.f) + "</span></div>" : "") +
      '<div class="marks">' +
      (ok.filter(p => !p.local).length ? ok.filter(p => !p.local).map(p => '<span class="mark ok">' + esc(p.av) + " " + esc(p.name) + ' <span class="pts">+' + S.gained[p.pid] + "</span></span>").join("")
        : hasPhones ? '<span class="mark">אף אחד לא צדק הפעם 😅</span>' : "") +
      locals.map(p => '<button class="mark ' + (S.localOk[p.pid] ? "ok" : "") + '" data-local="' + esc(p.pid) + '">' + esc(p.av) + " " + esc(p.name) + (S.localOk[p.pid] ? " ✓" : " צדק/ה?") + "</button>").join("") +
      "</div></div>" +
      '<button class="btn big" id="next">' + (last ? "לתוצאות! 🏆" : "מי מוביל?") + "</button></div></div>";
    app.querySelectorAll("[data-local]").forEach(b => b.onclick = () => toggleLocal(b.dataset.local));
    document.getElementById("next").onclick = last ? finish : showScores;
  }
  function renderScores() {
    const ps = sortedPlayers().slice(0, 10);
    app.innerHTML = '<div class="screen scscreen">' + top("") + "<h2>מי מוביל?</h2>" +
      '<div class="board">' + ps.map((p, i) => '<div class="row ' + (rankOf(p.pid) === 1 ? "r1" : "") + '" style="animation-delay:' + (i * .06) + 's"><span class="rk">' + rankOf(p.pid) + '</span><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) +
        (S.gained[p.pid] ? '<span class="plus">+' + S.gained[p.pid] + "</span>" : "") + '</span><span class="sc">' + p.score.toLocaleString("he-IL") + "</span></div>").join("") + "</div>" +
      '<div style="display:flex;justify-content:space-between;align-items:center"><span class="muted" style="font-size:1.5rem">עוד ' + (S.qs.length - S.qi - 1) + ' שאלות</span><button class="btn big" id="next">לשאלה הבאה</button></div></div>';
    document.getElementById("next").onclick = nextQuestion;
  }
  function renderFinal() {
    const ps = sortedPlayers();
    const pod = (p, k) => p ? '<div class="pod p' + k + '"><div class="av">' + esc(p.av) + '</div><div class="nm">' + esc(p.name) + '</div><div class="pt">' + p.score.toLocaleString("he-IL") + '</div><div class="block">' + k + "</div></div>" : "";
    app.innerHTML = '<div class="screen fnscreen">' + top("") + "<h2>" + esc(G.finalTitle || "והמנצחים הם…") + "</h2>" +
      '<div class="podium">' + pod(ps[1], 2) + pod(ps[0], 1) + pod(ps[2], 3) + "</div>" +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:1.5vh">' +
      (ps.length > 3 ? '<div class="rest">' + ps.slice(3).map(p => "<span>" + rankOf(p.pid) + ". " + esc(p.av) + " " + esc(p.name) + "</span>").join("") + "</div>" : "") +
      '<button class="btn" id="again">משחק חדש</button></div></div>';
    document.getElementById("again").onclick = backToLobby;
  }
  let lastPhase = null;
  function render() {
    ({ lobby: renderLobby, read: renderRead, question: renderQuestion, reveal: renderReveal, scores: renderScores, final: renderFinal })[S.phase]();
    const sc = app.querySelector(".screen");
    if (sc && (lastPhase !== S.phase || S.phase === "read" || S.phase === "scores")) sc.classList.add("enter");
    lastPhase = S.phase;
  }

  document.addEventListener("keydown", e => {
    if (document.getElementById("modal") || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
    if (e.key === " " || e.key === "Enter") {
      const b = document.getElementById(S.phase === "lobby" ? "start" : S.phase === "question" ? "skip" : S.phase === "final" ? "again" : "next");
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });

  // ---------- הגדרות ----------
  function sel(k, label, opts) {
    let v = S.settings[k]; if (typeof v === "boolean") v = v ? 1 : 0;
    return "<label>" + label + '<select data-k="' + k + '">' + opts.map(([val, t]) =>
      '<option value="' + val + '"' + (String(val) === String(v) ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>";
  }
  function modal() { const m = document.createElement("div"); m.className = "modal"; m.id = "modal"; document.body.appendChild(m); return m; }
  function openSettings() {
    const m = modal();
    const draw = () => {
      const s = S.settings;
      const total = BANK.length + (s.custom ? customQs().length : 0);
      const counts = [5, 10, 15, 20, 30, 40].filter(n => n <= Math.max(5, total));
      m.innerHTML = '<div class="sheet" role="dialog" aria-label="הגדרות"><h2>הגדרות המשחק</h2><div class="opts">' +
        sel("count", "כמה שאלות", counts.map(n => [n, n + " שאלות"])) +
        (G.levels ? sel("level", "רמת קושי", [["kids", "קל, לילדים"], ["mix", "מעורב"], ["hard", "מאתגר"]]) : "") +
        sel("time", "זמן לענות", [[15, "15 שניות"], [20, "20 שניות"], [30, "30 שניות"], [45, "45 שניות"]]) +
        sel("speed", "ניקוד", [[1, "מי שעונה מהר מקבל יותר"], [0, "כל תשובה נכונה שווה"]]) +
        (G.allowCustom !== false ? sel("custom", "השאלות שהוספתם", [[1, "לשלב (" + customQs().length + ")"], [0, "בלי"]]) : "") +
        '</div><form class="form" id="addlocal"><input class="full" id="localname" maxlength="14" placeholder="שחקן בלי טלפון? כתבו שם ולחצו הוספה"></form>' +
        '<div class="row2"><button class="btn" id="close">סגירה</button>' +
        (G.allowCustom !== false ? '<button class="btn ghost" id="edit">✏️ הוספת שאלות משלכם</button>' : "") +
        '<button class="btn ghost" id="fs">⛶ מסך מלא</button></div></div>';
      m.querySelectorAll("select[data-k]").forEach(el => el.onchange = () => {
        const k = el.dataset.k; let v = el.value;
        if (k === "count" || k === "time") v = Number(v);
        if (k === "speed" || k === "custom") v = v === "1";
        S.settings[k] = v; st.set("settings", S.settings); draw();
      });
      m.querySelector("#addlocal").onsubmit = e => {
        e.preventDefault(); const v = m.querySelector("#localname").value.trim().slice(0, 14); if (!v) return;
        const pid = "local-" + Date.now();
        S.players[pid] = { pid, name: v, av: "🙋", score: 0, local: true, online: true }; savePlayers(); SFX.join(); render(); draw();
      };
      m.querySelector("#close").onclick = () => { m.remove(); render(); };
      const ed = m.querySelector("#edit"); if (ed) ed.onclick = () => { m.remove(); openEditor(); };
      m.querySelector("#fs").onclick = () => { try { document.documentElement.requestFullscreen(); } catch (e) {} m.remove(); };
    };
    draw();
  }
  function openEditor() {
    const m = modal();
    const draw = () => {
      const list = st.get("custom", []);
      m.innerHTML = '<div class="sheet" role="dialog" aria-label="השאלות שלנו"><h2>' + esc(G.customTitle || "השאלות שלנו") + "</h2>" +
        '<div class="hint">כותבים שאלה, תשובה נכונה ושלוש לא נכונות. הסדר מתערבב לבד. השאלות נשמרות במכשיר הזה.</div>' +
        '<form class="form" id="qform">' +
        '<input class="full" id="fq" maxlength="140" placeholder="השאלה (למשל: מה המאכל האהוב על סבתא?)" required>' +
        '<input class="ok" id="fa0" maxlength="40" placeholder="✔ התשובה הנכונה" required>' +
        '<input id="fa1" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<input id="fa2" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<input id="fa3" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<div class="full"><button class="btn">הוספת השאלה</button></div></form>' +
        "<h3>" + list.length + " שאלות שמורות</h3>" +
        '<div class="clist">' + list.map((q, i) => '<div class="citem"><span><b>' + esc(q.q) + '</b><br><span class="hint">✔ ' + esc(q.a[0]) + " · " + q.a.slice(1).map(esc).join(" · ") + '</span></span><button class="btn ghost" data-del="' + i + '">מחיקה</button></div>').join("") + "</div>" +
        '<div class="row2"><button class="btn" id="close">סיום</button></div></div>';
      m.querySelector("#qform").onsubmit = e => {
        e.preventDefault();
        const q = m.querySelector("#fq").value.trim(), a = [0, 1, 2, 3].map(i => m.querySelector("#fa" + i).value.trim());
        if (!q || a.some(x => !x)) return;
        const l = st.get("custom", []); l.push({ q, a }); st.set("custom", l); draw();
        m.querySelector("#fq").focus();
      };
      m.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const l = st.get("custom", []); l.splice(Number(b.dataset.del), 1); st.set("custom", l); draw(); });
      m.querySelector("#close").onclick = () => { m.remove(); render(); };
    };
    draw();
  }

  FG.mountSoundUI({ music: true });
  (function () { // חזרה לאתר הראשי (כל המשחקים) מכל מסך
    const b = document.createElement("button"); b.type = "button"; b.className = "homebtn"; b.textContent = "🔒 לאזור האישי";
    b.onclick = () => {
      if (S.phase === "lobby") { location.href = "../personal/"; return; }
      if (document.getElementById("modal")) return;
      const m = modal();
      m.innerHTML = '<div class="sheet" style="width:auto;text-align:center"><h2>לצאת מהחידון?</h2><p>החידון ייעצר וחוזרים לאזור האישי.</p><div class="row2" style="justify-content:center"><button class="btn" id="y">כן, לצאת</button><button class="btn ghost" id="n">ממשיכים</button></div></div>';
      m.querySelector("#y").onclick = () => { location.href = "../personal/"; }; m.querySelector("#n").onclick = () => m.remove();
    };
    (document.querySelector(".soundui") || document.body).appendChild(b);
  })();
  render();
  startPeer();
  window.__host = S;
})();
