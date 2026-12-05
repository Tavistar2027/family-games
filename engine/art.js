// איורים מצוירים (SVG) למשחקים
(function () {
  const OUT = 'stroke="#3a2a1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const flame = (x, y, s) => {
    s = s || 1;
    return '<g class="fl" style="transform-origin:' + x + 'px ' + (y + 6 * s) + 'px">' +
      '<ellipse cx="' + x + '" cy="' + (y - 2 * s) + '" rx="' + 9 * s + '" ry="' + 11 * s + '" fill="#ffcf5a" opacity=".25"/>' +
      '<path d="M' + x + ' ' + (y - 12 * s) + ' C' + (x + 6 * s) + ' ' + (y - 4 * s) + ' ' + (x + 6 * s) + ' ' + (y + 4 * s) + ' ' + x + ' ' + (y + 5 * s) +
      ' C' + (x - 6 * s) + ' ' + (y + 4 * s) + ' ' + (x - 6 * s) + ' ' + (y - 4 * s) + ' ' + x + ' ' + (y - 12 * s) + 'Z" fill="#ffb02e" stroke="#c25e12" stroke-width="1.4"/>' +
      '<path d="M' + x + ' ' + (y - 5 * s) + ' C' + (x + 3 * s) + ' ' + (y - 1 * s) + ' ' + (x + 3 * s) + ' ' + (y + 3 * s) + ' ' + x + ' ' + (y + 3.5 * s) +
      ' C' + (x - 3 * s) + ' ' + (y + 3 * s) + ' ' + (x - 3 * s) + ' ' + (y - 1 * s) + ' ' + x + ' ' + (y - 5 * s) + 'Z" fill="#fff4c2"/></g>';
  };

  function menorah(lit, shamash) {
    if (lit == null) lit = 8;
    if (shamash == null) shamash = true;
    let s = '<svg viewBox="0 0 200 165" aria-hidden="true">';
    // בסיס ורגל
    s += '<path d="M70 158 Q100 140 130 158 Z" fill="#e9b44c" ' + OUT + '/>';
    s += '<rect x="95" y="78" width="10" height="70" rx="4" fill="#e9b44c" ' + OUT + '/>';
    // זרועות
    const xs = [28, 46, 64, 82, 118, 136, 154, 172];
    [28, 46, 64, 82].forEach(x => {
      s += '<path d="M' + x + ' 72 A' + (100 - x) + ' ' + (100 - x) * 0.85 + ' 0 0 0 ' + (200 - x) + ' 72" fill="none" stroke="#3a2a1a" stroke-width="9" stroke-linecap="round"/>';
      s += '<path d="M' + x + ' 72 A' + (100 - x) + ' ' + (100 - x) * 0.85 + ' 0 0 0 ' + (200 - x) + ' 72" fill="none" stroke="#e9b44c" stroke-width="5" stroke-linecap="round"/>';
    });
    // נרות: הנרות הימניים נדלקים ראשונים
    const cols = ["#7fb4ff", "#ffffff", "#ff9bb0", "#9be7c4", "#ffd36b", "#c6a8ff", "#ffffff", "#7fb4ff"];
    xs.forEach((x, i) => {
      const on = (7 - i) < lit;
      s += '<rect x="' + (x - 6) + '" y="68" width="12" height="7" rx="2" fill="#e9b44c" ' + OUT + '/>';
      if (on || lit >= 0) {
        s += '<rect x="' + (x - 4) + '" y="44" width="8" height="25" rx="2" fill="' + cols[i] + '" ' + OUT + '/>';
        s += '<line x1="' + x + '" y1="44" x2="' + x + '" y2="40" stroke="#3a2a1a" stroke-width="2"/>';
        if (on) s += flame(x, 34, 1);
      }
    });
    // שמש
    s += '<rect x="93" y="58" width="14" height="8" rx="2" fill="#e9b44c" ' + OUT + '/>';
    s += '<rect x="96" y="30" width="8" height="29" rx="2" fill="#fff" ' + OUT + '/>';
    s += '<line x1="100" y1="30" x2="100" y2="26" stroke="#3a2a1a" stroke-width="2"/>';
    if (shamash) s += flame(100, 20, 1.1);
    return s + "</svg>";
  }

  const dreidel = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<rect x="44" y="6" width="12" height="20" rx="5" fill="#ffd36b" ' + OUT + '/>' +
    '<path d="M22 26 H64 V62 L48 94 L22 62 Z" fill="#4a8cf0" ' + OUT + '/>' +
    '<path d="M64 26 L78 32 V64 L48 94 L64 62 Z" fill="#2f63c4" ' + OUT + '/>' +
    '<path d="M22 26 L36 20 H78 L64 26 Z" fill="#7fb0ff" ' + OUT + '/>' +
    '<text x="43" y="57" font-family="Secular One,Arial" font-size="30" text-anchor="middle" fill="#ffd36b" stroke="#3a2a1a" stroke-width="1">נ</text>' +
    '<path d="M28 34 Q30 30 34 30" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

  const donut = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<ellipse cx="50" cy="62" rx="40" ry="26" fill="#d98b3f" ' + OUT + '/>' +
    '<path d="M12 56 Q50 30 88 56 Q86 66 50 68 Q14 66 12 56 Z" fill="#fff6ea" ' + OUT + '/>' +
    '<circle cx="50" cy="44" r="9" fill="#e8364f" ' + OUT + '/>' +
    '<circle cx="47" cy="41" r="2.5" fill="#fff" opacity=".8"/>' +
    '<g fill="#fff">' + [[26, 52], [34, 47], [64, 47], [73, 53], [40, 58], [60, 58], [52, 61]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8"/>').join("") + "</g>" +
    '<path d="M24 76 Q50 86 76 76" stroke="#a8601f" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';

  const jug = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    flame(50, 14, 1) +
    '<path d="M68 48 Q86 46 82 62 Q79 72 68 70" fill="none" stroke="#3a2a1a" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M68 48 Q86 46 82 62 Q79 72 68 70" fill="none" stroke="#c9783e" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M40 30 H60 V40 Q76 48 76 66 Q76 92 50 92 Q24 92 24 66 Q24 48 40 40 Z" fill="#d8894a" ' + OUT + '/>' +
    '<rect x="36" y="25" width="28" height="8" rx="3" fill="#b8642c" ' + OUT + '/>' +
    '<path d="M30 62 Q50 70 70 62" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M32 70 Q50 77 68 70" stroke="#a8541f" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<path d="M34 50 Q36 46 40 45" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></svg>';

  const notes = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<path d="M38 70 V24 L78 16 V62" fill="none" stroke="#3a2a1a" stroke-width="7" stroke-linejoin="round"/>' +
    '<path d="M38 24 L78 16" stroke="#3a2a1a" stroke-width="12"/>' +
    '<path d="M38 70 V24 L78 16 V62" fill="none" stroke="#ffd36b" stroke-width="3" stroke-linejoin="round"/>' +
    '<ellipse cx="30" cy="72" rx="11" ry="8" fill="#ffd36b" ' + OUT + ' transform="rotate(-20 30 72)"/>' +
    '<ellipse cx="70" cy="64" rx="11" ry="8" fill="#ffd36b" ' + OUT + ' transform="rotate(-20 70 64)"/>' +
    '<path d="M14 36 l4 -4 M12 44 h6 M86 30 l6 -3" stroke="#ffd36b" stroke-width="3" stroke-linecap="round"/></svg>';

  const bulb = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<g stroke="#ffd36b" stroke-width="4" stroke-linecap="round"><path d="M50 4 v8 M18 18 l6 6 M82 18 l-6 6 M8 48 h8 M84 48 h8"/></g>' +
    '<path d="M50 18 C30 18 22 34 26 48 C29 58 38 62 38 72 H62 C62 62 71 58 74 48 C78 34 70 18 50 18 Z" fill="#fff0a8" ' + OUT + '/>' +
    '<rect x="38" y="72" width="24" height="8" rx="2" fill="#b9c2d8" ' + OUT + '/>' +
    '<rect x="40" y="80" width="20" height="7" rx="2" fill="#97a1ba" ' + OUT + '/>' +
    '<path d="M44 90 h12" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M44 60 L50 46 L56 60" fill="none" stroke="#e39a1d" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M36 34 Q38 28 44 27" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';

  const coin = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<circle cx="54" cy="54" r="36" fill="#c98a1e" ' + OUT + '/>' +
    '<circle cx="48" cy="48" r="36" fill="#f6c24a" ' + OUT + '/>' +
    '<circle cx="48" cy="48" r="27" fill="none" stroke="#d99a22" stroke-width="3"/>' +
    '<g stroke="#b07514" stroke-width="3" stroke-linecap="round" fill="none"><path d="M48 36 V62 M38 62 H58"/>' +
    '<path d="M34 40 Q34 54 48 54 Q62 54 62 40"/><path d="M40 40 Q40 48 48 48 Q56 48 56 40"/></g>' +
    '<path d="M28 32 Q30 26 36 24" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

  const cake = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    flame(34, 20, .8) + flame(50, 16, .8) + flame(66, 20, .8) +
    '<rect x="31" y="26" width="6" height="18" rx="2" fill="#7fb4ff" ' + OUT + '/><rect x="47" y="22" width="6" height="22" rx="2" fill="#fff" ' + OUT + '/><rect x="63" y="26" width="6" height="18" rx="2" fill="#9be7c4" ' + OUT + '/>' +
    '<rect x="16" y="44" width="68" height="44" rx="8" fill="#ff9cc6" ' + OUT + '/>' +
    '<path d="M16 54 Q24 64 32 54 Q40 64 50 54 Q58 64 66 54 Q74 64 84 54" fill="#fff" ' + OUT + '/>' +
    '<g fill="#e8364f"><circle cx="30" cy="74" r="3"/><circle cx="50" cy="76" r="3"/><circle cx="70" cy="74" r="3"/></g>' +
    '<rect x="10" y="86" width="80" height="6" rx="3" fill="#ffd36b" ' + OUT + '/></svg>';

  const balloon = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<path d="M50 72 Q44 82 52 88 Q58 94 50 99" stroke="#3a2a1a" stroke-width="2" fill="none"/>' +
    '<ellipse cx="50" cy="40" rx="28" ry="33" fill="#ff7ab6" ' + OUT + '/>' +
    '<path d="M45 73 L50 68 L55 73 Z" fill="#ff7ab6" ' + OUT + '/>' +
    '<path d="M34 26 Q38 16 48 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

  const gift = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<path d="M50 30 Q34 8 28 20 Q24 30 50 30 Q76 30 72 20 Q66 8 50 30 Z" fill="#ffd36b" ' + OUT + '/>' +
    '<rect x="16" y="30" width="68" height="18" rx="3" fill="#8f6cf0" ' + OUT + '/>' +
    '<rect x="22" y="48" width="56" height="42" rx="3" fill="#a689ff" ' + OUT + '/>' +
    '<rect x="44" y="30" width="12" height="60" fill="#ffd36b" ' + OUT + '/></svg>';

  const BY_CAT = { "סיפור החג": jug, "מנהגים": null, "אוכל": donut, "שירים": notes, "סביבון": dreidel, "ידעתם?": bulb };
  function forCategory(c, theme) {
    if (theme === "birthday") return [cake, balloon, gift][Math.abs(hash(c || "")) % 3];
    if (c in BY_CAT) return BY_CAT[c] || menorah(4, true);
    return coin;
  }
  function hash(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; }

  window.ART = { menorah, dreidel, donut, jug, notes, bulb, coin, cake, balloon, gift, forCategory };
})();
