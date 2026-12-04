# GymDex · 健身動作速查 PWA

專為健身房組間休息設計的 **Android Mobile-First 離線 PWA**，完整收錄 [`hasaneyldrm/exercises-dataset`](https://github.com/hasaneyldrm/exercises-dataset) 全套 **1,324 個健身動作**。

## 核心特色
1. **預設中文發力步驟 + 英文原名對照**：預設讀取 `instruction_steps.zh`，同時保留英文 `name` 並附帶常用中文動作提示，可一鍵切換英文步驟。
2. **完整 1,324 張動態 GIF + 4 層防死圖機制**：已內置官方最新授權還原之 180×180 縮圖與動態 GIF（© Gym visual），另設 ExerciseDB CDN 備援、GitHub 備援、選填 RapidAPI HD（360p/720p），以及完全離線/死圖時的**人體發力肌群 SVG 降級卡**。
3. **單手拇指區操作（Bottom Thumb Dock）**：目標肌群、手頭器材、收藏、最近紀錄與即時模糊搜尋全部集中於螢幕底部，單手 3 秒內完成定位。
4. **深色模式（OLED Dark Mode）**：高對比深色介面 + 示範圖「暗黑融合模式」（將白底轉暗底同時保留紅色發力肌群標記，並可一鍵切回白底原圖）。
5. **雙重即時交叉篩選 + 中英文模糊搜尋**：支援繁簡字體與常見健身俗稱（如 `臥推/卧推`、`硬拉/硬舉`、`龍門架/繩索`、`db/bb`）。
6. **「排隊換動作」一鍵替換**：於動作步驟卡底部點擊「搵替代動作」，即刻列出**相同 `target` 肌群、但不同 `equipment` 器材**的替代動作，並支援在底部一鍵按空閒器材再篩選。
7. **免登入 + 離線秒開（PWA）**：Workbox Service Worker 自動離線快取 App 與 1,324 筆文字動作庫；設定內提供「一鍵離線下載全部 1,324 張縮圖（約 11 MB）」。

## 本機執行
```bash
npm install
npm run dev       # 開發模式（支援區域網路手機連線測試）
npm run build     # 產出 dist/ 正式版 PWA
npm run preview   # 預覽正式版 PWA（含 Service Worker）
```

## 安裝到 Android 手機主畫面
1. 將 `dist/` 部署至任何 HTTPS 靜態空間（如 Cloudflare Pages、Netlify、Vercel）或在區域網路透過 HTTPS 開啟。
2. 用 Android **Chrome** 開啟網址。
3. 點擊右上角「安裝應用程式 / 加到主畫面」（或在 App 設定內點擊「安裝到 Android 主畫面」）。
4. 建議在 Wi-Fi 環境打開右上角「設定」→「一鍵離線下載全部縮圖 (11MB)」，之後即使在零訊號地下室健身房也能秒開使用。

## 授權聲明
- 動作文字與結構化資料：來自 `hasaneyldrm/exercises-dataset`（MIT License）。
- 180×180 動作縮圖與 GIF 動畫：**© Gym visual — https://gymvisual.com/**（依原倉庫 `NOTICE.md` 標示出處，供個人學習與自用）。
