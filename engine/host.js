// מסך הטלוויזיה: מנהל את המשחק ומקבל תשובות מהטלפונים
(function () {
  const G = window.GAME;                 // הגדרות המשחק (בקובץ index.html של כל משחק)
  const BANK = (window.QUESTIONS || []).map((q, i) => Object.assign({ id: "b" + i }, q));
  const { esc, SHAPES, SFX } = FG;
  const st = FG.store(G.id);
  const app = document.getElementById("app");
  if (G.theme) document.body.classList.add("theme-" + G.theme);

  // ---- מצב ----
  const S = {
    phase: "lobby", code: null, online: false,
    players: st.get("players", {}),  // pid -> {pid,name,av,score,local}
    settings: Object.assign({ count: 15, level: "mix", time: 20, speed: true, custom: true }, G.defaults || {}, st.get("settings", {})),
    qs: [], qi: -1, order: [], correctPos: 0, startedAt: 0, duration: 0, answers: {}, localOk: {}, gained: {}, timerId: null
  };
  Object.values(S.players).forEach(p => { p.score = 0; p.online = !!p.local; });
  const conns = {}; // pid -> connection

  // ---- רשת ----
  let peer = null, idTries = 0;
  function randCode() { return String(1000 + Math.floor(Math.random() * 9000)); }
  function startPeer() {
    const code = S.code || st.get("code", null) || randCode();
    peer = new Peer(FG.PREFIX + code, FG.peerOptions());
    peer.on("open", () => { S.code = code; S.online = true; idTries = 0; st.set("code", code); render(); });
    peer.on("connection", conn => {
      conn.on("data", d => onData(conn, d));
      conn.on("close", () => onClose(conn));
      conn.on("error", () => onClose(conn));
    });
    peer.on("disconnected", () => { S.online = false; render(); setTimeout(() => { if (peer && !peer.destroyed) peer.reconnect(); }, 2000); });
    peer.on("error", e => {
      if (e.type === "unavailable-id") {
        // אחרי רענון השרת עוד זוכר את הקוד הישן לכמה שניות. מנסים שוב, ואז מחליפים קוד.
        peer.destroy(); idTries++;
        if (idTries > 3) { S.code = null; st.set("code", null); }
        setTimeout(startPeer, 2500);
      } else if (["network", "server-error", "socket-error", "socket-closed"].includes(e.type)) {
        S.online = false; render();
        setTimeout(() => { if (peer.destroyed) startPeer(); else if (peer.disconnected) peer.reconnect(); }, 3000);
      }
    });
  }
  function joinUrl() {
    const base = new URL("../play/", location.href);
    base.search = ""; const sp = new URLSearchParams(location.search);
    const qp = new URLSearchParams(); qp.set("c", S.code || "");
    if (sp.get("peer")) qp.set("peer", sp.get("peer"));
    return base.href.split("?")[0] + "?" + qp.toString();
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
      send(pid, stateFor(pid)); render();
    } else if (d.t === "answer") {
      const pid = conn.pid; if (!pid) return;
      if (S.phase !== "question" || d.qn !== S.qi || S.answers[pid]) return;
      const i = Number(d.i); if (!(i >= 0 && i < S.order.length)) return;
      S.answers[pid] = { i, ms: Date.now() - S.startedAt };
      send(pid, stateFor(pid));
      updateCount();
      const waiting = phonePlayers().filter(p => p.online && !S.answers[p.pid]);
      if (!waiting.length) setTimeout(reveal, 600);
    }
  }
  function onClose(conn) {
    if (conn.pid && conns[conn.pid] === conn) {
      delete conns[conn.pid];
      const p = S.players[conn.pid]; if (p) p.online = false;
      render();
    }
  }
  function savePlayers() {
    const keep = {};
    Object.values(S.players).forEach(p => { keep[p.pid] = { pid: p.pid, name: p.name, av: p.av, local: !!p.local }; });
    st.set("players", keep);
  }
  const players = () => Object.values(S.players);
  const phonePlayers = () => players().filter(p => !p.local);

  // ---- מה כל טלפון רואה ----
  function rankOf(pid) {
    const sc = S.players[pid] ? S.players[pid].score : 0;
    return 1 + players().filter(p => p.score > sc).length;
  }
  function stateFor(pid) {
    const p = S.players[pid] || {};
    const base = { title: G.title, theme: G.theme || "", name: p.name, av: p.av, score: p.score || 0, letters: G.letters || null };
    if (S.phase === "question") {
      const q = S.qs[S.qi];
      return Object.assign(base, { t: "question", qn: S.qi, n: S.qi + 1, total: S.qs.length, q: q.q, opts: S.order.map(k => q.a[k]),
        remain: Math.max(0, S.duration - (Date.now() - S.startedAt)), answered: S.answers[pid] ? S.answers[pid].i : null });
    }
    if (S.phase === "reveal" || S.phase === "scores") {
      const q = S.qs[S.qi], a = S.answers[pid];
      return Object.assign(base, { t: "reveal", n: S.qi + 1, total: S.qs.length, correctText: q.a[0], correctPos: S.correctPos,
        answered: a ? a.i : null, ok: (S.gained[pid] || 0) > 0, gained: S.gained[pid] || 0, rank: rankOf(pid), count: players().length });
    }
    if (S.phase === "final") return Object.assign(base, { t: "final", rank: rankOf(pid), count: players().length });
    if (S.phase === "splash") return Object.assign(base, { t: "get-ready", n: S.qi + 1, total: S.qs.length });
    return Object.assign(base, { t: "lobby" });
  }

  // ---- בחירת שאלות ----
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function customQs() { return st.get("custom", []).map((q, i) => Object.assign({ id: "c" + i, c: G.customLabel || "שאלות שלנו", d: q.d || 2 }, q)); }
  function pickQuestions() {
    const s = S.settings;
    let pool = BANK.slice();
    let mine = s.custom ? customQs() : [];
    let n = Math.min(s.count, pool.length + mine.length);
    let used = new Set(st.get("used", []));
    let fresh = pool.filter(q => !used.has(q.id));
    if (fresh.length < n - mine.length) { used = new Set(); fresh = pool; }
    const W = { kids: { 1: 6, 2: 3, 3: 0.4 }, mix: { 1: 3, 2: 3, 3: 2 }, hard: { 1: 1, 2: 3, 3: 4 } }[s.level] || { 1: 1, 2: 1, 3: 1 };
    const picked = mine.slice(0, n);
    const cand = shuffle(fresh);
    while (picked.length < n && cand.length) {
      // בחירה משוקללת לפי רמה
      const tot = cand.reduce((t, q) => t + (W[q.d] || 1), 0);
      let r = Math.random() * tot, k = 0;
      for (; k < cand.length - 1; k++) { r -= (W[cand[k].d] || 1); if (r <= 0) break; }
      picked.push(cand.splice(k, 1)[0]);
    }
    picked.forEach(q => used.add(q.id));
    st.set("used", [...used]);
    let out = shuffle(picked);
    if (G.levels) out.sort((a, b) => (a.d || 2) - (b.d || 2) + (Math.random() - .5) * 2.2); // מתחילים קל יותר
    return out;
  }

  // ---- זרימת המשחק ----
  function startGame() {
    SFX.unlock(); FG.wakeLock();
    if (!players().length) return;
    S.qs = pickQuestions(); S.qi = -1;
    players().forEach(p => { p.score = 0; });
    nextQuestion();
  }
  function nextQuestion() {
    clearInterval(S.timerId);
    S.qi++;
    if (S.qi >= S.qs.length) return finish();
    S.phase = "splash"; S.answers = {}; S.localOk = {}; S.gained = {};
    render(); broadcast(); SFX.start();
    setTimeout(showQuestion, 2600);
  }
  function showQuestion() {
    if (S.phase !== "splash") return;
    const q = S.qs[S.qi];
    S.order = shuffle(q.a.map((_, i) => i));
    S.correctPos = S.order.indexOf(0);
    S.duration = S.settings.time * 1000; S.startedAt = Date.now();
    S.phase = "question"; render(); broadcast();
    let lastSec = -1;
    S.timerId = setInterval(() => {
      const left = S.duration - (Date.now() - S.startedAt);
      const sec = Math.ceil(left / 1000);
      const el = document.getElementById("tsec"), ring = document.getElementById("tring");
      if (el) el.textContent = Math.max(0, sec);
      if (ring) ring.style.strokeDashoffset = String(283 * (1 - Math.max(0, left) / S.duration));
      if (sec !== lastSec && sec <= 5 && sec > 0) SFX.tick();
      lastSec = sec;
      if (left <= 0) { SFX.timeup(); reveal(); }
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
    phonePlayers().forEach(p => {
      const a = S.answers[p.pid];
      const g = a && a.i === S.correctPos ? points(a) : 0;
      S.gained[p.pid] = g; p.score += g;
    });
    SFX.reveal(); render(); broadcast();
  }
  function toggleLocal(pid) {
    const p = S.players[pid]; if (!p || !p.local || S.phase !== "reveal") return;
    const g = S.settings.speed ? 750 : 1000;
    if (S.localOk[pid]) { p.score -= g; S.gained[pid] = 0; delete S.localOk[pid]; }
    else { p.score += g; S.gained[pid] = g; S.localOk[pid] = true; SFX.good(); }
    render();
  }
  function showScores() { S.phase = "scores"; render(); broadcast(); }
  function finish() {
    clearInterval(S.timerId);
    S.phase = "final"; render(); broadcast(); SFX.drum();
    setTimeout(() => { SFX.fanfare(); FG.confetti(7000); }, 3100);
  }
  function backToLobby() { clearInterval(S.timerId); S.phase = "lobby"; players().forEach(p => p.score = 0); render(); broadcast(); }

  // ---- ציור המסכים ----
  function candles() {
    const total = S.qs.length || 1;
    const lit = S.phase === "lobby" ? 0 : Math.min(8, Math.ceil((S.qi + (S.phase === "splash" ? 0 : 1)) / total * 8));
    let h = '<div class="candles" aria-label="התקדמות">';
    for (let i = 0; i < 8; i++) {
      if (i === 4 && G.theme !== "birthday") h += '<div class="candle shamash lit"></div>';
      h += '<div class="candle ' + (i < lit ? "lit" : "") + '"></div>';
    }
    return h + "</div>";
  }
  function topbar(right) {
    return '<div class="topbar"><div class="brand">' + esc(G.title) + "</div>" + candles() + '<div class="muted">' + (right || "") + "</div></div>";
  }
  function sortedPlayers() { return players().slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)); }

  function renderLobby() {
    const ps = players();
    const s = S.settings;
    const total = BANK.length + (s.custom ? customQs().length : 0);
    const counts = [5, 10, 15, 20, 30, 40].filter(n => n <= Math.max(5, total));
    if (!counts.includes(s.count)) s.count = counts.filter(n => n <= total).pop() || counts[0];
    app.innerHTML = topbar("") +
      '<div class="lobby"><div class="hero">' +
      "<h1>" + esc(G.title) + "</h1><p>" + esc(G.subtitle || "") + "</p>" +
      '<div class="join"><div class="qr" id="qr"></div><div>' +
      '<div class="muted">סורקים את הקוד בטלפון, או נכנסים לכתובת ומקלידים:</div>' +
      '<div class="code">' + (S.code ? esc(S.code) : "····") + "</div>" +
      '<div class="url">' + (S.code ? esc(joinUrl().replace(/^https?:\/\//, "")) : "") + "</div>" +
      '<div class="net ' + (S.online ? "" : "off") + '">' + (S.online ? "מחובר. אפשר להצטרף" : "מתחבר לשרת החיבורים…") + "</div>" +
      "</div></div>" +
      '<div class="settings">' +
      sel("count", "כמה שאלות", counts.map(n => [n, n + " שאלות"])) +
      (G.levels ? sel("level", "רמה", [["kids", "קל, לילדים"], ["mix", "מעורב"], ["hard", "מאתגר"]]) : "") +
      sel("time", "זמן לשאלה", [[15, "15 שניות"], [20, "20 שניות"], [30, "30 שניות"], [45, "45 שניות"]]) +
      sel("speed", "ניקוד", [[1, "מהיר מקבל יותר"], [0, "כל תשובה נכונה שווה"]]) +
      (G.allowCustom !== false ? sel("custom", "השאלות שלנו", [[1, "לשלב (" + customQs().length + ")"], [0, "בלי"]]) : "") +
      "</div></div>" +
      '<div class="players"><h2><span>שחקנים</span><span class="muted">' + ps.length + "</span></h2>" +
      (ps.length ? '<div class="pgrid">' + ps.map(p =>
        '<div class="pchip ' + (p.online ? "" : "off") + (shownChips.has(p.pid) ? "" : " new") + '"><span class="av">' + esc(p.av) + "</span>" + esc(p.name) +
        (p.local ? ' <span class="muted">(בלי טלפון)</span>' : "") +
        '<button class="x" data-kick="' + esc(p.pid) + '" aria-label="הסרת ' + esc(p.name) + '">✕</button></div>').join("") + "</div>"
        : '<div class="empty">עוד אין שחקנים. כל אחד סורק את הקוד בטלפון, בוחר שם ודמות, ומופיע כאן.</div>') +
      '<form class="addlocal" id="addlocal"><input id="localname" maxlength="14" placeholder="שחקן בלי טלפון? הקלידו שם"><button class="btn small ghost">הוספה</button></form>' +
      '<div class="actions"><button class="btn big" id="start" ' + (ps.length ? "" : "disabled") + ">מתחילים!</button>" +
      (G.allowCustom !== false ? '<button class="btn ghost" id="edit">הוספת שאלות משלכם</button>' : "") +
      '<button class="btn ghost small" id="fs">מסך מלא</button></div>' +
      "</div></div>";
    ps.forEach(p => shownChips.add(p.pid));
    drawQR();
    app.querySelectorAll("select[data-k]").forEach(el => el.onchange = () => {
      const k = el.dataset.k; let v = el.value;
      if (k === "count" || k === "time") v = Number(v);
      if (k === "speed" || k === "custom") v = v === "1";
      S.settings[k] = v; st.set("settings", S.settings); render();
    });
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => {
      const pid = b.dataset.kick; if (conns[pid]) { try { conns[pid].close(); } catch (e) {} delete conns[pid]; }
      delete S.players[pid]; savePlayers(); render();
    });
    document.getElementById("addlocal").onsubmit = e => {
      e.preventDefault(); const v = document.getElementById("localname").value.trim().slice(0, 14); if (!v) return;
      const pid = "local-" + Date.now();
      S.players[pid] = { pid, name: v, av: "🙋", score: 0, local: true, online: true }; savePlayers(); SFX.join(); render();
      setTimeout(() => { const i = document.getElementById("localname"); if (i) i.focus(); }, 0);
    };
    document.getElementById("start").onclick = startGame;
    const ed = document.getElementById("edit"); if (ed) ed.onclick = openEditor;
    document.getElementById("fs").onclick = () => { try { document.documentElement.requestFullscreen(); } catch (e) {} };
  }
  function sel(k, label, opts) {
    let v = S.settings[k]; if (typeof v === "boolean") v = v ? 1 : 0;
    return '<label>' + label + '<select data-k="' + k + '">' + opts.map(([val, t]) =>
      '<option value="' + val + '"' + (String(val) === String(v) ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>";
  }
  const shownChips = new Set();
  let qrFor = null;
  function drawQR() {
    const box = document.getElementById("qr"); if (!box || !S.code) return;
    const url = joinUrl();
    try { const q = qrcode(0, "M"); q.addData(url); q.make(); box.innerHTML = q.createSvgTag({ scalable: true, margin: 1 }); } catch (e) {}
    qrFor = url;
  }

  function stars(d) { return G.levels ? '<span class="stars" aria-label="רמה ' + d + '">' + "★".repeat(d || 1) + "</span>" : ""; }
  function tile(q, pos, cls, extra) {
    const k = S.order[pos];
    return '<div class="ans c' + pos + " " + (cls || "") + '">' + SHAPES[pos] +
      (G.letters ? '<span class="letter">' + G.letters[pos] + "</span>" : "") +
      '<span class="txt">' + esc(q.a[k]) + "</span>" + (extra || "") + "</div>";
  }
  function renderSplash() {
    const q = S.qs[S.qi];
    app.innerHTML = topbar("") + '<div class="splash"><div><div class="n">שאלה ' + (S.qi + 1) + "</div>" +
      '<div class="cat">' + esc(q.c || "") + " " + stars(q.d) + '</div><div class="muted">מתוך ' + S.qs.length + "</div></div></div>";
  }
  function answeredCount() { return Object.keys(S.answers).length; }
  function updateCount() { const el = document.getElementById("acount"); if (el) el.textContent = answeredCount() + "/" + phonePlayers().filter(p => p.online || S.answers[p.pid]).length; }
  function renderQuestion() {
    const q = S.qs[S.qi];
    const left = Math.max(0, S.duration - (Date.now() - S.startedAt));
    app.innerHTML = topbar("שאלה " + (S.qi + 1) + "/" + S.qs.length) +
      '<div class="stage"><div class="qhead"><span class="tag">' + esc(q.c || "") + "</span>" + stars(q.d) + "</div>" +
      '<div class="qtext">' + esc(q.q) + "</div>" +
      '<div class="mid"><div class="timer"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="9"/>' +
      '<circle id="tring" cx="50" cy="50" r="45" fill="none" stroke="var(--flame)" stroke-width="9" stroke-linecap="round" stroke-dasharray="283" style="stroke-dashoffset:' + (283 * (1 - left / S.duration)) + '"/></svg>' +
      '<span id="tsec">' + Math.ceil(left / 1000) + "</span></div>" +
      '<div class="count"><b id="acount"></b>ענו</div>' +
      '<button class="btn ghost small" id="skip">לחשוף תשובה</button></div>' +
      '<div class="answers">' + q.a.map((_, pos) => tile(q, pos)).join("") + "</div></div>";
    updateCount();
    document.getElementById("skip").onclick = reveal;
  }
  function renderReveal() {
    const q = S.qs[S.qi];
    const votes = [0, 0, 0, 0]; Object.values(S.answers).forEach(a => votes[a.i]++);
    const locals = players().filter(p => p.local);
    const last = S.qi >= S.qs.length - 1;
    app.innerHTML = topbar("שאלה " + (S.qi + 1) + "/" + S.qs.length) +
      '<div class="stage"><div class="qtext">' + esc(q.q) + "</div>" +
      '<div class="answers">' + q.a.map((_, pos) => tile(q, pos, pos === S.correctPos ? "win" : "dim",
        phonePlayers().length ? '<span class="votes">' + votes[pos] + "</span>" : "")).join("") + "</div>" +
      (q.f ? '<div class="fact">💡 ' + esc(q.f) + "</div>" : "") +
      '<div class="marks">' + players().map(p => {
        const g = S.gained[p.pid] || 0;
        if (p.local) return '<button class="mark ' + (S.localOk[p.pid] ? "ok" : "") + '" data-local="' + esc(p.pid) + '"><span>' + esc(p.av) + "</span>" + esc(p.name) + (S.localOk[p.pid] ? ' <span class="pts">+' + g + "</span>" : " · צדק?") + "</button>";
        return '<span class="mark ' + (g ? "ok" : "no") + '"><span>' + esc(p.av) + "</span>" + esc(p.name) + (g ? ' <span class="pts">+' + g + "</span>" : "") + "</span>";
      }).join("") + "</div>" +
      (locals.length ? '<div class="hint" style="text-align:center">שחקנים בלי טלפון: לוחצים על השם של מי שצדק</div>' : "") +
      '<div class="bottom"><span></span><button class="btn big" id="next">' + (last ? "לתוצאות!" : "טבלת ניקוד") + "</button></div></div>";
    app.querySelectorAll("[data-local]").forEach(b => b.onclick = () => toggleLocal(b.dataset.local));
    document.getElementById("next").onclick = last ? finish : showScores;
  }
  function renderScores() {
    const ps = sortedPlayers();
    app.innerHTML = topbar("אחרי " + (S.qi + 1) + " שאלות") +
      '<div class="stage"><h2 style="text-align:center;font-size:2.4rem">מי מוביל?</h2><div class="board">' +
      ps.map((p, i) => '<div class="row ' + (i === 0 ? "top1" : "") + '" style="animation-delay:' + (i * 0.07) + 's"><span class="rk">' + rankOf(p.pid) + '</span><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) +
        (S.gained[p.pid] ? '<span class="plus">+' + S.gained[p.pid] + "</span>" : "") + '</span><span class="sc">' + p.score.toLocaleString("he-IL") + "</span></div>").join("") +
      '</div><div class="bottom"><span class="muted">נשארו ' + (S.qs.length - S.qi - 1) + ' שאלות</span><button class="btn big" id="next">שאלה הבאה</button></div></div>';
    document.getElementById("next").onclick = nextQuestion;
  }
  function renderFinal() {
    const ps = sortedPlayers();
    const pod = (p, k) => p ? '<div class="pod p' + k + '"><div class="av">' + esc(p.av) + '</div><div class="nm">' + esc(p.name) + '</div><div class="muted">' + p.score.toLocaleString("he-IL") + '</div><div class="block">' + k + "</div></div>" : "";
    app.innerHTML = topbar("") +
      '<div class="stage"><h2 style="text-align:center;font-size:2.8rem;color:var(--gold)">' + esc(G.finalTitle || "והמנצחים הם…") + "</h2>" +
      '<div class="podium">' + pod(ps[1], 2) + pod(ps[0], 1) + pod(ps[2], 3) + "</div>" +
      (ps.length > 3 ? '<div class="board" style="max-width:40rem">' + ps.slice(3).map(p => '<div class="row"><span class="rk">' + rankOf(p.pid) + '</span><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + '</span><span class="sc">' + p.score.toLocaleString("he-IL") + "</span></div>").join("") + "</div>" : "") +
      '<div class="actions" style="justify-content:center"><button class="btn big" id="again">משחק חדש</button></div></div>';
    document.getElementById("again").onclick = backToLobby;
  }
  function render() {
    const keepFocus = document.activeElement && document.activeElement.id === "localname" ? document.activeElement.value : null;
    ({ lobby: renderLobby, splash: renderSplash, question: renderQuestion, reveal: renderReveal, scores: renderScores, final: renderFinal })[S.phase]();
    if (keepFocus !== null) { const i = document.getElementById("localname"); if (i) { i.value = keepFocus; i.focus(); } }
    if (S.phase === "lobby" && document.getElementById("modal")) {}
  }

  // מקלדת / שלט: רווח או אנטר = הכפתור הראשי
  document.addEventListener("keydown", e => {
    if (document.getElementById("modal") || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
    if (e.key === " " || e.key === "Enter") {
      const b = document.getElementById(S.phase === "lobby" ? "start" : S.phase === "question" ? "skip" : S.phase === "final" ? "again" : "next");
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });

  // ---- עורך שאלות משלכם ----
  function openEditor() {
    const m = document.createElement("div"); m.className = "modal"; m.id = "modal";
    document.body.appendChild(m);
    const draw = () => {
      const list = st.get("custom", []);
      m.innerHTML = '<div class="sheet" role="dialog" aria-label="השאלות שלנו"><h2>' + esc(G.customTitle || "השאלות שלנו") + "</h2>" +
        '<div class="hint">' + esc(G.customHint || "כותבים שאלה, תשובה נכונה ושלוש תשובות לא נכונות. הסדר מתערבב לבד במשחק. השאלות נשמרות בדפדפן הזה.") + "</div>" +
        '<form class="form" id="qform">' +
        '<input class="full" id="fq" maxlength="140" placeholder="השאלה (למשל: איך קוראים לכלב של סבתא?)" required>' +
        '<input class="ok" id="fa0" maxlength="40" placeholder="✔ התשובה הנכונה" required>' +
        '<input id="fa1" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<input id="fa2" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<input id="fa3" maxlength="40" placeholder="✘ תשובה לא נכונה" required>' +
        '<div class="full actions" style="margin:0"><button class="btn small">הוספת השאלה</button></div></form>' +
        "<h3>" + list.length + " שאלות שמורות</h3>" +
        '<div class="clist">' + list.map((q, i) => '<div class="citem"><span><b>' + esc(q.q) + '</b><br><span class="muted">✔ ' + esc(q.a[0]) + " · " + q.a.slice(1).map(esc).join(" · ") + '</span></span><button class="btn small ghost" data-del="' + i + '">מחיקה</button></div>').join("") + "</div>" +
        '<details style="margin-top:1rem"><summary>הוספה של הרבה שאלות בבת אחת</summary><p class="hint">שורה לכל שאלה: שאלה | נכונה | לא נכונה | לא נכונה | לא נכונה</p>' +
        '<textarea id="bulk" rows="5" placeholder="מה הצבע האהוב על איה? | סגול | ירוק | כתום | שחור"></textarea><button class="btn small" id="bulkadd" style="margin-top:.5rem">הוספה</button></details>' +
        '<div class="actions"><button class="btn" id="close">סיום</button></div></div>';
      m.querySelector("#qform").onsubmit = e => {
        e.preventDefault();
        const q = m.querySelector("#fq").value.trim(), a = [0, 1, 2, 3].map(i => m.querySelector("#fa" + i).value.trim());
        if (!q || a.some(x => !x)) return;
        const l = st.get("custom", []); l.push({ q, a }); st.set("custom", l); draw();
        m.querySelector("#fq").focus();
      };
      m.querySelector("#bulkadd").onclick = () => {
        const l = st.get("custom", []);
        m.querySelector("#bulk").value.split("\n").forEach(line => {
          const parts = line.split("|").map(x => x.trim()).filter(Boolean);
          if (parts.length >= 5) l.push({ q: parts[0], a: parts.slice(1, 5) });
        });
        st.set("custom", l); draw();
      };
      m.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const l = st.get("custom", []); l.splice(Number(b.dataset.del), 1); st.set("custom", l); draw(); });
      m.querySelector("#close").onclick = () => { m.remove(); render(); };
    };
    draw();
    setTimeout(() => { const f = m.querySelector("#fq"); if (f) f.focus(); }, 50);
  }

  document.addEventListener("click", () => SFX.unlock(), { once: true });
  render();
  startPeer();
  window.__host = S; // לבדיקות
})();
