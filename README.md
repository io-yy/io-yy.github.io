# idunno 書評網站

網站首頁是一座可以漫遊的 3D 閱讀小島，分成四個書區：文學經典、台灣文學、哲學與思考、推理與旅行文學。

- 3D 小島來自 [island-portfolio](https://github.com/panggungunvibe/island-portfolio) 模板（MIT）。
- 書評面板使用 [Astryx](https://github.com/meta/astryx) 設計系統的元件。

## 檔案結構
```
根目錄/
├── portfolio/                 ← 3D 書評作品集原始碼
│   ├── src/portfolio.json     ← 所有書的資料都在這裡
│   └── public/assets/         ← 書封圖片
├── reviews/                   ← 原本的書評全文頁（保留，「閱讀全文」會連到這裡）
├── about.html                 ← 原本的關於頁
├── index.html                 ← 舊版首頁（上線後會在 /classic.html）
└── .github/workflows/deploy.yml ← 存檔後自動建置並發布
```

## 新增一本書
1. 打開 `portfolio/src/portfolio.json`，按鉛筆圖示編輯。
2. 找到對應書區的 `"items": [ ... ]`，加一段（前一段結尾記得加逗號）：
   ```json
   { "title": "書名", "author": "作者", "publisher": "出版社", "summary": "書評準備中", "kicker": "2026 · 12/20", "status": "draft" }
   ```
3. 書評寫好後，刪掉 `status`，補上 `rating`（1–5）、`quote`（引文）、`review`（段落陣列），想放書封就把圖上傳到 `portfolio/public/assets/`，並加上 `"image": "/assets/檔名.jpg"`。
4. 存檔（Commit）後約一兩分鐘，網站會自動更新。

書區 id：文學經典 `classics`、台灣文學 `taiwan`、哲學與思考 `essays`、推理與旅行文學 `journeys`。
