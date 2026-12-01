// משותף לטלוויזיה ולטלפון
(function () {
  const PREFIX = "fgames-k7q2-"; // קידומת למזהה החדר בשרת החיבורים

  // ?peer=localhost:9000 מאפשר שרת חיבורים מקומי לבדיקות
  function peerOptions() {
    const p = new URLSearchParams(location.search).get("peer");
    if (!p) return { debug: 1 };
    const [host, port] = p.split(":");
    return { host, port: Number(port || 9000), path: "/", secure: false, debug: 1, config: { iceServers: [] } };
  }

  const SHAPES = [
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#fff"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,4 37,35 3,35" fill="#fff"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="3" fill="#fff"/></svg>',
    '<svg class="shape" viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="#fff"/></svg>'
  ];
  const SHAPE_NAMES = ["עיגול", "משולש", "ריבוע", "כוכב"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function store(ns) {
    return {
      get(k, d) { try { const v = localStorage.getItem(ns + ":" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(ns + ":" + k, JSON.stringify(v)); } catch (e) {} }
    };
  }
  async function wakeLock() {
    try { if (navigator.wakeLock) await navigator.wakeLock.request("screen"); } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeLock(); });

  // צלילים קטנים בלי קבצים
  let ac = null;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(freq, start, dur, type, vol) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    const t = a.currentTime + (start || 0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const SFX = {
    unlock() { audio(); },
    join() { tone(660, 0, .12, "triangle", .18); tone(990, .08, .18, "triangle", .15); },
    tick() { tone(880, 0, .07, "square", .05); },
    start() { [523, 659, 784].forEach((f, i) => tone(f, i * .09, .25, "triangle", .18)); },
    timeup() { tone(330, 0, .5, "sawtooth", .12); tone(247, .15, .6, "sawtooth", .1); },
    reveal() { [784, 988, 1319].forEach((f, i) => tone(f, i * .1, .35, "sine", .2)); },
    good() { tone(880, 0, .15, "sine", .25); tone(1320, .1, .3, "sine", .2); },
    bad() { tone(220, 0, .35, "square", .08); },
    drum() { for (let i = 0; i < 18; i++) tone(120 + (i % 2) * 20, i * .07, .06, "triangle", .15); },
    fanfare() { [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .14, .3, "triangle", .2)); }
  };

  function confetti(ms) {
    let c = document.getElementById("confetti");
    if (!c) { c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c); }
    const ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const cols = ["#f6b93b", "#14b3a3", "#ff6a3d", "#8f5cf7", "#ffffff", "#ff7ab6"];
    const ps = Array.from({ length: 180 }, () => ({
      x: Math.random() * c.width, y: -Math.random() * c.height, r: 4 + Math.random() * 6,
      vy: 2 + Math.random() * 4, vx: -1.5 + Math.random() * 3, a: Math.random() * 6, col: cols[(Math.random() * cols.length) | 0]
    }));
    const end = Date.now() + (ms || 6000);
    (function frame() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.a += .1;
        if (p.y > c.height && Date.now() < end) { p.y = -10; p.x = Math.random() * c.width; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
      });
      if (ps.some(p => p.y < c.height)) requestAnimationFrame(frame); else ctx.clearRect(0, 0, c.width, c.height);
    })();
  }

  window.FG = { PREFIX, peerOptions, SHAPES, SHAPE_NAMES, esc, store, wakeLock, SFX, confetti };
})();
