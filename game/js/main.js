/* 畫面、操作、音效與存檔。規則在 core.js。 */
{
  const KEY = 'yeshi_save_v1';
  const $ = id => document.getElementById(id);
  const money = n => '$' + Core.fmt(n);
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* 瀏覽器不允許存檔時仍可玩 */ } },
  };
  const S = Core.load(store.get(), Date.now());
  const save = () => store.set(JSON.stringify(S));
  let amount = 1, shown = -1, turn = 0;

  // 只在內容改變時更新，避免打斷點擊
  const text = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  const width = (el, r) => { el.style.width = Math.min(100, r * 100).toFixed(1) + '%'; };

  /* 音效 */
  let ac = null;
  function beep(notes, type) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.07;
        o.type = type || 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.14);
      });
    } catch (e) { /* 沒有聲音也能玩 */ }
  }
  function paintSound() {
    $('sound').setAttribute('aria-label', S.sound ? '關閉音效' : '開啟音效');
    $('sound').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/>' + (S.sound ? '<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>') + '</svg>';
  }

  let toastTimer;
  function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200); }
  // 視窗：btns 的第一個是主要按鈕；按 Esc 等同最後一個
  function box(title, body, btns) {
    const d = $('box');
    $('box-title').textContent = title; $('box-text').textContent = body; $('box-btns').textContent = '';
    let act = btns[btns.length - 1][1];
    btns.forEach(([label, fn], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = i ? 'plain' : 'buy'; b.textContent = label;
      b.onclick = () => { act = fn; d.close(); };
      $('box-btns').append(b);
    });
    d.addEventListener('close', () => act && act(), { once: true });
    d.showModal();
  }
  async function watch(reward) {
    save();
    const ok = await Ads.showRewarded().catch(() => false);
    if (ok) { reward(); beep([523, 659, 784, 1047]); } else toast('廣告沒有看完，這次沒有獎勵');
    save(); paint();
    return ok;
  }

  /* 場景 */
  $('stage').insertAdjacentHTML('afterbegin', Art.backdrop());
  $('cart').innerHTML = Art.cart();
  $('keeper').innerHTML = Art.people[3];
  $('queue').innerHTML = Art.people.filter((_, i) => i !== 3).map(p => '<span>' + p + '</span>').join('');
  const queue = [...$('queue').children];
  function line() {
    // 最前面的客人買完就走到隊伍最後
    queue.forEach((el, i) => { const k = (i - turn % queue.length + queue.length) % queue.length; el.style.left = 23 - k * 11 + '%'; el.style.zIndex = 9 - k; });
  }
  line();
  function float(amountGot, crit, x, y) {
    const f = $('floats'), b = document.createElement('b');
    if (f.childElementCount > 14) f.firstChild.remove();
    b.textContent = (crit ? '爆擊 ' : '') + '+' + money(amountGot); if (crit) b.className = 'crit';
    b.style.left = Math.max(60, Math.min(f.clientWidth - 60, x)) + 'px'; b.style.top = y + 'px';
    b.onanimationend = () => b.remove(); f.append(b);
  }
  function serve(i, ev) {
    const r = Core.tap(S, i, Date.now(), Math.random());
    if (!r) return;
    const q = $('scene').getBoundingClientRect(), inScene = ev && ev.clientY && ev.clientY < q.bottom && ev.clientY > q.top && ev.clientX < q.right;
    float(r.amount, r.crit, inScene ? ev.clientX - q.left : q.width * (0.45 + Math.random() * 0.25), inScene ? ev.clientY - q.top - 20 : q.height * 0.45);
    for (const id of ['cart', 'dish']) { const el = $(id); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
    if (r.combo % 3 === 0 || r.crit) { turn++; line(); }
    beep(r.crit ? [784, 1047] : [440 + r.combo * 6]);
    paint();
  }
  $('serve').onclick = ev => serve(Core.best(S), ev);
  $('rush').onclick = () => { if (Core.rush(S, Date.now())) { beep([523, 659, 784], 'square'); toast('人潮爆發！10 秒內收入 5 倍，快點攤位'); paint(); $('serve').focus({ preventScroll: true }); } };
  $('sound').onclick = () => { S.sound = !S.sound; paintSound(); save(); beep([660]); };

  /* 列表：建立一次，之後只改文字 */
  const rows = {};
  const row = (list, id, pic, tapName) => {
    const li = document.createElement('li'); li.className = 'row';
    li.innerHTML = (tapName ? `<button type="button" class="pic" aria-label="${tapName}">${pic}</button>` : `<span class="pic">${pic}</span>`) + '<div class="info"><b></b><small></small><div class="bar"><i></i></div></div><button type="button" class="buy"><span></span><small></small></button>';
    $(list).append(li);
    const r = { li, pic: li.children[0], name: li.querySelector('.info b'), sub: li.querySelector('.info small'), bar: li.querySelector('.bar i'), buy: li.querySelector('.buy'), a: li.querySelector('.buy span'), b: li.querySelector('.buy small') };
    return (rows[id] = r);
  };
  Core.STALLS.forEach((t, i) => {
    const r = row('stall-list', 's' + i, Art.food[t.id], '賣一份' + t.name);
    r.name.innerHTML = t.name + '<span></span>'; r.lv = r.name.lastChild;
    r.pic.onclick = ev => serve(i, ev);
    r.buy.onclick = () => {
      const x = Core.buy(S, i, amount); if (!x) return;
      if (x.opened) { toast(t.name + '開攤了！'); beep([392, 523, 659, 784]); }
      else if (x.milestone) { toast(t.name + '升到 ' + S.lv[i] + ' 級，收入翻倍！'); beep([523, 659, 784, 1047]); }
      else beep([330, 440]);
      save(); paint();
    };
    const h = row('staff-list', 'h' + i, Art.people[(i * 5 + 1) % 6]);
    h.name.textContent = t.name + '店員'; h.bar.parentNode.remove();
    h.buy.onclick = () => { if (Core.hire(S, i)) { toast(t.name + '開始自動營業'); beep([440, 554, 659]); save(); paint(); } };
  });
  Core.MISSIONS.forEach((m, i) => {
    const r = row('daily-list', 'm' + i, Art.food[['boba', 'chicken', 'ice'][i]]);
    r.name.textContent = m.name;
    r.buy.onclick = () => { const x = Core.claimMission(S, m.id); if (x) { toast('領到 ' + money(x)); beep([523, 784, 1047]); save(); paint(); } };
  });
  $('route').innerHTML = Core.MARKETS.map(m => '<li>' + m.name + '</li>').join('');

  $('amount').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    amount = b.dataset.n === 'max' ? 'max' : +b.dataset.n;
    for (const x of $('amount').children) x.setAttribute('aria-pressed', x === b);
    paint();
  };
  document.querySelector('nav').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    for (const x of b.parentNode.children) { x.setAttribute('aria-pressed', x === b); $(x.dataset.tab).hidden = x !== b; }
  };
  $('ad-boost').onclick = () => watch(() => { Core.adBoost(S, Date.now()); toast('收入 2 倍，持續 3 分鐘'); });
  $('ad-cash').onclick = () => { if (Core.cashReady(S, Date.now())) watch(() => toast('領到 ' + money(Core.adCash(S, Date.now())))); };
  $('move-go').onclick = () => {
    if (!Core.canMove(S)) return;
    const next = Core.MARKETS[S.market + 1];
    box('搬到' + next.name + '？', '現金、攤位和員工會重新開始，\n但所有收入永久變成 ' + Core.MOVE_MULT + ' 倍。', [['搬過去', () => {
      if (!Core.move(S, Date.now())) return;
      save(); paint(); $('t-stalls').click(); beep([392, 523, 659, 784, 1047]);
      if (Core.MARKETS[S.market].goal === null) box('你是夜市頭家了！', '從巷口一路走到不夜城，全部夜市都征服了。\n想繼續把八個攤位升到更高也可以。', [['繼續營業', null]]);
      else toast('歡迎來到' + next.name + '，收入 ' + Core.MOVE_MULT + ' 倍！');
    }], ['再等等', null]]);
  };

  const clock = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function paint() {
    const now = Date.now(), hot = now < S.rushUntil, ad = now < S.adUntil, best = Core.best(S), m = Core.MARKETS[S.market];
    text($('cash'), money(S.cash));
    text($('rate'), (Core.baseSec(S) ? '每秒 +' + money(Core.perSec(S, now)) : '點攤位招呼客人') + (hot || ad ? '，收入 ' + (hot ? 5 : 1) * (ad ? 2 : 1) + ' 倍' + (hot ? ' ' + Math.ceil((S.rushUntil - now) / 1000) + ' 秒' : '') : ''));
    $('rate').classList.toggle('hot', hot || ad);
    text($('market'), m.name); text($('cart-market'), m.name);
    if (shown !== best) { shown = best; text($('sign'), Core.STALLS[best].name); $('dish').innerHTML = Art.food[Core.STALLS[best].id]; }
    $('rush').hidden = !Core.rushReady(S, now);
    const combo = now - S.comboAt < 1200 && S.combo >= 5; $('combo').hidden = !combo; if (combo) text($('combo'), '連擊 ' + S.combo);
    $('ad-boost').classList.toggle('on', ad);
    text($('ad-boost').lastChild, ad ? '剩 ' + clock(S.adUntil - now) + '，看廣告延長' : '看廣告，3 分鐘');
    const ready = Core.cashReady(S, now); $('ad-cash').disabled = !ready;
    text($('ad-cash').firstChild, '立刻拿 ' + money(Core.lump(S))); text($('ad-cash').lastChild, ready ? '看廣告' : clock(S.cashAt - now) + ' 後可再領');

    let canHire = false, canClaim = false;
    Core.STALLS.forEach((t, i) => {
      const r = rows['s' + i], h = rows['h' + i], lv = S.lv[i], open = !i || S.lv[i - 1] > 0, q = Core.quote(S, i, amount);
      r.li.hidden = i > 1 && !S.lv[i - 2]; r.li.classList.toggle('locked', !lv); r.pic.disabled = !lv;
      text(r.lv, lv ? lv + ' 級' : ''); text(r.sub, lv ? '每份 ' + money(Core.inc(S, i)) + (S.staff[i] ? '，自動營業' : '') : open ? '還沒開攤' : '先開' + Core.STALLS[i - 1].name);
      r.bar.parentNode.hidden = !lv;
      if (lv) { const a = Core.prevStep(lv), b = Core.nextStep(lv); width(r.bar, (lv - a) / (b - a)); }
      text(r.a, lv ? '升 ' + q.n + ' 級' : '開攤'); text(r.b, money(q.cost)); r.buy.disabled = !open || q.cost > S.cash;
      const cost = Core.hireCost(i), can = lv > 0 && !S.staff[i] && S.cash >= cost; canHire = canHire || can;
      h.li.hidden = !lv && i > 0; text(h.sub, S.staff[i] ? '每秒 +' + money(Core.inc(S, i)) : '還沒請人');
      text(h.a, S.staff[i] ? '工作中' : '請員工'); text(h.b, S.staff[i] ? '' : money(cost)); h.buy.disabled = !can;
    });
    Core.MISSIONS.forEach((x, i) => {
      const r = rows['m' + i], v = Math.min(x.need, S.daily[x.id]), done = S.daily.done.includes(x.id), can = Core.missionReady(S, x); canClaim = canClaim || can;
      text(r.sub, v + ' / ' + x.need + ' ' + x.unit); width(r.bar, v / x.need);
      text(r.a, done ? '已領取' : '領取'); text(r.b, done ? '明天再來' : money(Core.lump(S))); r.buy.disabled = !can;
    });
    const can = Core.canMove(S), last = m.goal === null;
    text($('move-title'), last ? '已經是最大的夜市' : '下一站：' + Core.MARKETS[S.market + 1].name);
    text($('move-text'), last ? '全部夜市都走過了，永久收入 ' + Core.fmt(Core.marketMult(S)) + ' 倍。' : '在' + m.name + '賺到目標就能搬家。攤位重新開始，收入永久變成 ' + Core.MOVE_MULT + ' 倍。');
    $('move-bar').parentNode.hidden = $('move-num').hidden = $('move-go').hidden = last;
    if (!last) { width($('move-bar'), S.run / m.goal); text($('move-num'), '已賺 ' + money(S.run) + '，目標 ' + money(m.goal)); $('move-go').disabled = !can; }
    [...$('route').children].forEach((li, i) => { li.className = i < S.market ? 'past' : i === S.market ? 'now' : ''; });
    $('t-staff').classList.toggle('dot', canHire); $('t-daily').classList.toggle('dot', canClaim); $('t-move').classList.toggle('dot', can);
  }
  function offline() {
    if (S.pending < 1 || document.querySelector('dialog[open]')) return;
    const claim = dbl => { const x = Core.claimOffline(S, dbl); save(); paint(); toast('領到 ' + money(x)); };
    // 廣告沒看完就保留這筆錢，視窗會再出現
    box('歡迎回來，頭家！', '你不在的時候，員工賺了\n' + money(S.pending), [['看廣告領 2 倍', () => watch(() => claim(true))], ['直接領取', () => claim(false)]]);
  }

  let lastSave = Date.now();
  function loop() {
    const now = Date.now(); Core.tick(S, now); paint(); offline();
    if (now - lastSave > 5000) { lastSave = now; save(); }
  }
  paintSound(); loop();
  setInterval(loop, 200);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else loop(); });
}
