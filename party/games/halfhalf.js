// 🧩 חצי-חצי
(function () {
  const THINGS = [
    "פיל", "ג'ירפה", "תמנון", "רובוט", "תרנגול", "חתול", "דג", "צב", "ארנב", "דינוזאור", "פרפר", "ברווז", "כריש", "צפרדע", "נמר",
    "פינגווין", "קיפוד", "סוס", "עכביש", "ינשוף", "עץ", "ענן", "מכונית", "גמל", "לוויתן", "דבורה", "קנגורו", "תנין", "קוף", "אריה",
    { w: "מלך", ad: 1 }, { w: "שף", ad: 1 }, { w: "אסטרונאוט", ad: 1 }, { w: "מכונת קפה", ad: 1 },
    { w: "ספה", ad: 1 }, { w: "דיג'יי", ad: 1 }, { w: "מכונת כביסה", ad: 1 }, { w: "יוגי", ad: 1 }, { w: "מלצר", ad: 1 },
    { w: "סביבון", h: "hanukkah" }, { w: "סופגנייה", h: "hanukkah" }, { w: "חנוכייה", h: "hanukkah" }, { w: "מכבי", h: "hanukkah" }, { w: "לביבה", h: "hanukkah" }, { w: "פך שמן", h: "hanukkah" },
    { w: "ליצן", h: "purim" }, { w: "רעשן", h: "purim" }, { w: "אוזן המן", h: "purim" }, { w: "מלכה", h: "purim" },
    { w: "מצה", h: "pesach" }, { w: "צפרדע", h: "pesach" }, { w: "כוס יין", h: "pesach" }, { w: "ארבה", h: "pesach" },
    { w: "רימון", h: "tishrei" }, { w: "תפוח בדבש", h: "tishrei" }, { w: "שופר", h: "tishrei" }, { w: "אתרוג", h: "tishrei" },
    { w: "פרה", h: "shavuot" }, { w: "עוגת גבינה", h: "shavuot" }, { w: "שיבולת", h: "shavuot" }
  ];
  const PARTS2 = [{ part: "top", t: "הראש", of: "ראש של" }, { part: "bottom", t: "הגוף והרגליים", of: "גוף ורגליים של" }];
  const PARTS3 = [{ part: "top", t: "הראש", of: "ראש של" }, { part: "middle", t: "הגוף", of: "גוף של" }, { part: "bottom", t: "הרגליים", of: "רגליים של" }];

  PARTY.register({
    id: "halfhalf", icon: "🧩", title: "חצי-חצי", short: "כל אחד מצייר חצי מיצור משוגע", min: 1,
    finalTitle: "היצורים הכי מצחיקים!",
    rules: [
      "מתחלקים לזוגות בהגרלה. כל אחד מקבל בסוד <b>חצי</b> מיצור: אחד מצייר <b>ראש של פיל</b>, והשני <b>גוף ורגליים של סביבון</b>.",
      "לא רואים מה השני מצייר! כדי שהחלקים יתחברו, מחברים את הצוואר <b>לשתי הנקודות</b> שבקצה הדף.",
      "בטלוויזיה מתגלים היצורים המשולבים 😂",
      "כולם מצביעים על היצור האהוב עליהם (לא על שלהם). כל קול = <b>100 נקודות</b> לכל המציירים שלו."
    ],
    settings: [
      { k: "rounds", label: "כמה סבבים", def: 1, opts: [[1, "סבב אחד"], [2, "שני סבבים"]] },
      { k: "time", label: "זמן לציור", def: 60, opts: [[45, "45 שניות"], [60, "דקה"], [90, "דקה וחצי"]] }
    ],
    async run(c) {
      const { esc } = c;
      for (let rd = 0; rd < (c.gs.rounds || 1); rd++) {
        const ps = c.shuffle(c.players.map(p => p.pid));
        const groups = [];
        for (let i = 0; i < ps.length; i += 2) groups.push(ps.slice(i, i + 2));
        if (groups.length > 1 && groups[groups.length - 1].length === 1) groups[groups.length - 2].push(groups.pop()[0]);
        const things = c.pick(THINGS, ps.length + 2, "halfhalf", { share: 0.4 }).map(x => x.w);
        const job = {};
        let ti = 0;
        groups.forEach((g, gi) => {
          const parts = g.length === 3 ? PARTS3 : g.length === 2 ? PARTS2 : [{ part: null, t: "את כל היצור", of: "" }];
          g.forEach((pid, k) => job[pid] = Object.assign({ g: gi, thing: things[ti++ % things.length] }, parts[k]));
        });
        const creatureName = g => g.map(pid => job[pid].thing).join("־");
        c.tv(c.top() + '<div class="olintro"><div class="olicon">🧩</div><h2>מציירים חצאים!</h2><p class="muted big">אל תציצו לשכן 🙈 · מחברים את הצוואר לשתי הנקודות</p>' +
          '<div class="hhpairs">' + groups.map(g => '<div class="hhpair">' + g.map(pid => '<span class="pchip" data-p="' + esc(pid) + '"><span class="av">' + esc(c.av(pid)) + '</span><span class="nm">' + esc(c.name(pid)) + "</span></span>").join('<span class="plus">+</span>') + "</div>").join("") + "</div></div>" +
          c.timerRow(), "olscreen");
        c.SFX.open();
        const art = await c.collect({
          ms: (c.gs.time || 60) * 1000, grace: 2500, ticks: false,
          view: pid => {
            const j = job[pid];
            return { v: "draw", mode: "free", aspect: j.part ? 0.62 : 1.2, part: j.part, badge: "🧩 את/ה מצייר/ת את " + j.t, prompt: j.of ? j.of + " " + j.thing : j.thing,
              hint: j.part === "top" ? "הצוואר יורד לשתי הנקודות למטה" : j.part === "bottom" ? "הגוף מתחיל משתי הנקודות למעלה" : j.part === "middle" ? "מחברים מלמעלה ומלמטה דרך הנקודות" : "",
              sentTitle: "החלק שלך נשלח!", sentEmoji: "🧩" };
          },
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('[data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        const creature = (g, cls) => '<div class="hhc ' + (cls || "") + '">' + g.map(pid => '<div class="hhpart">' + (art[pid] && art[pid].s ? PARTY.drawingSVG(art[pid]) : '<div class="hhempty">🙈</div>') + "</div>").join("") + "</div>";
        // ----- חשיפה אחד אחד -----
        for (let i = 0; i < groups.length; i++) {
          const g = groups[i];
          c.tv(c.top("יצור " + (i + 1) + " מתוך " + groups.length) + '<div class="hhreveal">' + creature(g, "reveal") +
            '<div class="hhinfo"><div class="hhname">' + esc(creatureName(g)) + '</div><div class="hhby">' + g.map(pid => esc(c.av(pid)) + " " + esc(c.name(pid))).join(" + ") + "</div></div></div>" +
            '<div class="navrow"><span></span><button class="btn big" id="next">' + (i === groups.length - 1 ? "להצבעה! 🗳️" : "היצור הבא ⏭") + "</button></div>", "olscreen");
          c.SFX.drum(); setTimeout(c.SFX.good, 2400);
          c.show("*", { v: "wait", k: "hhr" + rd + i, emoji: "😂", title: "מסתכלים על הטלוויזיה", big: creatureName(g) });
          await c.next();
        }
        // ----- הצבעה -----
        if (groups.length > 1) {
          c.tv(c.top() + "<h2 class=\"center\">איזה יצור הכי אהבתם?</h2>" +
            '<div class="hhgallery n' + Math.min(groups.length, 6) + '">' + groups.map((g, i) => '<div class="hhcell"><span class="hhnum">' + (i + 1) + "</span>" + creature(g) + '<div class="hhname s">' + esc(creatureName(g)) + "</div></div>").join("") + "</div>" + c.timerRow(), "olscreen hhvote");
          const votes = await c.collect({
            ms: 25000, ticks: false,
            view: pid => ({ v: "choice", prompt: "מי היצור הכי מוצלח?", opts: groups.map((g, i) => ({ n: i + 1, t: creatureName(g), off: g.includes(pid) ? "שלך" : "" })) })
          });
          const cnt = groups.map(() => 0);
          Object.values(votes).forEach(i => { if (cnt[i] != null) cnt[i]++; });
          groups.forEach((g, i) => g.forEach(pid => c.add(pid, cnt[i] * 100)));
          const best = Math.max(...cnt);
          c.tv(c.top() + "<h2 class=\"center\">התוצאות!</h2>" +
            '<div class="hhgallery n' + Math.min(groups.length, 6) + '">' + groups.map((g, i) => '<div class="hhcell ' + (cnt[i] === best && best ? "best" : "") + '"><span class="hhnum">' + (cnt[i] === best && best ? "👑" : i + 1) + "</span>" + creature(g) + '<div class="hhname s">' + esc(creatureName(g)) + " · <b>" + cnt[i] + " קולות</b></div></div>").join("") + "</div>" +
            '<div class="navrow"><span></span><button class="btn big" id="next">מי מוביל?</button></div>', "olscreen hhvote");
          c.SFX.reveal(); setTimeout(c.SFX.fanfare, 700);
          c.players.forEach(p => { const gi = groups.findIndex(g => g.includes(p.pid)); c.show(p.pid, { v: "wait", k: "hhv" + rd, emoji: cnt[gi] === best && best ? "👑" : "🧩", title: cnt[gi] + " קולות ליצור שלכם", sub: "+" + cnt[gi] * 100 + " נקודות" }); });
          await c.next();
        }
        await c.scoreboard(null, rd === (c.gs.rounds || 1) - 1);
      }
    }
  });
})();
