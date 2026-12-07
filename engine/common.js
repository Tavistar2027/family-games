// משותף לטלוויזיה ולטלפון
(function () {
  const PREFIX = "fgames-k7q2-";

  function peerOptions() {
    const p = new URLSearchParams(location.search).get("peer");
    if (!p) return { debug: 1 };
    const [host, port] = p.split(":");
    return { host, port: Number(port || 9000), path: "/", secure: false, debug: 1, config: { iceServers: [] } };
  }

  // צורות פשוטות לכפתורי התשובה
  const SHAPES = [
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#fff"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 L36 34 H4 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="6" width="28" height="28" rx="5" fill="#fff"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 C21 14 26 19 35 20 C26 21 21 26 20 35 C19 26 14 21 5 20 C14 19 19 14 20 5Z" fill="#fff"/></svg>'
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function store(ns) {
    return {
      get(k, d) { try { const v = localStorage.getItem(ns + ":" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(ns + ":" + k, JSON.stringify(v)); } catch (e) {} }
    };
  }
  async function wakeLock() { try { if (navigator.wakeLock) await navigator.wakeLock.request("screen"); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeLock(); });

  // ================= קול =================
  const sst = store("sound");
  let vol = sst.get("vol", 0.7), muted = sst.get("muted", false);
  let ac = null, master = null, musicBus = null, sfxBus = null;
  function audio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      master = ac.createGain(); master.gain.value = muted ? 0 : vol; master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = 1; musicBus.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function applyVol() { if (master) master.gain.setTargetAtTime(muted ? 0 : vol, ac.currentTime, 0.05); sst.set("vol", vol); sst.set("muted", muted); }

  function note(freq, t, dur, type, g, bus, attack) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), gn = a.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g, t + (attack || 0.01));
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function tone(freq, start, dur, type, g) { const a = audio(); if (!a) return; note(freq, a.currentTime + (start || 0), dur, type, g || 0.2); }
  function sweep(f1, f2, start, dur, type, g) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (start || 0);
    const o = a.createOscillator(), gn = a.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g || 0.15, t + 0.03); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function knock(start, f, g) { // נקישה של שעון
    const a = audio(); if (!a) return;
    const t = a.currentTime + (start || 0);
    note(f, t, 0.06, "square", g * 0.35); note(f * 0.5, t, 0.09, "sine", g);
  }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // מנגינות רקע מקוריות. בוחרים מהתפריט שבפינה.
  const TRACKS = {
    calm:   { name: "צלילים רגועים", pads: true, beat: 0.8 },
    bells:  { name: "פעמונים מנצנצים", bells: true, beat: 0.6 },
    waltz:  { name: "ואלס עדין", beat: 0.5, bpb: 3, oct: 12, len: 1.2, type: "sine", g: 0.08,
      mel: [[62,1],[65,1],[69,1],[74,2],[72,1],[70,1],[69,1],[67,1],[69,3],[67,1],[70,1],[74,1],[72,2],[70,1],[69,1],[67,1],[64,1],[62,3],
            [65,1],[69,1],[72,1],[77,2],[76,1],[74,1],[72,1],[70,1],[69,3],[70,1],[74,1],[79,1],[77,2],[76,1],[74,1],[73,1],[76,1],[74,3]],
      roots: [50,50,43,45,43,41,45,50,41,41,46,41,43,50,45,50] },
    bouncy: { name: "קפיצי ושמח", beat: 0.3, bpb: 4, oct: 0, len: 0.3, type: "triangle", g: 0.07,
      mel: [[72,1],[76,1],[79,1],[76,1],[77,1],[76,1],[74,2],[72,1],[74,1],[76,1],[79,1],[81,2],[79,2],[77,1],[76,1],[74,1],[72,1],[74,1],[76,1],[74,2],[72,1],[67,1],[69,1],[71,1],[72,4]],
      roots: [48,48,41,48,41,48,43,48] }
  };
  Object.values(TRACKS).forEach(t => { if (!t.mel) return; t.at = {}; let b = 0; t.mel.forEach(([m, d]) => { t.at[b] = m; b += d; }); });
  const PADS = [[60,64,67],[57,60,64],[53,57,60],[55,59,62]];
  const PENT = [72,74,76,79,81,84,86,88];
  let track = sst.get("track", "waltz"); if (!TRACKS[track] && track !== "off") track = "waltz";
  let musicOn = false, mTimer = null, mNext = 0, mBeat = 0;
  function musicStep() {
    const a = audio(); if (!a) return;
    const T = TRACKS[track]; if (!T) return;
    while (mNext < a.currentTime + 0.3) {
      const i = mBeat;
      if (T.pads) {
        if (i % 4 === 0) { const ch = PADS[(i / 4) % 4]; ch.forEach(m => note(mtof(m), mNext, 3.4, "triangle", 0.06, musicBus, 0.7)); note(mtof(ch[0] - 12), mNext, 3.4, "sine", 0.08, musicBus, 0.5); }
        if (i % 4 === 2 && Math.random() < .6) note(mtof(PENT[(Math.random() * PENT.length) | 0]), mNext, 1.8, "sine", 0.025, musicBus, 0.01);
      } else if (T.bells) {
        if (Math.random() < .5) note(mtof(PENT[(Math.random() * PENT.length) | 0]), mNext, 2.2, "sine", 0.045, musicBus, 0.005);
        if (i % 8 === 0) note(mtof(i % 16 === 0 ? 48 : 45), mNext, 4.5, "sine", 0.05, musicBus, 0.8);
      } else {
        const total = T.roots.length * T.bpb, b = i % total, bar = Math.floor(b / T.bpb), inBar = b % T.bpb, r = T.roots[bar];
        if (T.at[b] != null) { const f = mtof(T.at[b] + T.oct); note(f, mNext, T.len, T.type, T.g, musicBus, 0.005); note(f * 2, mNext, T.len * .4, "sine", T.g * .25, musicBus, 0.005); }
        if (inBar === 0) note(mtof(r), mNext, T.beat * 2.2, "triangle", 0.09, musicBus, 0.02);
        else if (T.bpb === 4 && inBar === 2) note(mtof(r + 7), mNext, T.beat * 1.5, "triangle", 0.06, musicBus, 0.02);
        else if (T.bpb === 3) note(mtof(r + 19), mNext, 0.35, "triangle", 0.025, musicBus, 0.01);
      }
      mNext += T.beat; mBeat++;
    }
  }
  const Music = {
    start() {
      const a = audio(); if (!a || musicOn || track === "off") return;
      musicOn = true; mNext = a.currentTime + 0.1; mBeat = 0;
      mTimer = setInterval(musicStep, 60); updateUI();
    },
    stop() { musicOn = false; clearInterval(mTimer); updateUI(); },
    choose(t) { track = t; sst.set("track", t); Music.stop(); if (t !== "off") Music.start(); },
    level(x) { if (musicBus) musicBus.gain.setTargetAtTime(1 * x, ac.currentTime, 0.4); },
    get on() { return musicOn; }
  };

  const PENTA = [1047, 1175, 1319, 1568, 1760];
  const SFX = {
    unlock() { audio(); },
    join() { tone(784, 0, .15, "sine", .2); tone(1175, .09, .25, "sine", .18); },
    tap() { tone(880, 0, .09, "triangle", .2); tone(1320, .04, .12, "sine", .12); },
    answerIn() { tone(PENTA[(Math.random() * PENTA.length) | 0], 0, .35, "sine", .16); },
    open() { sweep(300, 900, 0, .3, "triangle", .12); tone(1047, .28, .3, "sine", .15); },
    tick() { knock(0, 1400, .12); },
    tock() { knock(0, 1900, .2); tone(950, .0, .12, "sine", .1); },
    timeup() { [196, 294, 392].forEach((f, i) => tone(f, i * .02, 1.4, "sine", .16)); },
    reveal() { for (let i = 0; i < 8; i++) knock(i * .06, 600 + i * 60, .08); [523, 659, 784, 1047].forEach((f, i) => tone(f, .5 + i * .09, .45, "triangle", .17)); },
    good() { [1319, 1568, 2093].forEach((f, i) => tone(f, i * .07, .3, "sine", .16)); },
    bad() { sweep(330, 200, 0, .45, "triangle", .14); },
    drum() { for (let i = 0; i < 24; i++) knock(i * .1, 300 + (i % 2) * 40, .1 + i * .006); },
    pong(hi) { const f = hi ? 1180 : 880; tone(f, 0, .12, "sine", .28); tone(f * 1.5, 0, .05, "triangle", .1); },
    whoosh() { sweep(1400, 300, 0, .35, "sine", .08); },
    pop() { sweep(500, 1300, 0, .12, "sine", .18); },
    miss() { sweep(500, 120, 0, .6, "sawtooth", .07); tone(150, .1, .5, "sine", .2); },
    fanfare() { [[523,0],[659,.15],[784,.3],[1047,.45],[784,.7],[1047,.85]].forEach(([f, t]) => { tone(f, t, .5, "triangle", .2); tone(f / 2, t, .5, "sine", .1); }); }
  };

  // כפתור צליל קבוע בפינה
  let ui = null;
  function updateUI() {
    if (!ui) return;
    ui.querySelector("#mute").textContent = muted ? "🔇" : "🔊";
    ui.querySelector("#mute").setAttribute("aria-label", muted ? "הפעלת צליל" : "השתקה");
    ui.querySelector("#vol").value = String(Math.round(vol * 100));
  }
  function mountSoundUI(opts) {
    ui = document.createElement("div"); ui.className = "soundui";
    ui.innerHTML = '<button id="mute" type="button"></button><input id="vol" type="range" min="0" max="100" aria-label="עוצמת קול">' +
      (opts && opts.music ? '<label class="trk">🎵<select id="trk" aria-label="מוזיקת רקע">' + Object.keys(TRACKS).map(k => '<option value="' + k + '">' + TRACKS[k].name + "</option>").join("") + '<option value="off">בלי מוזיקה</option></select></label>' : "");
    document.body.appendChild(ui);
    ui.querySelector("#mute").onclick = () => { audio(); muted = !muted; applyVol(); updateUI(); if (!muted && opts && opts.music && !musicOn) Music.start(); };
    ui.querySelector("#vol").oninput = e => { audio(); vol = Number(e.target.value) / 100; muted = vol === 0; applyVol(); updateUI(); };
    const tk = ui.querySelector("#trk"); if (tk) { tk.value = track; tk.onchange = () => { audio(); Music.choose(tk.value); }; }
    updateUI();
    if (opts && opts.music) {
      // הדפדפן לא מרשה צליל לפני שנוגעים בדף: מציגים הודעה עד הלחיצה הראשונה
      const hint = document.createElement("button"); hint.type = "button"; hint.className = "soundhint";
      hint.textContent = "🎵 לחצו כאן כדי להפעיל מוזיקה"; document.body.appendChild(hint);
      if (muted || vol === 0) hint.textContent = "🔇 המוזיקה מושתקת. לחצו כאן כדי להפעיל";
      const kick = e => {
        const a = audio(); if (!a) return;
        if (e && e.target === hint) { muted = false; if (vol < 0.1) vol = 0.7; if (track === "off") { track = "waltz"; sst.set("track", track); const tk = ui.querySelector("#trk"); if (tk) tk.value = track; } applyVol(); updateUI(); }
        if (a.state === "suspended") a.resume();
        if (!musicOn && !muted && track !== "off") Music.start();
        if (musicOn || muted || track === "off") hint.remove();
      };
      ["pointerdown", "keydown", "touchend"].forEach(ev => document.addEventListener(ev, kick, true));
    }
  }

  function confetti(ms) {
    let c = document.getElementById("confetti");
    if (!c) { c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c); }
    const ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const cols = ["#f7c65b", "#7fb4ff", "#ffffff", "#ff9bb0", "#9be7c4"];
    const ps = Array.from({ length: 160 }, () => ({
      x: Math.random() * c.width, y: -Math.random() * c.height, r: 5 + Math.random() * 6,
      vy: 2 + Math.random() * 3, vx: -1 + Math.random() * 2, a: Math.random() * 6, col: cols[(Math.random() * cols.length) | 0]
    }));
    const end = Date.now() + (ms || 6000);
    (function frame() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.a += .08;
        if (p.y > c.height && Date.now() < end) { p.y = -10; p.x = Math.random() * c.width; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(0, 0, p.r / 2, 0, 7); ctx.fill(); ctx.restore();
      });
      if (ps.some(p => p.y < c.height)) requestAnimationFrame(frame); else ctx.clearRect(0, 0, c.width, c.height);
    })();
  }

  window.FG = { tone, sweep, PREFIX, peerOptions, SHAPES, esc, store, wakeLock, SFX, Music, mountSoundUI, confetti };
})();
