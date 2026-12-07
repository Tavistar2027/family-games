// 🏓 פינג פונג מילים
(function () {
  const LETTERS = "אבגדהזחטיכלמנסעפצקרשת";
  // קטגוריה; L = אותיות שמתאימות (אם הקטגוריה צרה). h = חג. ad = רק למבוגרים. kids = רק במשחק משפחתי
  const CATS = [
    { w: "חיות" }, { w: "אוכל" }, { w: "פירות וירקות", L: "אבגדזחטכלמנסעפקרשת" }, { w: "ארצות", L: "אבגדהטיכלמנספקרשת" },
    { w: "ערים ויישובים בישראל" }, { w: "שמות של אנשים" }, { w: "מקצועות", L: "אבגדהחטכלמנספצקרשת" }, { w: "דברים שיש בבית" },
    { w: "דברים שיש במטבח" }, { w: "כלי תחבורה", L: "אבגדהטמסקרת" }, { w: "דברים שיש בכיתה", L: "אבגדחטכלמנסעפקרשת" },
    { w: "בגדים ואביזרים", L: "בגחטכמנסעפצקרשת" }, { w: "חלקי גוף", L: "אבגזחטילמסעפצקרש" }, { w: "ממתקים וקינוחים", L: "אבגחטכלמסעפקרש" },
    { w: "דמויות מהתנ\"ך", L: "אבגדהיכלמנעפרשת" }, { w: "דברים שמוצאים בים", L: "אגדחכלמסספצקרש" }, { w: "צמחים ופרחים", L: "אבגדהחכלנסעפצקרשת" },
    { w: "משהו שעושים (פעלים)" }, { w: "משהו עגול", L: "אבגכלמנסעפצקש" }, { w: "משהו שמשמיע רעש", L: "אבגדהחטכלמנסעפצקרשת" },
    { w: "ספורט ומשחקים", L: "אבגדהחטכלמספקרשת" }, { w: "מזג אוויר וטבע", L: "אבגהחטכלמנסעפצקרשת" }, { w: "משהו רך", L: "אבגדחכלמסעפצקרש" },
    { w: "משהו ירוק", L: "אבגדזחטכלמנסעפצקרש" }, { w: "משהו שיש בגן חיות", L: "אבגדזחטכלנסעפצקרשת" }, { w: "דמויות מסיפורים ואגדות", ad: 1 },
    { w: "מילה עם שלוש אותיות" }, { w: "משהו שלוקחים לטיול" }, { w: "משהו שיש בבית כנסת", L: "אבגחטכמנסעפקרשת" },
    { w: "סיבה טובה לאחר", ad: 1 }, { w: "משהו שאסור לשכוח לפני טיסה", ad: 1 }, { w: "מילה שגורמת לחייך", ad: 1 }, { w: "משהו שעושים בחופש", ad: 1 },
    { w: "משהו שיש בתיק של אמא", ad: 1 }, { w: "סדרות וסרטים", ad: 1 }, { w: "זמרים ולהקות", ad: 1 }, { w: "מקומות בחו\"ל", ad: 1 },
    { w: "משהו שקונים באיקאה", ad: 1 }, { w: "תירוץ לא ללכת לחתונה", ad: 1 }, { w: "משהו שיש בכל משרד", ad: 1 }, { w: "מנה במסעדה", ad: 1 },
    { w: "משהו שעושים בחופשת לידה", ad: 1, L: "אבגדהחטכלמנסעפקרשת" }, { w: "משהו שמבקשים מהשכנים", ad: 1 },
    // חגים
    { w: "משהו שקשור לחנוכה", h: "hanukkah", L: "אבגדהחטכלמנספצקרשת" }, { w: "משהו שמאיר", h: "hanukkah", L: "אבגכלמנספשת" }, { w: "משהו שמטגנים", h: "hanukkah", L: "בחכלמספצקש" },
    { w: "משהו שנותנים במתנה", h: "hanukkah" }, { w: "משהו טעים בחנוכה", h: "hanukkah", L: "בגדחכלמסעפקרש" },
    { w: "תחפושת", h: "purim" }, { w: "משהו שיש במשלוח מנות", h: "purim", L: "אבגדחכלמסעפקרשת" }, { w: "משהו מצחיק", h: "purim", L: "אבגדהחטכלמנסעפצקרש" },
    { w: "משהו שקשור לפסח", h: "pesach", L: "אבגדהחיכלמנסעפצקרשת" }, { w: "משהו שיש על שולחן הסדר", h: "pesach", L: "אבגזחכמסעפקרש" }, { w: "משהו שמנקים לפני החג", h: "pesach" },
    { w: "משהו מתוק", h: "tishrei", L: "אבגדחטכלמנסעפקרש" }, { w: "משהו שתולים בסוכה", h: "tishrei", L: "אבגדחכלמנסעפקרשת" }, { w: "משהו שקשור לחגי תשרי", h: "tishrei", L: "אבגדהחיכלמנסעפצקרשת" },
    { w: "מאכל חלבי", h: "shavuot", L: "אבגחטכלמסעפקרש" }, { w: "משהו שגדל בשדה", h: "shavuot", L: "אבגדזחחכלמנסעפצקרשת" }
  ];

  PARTY.register({
    id: "pingpong", icon: "🏓", title: "פינג פונג מילים", short: "אות + קטגוריה, והכדור עף", min: 2,
    finalTitle: "אלופי הפינג פונג!",
    rules: [
      "בטלוויזיה מופיעים <b>אות וקטגוריה</b>, למשל: ס · חיות.",
      "הכדור עובר בין " + "הקבוצות (או בין השחקנים). מי שהכדור אצלו כותב בטלפון מילה מתאימה <b>לפני שהזמן נגמר</b>.",
      "מילה שכבר נאמרה לא נחשבת. <b>בכל חבטה הזמן מתקצר!</b>",
      "מי שלא הספיק מפסיד את הרצף, ו<b>מי שחבט לפניו מקבל נקודה</b>. מילה לא מתאימה? לוחצים \"פסילה\" בטלוויזיה."
    ],
    settings: [
      { k: "target", label: "משחקים עד", def: 5, opts: [[3, "3 נקודות"], [5, "5 נקודות"], [7, "7 נקודות"]] },
      { k: "start", label: "זמן בחבטה הראשונה", def: 15, opts: [[20, "20 שניות"], [15, "15 שניות"], [12, "12 שניות"]] }
    ],
    async run(c) {
      const { esc } = c;
      const sides = c.sides();
      const target = c.gs.target || 5, startMs = (c.gs.start || 15) * 1000, minMs = 5000;
      let cats = c.pick(CATS, 40, "pp-cats", { share: 0.35 });
      let serve = Math.floor(Math.random() * sides.length);
      const score = () => c.rankedSides();
      const won = () => score().some(s => s.score >= target);
      const sideBadge = (s, active, i) => '<div class="ppside ' + (active ? "on" : "") + '" style="' + (s.color ? "--tc:" + s.color : "") + '"><span class="av">' + esc(s.emoji) + '</span><span class="nm">' + esc(s.name) + "</span><b>" + (score().find(x => x.key === s.key) || {}).score + "</b>" + (active ? '<span class="ball">🏓</span>' : "") + "</div>";

      while (!won()) {
        // ----- רצף חדש: אות וקטגוריה -----
        let cat, letter;
        const roll = () => {
          if (!cats.length) cats = c.pick(CATS, 40, "pp-cats", { share: 0.35 });
          cat = cats.shift();
          const L = cat.L || LETTERS; letter = L[Math.floor(Math.random() * L.length)];
        };
        roll();
        for (;;) {
          c.tv(c.top() + '<div class="ppintro"><div class="ppcard"><div class="ppletter">' + letter + '</div><div class="ppcat">' + esc(cat.w) + "</div></div>" +
            '<div class="muted big">מתחיל/ה: ' + esc(sides[serve].emoji) + " " + esc(sides[serve].name) + "</div></div>" +
            '<div class="navrow"><button class="btn ghost" id="reroll">🔄 אות וקטגוריה אחרות</button><button class="btn big" id="next">🏓 הגשה!</button></div>', "ppscreen");
          c.show("*", { v: "wait", k: "ppintro" + letter + cat.w, emoji: "🏓", title: "האות: " + letter, big: cat.w, sub: "מתכוננים… חושבים על מילים!" });
          c.SFX.open();
          const r = await Promise.race([c.next("next").then(() => "go"), c.next("reroll").then(() => "re")]);
          if (r === "go") break;
          roll();
        }

        const used = [], seen = new Set();
        let turn = serve, ms = startMs, lastHit = null, missBy = null, veto = false;
        const core = w => { let n = c.norm(w); if (n[0] === "ה" && letter !== "ה" && n[1] === letter) n = n.slice(1); return n; };
        for (;;) {
          const s = sides[turn];
          const drawTv = () => {
            c.tv(c.top() + '<div class="ppboard"><div class="ppcard small"><div class="ppletter">' + letter + '</div><div class="ppcat">' + esc(cat.w) + "</div></div>" +
              '<div class="ppwords">' + (used.length ? used.map((u, i) => '<span class="ppw ' + (i === used.length - 1 ? "last" : "") + '" style="' + (u.side.color ? "--tc:" + u.side.color : "") + '">' + esc(u.w) + "</span>").join("") : '<span class="muted">עוד אין מילים…</span>') + "</div>" +
              (used.length ? '<button class="btn ghost veto" id="veto">✋ פסילה ל"' + esc(used[used.length - 1].w) + '"</button>' : "") + "</div>" +
              '<div class="pptable ' + (sides.length > 4 ? "many" : "") + '">' + sides.map((x, i) => sideBadge(x, i === turn, i)).join("") + "</div>" +
              c.timerRow("⏭ דילוג"), "ppscreen");
            const v = document.getElementById("veto");
            if (v) v.onclick = () => { veto = true; c.skip(); };
          };
          drawTv();
          const ans = await c.collect({
            who: s.members, any: true, ms, grace: 400, ticks: false,
            view: () => ({ v: "text", badge: "🏓 תורך!" + (c.teamMode ? " (" + s.name + ")" : ""), badgeC: s.color, prompt: "מילה ב־" + letter + " · " + cat.w, waitOk: true, max: 24,
              hint: used.length ? "כבר נאמר: " + used.slice(-6).map(u => u.w).join(", ") : "", btn: "🏓 חבטה!", sentEmoji: "🏓", sentTitle: "חבטה!" }),
            idle: () => ({ v: "wait", emoji: "👀", title: "הכדור אצל " + s.name, big: letter + " · " + cat.w, sub: used.length ? "אחרון: " + used[used.length - 1].w : "" }),
            check: (pid, val) => {
              const w = String(val || "").trim().slice(0, 24), n = core(w);
              if (!n) return { err: "צריך לכתוב מילה" };
              if (n[0] !== letter) return { err: "המילה צריכה להתחיל ב־" + letter };
              if (seen.has(n)) return { err: "\"" + w + "\" כבר נאמרה! עוד מילה, מהר!" };
              return { val: w };
            },
            onIn: () => {}
          });
          if (veto) { // פסילה: מי שחבט אחרון מפסיד
            veto = false;
            const bad = used.pop(); seen.delete(core(bad.w));
            missBy = bad.side; lastHit = used.length ? used[used.length - 1].side : null;
            break;
          }
          const pid = Object.keys(ans)[0];
          if (!pid) { missBy = s; break; }
          const w = ans[pid];
          used.push({ w, side: s, pid }); seen.add(core(w));
          c.SFX.pong(used.length % 2);
          lastHit = s;
          ms = Math.max(minMs, ms - 1000);
          turn = (turn + 1) % sides.length;
        }
        // ----- נקודה -----
        let scorer = null;
        if (lastHit && lastHit.key !== missBy.key) scorer = lastHit;
        if (scorer) c.addSide(scorer.key, 1);
        c.SFX.miss();
        setTimeout(() => scorer && c.SFX.good(), 700);
        const last = won();
        c.tv(c.top() + '<div class="ppintro"><div class="ppmiss">' + esc(missBy.emoji) + " " + esc(missBy.name) + " " + (c.teamMode ? "פספסו!" : "פספס/ה!") + "</div>" +
          (scorer ? '<div class="pppoint" style="' + (scorer.color ? "--tc:" + scorer.color : "") + '">נקודה ל' + esc(scorer.name) + "! 🎉</div>" : '<div class="muted big">בלי נקודה הפעם</div>') +
          '<div class="muted big">' + used.length + " חבטות ברצף" + (used.length ? ": " + used.map(u => esc(u.w)).join(" · ") : "") + "</div>" +
          '<div class="pptable">' + sides.map(x => sideBadge(x, false)).join("") + "</div></div>" +
          '<div class="navrow"><span class="muted">משחקים עד ' + target + ' נקודות</span><button class="btn big" id="next">' + (last ? "לתוצאות! 🏆" : "רצף הבא 🏓") + "</button></div>", "ppscreen");
        c.players.forEach(p => {
          const mine = c.sideOf(p.pid);
          c.show(p.pid, { v: "wait", k: "pppt" + used.length + Math.random(), emoji: scorer && scorer.key === mine ? "🎉" : missBy.key === mine ? "😅" : "🏓",
            title: scorer && scorer.key === mine ? "נקודה לכם!" : missBy.key === mine ? "אוי, פספוס!" : "נקודה ל" + (scorer ? scorer.name : "אף אחד") });
        });
        await c.next();
        serve = sides.indexOf(missBy);
      }
    }
  });
})();
