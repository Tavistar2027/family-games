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
    id: "oneline", icon: "✏️", title: "קו אחד", short: "מציירים בקו אחד, כולם מנחשים בלייב", min: 1,
    finalTitle: "אמני הקו האחד!",
    rules: [
      "בכל תור מישהו אחר מצייר. הוא מקבל בטלפון <b>מילה סודית</b> ומצייר אותה <b>בקו אחד</b>: שמים אצבע ולא מרימים, ואסור לעבור פעמיים על אותו קו!",
      "הציור מופיע בטלוויזיה <b>בזמן אמת</b>, וכולם מנחשים מהטלפון: כותבים מה שרוצים, כמה פעמים שרוצים.",
      "כל הניחושים מופיעים על המסך. <b>אות במקום הנכון נצבעת בירוק</b>, והקווים מראים כמה אותיות יש במילה.",
      "רק מי שניחש נכון מקבל נקודות: <b>ככל שמנחשים מהר יותר, יותר נקודות</b> (עד 1,000). והצייר מקבל 150 על כל מי שהצליח לנחש."
    ],
    settings: [
      { k: "rounds", label: "כמה סבבים", def: 1, opts: [[1, "כל אחד מצייר פעם אחת"], [2, "פעמיים"]] },
      { k: "time", label: "זמן לכל ציור", def: 60, opts: [[45, "45 שניות"], [60, "דקה"], [90, "דקה וחצי"]] }
    ],
    async run(c) {
      const { esc } = c;
      const FIN = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
      const letters = w => [...String(w)].filter(ch => /[א-תa-zA-Z0-9]/.test(ch));
      const nl = ch => FIN[ch] || ch.toLowerCase();
      const blanksOf = w => [...String(w)].map(ch => ch === " " ? "   " : /[א-תa-zA-Z0-9]/.test(ch) ? "_" : ch).join(" ");
      const judge = (guess, word) => {
        const g = letters(guess), t = letters(word).map(nl);
        const ok = g.map((ch, i) => t[i] != null && nl(ch) === t[i]);
        return { c: g, ok, hit: g.length === t.length && ok.every(Boolean) };
      };
      const paint = g => g.c.map((ch, i) => '<i class="' + (g.ok[i] ? "g" : "") + '">' + esc(ch) + "</i>").join("");
      const total = c.gs.rounds || 1;
      for (let rd = 0; rd < total; rd++) {
        const order = c.shuffle(c.players.map(p => p.pid));
        const words = c.pick(WORDS, order.length, "oneline", { share: 0.4 }).map(x => x.w);
        for (let t = 0; t < order.length; t++) {
          const artist = order[t], word = words[t % words.length];
          if (!c.player(artist)) continue;
          // ----- מי מצייר עכשיו -----
          c.tv(c.top("ציור " + (t + 1) + " מתוך " + order.length) + '<div class="olintro"><div class="olicon">✏️</div><h2>' + esc(c.av(artist)) + " " + esc(c.name(artist)) + ' מצייר/ת!</h2><p class="muted big">כולם מוכנים לנחש בטלפון</p></div>' +
            '<div class="navrow"><span></span><button class="btn big" id="next">▶ מתחילים</button></div>', "olscreen");
          c.show("*", { v: "wait", k: "olwho" + rd + t, emoji: "✏️", title: c.name(artist) + " מצייר/ת עכשיו", sub: "תכף מנחשים!" });
          c.show(artist, { v: "wait", k: "olme" + rd + t, emoji: "🤫", title: "תורך לצייר!", sub: "כשלוחצים \"מתחילים\" בטלוויזיה, תקבל/י מילה סודית" });
          c.SFX.open();
          await c.next();
          // ----- ציור וניחושים בזמן אמת -----
          let art = null;
          const G = {}, solved = [], won = {}; const T0 = Date.now(), TMS = (c.gs.time || 60) * 1000;
          const guessers = () => c.players.map(p => p.pid).filter(pid => pid !== artist);
          const feed = () => guessers().map(pid => {
            const mine = G[pid] || [], last = mine[mine.length - 1];
            const k = solved.indexOf(pid);
            return '<div class="olrow ' + (k >= 0 ? "ok" : "") + '"><span class="av">' + esc(c.av(pid)) + '</span><span class="nm">' + esc(c.name(pid)) + "</span>" +
              (k >= 0 ? '<span class="olgot">✓ ניחש/ה! <bdi dir="ltr">+' + won[pid] + "</bdi></span>" : last ? '<span class="olfeed">' + paint(last) + "</span>" : '<span class="muted">חושב/ת…</span>') + "</div>";
          }).join("");
          c.tv(c.top("ציור " + (t + 1) + " מתוך " + order.length) + '<div class="ollive"><div class="olframe" id="olframe"></div>' +
            '<div class="olside"><div class="olblanks">' + esc(blanksOf(word)) + '</div><div class="olby">מצייר/ת: ' + esc(c.av(artist)) + " <b>" + esc(c.name(artist)) + '</b></div><div class="olfeedbox" id="olfeed">' + feed() + "</div></div></div>" +
            c.timerRow("⏭ מספיק"), "olscreen");
          const upd = () => { const f = document.getElementById("olfeed"); if (f) f.innerHTML = feed(); };
          await c.round({
            ms: (c.gs.time || 60) * 1000,
            view: pid => pid === artist
              ? { v: "draw", mode: "one", live: true, aspect: 1, badge: "✏️ המילה הסודית שלך", prompt: word, hint: "קו אחד! לא מרימים את האצבע ולא עוברים פעמיים על אותו קו", sentTitle: "הציור נשלח!", sentEmoji: "🎨" }
              : { v: "guess", badge: "🤔 מה " + c.name(artist) + " מצייר/ת?", blanks: blanksOf(word), guesses: [] },
            onLive: (pid, val, end, final) => {
              if (pid === artist) {
                if (val && val.s) { art = val; const fr = document.getElementById("olframe"); if (fr) fr.innerHTML = PARTY.drawingSVG(art); }
                if (final) { c.patch(pid, { sent: true }); if (!guessers().length) setTimeout(end, 800); }
                return;
              }
              if (typeof val !== "string" || solved.includes(pid)) return;
              const j = judge(val.slice(0, 24), word);
              if (!j.c.length) return;
              (G[pid] = G[pid] || []).push(j);
              if (j.hit) {
                solved.push(pid); won[pid] = Math.round((300 + 700 * Math.max(0, 1 - (Date.now() - T0) / TMS)) / 10) * 10; c.add(pid, won[pid]);
                c.SFX.good(); c.patch(pid, { guesses: G[pid], solved: true, answer: word });
                if (solved.length >= guessers().filter(q => c.player(q) && c.player(q).online).length) setTimeout(end, 1200);
              } else { c.SFX.answerIn(); c.patch(pid, { guesses: G[pid].slice(-6) }); }
              upd();
            }
          });
          c.add(artist, 150 * solved.length);
          // ----- חשיפה -----
          c.tv(c.top("ציור " + (t + 1) + " מתוך " + order.length) + '<div class="ollive"><div class="olframe">' + (art ? PARTY.drawingSVG(art) : "") + "</div>" +
            '<div class="olside"><div class="olanswer">' + esc(word) + '</div><div class="olby">צייר/ה: ' + esc(c.av(artist)) + " <b>" + esc(c.name(artist)) + "</b>" + (solved.length ? " · +" + 150 * solved.length : "") + "</div>" +
            '<div class="marks">' + (solved.length ? solved.map((pid, k) => '<span class="mark ok">' + esc(c.av(pid)) + " " + esc(c.name(pid)) + " +" + won[pid] + "</span>").join("") : '<span class="mark">אף אחד לא ניחש 😅</span>') + "</div></div></div>" +
            '<div class="navrow"><span></span><button class="btn big" id="next">' + (t === order.length - 1 ? "מי מוביל?" : "לציור הבא ⏭") + "</button></div>", "olscreen");
          c.SFX.reveal();
          c.players.forEach(p => {
            if (p.pid === artist) return c.show(p.pid, { v: "wait", k: "olr" + rd + t, emoji: solved.length ? "🎨" : "🙈", title: solved.length + " ניחשו את הציור שלך", sub: solved.length ? "+" + 150 * solved.length + " נקודות" : "" });
            const k = solved.indexOf(p.pid);
            c.show(p.pid, { v: "wait", k: "olr" + rd + t, emoji: k >= 0 ? "🎉" : "😅", title: k >= 0 ? "ניחשת! +" + won[p.pid] : "זה היה…", big: word });
          });
          await c.next();
        }
        await c.scoreboard(null, rd === total - 1);
      }
    }
  });
})();
