// ערב משחקים: מה שרואים בטלפון. הטלוויזיה שולחת "תצוגה" (v) והטלפון מצייר אותה.
(function () {
  const { esc, SFX } = FG;
  const drafts = {};
  let lastSig = "", tmr = null, endAt = 0, cur = null, sendFn = null, autoSend = null;

  function head(s) {
    return '<div class="pstat"><span>' + esc(s.av) + " " + esc(s.name) +
      (s.side ? ' <i class="sidetag" style="--tc:' + esc(s.side.c) + '">' + esc(s.side.n) + "</i>" : "") + "</span>" +
      (s.ms != null && !s.sent ? '<span class="ptimer">⏳ <b id="psec"></b></span>' : "<span>" + (s.score || 0) + " נק׳</span>") + "</div>";
  }
  const wrap = (s, h) => '<div class="pscreen party">' + head(s) + h.replace(/(^|[\s>"(])\+(\d+)/g, "$1\u2066+$2\u2069") + "</div>";
  function send(val) { if (!cur || cur.sent) return; sendFn({ t: "in", key: cur.key, val }); }
  function sendLive(val) { if (!cur) return; sendFn({ t: "live", key: cur.key, val }); }
  function lock(msg) { cur.sent = true; clearInterval(tmr); autoSend = null; render.app.innerHTML = wrap(cur, '<div class="pcenter"><div class="me">' + (cur.sentEmoji || "✅") + "</div><h1>" + esc(msg || "נשלח!") + '</h1><div class="muted">' + esc(cur.sentSub || "מסתכלים על הטלוויזיה 📺") + "</div></div>"); }

  function startTimer() {
    clearInterval(tmr);
    if (cur.ms == null || cur.sent) return;
    endAt = Date.now() + cur.ms;
    const tick = () => {
      const left = endAt - Date.now(), el = document.getElementById("psec");
      if (el) el.textContent = Math.max(0, Math.ceil(left / 1000));
      if (left <= 250 && autoSend) { const f = autoSend; autoSend = null; f(); }
      if (left <= 0) clearInterval(tmr);
    };
    tick(); tmr = setInterval(tick, 200);
  }

  function render(s, env) {
    render.app = env.app; sendFn = env.send;
    const sig = s.k + "|" + s.sent + "|" + (s.errN || 0);
    if (sig === lastSig && document.querySelector(".pscreen.party")) { // רק עדכון קטן: ניקוד וכו'
      const st = document.querySelector(".pstat"); if (st && (s.sent || s.ms == null)) st.outerHTML = head(s);
      cur = Object.assign(cur || {}, s); if (V[s.v] && V[s.v].update) V[s.v].update(s);
      return;
    }
    const sameView = cur && cur.k === s.k && !s.sent;
    lastSig = sig; cur = s; autoSend = null;
    if (s.sent) { lockView(s); return; }
    if (sameView && s.err) { // שגיאה בלי למחוק מה שהוקלד
      const e = document.getElementById("perr"); if (e) { e.textContent = s.err; e.classList.remove("shake"); void e.offsetWidth; e.classList.add("shake"); }
      if (navigator.vibrate) navigator.vibrate([40, 40, 40]); SFX.bad();
      const i = document.getElementById("pin"); if (i) { i.disabled = false; i.select(); }
      const b = document.getElementById("psend"); if (b) b.disabled = false;
      return;
    }
    if (navigator.vibrate && s.v !== "wait") navigator.vibrate(30);
    (V[s.v] || V.wait)(s);
    startTimer();
  }
  function lockView(s) {
    clearInterval(tmr);
    render.app.innerHTML = wrap(s, '<div class="pcenter"><div class="me">' + (s.sentEmoji || "✅") + "</div><h1>" + esc(s.sentTitle || "נשלח!") + '</h1><div class="muted">' + esc(s.sentSub || "מסתכלים על הטלוויזיה 📺") + "</div></div>");
  }
  const prompt = s => (s.badge ? '<div class="pbadge" style="' + (s.badgeC ? "--bc:" + esc(s.badgeC) : "") + '">' + esc(s.badge) + "</div>" : "") +
    (s.prompt ? '<div class="pq big">' + esc(s.prompt) + "</div>" : "") + (s.hint ? '<div class="muted phint">' + esc(s.hint) + "</div>" : "");

  const V = {
    wait(s) {
      render.app.innerHTML = wrap(s, '<div class="pcenter">' + (s.emoji ? '<div class="me">' + esc(s.emoji) + "</div>" : "") + "<h1>" + esc(s.title || "") + "</h1>" +
        (s.big ? '<div class="pbigword">' + esc(s.big) + "</div>" : "") + (s.sub ? '<div class="muted">' + esc(s.sub) + "</div>" : "") + "</div>");
      if (s.sfx && SFX[s.sfx]) SFX[s.sfx]();
    },
    text(s) {
      render.app.innerHTML = wrap(s, prompt(s) + '<form class="pform" id="pf"><textarea id="pin" rows="' + (s.rows || 1) + '" maxlength="' + (s.max || 30) + '" placeholder="' + esc(s.ph || "כותבים כאן…") + '" autocomplete="off" enterkeyhint="send"></textarea>' +
        '<div class="err" id="perr">' + esc(s.err || "") + '</div><button class="btn big" id="psend">' + esc(s.btn || "שליחה") + "</button></form>");
      const inp = document.getElementById("pin");
      if (drafts[s.k]) inp.value = drafts[s.k];
      inp.addEventListener("input", () => { drafts[s.k] = inp.value; });
      setTimeout(() => { if (document.activeElement !== inp) inp.focus(); }, 50);
      const go = () => { const v = inp.value.trim(); if (!v) { document.getElementById("perr").textContent = "צריך לכתוב משהו 🙂"; return; } SFX.tap(); send(v); if (!s.waitOk) lock(); else { inp.disabled = true; document.getElementById("psend").disabled = true; } };
      inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } });
      document.getElementById("pf").onsubmit = e => { e.preventDefault(); go(); };
      autoSend = () => { const v = inp.value.trim(); if (v) { send(v); lock(); } };
    },
    choice(s) {
      const cls = s.opts.length > 4 || s.opts.some(o => String(o.t || o).length > 22) ? "list" : "grid";
      render.app.innerHTML = wrap(s, prompt(s) + '<div class="pchoices ' + cls + '">' + s.opts.map((o, i) => {
        const t = typeof o === "object" ? o : { t: o };
        return '<button type="button" class="pch" data-i="' + i + '"' + (t.off ? " disabled" : "") + (t.c ? ' style="--tc:' + esc(t.c) + '"' : "") + ">" + (t.e ? '<span class="pe">' + esc(t.e) + "</span>" : "") + (t.n != null ? '<span class="pn">' + esc(t.n) + "</span>" : "") + "<span>" + esc(t.t) + "</span>" + (t.off ? '<small>' + esc(t.off) + "</small>" : "") + "</button>";
      }).join("") + "</div>");
      render.app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { SFX.tap(); if (navigator.vibrate) navigator.vibrate(40); send(Number(b.dataset.i)); lock(s.sentTitle); });
    },
    number(s) {
      render.app.innerHTML = wrap(s, prompt(s) + '<form class="pform" id="pf"><div class="numrow"><input id="pin" inputmode="decimal" autocomplete="off" placeholder="?">' + (s.unit ? "<span>" + esc(s.unit) + "</span>" : "") + "</div>" +
        '<div class="numpreview" id="pprev"></div><div class="err" id="perr"></div><button class="btn big" id="psend">זה הניחוש שלי!</button></form>');
      const inp = document.getElementById("pin"), prev = document.getElementById("pprev");
      const val = () => { const n = Number(inp.value.replace(/[,\s]/g, "")); return inp.value.trim() && isFinite(n) ? n : null; };
      inp.oninput = () => { const n = val(); prev.textContent = n != null && Math.abs(n) >= 1000 ? n.toLocaleString("he-IL") : ""; };
      setTimeout(() => inp.focus(), 50);
      document.getElementById("pf").onsubmit = e => { e.preventDefault(); const n = val(); if (n == null) { document.getElementById("perr").textContent = "כותבים מספר 🙂"; return; } SFX.tap(); send(n); lock("ניחשת " + n.toLocaleString("he-IL")); };
      autoSend = () => { const n = val(); if (n != null) { send(n); lock("ניחשת " + n.toLocaleString("he-IL")); } };
    },
    draw(s) {
      const one = s.mode === "one";
      const cols = ["#2b2340", "#e0463c", "#f39a1f", "#f5d000", "#2fbf6f", "#3b7be0", "#a970ff", "#8a5a2b", "#ff8fb3"];
      render.app.innerHTML = wrap(s, prompt(s) +
        '<div class="padwrap"><canvas id="pad" class="pad ' + (s.part ? "part-" + esc(s.part) : "") + '"></canvas>' +
        (s.part === "top" ? '<div class="seam bottom"><i></i><i></i></div>' : s.part === "bottom" ? '<div class="seam top"><i></i><i></i></div>' : s.part === "middle" ? '<div class="seam top"><i></i><i></i></div><div class="seam bottom"><i></i><i></i></div>' : "") +
        '<div class="padmsg" id="padmsg">' + (one ? "שימו את האצבע ותציירו בלי להרים!" : "") + "</div></div>" +
        (one ? "" : '<div class="pcolors">' + cols.map((c, i) => '<button type="button" class="' + (i === 0 ? "on" : "") + '" data-c="' + c + '" style="background:' + c + '" aria-label="צבע"></button>').join("") + "</div>") +
        '<div class="pdbtns"><button type="button" class="btn ghost" id="undo">' + (one ? "🔄 מחיקה" : "↩ ביטול") + '</button><button type="button" class="btn" id="psend" disabled>סיימתי!</button></div>');
      const cv = document.getElementById("pad"), wrapEl = cv.parentElement;
      const asp = s.aspect || 1;
      const W = wrapEl.clientWidth, H = Math.min(W * asp, window.innerHeight * 0.52), w = H / asp;
      const dpr = window.devicePixelRatio || 1;
      cv.style.width = w + "px"; cv.style.height = H + "px"; wrapEl.style.width = w + "px"; cv.width = w * dpr; cv.height = H * dpr;
      const g = cv.getContext("2d"); g.scale(dpr, dpr); g.lineCap = "round"; g.lineJoin = "round";
      const k = w / 1000;
      let strokes = [], curS = null, color = cols[0], lockedOne = false, lastLive = 0;
      const width = one ? 12 : 11;
      function redraw() {
        g.clearRect(0, 0, w, H);
        strokes.forEach(st => { g.strokeStyle = st.c; g.lineWidth = st.w * k; g.beginPath(); g.moveTo(st.p[0] * k, st.p[1] * k); for (let i = 2; i < st.p.length; i += 2) g.lineTo(st.p[i] * k, st.p[i + 1] * k); if (st.p.length === 2) g.lineTo(st.p[0] * k + .1, st.p[1] * k); g.stroke(); });
      }
      const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / k), Math.round((e.clientY - r.top) / k)]; };
      cv.onpointerdown = e => {
        if (lockedOne) { flash("אפשר רק קו אחד! לחצו על \"מחיקה\" כדי להתחיל מחדש"); return; }
        cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); curS = { c: color, w: width, p: [x, y] }; strokes.push(curS); redraw();
      };
      cv.onpointermove = e => {
        if (!curS) return; const [x, y] = pt(e), p = curS.p, lx = p[p.length - 2], ly = p[p.length - 1];
        if (Math.hypot(x - lx, y - ly) < 5) return; p.push(x, y); redraw();
        if (s.live && Date.now() - lastLive > 250) { lastLive = Date.now(); sendLive(pack()); }
      };
      const up = () => { if (!curS) return; curS = null; if (s.live) sendLive(pack()); document.getElementById("psend").disabled = false; if (one) { lockedOne = true; flash("יפה! שולחים, או מוחקים ומנסים שוב"); } };
      cv.onpointerup = up; cv.onpointercancel = up;
      cv.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
      function flash(t) { const m = document.getElementById("padmsg"); if (m) { m.textContent = t; m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake"); } }
      document.getElementById("undo").onclick = () => { SFX.tap(); if (one) { strokes = []; lockedOne = false; flash("שימו את האצבע ותציירו בלי להרים!"); } else strokes.pop(); redraw(); if (s.live) sendLive(pack()); document.getElementById("psend").disabled = !strokes.length; };
      render.app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { color = b.dataset.c; render.app.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x === b)); SFX.tap(); });
      const pack = () => ({ a: H / w, s: strokes.map(st => ({ c: st.c, w: st.w, p: st.p.slice(0, 1200) })) });
      document.getElementById("psend").onclick = () => { if (!strokes.length) return; SFX.tap(); send(pack()); lock("הציור נשלח!"); };
      autoSend = () => { send(pack()); lock(strokes.length ? "הציור נשלח!" : "נגמר הזמן"); };
    }
  };

  // ניחושים חופשיים: אפשר לשלוח כמה שרוצים, רואים אילו אותיות במקום הנכון
  const paint = g => g.c.map((ch, i) => '<i class="' + (g.ok[i] ? "g" : "") + '">' + esc(ch) + "</i>").join("");
  V.guess = function (s) {
    render.app.innerHTML = wrap(s, prompt(s) + '<div class="blanks" id="blanks">' + esc(s.blanks || "") + "</div>" +
      '<div id="gstate"></div><form class="pform" id="pf"><div class="numrow"><input id="pin" maxlength="24" autocomplete="off" enterkeyhint="send" placeholder="מה זה? כותבים ניחוש…"></div>' +
      '<button class="btn" id="psend">ניחוש!</button></form><div class="glist" id="glist"></div>');
    const inp = document.getElementById("pin");
    document.getElementById("pf").onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; SFX.tap(); sendLive(v); inp.value = ""; inp.focus(); };
    V.guess.update(s);
  };
  V.guess.update = function (s) {
    const L = document.getElementById("glist"), st = document.getElementById("gstate"), f = document.getElementById("pf");
    if (!L) return;
    L.innerHTML = (s.guesses || []).slice().reverse().map(g => '<div class="gw">' + paint(g) + "</div>").join("");
    if (s.solved) { if (f) f.remove(); st.innerHTML = '<div class="pcenter"><div class="me">🎉</div><h1>ניחשת!</h1><div class="pbigword">' + esc(s.answer || "") + "</div></div>"; if (!V.guess.cheered) { V.guess.cheered = s.k; SFX.good(); } }
  };

  window.PartyPhone = { render };
})();
