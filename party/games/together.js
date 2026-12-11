// 🤝 חושבים ביחד
(function () {
  const PROMPTS = [
    // כללי
    "פרי צהוב", "חיה שיש לה פסים", "משהו שיש בכל מטבח", "מאכל שכל הילדים אוהבים", "משהו קר", "צבע של שמחה", "חיה שקופצת",
    "משהו שלוקחים לים", "משהו שיש לו גלגלים", "ירק ירוק", "משהו שמוצאים בתיק בית ספר", "משהו מתוק", "חיה קטנה", "משהו שעושים בבוקר",
    "משהו עגול", "משהו שיש בגן שעשועים", "כלי נגינה", "משהו שעף", "מקום בארץ שכיף לטייל בו", "מאכל של שבת", "משהו שיש בבית כנסת",
    "משהו כחול", "משהו שעושה רעש", "משהו שיש לו מפתח", "ספורט עם כדור", "משהו שמחזיקים ביד אחת", "משהו שגדל על עץ", "משהו שיש בחדר אמבטיה",
    "חיה שחיה במים", "שם של כלב", "משהו שאוכלים עם כפית", "משהו שעושים כשיורד גשם", "משהו חם", "משהו שיש בשמיים", "מקצוע שעוזר לאנשים",
    "משהו שמריח טוב", "משהו שיש בכל בית ספר", "משהו שקונים בסופר כל שבוע", "דמות מהתנ\"ך", "משהו שיש לו כנפיים",
    { w: "משהו שמבוגרים אוהבים וילדים לא", ad: 1 }, { w: "סיבה לאחר", ad: 1 }, { w: "משהו שאי אפשר בלעדיו בבוקר", ad: 1 }, { w: "מקום לחופשה", ad: 1 },
    { w: "משהו שמעצבן בפקקים", ad: 1 }, { w: "אפליקציה בטלפון", ad: 1 }, { w: "משהו ששוכחים תמיד", ad: 1 }, { w: "מתנה טובה לחתונה", ad: 1 },
    { w: "משהו שעושים בשבת אחרי הצהריים", ad: 1 }, { w: "תחביב של פנסיונרים", ad: 1 },
    { w: "מקום ראשון לדייט", ad: 1 }, { w: "משהו שכולם עושים בטלפון לפני השינה", ad: 1 }, { w: "המנה הכי מוזמנת במסעדה", ad: 1 },
    { w: "סדרה שכולם ראו", ad: 1 }, { w: "משהו שתמיד נגמר בבית", ad: 1 }, { w: "שיר שכולם מכירים מחתונות", ad: 1 }, { w: "הדבר הראשון שעושים כשמגיעים הביתה", ad: 1 },
    { w: "מקצוע שכל ילד רוצה", ad: 1 }, { w: "משהו שמתווכחים עליו בקבוצת הווטסאפ", ad: 1 }, { w: "סיבה להתעורר מוקדם", ad: 1 }, { w: "משהו שלוקחים מבית המלון", ad: 1 },
    { w: "מה מזמינים בבית קפה", ad: 1 }, { w: "תחביב שכולם התחילו בקורונה", ad: 1 }, { w: "יעד לחופשה זוגית", ad: 1 },
    // חנוכה
    { w: "משהו כתום בחנוכה", h: "hanukkah" }, { w: "משהו שמטגנים בחנוכה", h: "hanukkah" }, { w: "מילה שקשורה לנס", h: "hanukkah" },
    { w: "מה שמים בתוך סופגנייה", h: "hanukkah" }, { w: "מתנה לחנוכה", h: "hanukkah" }, { w: "שיר של חנוכה", h: "hanukkah" },
    { w: "משהו שדולק", h: "hanukkah" }, { w: "אות על הסביבון", h: "hanukkah" }, { w: "דמות מסיפור חנוכה", h: "hanukkah" }, { w: "משהו שעושים בערב חנוכה", h: "hanukkah" },
    // פורים
    { w: "תחפושת", h: "purim" }, { w: "משהו שיש במשלוח מנות", h: "purim" }, { w: "דמות ממגילת אסתר", h: "purim" }, { w: "משהו שמשמיע רעש בפורים", h: "purim" }, { w: "מצוות פורים", h: "purim" },
    // פסח
    { w: "משהו על שולחן הסדר", h: "pesach" }, { w: "מכה ממכות מצרים", h: "pesach" }, { w: "משהו שמנקים לפני פסח", h: "pesach" }, { w: "מאכל של פסח", h: "pesach" }, { w: "שיר מההגדה", h: "pesach" },
    // תשרי
    { w: "משהו שטובלים בדבש", h: "tishrei" }, { w: "קישוט לסוכה", h: "tishrei" }, { w: "אחד מארבעת המינים", h: "tishrei" }, { w: "משהו מתוק לשנה טובה", h: "tishrei" }, { w: "משהו שעושים בסוכה", h: "tishrei" },
    // שבועות
    { w: "מאכל חלבי", h: "shavuot" }, { w: "פרי משבעת המינים", h: "shavuot" }, { w: "משהו לבן", h: "shavuot" }, { w: "דמות ממגילת רות", h: "shavuot" }
  ];
  const TEAM_C = "#f7c65b";

  PARTY.register({
    id: "together", icon: "🤝", title: "גלה לי", short: "זה הזמן לבדוק האם אתם משדרים על אותו גל", min: 1,
    finalTitle: "הכי מחוברים למשפחה!",
    rules: [
      "בטלוויזיה מופיע נושא, למשל: <b>משהו כתום בחנוכה</b>. כל אחד כותב בסוד מילה אחת.",
      "<b>🤝 סיבוב ביחד:</b> רוצים לכתוב את מה שכולם כותבים. כל מי שכתב כמוך = <b>100 נקודות</b> לך.",
      "<b>🦄 סיבוב לבד:</b> הפוך! רק מי שכתב מילה <b>שאף אחד אחר לא כתב</b> מקבל <b>200 נקודות</b>.",
      "מילים דומות (כמו סופגנייה וסופגניה) מאחדים בלחיצה על שתיהן בטלוויזיה."
    ],
    settings: [
      { k: "rounds", label: "כמה סיבובים", def: 8, opts: [[5, "5"], [8, "8"], [12, "12"]] },
      { k: "solo", label: "סיבובי \"לבד\"", def: 1, opts: [[1, "כן, מדי פעם"], [0, "בלי"]] },
      { k: "time", label: "זמן לכתוב", def: 30, opts: [[20, "20 שניות"], [30, "30 שניות"], [45, "45 שניות"]] }
    ],
    async run(c) {
      const { esc } = c;
      const n = c.gs.rounds || 8;
      const list = c.pick(PROMPTS, n, "together", { share: 0.45 });
      for (let r = 0; r < list.length; r++) {
        const item = list[r];
        const solo = c.gs.solo && (r % 3 === 2);
        const mode = solo ? { e: "🦄", t: "סיבוב לבד", d: "כתבו משהו שאף אחד אחר לא יכתוב!", c: "#a970ff" } : { e: "🤝", t: "סיבוב ביחד", d: "כתבו את מה שכולם יכתבו!", c: "#2fbf8f" };
        c.tv(c.top("סיבוב " + (r + 1) + " מתוך " + list.length) +
          '<div class="tgprompt"><div class="tgmode" style="--mc:' + mode.c + '">' + mode.e + " " + mode.t + " · " + mode.d + '</div><div class="tgword">' + esc(item.w) + "</div></div>" +
          '<div class="tgwho" id="tgwho">' + c.players.map(p => '<span class="pchip" data-p="' + esc(p.pid) + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span></span>").join("") + "</div>" +
          c.timerRow(), "tgscreen");
        if (solo) c.SFX.whoosh(); else c.SFX.open();
        const ans = await c.collect({
          ms: (c.gs.time || 25) * 1000, max: 24,
          view: () => ({ v: "text", badge: mode.e + " " + mode.t, badgeC: mode.c, prompt: item.w, hint: mode.d, max: 24, ph: "מילה אחת…" }),
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('#tgwho [data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        // ----- קיבוץ -----
        let groups = [];
        Object.entries(ans).forEach(([pid, w]) => {
          let k = c.norm(w); if (k.length >= 4 && k[0] === "ה") k = k.slice(1);
          let g = groups.find(x => x.k === k);
          if (!g) groups.push(g = { k, w, pids: [] });
          g.pids.push(pid);
        });
        let sel = null, scored = false;
        const pts = pid => {
          const g = groups.find(x => x.pids.includes(pid)); if (!g) return 0;
          return solo ? (g.pids.length === 1 ? 200 : 0) : (g.pids.length - 1) * 100;
        };
        const draw = () => {
          groups.sort((a, b) => b.pids.length - a.pids.length);
          c.tv(c.top("סיבוב " + (r + 1) + " מתוך " + list.length) +
            '<div class="tgprompt small"><div class="tgmode" style="--mc:' + mode.c + '">' + mode.e + " " + mode.t + '</div><div class="tgword">' + esc(item.w) + "</div></div>" +
            '<div class="tggroups">' + (groups.length ? groups.map((g, i) => {
              const win = solo ? g.pids.length === 1 : g.pids.length > 1;
              return '<button type="button" class="tgg ' + (win ? "win" : "") + (sel === g ? " sel" : "") + '" data-g="' + i + '" style="animation-delay:' + (i * .12) + 's"><span class="tgw">' + esc(g.w) + "</span>" +
                '<span class="tgn">' + g.pids.length + '</span><span class="tgavs">' + g.pids.map(pid => '<span title="' + esc(c.name(pid)) + '">' + esc(c.av(pid)) + "</span>").join("") + "</span>" +
                (scored && pts(g.pids[0]) ? '<span class="tgpts">+' + pts(g.pids[0]) + "</span>" : "") + "</button>";
            }).join("") : '<div class="muted big">אף אחד לא כתב… 😴</div>') + "</div>" +
            '<div class="navrow"><span class="muted">' + (scored ? "" : "מילים שהן בעצם אותו דבר? לוחצים על אחת ואז על השנייה כדי לאחד") + '</span><button class="btn big" id="next">' + (scored ? (r === list.length - 1 || r % 2 === 1 ? "מי מוביל?" : "לנושא הבא ⏭") : "✨ ניקוד!") + "</button></div>", "tgscreen");
          if (!scored) document.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
            const g = groups[Number(b.dataset.g)];
            if (!sel) { sel = g; c.SFX.tap(); }
            else if (sel === g) sel = null;
            else { sel.pids.forEach(p => g.pids.push(p)); groups = groups.filter(x => x !== sel); sel = null; c.SFX.pop(); }
            draw();
          });
        };
        draw();
        c.SFX.reveal();
        c.show("*", { v: "wait", k: "tgrv" + r, emoji: "👀", title: "מה כתבו כולם?", sub: "מסתכלים על הטלוויזיה 📺" });
        await c.next();
        scored = true;
        Object.keys(ans).forEach(pid => c.add(pid, pts(pid)));
        draw(); c.SFX.good();
        c.players.forEach(p => {
          const g = groups.find(x => x.pids.includes(p.pid)), got = pts(p.pid);
          c.show(p.pid, { v: "wait", k: "tgpt" + r, emoji: got ? "🎉" : g ? "😅" : "⏰", title: got ? "+" + got + " נקודות" : g ? "לא הפעם" : "לא הספקת",
            sub: g ? (solo ? (g.pids.length === 1 ? "אף אחד לא חשב כמוך!" : g.pids.length - 1 + " חשבו כמוך") : g.pids.length > 1 ? g.pids.length - 1 + " חשבו בדיוק כמוך!" : "אף אחד לא חשב כמוך") : "" });
        });
        await c.next();
        if (r % 2 === 1 || r === list.length - 1) await c.scoreboard(null, r === list.length - 1);
      }
    }
  });
})();
