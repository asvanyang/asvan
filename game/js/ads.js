/* 廣告的唯一出入口。
   目前是「測試廣告」，不會有收入。上架平台後，只要改寫 showRewarded：
   看完廣告回傳 true，中途關閉或沒有廣告回傳 false。 */
(function (root) {
  'use strict';
  const SECONDS = 5;
  let busy = false;
  function showRewarded() {
    if (busy) return Promise.resolve(false);
    busy = true;
    return new Promise(resolve => {
      const d = document.getElementById('ad'), bar = document.getElementById('ad-bar');
      const left = document.getElementById('ad-left'), skip = document.getElementById('ad-skip');
      const start = Date.now();
      let result = false;
      const paint = () => {
        const s = (Date.now() - start) / 1000;
        bar.style.width = Math.min(100, s / SECONDS * 100) + '%';
        left.textContent = '還有 ' + Math.max(0, Math.ceil(SECONDS - s)) + ' 秒';
        if (s >= SECONDS) { result = true; d.close(); }
      };
      const timer = setInterval(paint, 100);
      skip.onclick = () => d.close();
      d.addEventListener('close', () => { clearInterval(timer); busy = false; resolve(result); }, { once: true });
      paint(); d.showModal();
    });
  }
  root.Ads = { showRewarded };
})(window);
