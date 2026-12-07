// 🕵️ מי כתב את זה?
(function () {
  const QS = [
    "מה המאכל הכי טעים בעולם?", "איזו חיה היית רוצה להיות ליום אחד?", "מה הדבר הראשון שהיית קונה עם מיליון שקל?", "איזה כוח-על היית רוצה?",
    "מה הדבר שהכי מפחיד אותך?", "לאן היית טס/ה מחר בבוקר?", "מה המקצוע הכי מגניב?", "מה היית עושה אם היית בלתי נראה/ית ליום אחד?",
    "מה השיר שאת/ה הכי אוהב/ת לשיר?", "איזה מאכל את/ה לא מוכן/ה לאכול בשום אופן?", "מה התחביב שלך?", "מה הזיכרון הכי מצחיק שלך?",
    "מה היית ממציא/ה אם היית ממציא/ה?", "איזה דבר קטן משמח אותך?", "מה החלום שלך?", "עם איזו דמות מהתנ\"ך היית רוצה לדבר?",
    "מה הדבר שהכי מעצבן אותך?", "איך היה נראה היום המושלם שלך?", "מה היית עושה אם היית ראש הממשלה ליום אחד?", "מה הגלידה האהובה עליך?",
    "על מה את/ה יכול/ה לדבר שעות?", "מה הדבר הכי אמיץ שעשית?", "איזה ספר או סרט היית ממליץ/ה לכולם?", "מה השם שהיית נותן/ת לכלב?",
    "איזה כישרון סודי יש לך?", "מה היית לוקח/ת לאי בודד?", "באיזו תקופה היית רוצה לחיות?", "מה הדבר הכי טעים שסבתא מכינה?",
    { w: "מה הדבר הכי מביך שקרה לך?", ad: 1 }, { w: "מה העבודה הראשונה שהייתה לך?", ad: 1 }, { w: "מה ההרגל הכי מוזר שלך?", ad: 1 },
    { w: "מה הדבר שהיית אומר/ת לעצמך בגיל 15?", ad: 1 }, { w: "מה האפליקציה שאת/ה הכי משתמש/ת בה?", ad: 1 }, { w: "מה הדבר הכי ספונטני שעשית?", ad: 1 },
    { w: "מה החטיף שאת/ה מתבייש/ת שאת/ה אוהב/ת?", ad: 1 }, { w: "מה השקר הכי קטן שסיפרת השבוע?", ad: 1 }, { w: "באיזה מקצוע היית מצליח/ה בטוח?", ad: 1 },
    { w: "מה היית עושה בשנת חופש מהעבודה?", ad: 1 }, { w: "מה הדבר שהכי מפתיע אנשים לגלות עליך?", ad: 1 }, { w: "איזה מקצוע היית בוחר/ת אם היית מתחיל/ה מחדש?", ad: 1 },
    { w: "מה ההחלטה הכי טובה שקיבלת?", ad: 1 }, { w: "איזה הרגל היית רוצה לשנות?", ad: 1 }, { w: "מה הדבר הכי משעשע שקרה לך בדייט?", ad: 1 },
    { w: "מה המנה שאת/ה הכי טוב/ה בלהכין?", ad: 1 }, { w: "איזו סדרה ראית יותר מפעם אחת?", ad: 1 }, { w: "מה היה החלום שלך בגיל 10?", ad: 1 },
    { w: "מה הדבר הראשון שהיית קונה אם היית זוכה בלוטו?", ad: 1 }, { w: "מה המקום הכי יפה שהיית בו?", ad: 1 }, { w: "על מה אף פעם לא תוותר/י בסופ\"ש?", ad: 1 },
    { w: "מה הכי כיף לך בחנוכה?", h: "hanukkah" }, { w: "סופגנייה או לביבה? ולמה?", h: "hanukkah" }, { w: "איזה נס היית רוצה שיקרה לך?", h: "hanukkah" },
    { w: "מה המתנה הכי טובה שקיבלת?", h: "hanukkah" }, { w: "מה היית מכניס/ה לסופגנייה במקום ריבה?", h: "hanukkah" },
    { w: "לאיזו דמות היית מתחפש/ת השנה?", h: "purim" }, { w: "מה היית שם/ה במשלוח המנות המושלם?", h: "purim" }, { w: "מה התחפושת הכי טובה שהייתה לך?", h: "purim" },
    { w: "מה הכי כיף לך בליל הסדר?", h: "pesach" }, { w: "ממה היית רוצה להשתחרר השנה?", h: "pesach" }, { w: "מה המאכל האהוב עליך בפסח?", h: "pesach" },
    { w: "מה את/ה מאחל/ת לעצמך לשנה החדשה?", h: "tishrei" }, { w: "מה היית תולה בסוכה שלך?", h: "tishrei" }, { w: "מה הדבר הכי טוב שקרה לך השנה?", h: "tishrei" },
    { w: "מה המאכל החלבי האהוב עליך?", h: "shavuot" }, { w: "מה הדבר הכי חשוב שלמדת?", h: "shavuot" }
  ];

  PARTY.register({
    id: "whowrote", icon: "🕵️", title: "מי כתב את זה?", short: "כמה טוב אתם מכירים אחד את השני?", min: 3,
    finalTitle: "הבלשים של המשפחה!",
    rules: [
      "בטלוויזיה מופיעה שאלה אישית, למשל: <b>איזה כוח-על היית רוצה?</b>",
      "כל אחד עונה בטלפון <b>בסוד</b>.",
      "התשובות מופיעות בטלוויזיה אחת אחת, וכל אחד מנחש בטלפון <b>מי כתב אותה</b>.",
      "אחרי כל ניחוש מגלים מי כתב, ומי שצדק מקבל <b>100 נקודות</b>. בסוף רואים מי הבלש הכי טוב!"
    ],
    settings: [
      { k: "rounds", label: "כמה שאלות", def: 2, opts: [[1, "שאלה אחת"], [2, "שתיים"], [3, "שלוש"]] },
      { k: "time", label: "זמן לענות", def: 45, opts: [[30, "30 שניות"], [45, "45 שניות"], [60, "דקה"]] }
    ],
    async run(c) {
      const { esc } = c;
      const qs = c.pick(QS, c.gs.rounds || 2, "whowrote", { share: 0.4 });
      for (let r = 0; r < qs.length; r++) {
        const q = qs[r];
        c.tv(c.top("שאלה " + (r + 1) + " מתוך " + qs.length) + '<div class="tgprompt"><div class="tgmode" style="--mc:#ef9a2f">🕵️ עונים בסוד</div><div class="tgword">' + esc(q.w) + "</div></div>" +
          '<div class="tgwho" id="tgwho">' + c.players.map(p => '<span class="pchip" data-p="' + esc(p.pid) + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span></span>").join("") + "</div>" + c.timerRow(), "tgscreen");
        c.SFX.open();
        const ans = await c.collect({
          ms: (c.gs.time || 45) * 1000, ticks: false,
          view: () => ({ v: "text", badge: "🕵️ בסוד!", prompt: q.w, hint: "תענו באמת, אבל אפשר גם קצת לבלבל 😉", max: 60, rows: 2 }),
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('#tgwho [data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        const authors = c.shuffle(Object.keys(ans));
        if (authors.length < 2) { c.tv(c.top() + '<div class="olintro"><h2>צריך לפחות שתי תשובות 🙈</h2></div><div class="navrow"><span></span><button class="btn big" id="next">ממשיכים</button></div>'); await c.next(); continue; }
        const suspects = authors.map(pid => ({ pid, t: c.name(pid), e: c.av(pid) }));
        const tally = {};
        for (let i = 0; i < authors.length; i++) {
          const a = authors[i];
          c.tv(c.top("תשובה " + (i + 1) + " מתוך " + authors.length) + '<div class="wwq">' + esc(q.w) + '</div><div class="wwcard">' + esc(ans[a]) + '</div>' +
            '<div class="wwhint muted big">מי כתב את זה? 🤔 מנחשים בטלפון</div>' + c.timerRow(), "tgscreen");
          c.SFX.whoosh();
          const g = await c.collect({
            who: c.players.map(p => p.pid).filter(pid => pid !== a), ms: 20000, ticks: false,
            view: pid => ({ v: "choice", prompt: ans[a], hint: "מי כתב את זה?", opts: suspects.map(s => ({ t: s.t, e: s.e, off: s.pid === pid ? "זה אני" : "" })) }),
            idle: () => ({ v: "wait", emoji: "🤫", title: "זו התשובה שלך!", sub: "פוקר פייס 😐" })
          });
          const okP = Object.keys(g).filter(pid => suspects[g[pid]] && suspects[g[pid]].pid === a);
          okP.forEach(pid => { c.add(pid, 100); tally[pid] = (tally[pid] || 0) + 1; });
          const guessCount = suspects.map((s, k) => Object.values(g).filter(x => x === k).length);
          c.tv(c.top("תשובה " + (i + 1) + " מתוך " + authors.length) + '<div class="wwq">' + esc(q.w) + '</div><div class="wwcard">' + esc(ans[a]) + '</div>' +
            '<div class="wwreveal"><div class="wwauthor"><span class="av">' + esc(c.av(a)) + "</span><span>" + esc(c.name(a)) + "!</span></div>" +
            '<div class="wwguesses">' + suspects.map((s, k) => guessCount[k] ? '<span class="mark ' + (s.pid === a ? "ok" : "") + '">' + esc(s.e) + " " + esc(s.t) + " · " + guessCount[k] + "</span>" : "").join("") + "</div>" +
            '<div class="marks">' + (okP.length ? "<b>צדקו: </b>" + okP.map(pid => '<span class="mark ok">' + esc(c.av(pid)) + " " + esc(c.name(pid)) + " +100</span>").join("") : '<span class="mark">אף אחד לא ניחש! 🕶️</span>') + "</div></div>" +
            '<div class="navrow"><span></span><button class="btn big" id="next">' + (i === authors.length - 1 ? "מי הבלש הכי טוב?" : "התשובה הבאה ⏭") + "</button></div>", "tgscreen");
          c.SFX.drum(); setTimeout(() => okP.length ? c.SFX.good() : c.SFX.bad(), 2500);
          c.players.forEach(p => {
            if (p.pid === a) return c.show(p.pid, { v: "wait", k: "wwr" + r + i, emoji: okP.length ? "🙈" : "🕶️", title: okP.length ? okP.length + " גילו שזה את/ה" : "אף אחד לא גילה!" });
            const ok = okP.includes(p.pid);
            c.show(p.pid, { v: "wait", k: "wwr" + r + i, emoji: ok ? "🎉" : "🤔", title: ok ? "צדקת! +100" : "זה היה…", big: c.av(a) + " " + c.name(a) });
          });
          await c.next();
        }
        // ----- מי צדק הכי הרבה בשאלה הזו -----
        const top = Object.entries(tally).sort((x, y) => y[1] - x[1]);
        c.tv(c.top() + '<h2 class="center">הבלשים של השאלה 🔎</h2><div class="wwtally">' +
          (top.length ? top.map(([pid, n], k) => '<div class="row ' + (k === 0 ? "r1" : "") + '" style="animation-delay:' + k * .08 + 's"><span class="rk">' + (k + 1) + '</span><span class="av">' + esc(c.av(pid)) + '</span><span class="nm">' + esc(c.name(pid)) + '</span><span class="sc">' + n + " ✓</span></div>").join("") : '<div class="muted big">אף אחד לא צדק… אתם משפחה של מסתורין 🕶️</div>') +
          '</div><div class="navrow"><span></span><button class="btn big" id="next">ממשיכים</button></div>', "scscreen");
        c.SFX.fanfare();
        await c.next();
        await c.scoreboard(null, r === qs.length - 1);
      }
    }
  });
})();
