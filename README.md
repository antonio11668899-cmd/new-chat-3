# 小柔中控台 v1.0 MVP

這是小柔中控台的可執行 MVP。目標是先讓小白可以用瀏覽器管理四個核心資料庫，後續再串接外部服務。

## 檔案結構

```text
.
├── index.html          # 靜態入口頁
├── package.json        # 執行腳本與開發依賴
├── src/
│   ├── main.js         # localStorage CRUD、畫面渲染、模組切換
│   └── styles.css      # 小白友善介面樣式
└── README.md           # 規劃與執行步驟
```

## MVP 功能

- 回憶庫：新增、查看、編輯、刪除。
- 待辦庫：新增、查看、編輯、刪除。
- 工具庫：新增、查看、編輯、刪除。
- SOP庫：新增、查看、編輯、刪除。
- 資料暫存在瀏覽器 `localStorage`，key 為 `xiaorou-console-v1`。
- 預留 Google Sheet、Telegram、Make.com、Adobe 串接位置。
- 不讀取、不建立、不修改任何 token 或 `.env`。

## 執行步驟

1. 啟動開發伺服器：

   ```bash
   npm run dev
   ```

2. 開啟終端機顯示的本機網址。
3. 點選回憶庫、待辦庫、工具庫或 SOP庫。
4. 填寫標題與內容，按「新增到小柔」。
5. 在清單中可按「編輯」或「刪除」。

## 後續串接規劃

- Google Sheet：把 localStorage 資料同步到試算表。
- Telegram：將待辦提醒或 SOP 執行狀態推送到聊天機器人。
- Make.com：用 webhook 觸發跨平台自動化。
- Adobe：串接創作素材或設計流程。

> 注意：目前版本只保留串接 UI 位置，不包含任何 API token、webhook secret 或 `.env` 設定。
