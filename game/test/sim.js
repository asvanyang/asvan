// 模擬一位積極但不看廣告的玩家：每秒點 4 下，抓得到人潮，每半秒買一次最划算的
module.exports = function (C, hook) {
  const T = new Date(2026, 11, 29, 12).getTime();
  let t = T, entered = T, seed = 1; const s = C.newState(t), at = {}, mins = [];
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mark = k => { if (!at[k]) at[k] = Math.round((t - T) / 1000); };
  while (t - T < 5 * 3600e3 && s.market < C.MARKETS.length - 1) {
    t += 250; C.tick(s, t); C.tap(s, C.best(s), t, rnd());
    if ((t - T) % 3000 === 0) C.rush(s, t);
    if ((t - T) % 500 === 0) {
      const opts = [];
      C.STALLS.forEach((_, i) => {
        if (i && !s.lv[i - 1]) return;
        const c = C.quote(s, i, 1).cost, a = C.inc(s, i);
        // 看到下一個翻倍等級為止的平均效益
        const to = C.nextStep(s.lv[i]), lv = s.lv[i];
        s.lv[i] = to; const gain = (C.inc(s, i) - a) / (to - lv); s.lv[i] = lv;
        opts.push({ c, r: gain / c, f: () => C.buy(s, i, 1) });
        if (lv && !s.staff[i]) opts.push({ c: C.hireCost(i), r: a / C.hireCost(i), f: () => C.hire(s, i) });
      });
      const o = opts.filter(o => o.c <= s.cash).sort((a, b) => b.r - a.r)[0]; if (o) o.f();
    }
    if (s.lv[0] > 1) mark('upgrade');
    s.lv.forEach((l, i) => { if (l && i && !s.market) mark(i === 1 ? 'second' : 'stall' + (i + 1)); });
    if (hook) hook(s, t - entered);
    if (C.canMove(s)) { mins.push(+((t - entered) / 60000).toFixed(1)); entered = t; C.move(s, t); }
  }
  return { at, mins };
};
