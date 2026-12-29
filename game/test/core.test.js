const test = require('node:test'), assert = require('node:assert');
const C = require('../js/core.js');
const T = new Date(2026, 11, 29, 12).getTime(), H = 3600e3;
const rich = () => { const s = C.newState(T); s.cash = 1e6; s.staff[0] = true; return s; };

test('里程碑讓收入翻倍', () => {
  const s = C.newState(T); s.lv[0] = 9; const a = C.inc(s, 0) / 9; s.lv[0] = 10;
  assert.equal(C.inc(s, 0) / 10, a * 2);
});
test('買不起、跳著開攤都不會成功也不扣錢', () => {
  const s = C.newState(T); s.cash = 1; assert.equal(C.buy(s, 0, 1), false); assert.equal(s.cash, 1);
  s.cash = 1e9; assert.equal(C.buy(s, 2, 1), false); assert.equal(s.cash, 1e9);
});
test('買最大不會花超過現金', () => {
  const s = rich(); const r = C.buy(s, 0, 'max'); assert.ok(r.n > 10); assert.ok(s.cash >= 0);
});
test('離線收入最多 8 小時', () => {
  const s = C.load(JSON.stringify(rich()), T + 100 * H);
  assert.equal(s.pending, C.baseSec(s) * 8 * 3600); assert.equal(s.cash, 1e6);
});
test('時間往回調沒有收入，之後照常計算', () => {
  const s = C.load(JSON.stringify(rich()), T - 5 * H);
  assert.equal(s.pending, 0); assert.equal(s.cash, 1e6);
  C.tick(s, T - 5 * H + 1000); assert.equal(s.cash, 1e6 + 1);
});
test('未領取的離線收入會保留，領取後歸零', () => {
  let s = C.load(JSON.stringify(rich()), T + H); const p = s.pending;
  s = C.load(JSON.stringify(s), T + H + 1000); assert.equal(s.pending, p);
  assert.equal(C.claimOffline(s, true), p * 2); assert.equal(s.pending, 0);
});
test('分頁休眠很久後以離線收入結算', () => {
  const s = rich(); C.tick(s, T + H); assert.equal(s.pending, 3600); assert.equal(s.cash, 1e6);
});
test('存檔損毀時仍得到可玩的狀態', () => {
  for (const j of [null, '', '{', 'null', '[]', '{"v":1,"lv":"x","cash":null,"market":99,"daily":7}', '{"v":1,"lv":[-3,null],"cash":-5}']) {
    const s = C.load(j, T); C.tick(s, T + 1000); C.tap(s, 0, T + 1000, 1);
    assert.ok(s.cash > 0 && isFinite(s.cash)); assert.ok(C.MARKETS[s.market]);
  }
});
test('每日任務：只能領一次，隔天重置', () => {
  const s = rich(); s.daily.serve = 200;
  assert.ok(C.claimMission(s, 'serve') > 0); assert.equal(C.claimMission(s, 'serve'), 0);
  C.tick(s, T + 24 * H); assert.equal(s.daily.serve, 0);
});
test('人潮爆發 5 倍；立即拿錢有冷卻', () => {
  const s = rich(); assert.equal(C.rush(s, T), false); assert.ok(C.rush(s, T + 20000));
  assert.equal(C.perSec(s, T + 20001), C.baseSec(s) * 5);
  assert.ok(C.adCash(s, T) > 0); assert.equal(C.adCash(s, T + 1), 0);
});
test('數字格式', () => {
  assert.equal(C.fmt(9999), '9,999'); assert.equal(C.fmt(12345), '1.23萬'); assert.equal(C.fmt(1e8), '1億'); assert.equal(C.fmt(99999999), '9,999萬');
});

test('節奏：5 秒升級、1 分鐘第二攤、6–12 分鐘換夜市', () => {
  const { at, mins } = require('./sim.js')(C);
  console.log(at, '各夜市分鐘', mins);
  assert.ok(at.upgrade <= 5); assert.ok(at.second <= 60);
  assert.ok(mins[0] >= 6 && mins[0] <= 12, '第一次換夜市 ' + mins[0]);
  assert.equal(mins.length, C.MARKETS.length - 1);
});
