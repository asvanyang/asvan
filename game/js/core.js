/* 夜市遊戲規則：純計算，不碰畫面。數值都在最上面，方便調整節奏。 */
(function (root) {
  'use strict';
  // cost：開攤價；inc：1 級時每份收入（有員工時每秒賣一份）
  const STALLS = [
    { id: 'boba', name: '珍珠奶茶', cost: 4, inc: 1 },
    { id: 'chicken', name: '炸雞排', cost: 100, inc: 6 },
    { id: 'ball', name: '地瓜球', cost: 1400, inc: 30 },
    { id: 'oyster', name: '蚵仔煎', cost: 19600, inc: 150 },
    { id: 'sausage', name: '烤香腸', cost: 274400, inc: 750 },
    { id: 'tofu', name: '臭豆腐', cost: 3841600, inc: 3750 },
    { id: 'ice', name: '芒果冰', cost: 53782400, inc: 18750 },
    { id: 'steak', name: '鐵板牛排', cost: 752953600, inc: 93750 },
  ];
  // goal：在這個夜市要賺到多少才能搬走；最後一站沒有 goal
  const MARKETS = [
    { name: '巷口夜市', goal: 4e8 },
    { name: '廟前夜市', goal: 1.1e10 },
    { name: '河岸夜市', goal: 2e11 },
    { name: '車站夜市', goal: 4e12 },
    { name: '港邊夜市', goal: 5.5e13 },
    { name: '不夜城大夜市', goal: null },
  ];
  const GROWTH = 1.13, MOVE_MULT = 3, HIRE_COST = 6;
  const OFFLINE_MAX = 8 * 3600, AWAY_MIN = 60;
  const RUSH_MULT = 5, RUSH_MS = 10000, RUSH_EVERY = 45000;
  const AD_MULT = 2, AD_MS = 180000, AD_MAX_MS = 600000, CASH_CD = 120000;
  const MISSIONS = [
    { id: 'serve', name: '親手招呼客人', need: 200, unit: '次' },
    { id: 'upgrade', name: '升級攤位', need: 60, unit: '級' },
    { id: 'rush', name: '抓住人潮爆發', need: 4, unit: '次' },
  ];

  const day = now => { const d = new Date(now); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const newDaily = now => ({ day: day(now), serve: 0, upgrade: 0, rush: 0, done: [] });
  function newState(now) {
    return {
      v: 1, cash: 0, run: 0, total: 0, market: 0,
      lv: STALLS.map((_, i) => (i ? 0 : 1)), staff: STALLS.map(() => false),
      last: now, pending: 0, combo: 0, comboAt: 0,
      rushUntil: 0, rushNext: now + 20000, adUntil: 0, cashAt: 0,
      daily: newDaily(now), sound: true,
    };
  }

  const num = (x, d) => (typeof x === 'number' && isFinite(x) && x >= 0 ? x : d);
  // 讀檔：任何欄位壞掉都退回預設值，並結算離線收入
  function load(json, now) {
    const s = newState(now);
    let o;
    try { o = JSON.parse(json); } catch (e) { return s; }
    if (!o || typeof o !== 'object' || o.v !== 1) return s;
    for (const k of ['cash', 'run', 'total', 'pending']) s[k] = num(o[k], 0);
    s.market = Math.min(MARKETS.length - 1, Math.floor(num(o.market, 0)));
    if (Array.isArray(o.lv)) s.lv = STALLS.map((_, i) => Math.max(i ? 0 : 1, Math.floor(num(o.lv[i], 0))));
    if (Array.isArray(o.staff)) s.staff = STALLS.map((_, i) => o.staff[i] === true && s.lv[i] > 0);
    // 時間調回過去時，倒數也不能比正常上限更久
    s.adUntil = Math.min(num(o.adUntil, 0), now + AD_MAX_MS);
    s.cashAt = Math.min(num(o.cashAt, 0), now + CASH_CD);
    s.sound = o.sound !== false;
    const d = o.daily;
    if (d && d.day === day(now)) {
      for (const m of MISSIONS) s.daily[m.id] = num(d[m.id], 0);
      if (Array.isArray(d.done)) s.daily.done = MISSIONS.map(m => m.id).filter(id => d.done.includes(id));
    }
    s.last = num(o.last, now);
    away(s, now);
    return s;
  }

  const steps = lv => (lv >= 50 ? 2 + Math.floor(lv / 50) : lv >= 25 ? 2 : lv >= 10 ? 1 : 0);
  const nextStep = lv => (lv < 10 ? 10 : lv < 25 ? 25 : (Math.floor(lv / 50) + 1) * 50);
  const prevStep = lv => (lv < 10 ? 0 : lv < 25 ? 10 : lv < 50 ? 25 : Math.floor(lv / 50) * 50);
  const marketMult = s => Math.pow(MOVE_MULT, s.market);
  const inc = (s, i) => STALLS[i].inc * s.lv[i] * Math.pow(2, steps(s.lv[i])) * marketMult(s);
  const baseSec = s => STALLS.reduce((a, _, i) => a + (s.staff[i] ? inc(s, i) : 0), 0);
  const boost = (s, now) => (now < s.rushUntil ? RUSH_MULT : 1) * (now < s.adUntil ? AD_MULT : 1);
  const perSec = (s, now) => baseSec(s) * boost(s, now);
  const best = s => { let b = 0; s.lv.forEach((l, i) => { if (l && inc(s, i) > inc(s, b)) b = i; }); return b; };

  function earn(s, x) { s.cash += x; s.run += x; s.total += x; }
  function away(s, now) {
    const sec = Math.max(0, Math.min(OFFLINE_MAX, (now - s.last) / 1000));
    s.last = now;
    if (sec >= AWAY_MIN) s.pending += baseSec(s) * sec; else earn(s, baseSec(s) * sec);
    s.rushUntil = 0; s.rushNext = now + 20000;
  }
  function tick(s, now) {
    const sec = (now - s.last) / 1000;
    if (sec < 0 || sec >= AWAY_MIN) away(s, now);   // 手機鎖定、分頁休眠或時間被調整
    else { earn(s, perSec(s, now) * sec); s.last = now; }
    if (s.daily.day !== day(now)) s.daily = newDaily(now);
  }
  function tap(s, i, now, rnd) {
    if (!s.lv[i]) return null;
    s.combo = now - s.comboAt < 1200 ? Math.min(50, s.combo + 1) : 1;
    s.comboAt = now;
    const crit = rnd < 0.08;
    const amount = inc(s, i) * (1 + s.combo * 0.02) * (crit ? 5 : 1) * boost(s, now);
    earn(s, amount);
    s.daily.serve++;
    return { amount, crit, combo: s.combo };
  }

  // 開攤（0→1 級）用開攤價，之後每級乘 GROWTH
  const costAt = (i, lv) => STALLS[i].cost * Math.pow(GROWTH, Math.max(0, lv - (i ? 0 : 1)));
  function quote(s, i, n) {
    if (!s.lv[i]) n = 1;
    let cost = 0, k = 0;
    const max = n === 'max' ? 500 : n;
    while (k < max) {
      const c = Math.ceil(costAt(i, s.lv[i] + k));
      if (n === 'max' && k && cost + c > s.cash) break;
      cost += c; k++;
    }
    return { n: k, cost };
  }
  function buy(s, i, n) {
    if (i && !s.lv[i - 1]) return false;
    const q = quote(s, i, n);
    if (q.cost > s.cash) return false;
    const before = steps(s.lv[i]), opened = !s.lv[i];
    s.cash -= q.cost; s.lv[i] += q.n; s.daily.upgrade += q.n;
    return { n: q.n, opened, milestone: steps(s.lv[i]) > before };
  }
  const hireCost = i => (i ? STALLS[i].cost * HIRE_COST : 40);
  function hire(s, i) {
    if (!s.lv[i] || s.staff[i] || s.cash < hireCost(i)) return false;
    s.cash -= hireCost(i); s.staff[i] = true; return true;
  }
  const canMove = s => MARKETS[s.market].goal !== null && s.run >= MARKETS[s.market].goal;
  function move(s, now) {
    if (!canMove(s)) return false;
    const f = newState(now);
    s.market++;
    for (const k of ['cash', 'run', 'lv', 'staff', 'combo', 'rushUntil', 'rushNext']) s[k] = f[k];
    s.pending = 0;
    return true;
  }

  const rushReady = (s, now) => now >= s.rushNext && now >= s.rushUntil;
  function rush(s, now) {
    if (!rushReady(s, now)) return false;
    s.rushUntil = now + RUSH_MS; s.rushNext = now + RUSH_EVERY; s.daily.rush++; return true;
  }
  // 一筆現金：5 分鐘的收入；剛開局沒有員工時，用最好攤位估算
  const lump = s => Math.max(baseSec(s), inc(s, best(s))) * 300;
  const adBoost = (s, now) => { s.adUntil = Math.min(now + AD_MAX_MS, Math.max(now, s.adUntil) + AD_MS); };
  const cashReady = (s, now) => now >= s.cashAt;
  function adCash(s, now) { if (!cashReady(s, now)) return 0; const x = lump(s); earn(s, x); s.cashAt = now + CASH_CD; return x; }
  function claimOffline(s, dbl) { const x = s.pending * (dbl ? 2 : 1); s.pending = 0; earn(s, x); return x; }
  const missionReady = (s, m) => s.daily[m.id] >= m.need && !s.daily.done.includes(m.id);
  function claimMission(s, id) {
    const m = MISSIONS.find(x => x.id === id);
    if (!m || !missionReady(s, m)) return 0;
    const x = lump(s); s.daily.done.push(id); earn(s, x); return x;
  }

  const UNITS = ['', '萬', '億', '兆', '京', '垓', '秭', '穰'];
  function fmt(n) {
    n = Math.floor(n);
    if (n < 10000) return n.toLocaleString('en-US');
    let u = 0;
    while (n >= 10000 && u < UNITS.length - 1) { n /= 10000; u++; }
    const d = n >= 1000 ? 0 : n >= 100 ? 1 : 2;
    const p = Math.pow(10, d);
    return (Math.floor(n * p) / p).toLocaleString('en-US', { maximumFractionDigits: d }) + UNITS[u];
  }

  const api = {
    STALLS, MARKETS, MISSIONS, MOVE_MULT, RUSH_MULT, RUSH_MS, OFFLINE_MAX, newState, load, tick, tap, quote, buy, hire, hireCost,
    canMove, move, rush, rushReady, adBoost, adCash, cashReady, lump, claimOffline, missionReady, claimMission,
    perSec, baseSec, inc, best, nextStep, prevStep, marketMult, fmt,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
