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
    id: "pingpong", icon: "🏓", title: "פינג פונג", short: "זה הזמן לבחון את אוצר המילים שלכם", min: 1,
    finalTitle: "אלופי הפינג פונג!",
    rules: [
      "כולם רואים בטלפון <b>אות וקטגוריה</b>, למשל: ס · חיות. ספירה לאחור 3, 2, 1… ומתחילים!",
      "כל קבוצה (או שחקן) בתורה כותבת מילה מתאימה <b>לפני שהטיימר נגמר</b>. המילה מופיעה על המסך ו<b>שווה 100 נקודות</b>.",
      "מילה שכבר נאמרה לא נחשבת. לא הספקתם? <b>התור עובר אוטומטית</b> לקבוצה הבאה.",
      "<b>הסיבוב נגמר כשאף צד כבר לא מוצא מילה</b>, ואז מקבלים אות וקטגוריה חדשות. מילה לא מתאימה? לוחצים \"פסילה\" בטלוויזיה."
    ],
    settings: [
      { k: "rounds", label: "כמה סיבובים", def: 4, opts: [[3, "3 אותיות"], [4, "4 אותיות"], [6, "6 אותיות"]] },
      { k: "start", label: "זמן לכל תור", def: 15, opts: [[10, "10 שניות"], [15, "15 שניות"], [20, "20 שניות"]] }
    ],
    async run(c) {
      const { esc } = c;
      const sides = c.sides();
      const rounds = c.gs.rounds || 4, turnMs = (c.gs.start || 15) * 1000;
      let cats = c.pick(CATS, 40, "pp-cats", { share: 0.35 });
      let serve = Math.floor(Math.random() * sides.length);
      const score = () => c.rankedSides();
      const sideBadge = (s, active) => '<div class="ppside ' + (active ? "on" : "") + '" style="' + (s.color ? "--tc:" + s.color : "") + '"><span class="av">' + esc(s.emoji) + '</span><span class="nm">' + esc(s.name) + "</span><b>" + (score().find(x => x.key === s.key) || {}).score + "</b>" + (active ? '<span class="ball">🏓</span>' : "") + "</div>";
      const card = (letter, cat, small) => '<div class="ppcard' + (small ? " small" : "") + '"><div class="ppletter">' + letter + '</div><div class="ppcat">' + esc(cat.w) + "</div></div>";

      for (let rd = 0; rd < rounds; rd++) {
        // ----- אות וקטגוריה לכולם -----
        let cat, letter;
        const roll = () => {
          if (!cats.length) cats = c.pick(CATS, 40, "pp-cats", { share: 0.35 });
          cat = cats.shift();
          const L = cat.L || LETTERS; letter = L[Math.floor(Math.random() * L.length)];
        };
        roll();
        for (;;) {
          c.tv(c.top("סיבוב " + (rd + 1) + " מתוך " + rounds) + '<div class="ppintro">' + card(letter, cat) +
            '<div class="muted big">מתחיל/ה: ' + esc(sides[serve].emoji) + " " + esc(sides[serve].name) + "</div></div>" +
            '<div class="navrow"><button class="btn ghost" id="reroll">🔄 אות וקטגוריה אחרות</button><button class="btn big" id="next">▶ מתחילים!</button></div>', "ppscreen");
          c.show("*", { v: "wait", k: "ppintro" + rd + letter + cat.w, emoji: "🏓", title: "האות: " + letter, big: cat.w, sub: "חושבים על מילים… עוד רגע מתחילים!" });
          c.SFX.open();
          const r = await Promise.race([c.next("next").then(() => "go"), c.next("reroll").then(() => "re")]);
          if (r === "go") break;
          roll();
        }
        // ----- ספירה לאחור -----
        for (const n of [3, 2, 1]) {
          c.tv(c.top("סיבוב " + (rd + 1) + " מתוך " + rounds) + '<div class="ppintro">' + card(letter, cat, true) + '<div class="ppcount">' + n + "</div></div>", "ppscreen");
          c.show("*", { v: "wait", k: "ppcd" + rd + n, emoji: "", title: letter + " · " + cat.w, big: String(n) });
          c.SFX.tock();
          await c.sleep(1000);
        }

        const used = [], seen = new Set();
        let turn = serve, misses = 0, veto = false;
        const core = w => { let n = c.norm(w); if (n[0] === "ה" && letter !== "ה" && n[1] === letter) n = n.slice(1); return n; };
        let lastMiss = null;
        while (misses < sides.length) {
          const s = sides[turn];
          c.tv(c.top("סיבוב " + (rd + 1) + " מתוך " + rounds) + '<div class="ppboard">' + card(letter, cat, true) +
            (lastMiss ? '<div class="pppass">⏰ ' + esc(lastMiss) + " לא הספיקו · התור עבר</div>" : "") +
            '<div class="ppwords">' + (used.length ? used.map((u, i) => '<span class="ppw ' + (i === used.length - 1 ? "last" : "") + '" style="' + (u.side.color ? "--tc:" + u.side.color : "") + '">' + esc(u.w) + "</span>").join("") : '<span class="muted">עוד אין מילים…</span>') + "</div>" +
            (used.length ? '<button class="btn ghost veto" id="veto">✋ פסילה ל"' + esc(used[used.length - 1].w) + '"</button>' : "") + "</div>" +
            '<div class="pptable ' + (sides.length > 4 ? "many" : "") + '">' + sides.map((x, i) => sideBadge(x, i === turn)).join("") + "</div>" +
            c.timerRow("⏭ דילוג"), "ppscreen");
          const v = document.getElementById("veto");
          if (v) v.onclick = () => { // פסילה: המילה האחרונה יורדת והנקודה שלה מתבטלת, התור ממשיך
            const bad = used.pop(); if (!bad) return;
            seen.delete(core(bad.w)); c.addSide(bad.side.key, -100); c.SFX.bad();
            v.remove(); const last = document.querySelector(".ppw.last"); if (last) last.remove();
          };
          const ans = await c.collect({
            who: s.members, any: true, ms: turnMs, grace: 400, ticks: false,
            view: () => ({ v: "text", badge: "🏓 תורך!" + (c.teamMode ? " (" + s.name + ")" : ""), badgeC: s.color, prompt: "מילה ב־" + letter + " · " + cat.w, waitOk: true, max: 24,
              hint: used.length ? "כבר נאמר: " + used.slice(-6).map(u => u.w).join(", ") : "", btn: "🏓 שליחה!", sentEmoji: "🏓", sentTitle: "יש!" }),
            idle: () => ({ v: "wait", emoji: "⏳", title: "התור של " + s.name, big: letter + " · " + cat.w, sub: used.length ? "מילה אחרונה: " + used[used.length - 1].w : "" }),
            check: (pid, val) => {
              const w = String(val || "").trim().slice(0, 24), n = core(w);
              if (!n) return { err: "צריך לכתוב מילה" };
              if (n[0] !== letter) return { err: "המילה צריכה להתחיל ב־" + letter };
              if (seen.has(n)) return { err: "\"" + w + "\" כבר נאמרה! עוד מילה, מהר!" };
              return { val: w };
            },
            onIn: () => {}
          });
          const pid = Object.keys(ans)[0];
          if (pid) {
            const w = ans[pid];
            used.push({ w, side: s, pid }); seen.add(core(w));
            c.addSide(s.key, 100);
            c.SFX.pong(used.length % 2);
            misses = 0; lastMiss = null;
          } else {
            misses++; lastMiss = s.name;
            c.SFX.miss();
          }
          turn = (turn + 1) % sides.length;
        }
        // ----- סוף הסיבוב -----
        const last = rd === rounds - 1;
        const byS = sides.map(x => ({ x, n: used.filter(u => u.side.key === x.key).length }));
        c.tv(c.top("סיבוב " + (rd + 1) + " מתוך " + rounds) + '<div class="ppintro"><div class="ppmiss">אף אחד כבר לא מוצא מילה!</div>' +
          '<div class="muted big">' + used.length + " מילים ב־" + letter + (used.length ? ": " + used.map(u => esc(u.w)).join(" · ") : "") + "</div>" +
          '<div class="pptable">' + byS.map(o => sideBadge(o.x, false).replace("</b>", "</b><small>+" + o.n * 100 + "</small>")).join("") + "</div></div>" +
          '<div class="navrow"><span></span><button class="btn big" id="next">' + (last ? "לתוצאות! 🏆" : "אות חדשה 🏓") + "</button></div>", "ppscreen");
        c.SFX.good();
        c.players.forEach(p => {
          const mine = byS.find(o => o.x.key === c.sideOf(p.pid));
          c.show(p.pid, { v: "wait", k: "ppend" + rd, emoji: "🏓", title: "הסיבוב נגמר!", sub: mine ? mine.n + " מילים " + (c.teamMode ? "לקבוצה שלכם" : "שלך") + " בסיבוב הזה" : "" });
        });
        await c.next();
        serve = (serve + 1) % sides.length;
      }
    }
  });
})();
