// 🎯 הכי קרוב
// n = התשובה, u = יחידה, f = "ידעתם?" אחרי החשיפה
(function () {
  const QS = [
    { w: "כמה נרות מדליקים בכל ימי חנוכה ביחד, כולל השמש?", n: 44, u: "נרות", f: "36 נרות ועוד 8 פעמים שמש = 44", h: "hanukkah" },
    { w: "כמה נרות מדליקים בכל ימי חנוכה ביחד, בלי השמש?", n: 36, u: "נרות", f: "1+2+3+4+5+6+7+8 = 36", h: "hanukkah" },
    { w: "כמה יוצא בגימטריה המילה \"חנוכה\"?", n: 89, f: "ח=8, נ=50, ו=6, כ=20, ה=5", h: "hanukkah" },
    { w: "כמה יוצא בגימטריה ארבע האותיות של הסביבון נ, ג, ה, ש?", n: 358, f: "50+3+5+300 = 358, בדיוק כמו המילה \"משיח\"", h: "hanukkah" },
    { w: "כמה בנים היו למתתיהו?", n: 5, u: "בנים", f: "יוחנן, שמעון, יהודה, אלעזר ויונתן", h: "hanukkah" },
    { w: "כמה פרקים יש במגילת אסתר?", n: 10, u: "פרקים", h: "purim" },
    { w: "על כמה מדינות מלך אחשוורוש?", n: 127, u: "מדינות", f: "\"מהודו ועד כוש, שבע ועשרים ומאה מדינה\" (אסתר א, א)", h: "purim" },
    { w: "כמה ימים נמשך המשתה הראשון של אחשוורוש?", n: 180, u: "ימים", f: "\"שמונים ומאת יום\" (אסתר א, ד)", h: "purim" },
    { w: "כמה אמות היה גובה העץ שהכין המן?", n: 50, u: "אמות", f: "\"יעשו עץ גבה חמשים אמה\" (אסתר ה, יד)", h: "purim" },
    { w: "כמה בנים היו להמן?", n: 10, u: "בנים", f: "עשרת בני המן (אסתר ט)", h: "purim" },
    { w: "כמה גברים יצאו ממצרים, בערך?", n: 600000, u: "גברים", f: "\"כשש מאות אלף רגלי הגברים לבד מטף\" (שמות יב, לז)", h: "pesach" },
    { w: "כמה שנים היו בני ישראל במצרים, לפי חז\"ל?", n: 210, u: "שנים", f: "רד\"ו = 210 שנים", h: "pesach" },
    { w: "כמה כוסות יין שותים בליל הסדר?", n: 4, u: "כוסות", h: "pesach", kids: 1 },
    { w: "כמה ימים סופרים בספירת העומר?", n: 49, u: "ימים", f: "שבעה שבועות, ובחג השבועות מגיעים ליום ה־50", h: ["pesach", "shavuot"] },
    { w: "כמה קולות שופר נוהגים לשמוע בראש השנה?", n: 100, u: "קולות", f: "המנהג לשמוע מאה קולות", h: "tishrei" },
    { w: "כמה צמחים מחזיקים ביחד בארבעת המינים (לולב, הדסים, ערבות ואתרוג)?", n: 7, u: "צמחים", f: "לולב 1, הדסים 3, ערבות 2, אתרוג 1", h: "tishrei" },
    { w: "סוכה לא יכולה להיות גבוהה יותר מכמה אמות?", n: 20, u: "אמות", f: "משנה סוכה א, א", h: "tishrei" },
    { w: "כמה ימים בשנה עברית מעוברת לכל היותר?", n: 385, u: "ימים", f: "שנה מעוברת היא בת 383 עד 385 ימים", h: "tishrei" },
    { w: "כמה ימים היה משה על הר סיני כשקיבל את הלוחות?", n: 40, u: "ימים", h: "shavuot" },
    { w: "כמה מצוות יש בתורה?", n: 613, u: "מצוות", f: "תרי\"ג מצוות" },
    { w: "כמה ספרים יש בתנ\"ך?", n: 24, u: "ספרים" },
    { w: "כמה פרקים יש בספר תהילים?", n: 150, u: "פרקים" },
    { w: "כמה פרשות שבוע יש בתורה?", n: 54, u: "פרשות" },
    { w: "כמה פסוקים יש בתורה?", n: 5845, u: "פסוקים", f: "כך כתוב בסוף ספר דברים במסורה", ad: 1 },
    { w: "כמה אותיות יש בספר תורה?", n: 304805, u: "אותיות", ad: 1 },
    { w: "כמה מסכתות יש במשנה?", n: 63, u: "מסכתות", f: "בשישה סדרים", ad: 1 },
    { w: "בן כמה היה מתושלח כשנפטר?", n: 969, u: "שנים", f: "האדם שחי הכי הרבה שנים בתנ\"ך (בראשית ה, כז)" },
    { w: "בן כמה היה אברהם כשנולד יצחק?", n: 100, u: "שנים" },
    { w: "בן כמה היה משה כשנפטר?", n: 120, u: "שנים", f: "מכאן הברכה \"עד מאה ועשרים\"" },
    { w: "כמה שנים עבד יעקב אצל לבן בשביל רחל ולאה?", n: 14, u: "שנים", f: "שבע שנים ועוד שבע שנים" },
    { w: "כמה פעמים בסך הכול הקיפו בני ישראל את יריחו?", n: 13, u: "פעמים", f: "פעם אחת בכל אחד משישה ימים, ושבע פעמים ביום השביעי" },
    { w: "כמה לוחמים היו לגדעון במלחמה במדיין?", n: 300, u: "לוחמים" },
    { w: "כמה ברכות יש בתפילת שמונה עשרה של יום חול?", n: 19, u: "ברכות", f: "ברכת \"ולמלשינים\" נוספה מאוחר יותר" },
    { w: "כמה אמות היה האורך של תיבת נח?", n: 300, u: "אמות", f: "בראשית ו, טו" },
    { w: "כמה אותיות יש באלף־בית העברי, כולל האותיות הסופיות?", n: 27, u: "אותיות", f: "22 אותיות ועוד 5 סופיות: ך ם ן ף ץ" },
    { w: "כמה עצמות יש בגוף של אדם מבוגר?", n: 206, u: "עצמות" },
    { w: "כמה שיניים יש לאדם מבוגר, כולל שיני בינה?", n: 32, u: "שיניים" },
    { w: "כמה קלידים יש בפסנתר רגיל?", n: 88, u: "קלידים", f: "52 לבנים ו־36 שחורים" },
    { w: "כמה משבצות יש בלוח שחמט?", n: 64, u: "משבצות" },
    { w: "כמה נקודות יש בקובייה רגילה, בכל הצדדים ביחד?", n: 21, u: "נקודות", f: "1+2+3+4+5+6 = 21" },
    { w: "כמה דקות יש ביממה?", n: 1440, u: "דקות" },
    { w: "כמה שניות יש ביממה?", n: 86400, u: "שניות" },
    { w: "כמה שעות יש בשבוע?", n: 168, u: "שעות" },
    { w: "כמה לבבות יש לתמנון?", n: 3, u: "לבבות" },
    { w: "כמה כוכבי לכת יש במערכת השמש?", n: 8, u: "כוכבי לכת" },
    { w: "מה הגובה של הר האוורסט?", n: 8849, u: "מטר", f: "ההר הגבוה בעולם" },
    { w: "מה המרחק מכדור הארץ לירח, בערך?", n: 384400, u: "ק\"מ" },
    { w: "כמה קילומטרים עובר האור בשנייה אחת, בערך?", n: 300000, u: "ק\"מ", f: "בדיוק: 299,792 ק\"מ בשנייה" },
    { w: "מה ההיקף של כדור הארץ סביב קו המשווה, בערך?", n: 40075, u: "ק\"מ" },
    { w: "מה הגובה של מגדל אייפל, כולל האנטנות?", n: 330, u: "מטר" },
    { w: "כמה מטרים עובר הקול בשנייה אחת באוויר, בערך?", n: 343, u: "מטר", ad: 1 },
    { w: "באיזו שנה קמה מדינת ישראל (לפי הלוח הלועזי)?", n: 1948 },
    { w: "כמה מדינות יש בארצות הברית?", n: 50, u: "מדינות" },
    { w: "כמה רגליים יש לעכביש?", n: 8, u: "רגליים", kids: 1 }
  ];

  PARTY.register({
    id: "closest", icon: "🎯", title: "הכי קרוב", short: "לא צריך לדעת, רק לנחש טוב", min: 1,
    finalTitle: "הכי קרובים למטרה!",
    rules: [
      "בטלוויזיה מופיעה שאלה שהתשובה עליה היא <b>מספר</b>, למשל: כמה נרות מדליקים בכל חנוכה?",
      "כל אחד כותב בטלפון את הניחוש שלו. <b>לא צריך לדעת, רק לנחש!</b>",
      "על המסך רואים את כל הניחושים על קו, ואז נוחתת התשובה האמיתית.",
      "הכי קרוב: <b>3 נקודות</b>, שני: 2, שלישי: 1. פגיעה בול? <b>עוד 2 נקודות בונוס!</b>"
    ],
    settings: [
      { k: "rounds", label: "כמה שאלות", def: 8, opts: [[5, "5"], [8, "8"], [12, "12"]] },
      { k: "time", label: "זמן לנחש", def: 25, opts: [[15, "15 שניות"], [25, "25 שניות"], [40, "40 שניות"]] }
    ],
    async run(c) {
      const { esc } = c;
      const qs = c.pick(QS, c.gs.rounds || 8, "closest", { share: 0.4 });
      const fmt = n => Number(n).toLocaleString("he-IL", { maximumFractionDigits: 2 });
      for (let r = 0; r < qs.length; r++) {
        const q = qs[r];
        c.tv(c.top("שאלה " + (r + 1) + " מתוך " + qs.length) + '<div class="tgprompt"><div class="tgmode" style="--mc:#3b7be0">🎯 מנחשים מספר</div><div class="tgword q">' + esc(q.w) + "</div></div>" +
          '<div class="tgwho" id="tgwho">' + c.players.map(p => '<span class="pchip" data-p="' + esc(p.pid) + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span></span>").join("") + "</div>" + c.timerRow(), "tgscreen");
        c.SFX.open();
        const g = await c.collect({
          ms: (c.gs.time || 25) * 1000,
          view: () => ({ v: "number", badge: "🎯 הניחוש שלך", prompt: q.w, unit: q.u || "" }),
          check: (pid, v) => { const n = Number(v); return isFinite(n) ? { val: n } : { err: "צריך מספר" }; },
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('#tgwho [data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        // ----- ניקוד לפי מרחק -----
        const ent = Object.entries(g).map(([pid, n]) => ({ pid, n, d: Math.abs(n - q.n) })).sort((a, b) => a.d - b.d);
        const dists = [...new Set(ent.map(e => e.d))];
        const got = {};
        ent.forEach(e => { const rank = dists.indexOf(e.d); const p = (rank < 3 ? 3 - rank : 0) + (e.d === 0 ? 2 : 0); if (p) { c.add(e.pid, p); got[e.pid] = p; } });
        // ----- קו המספרים (לפני החשיפה בלי התשובה, כדי לא לרמוז) -----
        let pos, useLog;
        const pinsHtml = showAns => {
          const vals = ent.map(e => e.n).concat(showAns ? [q.n] : []);
          if (!vals.length) vals.push(q.n);
          const lo = Math.min(...vals), hi = Math.max(...vals);
          useLog = lo > 0 && hi / lo > 40;
          const f = x => useLog ? Math.log10(x) : x;
          let a = f(lo), b = f(hi); if (a === b) { a -= 1; b += 1; }
          const pad = (b - a) * 0.06; a -= pad; b += pad;
          pos = x => (100 * (f(x) - a) / (b - a)).toFixed(2);
          const lanes = [];
          return ent.slice().sort((x, y) => x.n - y.n).map(e => {
            const p = Number(pos(e.n)); let lane = 0; while (lanes[lane] != null && p - lanes[lane] < 6) lane++; lanes[lane] = p;
            return '<div class="cpin ' + (showAns && got[e.pid] ? "win" : "") + '" style="left:' + p + "%;--lane:" + lane + '"><span class="av">' + esc(c.av(e.pid)) + "</span><b>" + fmt(e.n) + "</b><small>" + esc(c.name(e.pid)) + "</small></div>";
          }).join("");
        };
        const drawLine = showAns => c.tv(c.top("שאלה " + (r + 1) + " מתוך " + qs.length) + '<div class="tgprompt small"><div class="tgword q">' + esc(q.w) + "</div></div>" +
          '<div class="cline"><div class="axis"></div>' + pinsHtml(showAns) + (showAns ? '<div class="cans" style="left:' + pos(q.n) + '%"><b>' + fmt(q.n) + "</b>" + (q.u ? "<small>" + esc(q.u) + "</small>" : "") + "</div>" : "") + "</div>" +
          (showAns ? '<div class="footer"><div class="info">' + (q.f ? '<div class="fact">' + ART.bulb + "<span>" + esc(q.f) + "</span></div>" : "") +
            '<div class="marks">' + (ent.length ? ent.filter(e => got[e.pid]).map(e => '<span class="mark ok">' + esc(c.av(e.pid)) + " " + esc(c.name(e.pid)) + " +" + got[e.pid] + (e.d === 0 ? " 🎯 בול!" : "") + "</span>").join("") : '<span class="mark">אף אחד לא ניחש 😴</span>') + "</div></div>" +
            '<button class="btn big" id="next">' + (r % 3 === 2 || r === qs.length - 1 ? "מי מוביל?" : "לשאלה הבאה ⏭") + "</button></div>"
            : '<div class="navrow"><span class="muted big">' + (useLog ? "הקו מכווץ כי הניחושים רחוקים מאוד זה מזה" : "") + '</span><button class="btn big" id="next">🥁 התשובה היא…</button></div>'), "tgscreen clscreen");
        drawLine(false);
        c.show("*", { v: "wait", k: "clw" + r, emoji: "🥁", title: "מה התשובה?", sub: "מסתכלים על הטלוויזיה 📺" });
        await c.next();
        c.SFX.drum();
        await c.sleep(2300);
        drawLine(true);
        c.SFX.reveal(); if (ent.some(e => e.d === 0)) setTimeout(() => { c.SFX.fanfare(); FG.confetti(3000); }, 600); else if (ent.length) setTimeout(c.SFX.good, 600);
        c.players.forEach(p => {
          const e = ent.find(x => x.pid === p.pid);
          c.show(p.pid, { v: "wait", k: "clr" + r, emoji: !e ? "⏰" : e.d === 0 ? "🎯" : got[p.pid] ? "🎉" : "😅", title: "התשובה: " + fmt(q.n) + (q.u ? " " + q.u : ""),
            big: got[p.pid] ? "+" + got[p.pid] : "", sub: e ? "ניחשת " + fmt(e.n) + (e.d === 0 ? " · בול!" : " · פספסת ב־" + fmt(e.d)) : "" });
        });
        await c.next();
        if (r % 3 === 2 || r === qs.length - 1) await c.scoreboard(null, r === qs.length - 1);
      }
    }
  });
})();
