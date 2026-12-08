// 🎭 מילון ההמצאות
// כל מילה כאן אמיתית. d = הפירוש האמיתי, s = מקור קצר שמופיע אחרי החשיפה.
(function () {
  const WORDS = [
    { w: "אִצְטְרֻבָּל", d: "הפרי של עץ האורן, עם קשקשים מעץ", s: "עברית של ימינו" },
    { w: "כַּרְכֹּב", d: "מדף שבלט מסביב למזבח במשכן", s: "שמות כז, ה" },
    { w: "שַׁפְרִיר", d: "אוהל או חופה מפוארת של מלך", s: "ירמיהו מג, י" },
    { w: "אַגְמוֹן", d: "צמח מים עם גבעול ארוך שגדל ליד אגמים", s: "ישעיהו נח, ה" },
    { w: "חַלָּמִישׁ", d: "אבן קשה מאוד", s: "דברים ח, טו" },
    { w: "מַלְמָד", d: "מקל מחודד שמזרזים בו פרות ושוורים", s: "שופטים ג, לא" },
    { w: "שַׁבְּלוּל", d: "חילזון", s: "תהילים נח, ט" },
    { w: "כִּידוֹן", d: "חנית קצרה שזורקים", s: "שמואל א יז, ו" },
    { w: "צַפַּחַת", d: "כד קטן למים", s: "שמואל א כו, יא" },
    { w: "חַרְטֹם", d: "מכשף או קוסם, כמו חרטומי מצרים", s: "שמות ז, יא" },
    { w: "קִיקָיוֹן", d: "צמח שגדל מעל יונה הנביא ונתן לו צל", s: "יונה ד, ו" },
    { w: "שַׂרְעַפִּים", d: "מחשבות", s: "תהילים צד, יט" },
    { w: "סַנְסִנִּים", d: "ענפים של עץ תמר", s: "שיר השירים ז, ט" },
    { w: "חַרְגּוֹל", d: "חרק קופץ ממשפחת הארבה", s: "ויקרא יא, כב" },
    { w: "אִסְקֻפָּה", d: "מפתן הדלת, הקורה שבתחתית הפתח", s: "עברית של חז\"ל" },
    { w: "אַבְנֵט", d: "חגורה שהכהנים חגרו", s: "שמות כח, ד" },
    { w: "פַּרְגּוֹד", d: "וילון שמפריד בין שני חלקים של חדר", s: "עברית של חז\"ל" },
    { w: "קַבְקַב", d: "נעל עשויה מעץ", s: "עברית של חז\"ל" },
    { w: "שַׁרְבִיט", d: "המקל של המלך", s: "אסתר ה, ב" },
    { w: "מַזְמֵרָה", d: "מספריים גדולים לגיזום ענפים", s: "ישעיהו ב, ד" },
    { w: "מַרְזֵב", d: "צינור שמוריד את מי הגשם מהגג", s: "עברית של חז\"ל" },
    { w: "גְּרוֹגֶרֶת", d: "תאנה מיובשת", s: "עברית של חז\"ל" },
    { w: "מַחְתָּה", d: "כלי שמחזיקים בו גחלים בוערות", s: "שמות כז, ג" },
    { w: "מְצִלְתַּיִם", d: "שתי צלחות מתכת שמכים זו בזו ומשמיעות צלצול", s: "דברי הימים א טו, יט" },
    { w: "עוּגָב", d: "כלי נגינה עתיק שמוזכר כבר בספר בראשית", s: "בראשית ד, כא" },
    { w: "חַשְׁמַל", d: "בתנ\"ך: מראה מבהיק ונוצץ בחזון של יחזקאל", s: "יחזקאל א, ד" },
    { w: "גַּלְעֵד", d: "ערימת אבנים שהקימו לזכר ברית", s: "בראשית לא, מז" },
    { w: "קַרְדֹּם", d: "גרזן", s: "שופטים ט, מח" },
    { w: "תַּרְוָד", d: "כף גדולה", s: "עברית של חז\"ל" },
    { w: "עֲשָׁשִׁית", d: "מנורת שמן או נפט עם זכוכית מסביב ללהבה", s: "עברית של ימינו", h: "hanukkah" },
    { w: "מִקְשָׁה", d: "עשוי מגוש אחד של זהב שמכים בו בפטיש, כמו המנורה שבמשכן", s: "שמות כה, לא", h: "hanukkah" },
    { w: "נְבִזְבָּה", d: "מתנה (בארמית)", s: "דניאל ב, ו", h: "hanukkah" },
    { w: "נֶבְרַשְׁתָּא", d: "מנורה (בארמית)", s: "דניאל ה, ה", h: "hanukkah" },
    { w: "עֻלְשִׁין", d: "ירק עלים מר, אחד הירקות שאפשר לאכול בהם מרור", s: "משנה פסחים ב, ו", h: "pesach" },
    { w: "כּוֹתָח הַבַּבְלִי", d: "מטבל מבבל שהיו בו פירורי לחם, ולכן הוא חמץ", s: "משנה פסחים ג, א", h: "pesach", ad: 1 },
    { w: "פְּרוֹזְבּוּל", d: "שטר שתיקן הלל הזקן כדי שאפשר יהיה לגבות הלוואות גם אחרי שנת השמיטה", s: "משנה שביעית י, ג", ad: 1, h: "tishrei" },
    { w: "כַּרְמְלִית", d: "בהלכות שבת: מקום שאינו רשות היחיד ואינו רשות הרבים, כמו שדה או ים", s: "תלמוד, מסכת שבת", ad: 1 },
    { w: "שַׁעַטְנֵז", d: "בגד שיש בו צמר ופשתן יחד, שאסור ללבוש", s: "דברים כב, יא", ad: 1 },
    { w: "אַשְׁמֹרֶת", d: "חלק מהלילה (הלילה מתחלק לשלוש או ארבע משמרות)", s: "מסכת ברכות דף ג", ad: 1 }
  ];

  PARTY.register({
    id: "dictionary", icon: "🎭", title: "מילון ההמצאות", short: "ממציאים פירוש ומבלבלים את כולם", min: 1,
    finalTitle: "אלופי הבלוף!",
    rules: [
      "בטלוויזיה מופיעה <b>מילה עברית אמיתית</b> שכמעט אף אחד לא מכיר, למשל: <b>שַׁפְרִיר</b>.",
      "כל אחד <b>ממציא</b> לה פירוש שנשמע אמיתי, וכותב בטלפון.",
      "כל הפירושים מופיעים יחד עם הפירוש האמיתי. כל אחד מצביע: <b>מה באמת הפירוש?</b>",
      "צדקת? <b>200 נקודות</b>. מישהו האמין לפירוש שלך? <b>100 נקודות על כל אחד</b> שנפל בפח 😉"
    ],
    settings: [
      { k: "rounds", label: "כמה מילים", def: 4, opts: [[3, "3"], [4, "4"], [6, "6"]] },
      { k: "time", label: "זמן להמציא", def: 60, opts: [[45, "45 שניות"], [60, "דקה"], [90, "דקה וחצי"]] }
    ],
    async run(c) {
      const { esc } = c;
      const words = c.pick(WORDS, c.gs.rounds || 4, "dictionary", { share: 0.3 });
      for (let r = 0; r < words.length; r++) {
        const W = words[r];
        c.tv(c.top("מילה " + (r + 1) + " מתוך " + words.length) + '<div class="tgprompt"><div class="tgmode" style="--mc:#e9659a">🎭 מה הפירוש?</div><div class="tgword dict">' + esc(W.w) + "</div>" +
          '<div class="muted big">המציאו פירוש שנשמע אמיתי!</div></div>' +
          '<div class="tgwho" id="tgwho">' + c.players.map(p => '<span class="pchip" data-p="' + esc(p.pid) + '"><span class="av">' + esc(p.av) + '</span><span class="nm">' + esc(p.name) + "</span></span>").join("") + "</div>" + c.timerRow(), "tgscreen");
        c.SFX.open();
        const fakes = await c.collect({
          ms: (c.gs.time || 60) * 1000, ticks: false,
          view: () => ({ v: "text", badge: "🎭 ממציאים פירוש", prompt: W.w, hint: "כתבו פירוש קצר שנשמע כמו במילון", max: 80, rows: 3, ph: "למשל: כלי שבו…" }),
          onIn: pid => { c.SFX.answerIn(); const el = document.querySelector('#tgwho [data-p="' + pid + '"]'); if (el) el.classList.add("done"); }
        });
        // ----- כל הפירושים יחד -----
        const realN = c.norm(W.d), knew = [];
        const opts = [{ t: W.d, real: true, by: [] }];
        Object.entries(fakes).forEach(([pid, t]) => {
          const n = c.norm(t);
          if (n === realN) { knew.push(pid); return; }
          const same = opts.find(o => c.norm(o.t) === n);
          if (same) same.by.push(pid); else opts.push({ t: String(t).trim(), by: [pid] });
        });
        const list = c.shuffle(opts);
        c.tv(c.top("מילה " + (r + 1) + " מתוך " + words.length) + '<div class="dhead"><span class="tgword dict small">' + esc(W.w) + '</span><span class="muted">מה הפירוש האמיתי?</span></div>' +
          '<div class="dlist">' + list.map((o, i) => '<div class="dopt" style="animation-delay:' + i * .1 + 's"><span class="dn">' + (i + 1) + "</span><span>" + esc(o.t) + "</span></div>").join("") + "</div>" + c.timerRow(), "tgscreen dscreen");
        c.SFX.reveal();
        const votes = await c.collect({
          ms: 35000, ticks: false,
          view: pid => ({ v: "choice", prompt: W.w, hint: "מה הפירוש האמיתי?", opts: list.map((o, i) => ({ n: i + 1, t: o.t, off: o.by.includes(pid) ? "שלך" : "" })) })
        });
        // ----- ניקוד -----
        const gain = {};
        const give = (pid, n) => { c.add(pid, n); gain[pid] = (gain[pid] || 0) + n; };
        knew.forEach(pid => give(pid, 200));
        const fooled = list.map(() => []);
        Object.entries(votes).forEach(([pid, i]) => {
          const o = list[i]; if (!o) return;
          fooled[i].push(pid);
          if (o.real) give(pid, 200); else o.by.forEach(a => { if (a !== pid) give(a, 100); });
        });
        // חשיפה: קודם הבלופים, בסוף האמת
        const shown = [];
        const ordered = list.map((o, i) => ({ o, i })).sort((a, b) => (a.o.real ? 1 : 0) - (b.o.real ? 1 : 0));
        const drawReveal = () => c.tv(c.top("מילה " + (r + 1) + " מתוך " + words.length) + '<div class="dhead"><span class="tgword dict small">' + esc(W.w) + "</span></div>" +
          '<div class="dlist">' + list.map((o, i) => {
            const open = shown.includes(i);
            return '<div class="dopt ' + (open ? (o.real ? "real" : "fake") : "") + '"><span class="dn">' + (i + 1) + "</span><span>" + esc(o.t) +
              (open ? '<small class="dby">' + (o.real ? "✅ הפירוש האמיתי · " + esc(W.s) : "🎭 המציא/ה: " + o.by.map(p => esc(c.av(p)) + " " + esc(c.name(p))).join(", ")) + "</small>" : "") + "</span>" +
              (open ? '<span class="dvotes">' + fooled[i].map(p => '<span title="' + esc(c.name(p)) + '">' + esc(c.av(p)) + "</span>").join("") + "</span>" : "") + "</div>";
          }).join("") + "</div>" +
          (knew.length && shown.length === list.length ? '<div class="marks"><b>ידעו את הפירוש בעצמם: </b>' + knew.map(p => '<span class="mark ok">' + esc(c.av(p)) + " " + esc(c.name(p)) + " +200</span>").join("") + "</div>" : "") +
          '<div class="navrow"><span></span><button class="btn big" id="next">' + (shown.length < list.length ? "לחשוף ✨" : "מי מוביל?") + "</button></div>", "tgscreen dscreen");
        c.show("*", { v: "wait", k: "dr" + r, emoji: "👀", title: "חושפים בטלוויזיה…" });
        for (const { o, i } of ordered) {
          drawReveal();
          await c.next();
          shown.push(i);
          if (o.real) { c.SFX.fanfare(); } else if (fooled[i].length) c.SFX.good(); else c.SFX.pop();
        }
        drawReveal();
        c.players.forEach(p => c.show(p.pid, { v: "wait", k: "dp" + r, emoji: gain[p.pid] ? "🎉" : "🎭", title: gain[p.pid] ? "+" + gain[p.pid] + " נקודות" : "לא הפעם", big: W.w, sub: W.d }));
        await c.next();
        await c.scoreboard(null, r === words.length - 1);
      }
    }
  });
})();
