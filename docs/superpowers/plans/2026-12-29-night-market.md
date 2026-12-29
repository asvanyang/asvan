# 夜市放置經營 Implementation Plan

**Goal:** 可在手機與電腦玩的夜市放置經營網頁遊戲，節奏偏快，含測試用獎勵廣告。
**Architecture:** `core.js` 是不碰 DOM 的純規則；`ads.js` 是唯一的廣告介面；`main.js` 負責畫面、音效與存檔。傳統 script，無建置步驟。
**Tech Stack:** HTML/CSS/JS，`node --test`，Playwright 實測。
**Spec:** docs/superpowers/specs/2026-12-29-night-market-design.md
**Execution:** Native（同一個 session 依序完成）

## Global Constraints
- 只新增 `game/` 與 `docs/`；根目錄 `index.html`、`icon.png` 不變。
- 無外部連線、無第三方素材。離線上限 8 小時。

## Review Focus（各有測試）
1. 存檔損毀 → 正常開新局，不當機。
2. 裝置時間往回調 → 離線收入為 0。
3. 領取離線收入前關閉網頁 → 下次仍可領。
4. 廣告中途關閉 → 不給獎勵。
5. 瀏覽器禁止 localStorage → 仍可玩。

## Task 1：規則 `game/js/core.js`，測試 `game/test/core.test.js`
- [ ] 介面：`newState(now)`、`load(json, now)`、`tick(s, now)`、`tap(s, i, now, rnd)`、`buy(s, i, n)`、`hire(s, i)`、`move(s)`、`claimOffline(s, x2)`、`perSec(s, now)`、`fmt(n)`
- [ ] 測試：里程碑翻倍、買不起不扣錢、離線上限、Review Focus 1–3、每日任務換日
- [ ] 節奏模擬：第一次升級 ≤5 秒、第二攤 ≤60 秒、第一次換夜市 6–12 分鐘

## Task 2：畫面 `game/index.html`、`style.css`、`js/ads.js`、`js/art.js`、`js/main.js`
- [ ] `Ads.showRewarded(): Promise<boolean>`，看完為 true，中途關閉為 false
- [ ] Playwright：手機與桌面截圖、點擊、升級、廣告看完與取消、重新載入保留進度、禁用 localStorage、無主控台錯誤
