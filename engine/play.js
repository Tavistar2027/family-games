// מסך הטלפון של השחקן
(function () {
  const { esc, SHAPES } = FG;
  const st = FG.store("player");
  const app = document.getElementById("app");
  const AVS = ["🦁", "🐼", "🦊", "🐸", "🐙", "🦄", "🐶", "🐱", "🐵", "🐧", "🐢", "🦖", "🍩", "🎁", "⭐", "🚀", "🎈", "🌈"];
  const params = new URLSearchParams(location.search);
  let pid = st.get("pid", null);
  if (!pid) { pid = "p" + Math.random().toString(36).slice(2, 10); st.set("pid", pid); }
  const me = { name: st.get("name", ""), av: st.get("av", AVS[Math.floor(Math.random() * AVS.length)]), code: params.get("c") || st.get("code", "") };
  let peer = null, conn = null, state = null, joined = false, retryT = null, err = "";

  function setTheme(t) { document.body.className = "phone" + (t ? " theme-" + t : ""); }

  function renderJoin() {
    app.innerHTML = '<div class="pcenter"><h1>מצטרפים למשחק</h1>' +
      '<label class="field">קוד המשחק (מופיע בטלוויזיה)<input class="codein" id="code" inputmode="numeric" maxlength="4" value="' + esc(me.code) + '" autocomplete="off"></label>' +
      '<label class="field">השם שלי<input id="name" maxlength="14" value="' + esc(me.name) + '" autocomplete="off" placeholder="למשל: נועה"></label>' +
      '<div class="field">הדמות שלי</div><div class="avs">' + AVS.map(a => '<button type="button" class="' + (a === me.av ? "on" : "") + '" data-av="' + a + '" aria-label="דמות ' + a + '">' + a + "</button>").join("") + "</div>" +
      '<div class="err" id="err">' + esc(err) + '</div><button class="btn big" id="go">יאללה!</button></div>';
    app.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { me.av = b.dataset.av; app.querySelectorAll("[data-av]").forEach(x => x.classList.toggle("on", x === b)); });
    document.getElementById("go").onclick = () => {
      FG.SFX.unlock(); FG.wakeLock();
      me.code = document.getElementById("code").value.replace(/\D/g, "").slice(0, 4);
      me.name = document.getElementById("name").value.trim().slice(0, 14);
      if (me.code.length !== 4) return showErr("צריך קוד של 4 ספרות מהטלוויזיה");
      if (!me.name) return showErr("איך קוראים לך?");
      st.set("name", me.name); st.set("av", me.av); st.set("code", me.code);
      joined = true; err = ""; connect(); renderWait("מתחברים…");
    };
  }
  function showErr(t) { err = t; const e = document.getElementById("err"); if (e) e.textContent = t; }
  function renderWait(t, sub) {
    app.innerHTML = '<div class="pcenter"><div class="me">' + esc(me.av) + "</div><h1>" + esc(t) + "</h1>" + (sub ? '<div class="muted">' + esc(sub) + "</div>" : "") + "</div>";
  }

  function connect() {
    clearTimeout(retryT);
    if (!peer || peer.destroyed) {
      peer = new Peer(FG.peerOptions());
      peer.on("open", openConn);
      peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed) peer.reconnect(); }, 1500));
      peer.on("error", e => {
        if (e.type === "peer-unavailable") {
          if (!state) { joined = false; err = "לא מצאנו משחק עם הקוד " + me.code + ". בדקו את הקוד בטלוויזיה."; renderJoin(); }
          else retry();
        } else retry();
      });
    } else if (peer.open) openConn();
  }
  function openConn() {
    if (!joined) return;
    if (conn) { try { conn.close(); } catch (e) {} }
    conn = peer.connect(FG.PREFIX + me.code, { reliable: true });
    conn.on("open", () => { conn.send({ t: "hello", pid, name: me.name, av: me.av }); });
    conn.on("data", d => { state = d; render(); });
    conn.on("close", retry);
    conn.on("error", retry);
  }
  function retry() {
    if (!joined) return;
    clearTimeout(retryT);
    if (state) renderWait("מתחברים מחדש…", "רגע אחד");
    retryT = setTimeout(connect, 2000);
  }

  let qTimer = null, qEnd = 0, lastQn = -1;
  function render() {
    const s = state; if (!s) return;
    setTheme(s.theme);
    clearInterval(qTimer);
    if (s.t === "lobby") return renderWait("את/ה בפנים, " + s.name + "!", "מחכים שהמשחק יתחיל. תסתכלו על הטלוויזיה");
    if (s.t === "get-ready") return renderWait("שאלה " + s.n + "!", "תתכוננו…");
    if (s.t === "question") {
      if (s.answered != null) {
        app.innerHTML = '<div class="pcenter"><div class="me">🤞</div><h1>ענית!</h1><div class="pbtn c' + s.answered + '" style="min-height:5rem;width:8rem">' + SHAPES[s.answered] + '</div><div class="muted">מחכים לכולם</div></div>';
        return;
      }
      if (s.qn !== lastQn) { lastQn = s.qn; qEnd = Date.now() + s.remain; }
      app.innerHTML = '<div class="pstat"><span>' + esc(s.av) + " " + esc(s.name) + "</span><span>שאלה " + s.n + "/" + s.total + ' · <b id="psec"></b></span></div>' +
        '<div class="pq">' + esc(s.q) + "</div>" +
        '<div class="pbtns">' + s.opts.map((o, i) => '<button class="pbtn c' + i + '" data-i="' + i + '">' + SHAPES[i] +
          (s.letters ? '<span class="letter">' + s.letters[i] + "</span>" : "") + "<span>" + esc(o) + "</span></button>").join("") + "</div>";
      app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
        const i = Number(b.dataset.i);
        if (navigator.vibrate) navigator.vibrate(40);
        conn && conn.open && conn.send({ t: "answer", qn: s.qn, i });
        state = Object.assign({}, s, { answered: i }); render();
      });
      const tick = () => { const el = document.getElementById("psec"); if (el) el.textContent = Math.max(0, Math.ceil((qEnd - Date.now()) / 1000)); };
      tick(); qTimer = setInterval(tick, 250);
      return;
    }
    if (s.t === "reveal") {
      if (s.answered == null) {
        app.innerHTML = '<div class="pcenter"><div class="me">⏰</div><div class="verdict no">לא הספקת</div><div>התשובה: <b>' + esc(s.correctText) + "</b></div>" + scoreLine(s) + "</div>";
      } else if (s.ok) {
        if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
        app.innerHTML = '<div class="pcenter"><div class="me">🎉</div><div class="verdict ok">נכון!</div><div class="verdict ok" style="font-size:2rem">+' + s.gained + "</div>" + scoreLine(s) + "</div>";
      } else {
        app.innerHTML = '<div class="pcenter"><div class="me">😅</div><div class="verdict no">לא הפעם</div><div>התשובה: <b>' + esc(s.correctText) + "</b></div>" + scoreLine(s) + "</div>";
      }
      return;
    }
    if (s.t === "final") {
      const medal = ["🥇", "🥈", "🥉"][s.rank - 1] || "🌟";
      app.innerHTML = '<div class="pcenter"><div class="me">' + medal + "</div><h1>מקום " + s.rank + '</h1><div class="verdict" style="font-size:2rem">' + s.score.toLocaleString("he-IL") + ' נקודות</div><div class="muted">כל הכבוד! תסתכלו על הטלוויזיה</div></div>';
    }
  }
  function scoreLine(s) { return '<div class="muted">יש לך ' + s.score.toLocaleString("he-IL") + " נקודות · מקום " + s.rank + " מתוך " + s.count + "</div>"; }

  setTheme("");
  renderJoin();
  if (me.code && me.name && params.get("c")) { /* קוד מה־QR: עדיין מבקשים לאשר שם */ }
})();
