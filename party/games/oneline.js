// ✏️ קו אחד
(function () {
  const WORDS = [
    "בית", "חתול", "דג", "אופניים", "משקפיים", "שמש", "עץ", "כוס", "מטרייה", "נחש", "פרפר", "ענן", "ירח", "כוכב", "מפתח", "לב",
    "כדור", "נעל", "סירה", "חילזון", "צב", "מכונית", "מטוס", "בלון", "גלידה", "פרח", "תפוח", "בננה", "שעון", "כובע", "מספריים",
    "ציפור", "עכביש", "הר", "רכבת", "ספר", "כיסא", "פיל", "ג'ירפה", "ארנב", "דינוזאור", "טירה", "כתר", "גיטרה", "מגפיים", "אוהל",
    "רובוט", "ענבים", "גזר", "עוגה", "מנורה", "חלון", "סולם", "עפיפון", "צפרדע", "לוויתן", "שבלול", "שעון מעורר", "מזלג", "משאית",
    { w: "מברשת שיניים", ad: 1 }, { w: "מצלמה", ad: 1 }, { w: "אופנוע", ad: 1 }, { w: "מגדלור", ad: 1 }, { w: "מטחנת בשר", ad: 1 }, { w: "מכונת כביסה", ad: 1 },
    { w: "כוס קפה", ad: 1 }, { w: "מקרר", ad: 1 }, { w: "אופני כושר", ad: 1 }, { w: "שלט של טלוויזיה", ad: 1 }, { w: "מזוודה", ad: 1 },
    { w: "עגלת תינוק", ad: 1 }, { w: "מקדחה", ad: 1 }, { w: "אוזניות", ad: 1 }, { w: "גלגל ענק", ad: 1 }, { w: "פיצה", ad: 1 },
    { w: "חנוכייה", h: "hanukkah" }, { w: "סביבון", h: "hanukkah" }, { w: "סופגנייה", h: "hanukkah" }, { w: "נר", h: "hanukkah" }, { w: "פך שמן", h: "hanukkah" },
    { w: "מטבע", h: "hanukkah" }, { w: "מתנה", h: "hanukkah" }, { w: "להבה", h: "hanukkah" }, { w: "לביבה", h: "hanukkah" }, { w: "חרב", h: "hanukkah" }, { w: "מגן", h: "hanukkah" },
    { w: "מסכה", h: "purim" }, { w: "רעשן", h: "purim" }, { w: "אוזן המן", h: "purim" }, { w: "כתר של מלכה", h: "purim" }, { w: "ליצן", h: "purim" }, { w: "מגילה", h: "purim" },
    { w: "מצה", h: "pesach" }, { w: "כוס יין", h: "pesach" }, { w: "צפרדע", h: "pesach" }, { w: "קערת סדר", h: "pesach" }, { w: "ארבה", h: "pesach" }, { w: "פירמידה", h: "pesach" },
    { w: "רימון", h: "tishrei" }, { w: "שופר", h: "tishrei" }, { w: "דבש", h: "tishrei" }, { w: "סוכה", h: "tishrei" }, { w: "לולב", h: "tishrei" }, { w: "אתרוג", h: "tishrei" },
    { w: "גבינה", h: "shavuot" }, { w: "חיטה", h: "shavuot" }, { w: "סל ביכורים", h: "shavuot" }, { w: "פרה", h: "shavuot" }, { w: "לוחות הברית", h: "shavuot" }
  ];

  PARTY.register({
    id: "oneline", icon: "✏️", title: "קו אחד", short: "מציירים בלי להרים את האצבע", min: 2,
    finalTitle: "אמני הקו האחד!",
    rules: [
      "כל אחד מקבל בטלפון <b>מילה סודית</b> משלו.",
      "מציירים אותה <b>בקו אחד</b>: שמים אצבע ולא מרימים עד הסוף!",
      "הציורים מופיעים בטלוויזיה אחד אחד, וכולם מנחשים מה זה מתוך 4 אפשרויות.",
      "ניחוש נכון = נקודה. וגם הצייר מקבל נקודה על כל מי שהצליח לנחש (עד 3)."
    ],
    settings: [
      { k: "rounds", label: "כמה סבבים", def: 1, opts: [[1, "סבב אחד"], [2, "שני סבבים"]] },
      { k: "time", label: "זמן לציור", def: 25, opts: [[15, "15 שניות"], [25, "25 שניות"], [40, "40 שניות"]] }
    ],
    async run(c) {
      const { esc } = c;
      for (let rd = 0; rd < (c.gs.rounds || 1); rd++) {
        const ps = c.players;
        const words = c.pick(WORDS, ps.length, "oneline", { share: 0.4 }).map(x => x.w);
        const pool = WORDS.map(x => typeof x === "string" ? x : x.w);
        const mine = {}; ps.forEach((p, i) => mine[p.pid] = words[i % words.length]);
        c.tv(c.top(c.gs.rounds > 1 ? "סבב " + (rd + 1) : "") + '<div class="olintro"><div class="olicon">✏️</div><h2>כולם מציירים עכשיו!</h2><p class="muted big">בקו אחד, בלי להרים את האצבע</p>' +
          '<div class="tgwho" id="tgwho">' + ps.map(p => '<span class="pchip" data-p="' + esc(p.pid) + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span></span>").join("") + "</div></div>" + c.timerRow(), "olscreen");
        c.SFX.open();
        const art = await c.collect({
          ms: (c.gs.time || 25) * 1000, grace: 2500,
          view: pid => ({ v: "draw", mode: "one", aspect: 1, badge: "✏️ המילה הסודית שלך", prompt: mine[pid], sentTitle: "הציור נשלח!", sentEmoji: "🎨" }),
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('#tgwho [data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        const list = c.shuffle(Object.keys(art).filter(pid => art[pid] && art[pid].s && art[pid].s.length));
        if (!list.length) { c.tv(c.top() + '<div class="olintro"><h2>אף אחד לא צייר… 🙈</h2></div><div class="navrow"><span></span><button class="btn big" id="next">ממשיכים</button></div>'); await c.next(); continue; }
        for (let i = 0; i < list.length; i++) {
          const artist = list[i], right = mine[artist];
          const opts = c.shuffle([right, ...c.shuffle([...new Set(pool)].filter(w => w !== right)).slice(0, 3)]);
          const frame = dur => '<div class="olframe">' + PARTY.drawingSVG(art[artist], { dur }) + "</div>";
          c.tv(c.top("ציור " + (i + 1) + " מתוך " + list.length) + '<div class="olguess">' + frame(3.2) +
            '<div class="olopts">' + opts.map(o => '<div class="olopt">' + esc(o) + "</div>").join("") + "</div></div>" + c.timerRow(), "olscreen");
          c.SFX.whoosh();
          const g = await c.collect({
            who: c.players.map(p => p.pid).filter(pid => pid !== artist), ms: 18000,
            view: () => ({ v: "choice", prompt: "מה צויר בטלוויזיה?", opts }),
            idle: () => ({ v: "wait", emoji: "🎨", title: "זה הציור שלך!", sub: "אסור לרמוז 🤫" })
          });
          const okP = Object.keys(g).filter(pid => opts[g[pid]] === right);
          okP.forEach(pid => c.add(pid, 1));
          c.add(artist, Math.min(3, okP.length));
          c.tv(c.top("ציור " + (i + 1) + " מתוך " + list.length) + '<div class="olguess">' + frame(0) +
            '<div class="olopts">' + opts.map(o => {
              const n = Object.values(g).filter(x => opts[x] === o).length;
              return '<div class="olopt ' + (o === right ? "win" : "dim") + '">' + esc(o) + (n ? '<span class="votes">' + n + "</span>" : "") + "</div>";
            }).join("") + '<div class="olby">צייר/ה: ' + esc(c.av(artist)) + " <b>" + esc(c.name(artist)) + "</b>" + (okP.length ? " · +" + Math.min(3, okP.length) : "") + "</div>" +
            '<div class="marks">' + (okP.length ? okP.map(pid => '<span class="mark ok">' + esc(c.av(pid)) + " " + esc(c.name(pid)) + " +1</span>").join("") : '<span class="mark">אף אחד לא ניחש 😅</span>') + "</div></div></div>" +
            '<div class="navrow"><span></span><button class="btn big" id="next">' + (i === list.length - 1 ? "מי מוביל?" : "לציור הבא ⏭") + "</button></div>", "olscreen");
          c.SFX.reveal(); if (okP.length) setTimeout(c.SFX.good, 800);
          c.players.forEach(p => {
            if (p.pid === artist) return c.show(p.pid, { v: "wait", k: "olr" + rd + i, emoji: okP.length ? "🎨" : "🙈", title: okP.length + " ניחשו את הציור שלך", sub: okP.length ? "+" + Math.min(3, okP.length) + " נקודות" : "" });
            const ok = okP.includes(p.pid);
            c.show(p.pid, { v: "wait", k: "olr" + rd + i, emoji: ok ? "🎉" : "😅", title: ok ? "נכון! +1" : "זה היה…", big: right });
          });
          await c.next();
        }
        await c.scoreboard(null, rd === (c.gs.rounds || 1) - 1);
      }
    }
  });
})();
