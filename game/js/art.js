/* 原創插圖：全部用 SVG 畫，沒有外部素材。光源在左上。 */
(function (root) {
  'use strict';
  const svg = b => '<svg viewBox="0 0 100 100" aria-hidden="true">' + b + '</svg>';
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const p = (d, f, o) => `<path d="${d}" fill="${f}" ${o || ''}/>`;
  const l = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const plate = e(50, 80, 42, 11, '#cfe3e2') + e(50, 77, 42, 11, '#fff') + e(50, 77, 32, 7, '#e6f1f0');
  const food = {
    boba: l('M58 30 L66 5', '#e0302f', 7) + p('M24 28H76L69 90Q68 94 64 94H36Q32 94 31 90Z', '#d9a06b') + p('M58 28H76L69 90Q68 94 64 94H54Z', '#bf8350')
      + p('M24 28H76L75 40H25Z', '#f7e3c8') + [[38, 84], [49, 86], [60, 84], [43, 75], [55, 75], [65, 74], [36, 72], [49, 65]].map(a => c(a[0], a[1], 5, '#3a1a14') + c(a[0] - 1.5, a[1] - 1.5, 1.4, '#a8705a')).join('')
      + p('M20 22H80Q83 22 83 26V29Q83 32 80 32H20Q17 32 17 29V26Q17 22 20 22Z', '#fff') + l('M33 44L36 66', '#fff6', 5),
    chicken: p('M28 50H78L70 96H36Z', '#fff') + p('M60 50H78L70 96H58Z', '#dfe9e8') + p('M34 62H75L73 74H36Z', '#e0302f')
      + p('M18 44Q10 24 30 18Q42 4 58 12Q80 8 84 28Q94 44 78 56Q62 66 46 58Q26 62 18 44Z', '#c46a1c') + p('M20 40Q14 24 32 20Q43 8 57 15Q76 12 80 28Q86 42 74 50Q60 58 46 51Q28 54 20 40Z', '#eb9a35')
      + [[34, 30], [48, 22], [62, 27], [70, 38], [54, 40], [40, 42], [28, 38]].map(a => c(a[0], a[1], 3, '#ffc867')).join(''),
    ball: p('M20 48H80L72 94H28Z', '#1e8c86') + p('M56 48H80L72 94H56Z', '#156f6b') + [[30, 44, '#f4a12e'], [50, 46, '#9a5bb0'], [70, 44, '#f4a12e'], [38, 28, '#9a5bb0'], [60, 27, '#f4a12e'], [49, 13, '#f4a12e']].map(a => c(a[0], a[1], 12, a[2]) + p(`M${a[0] - 8} ${a[1] + 9}A12 12 0 0 0 ${a[0] + 11} ${a[1] - 5}Q${a[0] + 6} ${a[1] + 7} ${a[0] - 8} ${a[1] + 9}Z`, '#0002') + c(a[0] - 4, a[1] - 5, 3, '#fff9')).join(''),
    oyster: plate + p('M12 66Q8 48 28 46Q40 34 56 42Q78 36 88 56Q92 72 68 76Q44 84 24 76Q14 74 12 66Z', '#f3c23c') + p('M22 64Q22 54 36 54Q52 46 62 54Q78 52 78 62Q70 72 50 71Q30 74 22 64Z', '#fff3cf')
      + [[34, 60], [50, 64], [65, 59]].map(a => e(a[0], a[1], 8, 5, '#6f8587') + e(a[0] - 2, a[1] - 1, 4, 2, '#c3d0cf')).join('') + l('M20 56Q34 68 46 54T72 66T84 56', '#e2452f', 6) + l('M40 45L46 38M60 44L58 36', '#3f9d3c', 5),
    sausage: l('M14 90L86 14', '#d9b27a', 5) + p('M22 70Q18 60 28 52L60 24Q72 16 80 26Q86 36 76 46L46 76Q32 86 22 70Z', '#8f2318') + p('M24 66Q22 60 31 53L61 27Q70 21 76 28Q80 36 72 43L43 70Q31 78 24 66Z', '#d1492f') + l('M36 54L46 64M47 45L57 55M58 36L68 46', '#7c1c12', 4) + l('M32 56L58 33', '#ff9a76', 4) + p('M64 74Q72 62 84 70Q92 82 80 90Q66 92 64 74Z', '#fff') + p('M69 77Q75 70 82 75Q85 82 79 86Q70 87 69 77Z', '#efe0c4'),
    tofu: plate + [[14, 46], [40, 48], [30, 26]].map(a => p(`M${a[0]} ${a[1]}h26l8 -7h-26z`, '#ffd98a') + p(`M${a[0]} ${a[1]}h26v24h-26z`, '#dd9a37') + p(`M${a[0] + 26} ${a[1]}l8 -7v24l-8 7z`, '#a9661d') + c(a[0] + 8, a[1] + 9, 2.4, '#b06f22') + c(a[0] + 18, a[1] + 15, 2.4, '#b06f22')).join('') + p('M70 72Q70 54 80 58Q92 56 90 72Q82 80 70 72Z', '#f4f0d0') + l('M75 68L82 60M80 71L87 63', '#e2682f', 3),
    ice: p('M18 58H82Q80 84 58 86V92H42V86Q20 84 18 58Z', '#4fb0c6') + p('M56 58H82Q80 84 58 86V92H54Z', '#3891a8') + p('M18 58Q18 38 34 32Q42 12 54 18Q66 18 68 32Q84 38 82 58Z', '#fff') + p('M60 24Q68 24 68 32Q84 38 82 58H66Q74 40 60 24Z', '#d9eef2') + p('M30 42Q42 14 54 20Q66 22 68 40Q66 48 60 42Q56 54 50 44Q44 54 40 44Q34 50 30 42Z', '#ffab1f') + [[28, 54], [44, 57], [60, 55], [73, 54]].map(a => `<rect x="${a[0] - 6}" y="${a[1] - 7}" width="13" height="12" rx="3" fill="#ffc53d"/>`).join('') + c(54, 15, 7, '#e0302f'),
    steak: e(50, 74, 46, 16, '#7a4a24') + e(50, 68, 42, 15, '#2b2b30') + e(50, 65, 38, 12, '#45454d') + p('M18 60Q18 42 38 42Q58 36 66 50Q72 66 50 70Q24 74 18 60Z', '#5f2517') + p('M20 56Q20 42 38 42Q58 36 64 49Q68 62 48 64Q26 68 20 56Z', '#96432a') + l('M30 48L36 60M42 45L48 59M54 44L58 55', '#4b1a10', 4) + e(72, 60, 14, 8, '#fff') + c(72, 57, 6, '#ffb61f') + c(70, 55, 2, '#fff9') + l('M34 30Q28 22 34 14M52 28Q46 20 52 10M70 32Q64 24 70 16', '#fff9', 4),
  };
  Object.keys(food).forEach(k => { food[k] = svg(food[k]); });

  // 客人與老闆
  function person(skin, shirt, hair, kind) {
    const h = kind === 'cap' ? p('M27 30Q28 8 50 8Q72 8 73 30Z', hair) + p('M60 24H86Q86 32 76 32H60Z', hair)
      : kind === 'bun' ? c(50, 7, 10, hair) + p('M25 38Q22 10 50 10Q78 10 75 38Q66 24 50 24Q34 24 25 38Z', hair)
      : kind === 'long' ? p('M22 62Q18 8 50 8Q82 8 78 62L68 60L70 30H30L32 60Z', hair)
      : p('M25 36Q20 8 50 8Q80 8 75 36Q68 22 56 26Q40 28 25 36Z', hair);
    return `<svg viewBox="0 0 100 150" aria-hidden="true">${p('M30 124H46V146H28ZM54 124H70L72 146H54Z', '#25363a')}${p('M20 132V92Q20 66 50 66Q80 66 80 92V132Z', shirt)}${p('M58 67Q80 70 80 92V132H64Q70 92 58 67Z', '#0002')}${kind === 'long' ? h : ''}${c(50, 40, 25, skin)}${kind === 'long' ? p('M25 36Q22 10 50 10Q78 10 75 36Q60 30 52 20Q44 32 25 36Z', hair) : h}${c(41, 43, 3, '#2b1216')}${c(60, 43, 3, '#2b1216')}${e(34, 51, 5, 3, '#f0705b88')}${e(67, 51, 5, 3, '#f0705b88')}${l('M45 52Q50 58 56 52', '#2b1216', 3)}</svg>`;
  }
  const people = [person('#f6c9a0', '#ffd23f', '#3a1d18', 'short'), person('#e9b184', '#2aa198', '#22191a', 'bun'), person('#f9d6b4', '#f26b4e', '#6b3420', 'long'), person('#d99a6c', '#f4f4ee', '#1e6f8c', 'cap'), person('#f6c9a0', '#4f86c6', '#22191a', 'long'), person('#e9b184', '#ef8fa6', '#2b2024', 'short')];

  // 背景：廟宇、樓房與燈籠
  const lantern = (x, y, r) => l(`M${x} ${y - r - 14}V${y}`, '#7d1420', 2) + e(x, y, r * 1.15, r, '#e0302f') + p(`M${x} ${y - r}A${r * 1.15} ${r} 0 0 1 ${x} ${y + r}Q${x + r * .9} ${y} ${x} ${y - r}Z`, '#a81a26') + e(x - r * .4, y - r * .25, r * .28, r * .4, '#ff8a5c') + `<rect x="${x - r * .5}" y="${y - r - 2}" width="${r}" height="4" fill="#ffd23f"/><rect x="${x - r * .5}" y="${y + r - 2}" width="${r}" height="4" fill="#ffd23f"/>` + l(`M${x} ${y + r + 2}v9`, '#ffd23f', 3);
  function backdrop() {
    const win = (x, y, n, m) => Array.from({ length: n * m }, (_, i) => `<rect x="${x + (i % n) * 22}" y="${y + Math.floor(i / n) * 28}" width="12" height="16" rx="1" fill="${(i * 7 + x) % 3 ? '#ffd98a' : '#0f5a5c'}"/>`).join('');
    return `<svg class="back" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07383f"/><stop offset="1" stop-color="#2a9088"/></linearGradient></defs>
      <rect width="800" height="420" fill="url(#sky)"/>${c(590, 74, 34, '#fff1c2')}${c(604, 66, 28, '#0f4a50')}
      ${p('M0 420V190H90V150H170V230H250V420ZM560 420V200H640V160H730V220H800V420Z', '#17716f')}${win(14, 210, 3, 4)}${win(104, 172, 3, 5)}${win(656, 180, 3, 5)}${win(742, 238, 3, 3)}
      ${p('M250 236Q270 232 282 208Q400 224 518 208Q530 232 550 236Q400 262 250 236Z', '#c9402f')}${p('M282 208Q300 170 330 190Q400 200 470 190Q500 170 518 208Q400 224 282 208Z', '#e8693c')}${p('M286 240H514V420H286Z', '#7d2a26')}${[310, 370, 420, 480].map(x => `<rect x="${x}" y="246" width="12" height="174" fill="#c9402f"/>`).join('')}
      ${p('M0 350H800V420H0Z', '#0b3f45')}${p('M0 350H800V358H0Z', '#1b6d6d')}
      ${l('M-10 40Q200 120 400 60T810 50', '#07282d', 3)}${lantern(70, 88, 20)}${lantern(170, 110, 24)}${lantern(280, 104, 20)}${lantern(520, 72, 20)}${lantern(640, 86, 24)}${lantern(740, 76, 20)}</svg>`;
  }
  // 前景攤車，招牌文字與食物由遊戲填入
  function cart() {
    const stripes = Array.from({ length: 8 }, (_, i) => p(`M${40 + i * 40} 84H${80 + i * 40}V112A20 20 0 0 1 ${40 + i * 40} 112Z`, i % 2 ? '#fff' : '#e0302f')).join('');
    return `<svg viewBox="0 0 400 300" aria-hidden="true">${e(200, 288, 190, 10, '#0006')}<rect x="56" y="84" width="10" height="130" fill="#8a5a2c"/><rect x="334" y="84" width="10" height="130" fill="#6d4420"/>
      ${p('M66 100H334V206H66Z', '#fff0b8')}${p('M66 100H334V130Q200 150 66 130Z', '#0001')}<svg x="152" y="114" width="96" height="144" id="keeper"></svg>
      ${p('M40 200H360V222H40Z', '#ffd23f')}${p('M48 222H352V276H48Z', '#1e8c86')}${p('M260 222H352V276H270Z', '#156f6b')}${p('M40 216H360V222H40Z', '#d99a12')}
      ${[92, 308].map(x => c(x, 276, 20, '#1d2b2e') + c(x, 276, 9, '#b9c9c8')).join('')}${stripes}${p('M40 84H360V92H40Z', '#0002')}
      <rect x="84" y="18" width="232" height="62" rx="8" fill="#7d1420"/><rect x="88" y="20" width="224" height="55" rx="6" fill="#ffd23f"/><text id="sign" x="200" y="60" text-anchor="middle" font-size="36" font-weight="900" fill="#b3131f"></text>
      <text id="cart-market" x="200" y="257" text-anchor="middle" font-size="22" font-weight="800" fill="#fff"></text></svg>`;
  }
  root.Art = { food, people, backdrop, cart };
})(window);
