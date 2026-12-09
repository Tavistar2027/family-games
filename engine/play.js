// מסך הטלפון של השחקן
(function () {
  const { esc, SHAPES, SFX } = FG;
  document.documentElement.classList.add("phone");
  const st = FG.store("player");
  const app = document.getElementById("app");
  const AVS = ["🦁", "🐼", "🦊", "🐸", "🐙", "🦄", "🐶", "🐱", "🐵", "🐧", "🐢", "🦖", "🍩", "🎁", "⭐", "🚀", "🎈", "🌈"];
  const params = new URLSearchParams(location.search);
  let pid = st.get("pid", null);
  if (!pid) { pid = "p" + Math.random().toString(36).slice(2, 10); st.set("pid", pid); }
  const me = { name: st.get("name", ""), av: st.get("av", AVS[Math.floor(Math.random() * AVS.length)]), code: params.get("c") || st.get("code", "") };
  let peer = null, conn = null, state = null, joined = false, retryT = null, err = "", lastKey = "";

  function setTheme(t) { document.body.className = t ? "theme-" + t : ""; }
  const wrap = h => '<div class="pscreen">' + h + "</div>";

  function renderJoin() {
    app.innerHTML = wrap('<div class="pcenter"><div class="art wide">' + ART.menorah(8, true) + "</div><h1>מצטרפים למשחק</h1>" +
      '<label class="field">הקוד מהטלוויזיה<input class="codein" id="code" inputmode="numeric" maxlength="4" value="' + esc(me.code) + '" autocomplete="off"></label>' +
      '<label class="field">השם שלי<input id="name" maxlength="14" value="' + esc(me.name) + '" autocomplete="off" placeholder="למשל: נועה"></label>' +
      '<div class="field">בוחרים דמות</div><div class="avs">' + AVS.map(a => '<button type="button" class="' + (a === me.av ? "on" : "") + '" data-av="' + a + '" aria-label="דמות ' + a + '">' + a + "</button>").join("") + "</div>" +
      '<div class="err" id="err">' + esc(err) + '</div><button class="btn big" id="go">יאללה!</button></div>');
    app.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { me.av = b.dataset.av; SFX.tap(); app.querySelectorAll("[data-av]").forEach(x => x.classList.toggle("on", x === b)); });
    document.getElementById("go").onclick = () => {
      SFX.unlock(); FG.wakeLock();
      me.code = document.getElementById("code").value.replace(/\D/g, "").slice(0, 4);
      me.name = document.getElementById("name").value.trim().slice(0, 14);
      if (me.code.length !== 4) return showErr("צריך את 4 הספרות מהטלוויזיה");
      if (!me.name) return showErr("איך קוראים לך?");
      st.set("name", me.name); st.set("av", me.av); st.set("code", me.code);
      SFX.join(); joined = true; err = ""; connect(); renderWait("מתחברים…");
    };
  }
  function showErr(t) { err = t; const e = document.getElementById("err"); if (e) e.textContent = t; }
  function renderWait(t, sub, art) {
    app.innerHTML = wrap('<div class="pcenter">' + (art ? '<div class="art">' + art + "</div>" : '<div class="me">' + esc(me.av) + "</div>") + "<h1>" + esc(t) + "</h1>" + (sub ? '<div class="muted">' + esc(sub) + "</div>" : "") + "</div>");
  }

  function connect() {
    clearTimeout(retryT);
    if (!peer || peer.destroyed) {
      peer = new Peer(FG.peerOptions());
      peer.on("open", openConn);
      peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed) peer.reconnect(); }, 1500));
      peer.on("error", e => {
        if (e.type === "peer-unavailable" && !state) { joined = false; err = "לא מצאנו משחק עם הקוד " + me.code + ". בדקו את הקוד בטלוויזיה."; renderJoin(); }
        else if (!(conn && conn.open)) retry();
      });
    } else if (peer.open) openConn();
  }
  function openConn() {
    if (!joined) return;
    if (conn && conn.open) return; // יש חיבור שעובד: לא מחליפים אותו
    if (conn) { const old = conn; conn = null; try { old.close(); } catch (e) {} }
    const c = peer.connect(FG.PREFIX + me.code, { reliable: true });
    conn = c;
    c.on("open", () => { if (c !== conn) return; reconnecting(false); c.send({ t: "hello", pid, name: me.name, av: me.av }); });
    c.on("data", d => { if (c !== conn) return; reconnecting(false); state = d; render(); });
    // רק החיבור הנוכחי יכול להפעיל חיבור מחדש (חיבור ישן שנסגר לא נחשב)
    c.on("close", () => { if (c === conn) retry(); });
    c.on("error", () => { if (c === conn) retry(); });
  }
  function retry() {
    if (!joined) return;
    if (conn && conn.open) return;
    clearTimeout(retryT);
    if (state) reconnecting(true); // לא מוחקים את המסך: רק פס קטן למעלה
    retryT = setTimeout(connect, 2000);
  }
  function reconnecting(on) {
    let b = document.getElementById("reconn");
    if (on && !b) { b = document.createElement("div"); b.id = "reconn"; b.className = "reconn"; b.textContent = "מתחברים מחדש…"; document.body.appendChild(b); }
    if (!on && b) b.remove();
  }

  // כפתור "למסך הבית": רק בטלפון של מי שמנהל/ת (השחקן/ית הראשון/ה), באמצע משחק
  function homeBtn(s) {
    let b = document.getElementById("phome");
    if (!s.boss) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement("button"); b.id = "phome"; b.type = "button"; b.className = "phomebtn"; b.textContent = "🏠 למסך הבית";
    b.onclick = () => {
      if (document.getElementById("pconf")) return;
      const m = document.createElement("div"); m.id = "pconf"; m.className = "pconfirm";
      m.innerHTML = '<div><h2>לחזור למסך הבית?</h2><div>המשחק ייעצר לכולם והטלוויזיה תחזור למסך הבית.</div><div class="row2"><button class="btn" id="py">כן, למסך הבית</button><button class="btn ghost" id="pn">ממשיכים</button></div></div>';
      document.body.appendChild(m);
      m.querySelector("#py").onclick = () => { m.remove(); if (conn && conn.open) conn.send({ t: "home" }); };
      m.querySelector("#pn").onclick = () => m.remove();
    };
    document.body.appendChild(b);
  }

  let qTimer = null, qEnd = 0, lastQn = -1;
  function render() {
    const s = state; if (!s) return;
    setTheme(s.theme);
    clearInterval(qTimer);
    homeBtn(s);
    if (s.v && window.PartyPhone) return PartyPhone.render(s, { app, send: m => { if (conn && conn.open) conn.send(m); } });
    const key = s.t + ":" + s.n + ":" + s.answered;
    const fresh = key !== lastKey; lastKey = key;
    if (s.t === "lobby") return renderWait("נכנסת, " + s.name + "!", "מחכים שכולם יצטרפו. מסתכלים על הטלוויזיה 📺");
    if (s.t === "read") {
      app.innerHTML = wrap('<div class="pstat"><span>' + esc(s.av) + " " + esc(s.name) + "</span><span>שאלה " + s.n + " מתוך " + s.total + "</span></div>" +
        '<div class="pcenter"><div class="pq" style="font-size:1.5rem">' + esc(s.q) + '</div><div class="muted">התשובות יופיעו עוד רגע…</div></div>');
      return;
    }
    if (s.t === "question") {
      if (s.answered != null) {
        app.innerHTML = wrap('<div class="pcenter"><h1>ענית!</h1><div class="pq" style="font-size:1.5rem">' + esc(s.opts[s.answered]) + "</div><div class=\"muted\">מחכים לכולם 🤞</div></div>");
        return;
      }
      if (s.qn !== lastQn) { lastQn = s.qn; qEnd = Date.now() + s.remain; if (navigator.vibrate) navigator.vibrate(30); }
      app.innerHTML = wrap('<div class="pstat"><span>' + esc(s.av) + " " + esc(s.name) + '</span><span>⏳ <b id="psec"></b></span></div>' +
        '<div class="pq">' + esc(s.q) + "</div>" +
        '<div class="pbtns one">' + s.opts.map((o, i) => '<button class="pbtn c' + i + '" data-i="' + i + '"><span>' + esc(o) + "</span></button>").join("") + "</div>");
      app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
        const i = Number(b.dataset.i);
        SFX.tap(); if (navigator.vibrate) navigator.vibrate(40);
        conn && conn.open && conn.send({ t: "answer", qn: s.qn, i });
        state = Object.assign({}, s, { answered: i }); render();
      });
      const tick = () => { const el = document.getElementById("psec"); if (el) el.textContent = Math.max(0, Math.ceil((qEnd - Date.now()) / 1000)); };
      tick(); qTimer = setInterval(tick, 250);
      return;
    }
    if (s.t === "reveal") {
      if (s.answered != null && s.ok) {
        if (fresh) { SFX.good(); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); }
        app.innerHTML = wrap('<div class="pcenter"><div class="me">🎉</div><div class="verdict ok">נכון!</div><div class="verdict ok" style="font-size:2rem">+' + s.gained + "</div>" + scoreLine(s) + "</div>");
      } else {
        if (fresh) SFX.bad();
        app.innerHTML = wrap('<div class="pcenter"><div class="me">' + (s.answered == null ? "⏰" : "😅") + '</div><div class="verdict no">' + (s.answered == null ? "לא הספקת" : "לא הפעם") + "</div><div>התשובה הנכונה: <b>" + esc(s.correctText) + "</b></div>" + scoreLine(s) + "</div>");
      }
      return;
    }
    if (s.t === "final") {
      const medal = ["🥇", "🥈", "🥉"][s.rank - 1] || "🌟";
      app.innerHTML = wrap('<div class="pcenter"><div class="me">' + medal + "</div><h1>מקום " + s.rank + '</h1><div class="verdict" style="font-size:2rem">' + s.score.toLocaleString("he-IL") + ' נקודות</div><div class="muted">כל הכבוד! חג שמח 🕎</div></div>');
    }
  }
  function scoreLine(s) { return '<div class="muted">' + s.score.toLocaleString("he-IL") + " נקודות · מקום " + s.rank + " מתוך " + s.count + "</div>"; }

  renderJoin();
})();
