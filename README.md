<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 寶島映像 - 台灣電影推薦平台

一個結合 AI 推薦與影評功能的台灣電影串流平台，收錄超過 5,000 部台灣電影資料。

## 系統架構

```
┌─────────────────────────────────────────────────────────┐
│               前端 (React + Vite + TypeScript)           │
│  http://localhost:3000                                   │
└───────────────────────────┬─────────────────────────────┘
                            │ fetch API
                            ▼
┌─────────────────────────────────────────────────────────┐
│              後端 API (Express + SQLite)                 │
│  http://localhost:3001                                   │
│  • /api/movies         - 電影列表                        │
│  • /api/movies/:id     - 電影詳情 (含演職員、劇照)        │
│  • /api/recommendations - AI 推薦                        │
└───────────────────────────┬─────────────────────────────┘
                            │ better-sqlite3
                            ▼
┌─────────────────────────────────────────────────────────┐
│              SQLite 資料庫 (movies.sqlite)               │
│  5,015 部電影 + 演職員 + 劇照                            │
└─────────────────────────────────────────────────────────┘
```

## 環境需求

- **Node.js** v18+ (建議 v20+)
- **npm** v9+

## 快速開始

### 1. 安裝依賴套件

```bash
npm install
```

### 2. 建立資料庫

資料庫檔不放在 Git 裡，第一次執行前先用 `all_movies_detailed.json` 建立：

```bash
node scripts/import_sqlite.js
node scripts/init_users.js
```

海報直接從原始網址載入，不需要下載到本機。

### 3. 設定環境變數

編輯 `.env.local` 檔案，設定你的 Gemini API Key（用於 AI 影評功能）：

```
GEMINI_API_KEY=your_api_key_here
```

### 4. 啟動後端 API Server

**開啟第一個終端機視窗：**

```bash
node server/index.js
```

成功啟動後會顯示：
```
Connected to SQLite database.
Backend server running at http://localhost:3001
```

### 5. 啟動前端開發伺服器

**開啟第二個終端機視窗：**

```bash
npm run dev
```

成功啟動後會顯示：
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

### 6. 開啟瀏覽器

前往 **http://localhost:3000** 即可使用應用程式！

---

## 資料庫管理

### 重新匯入電影資料

若需要重新從 JSON 匯入資料到 SQLite：

```bash
node scripts/import_sqlite.js
```

### 資料庫檔案位置

```
database/movies.sqlite
```

可使用 [DB Browser for SQLite](https://sqlitebrowser.org/) 開啟檢視。

---

## API 端點

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/movies` | 取得電影列表 (前 50 筆) |
| GET | `/api/movies/:id` | 取得單一電影詳情 (含演職員、劇照) |
| GET | `/api/recommendations` | 取得隨機推薦電影 (5 筆) |

---

## 專案結構

```
movie_perfer/
├── server/                 # 後端 API
│   └── index.js            # Express Server (Port 3001)
├── services/               # 前端 API 服務
│   └── api.ts              # API 呼叫封裝
├── pages/                  # React 頁面
│   ├── Home.tsx            # 首頁
│   ├── MovieDetail.tsx     # 電影詳情頁
│   └── ...
├── components/             # React 元件
├── database/               # 資料庫
│   ├── movies.sqlite       # SQLite 資料庫檔案
│   └── schema_v2.sql       # PostgreSQL Schema (備用)
├── scripts/                # 工具腳本
│   ├── import_sqlite.js    # SQLite 匯入腳本
│   └── generate_sql_import.js # PostgreSQL 匯入腳本
├── all_movies_detailed.json # 原始電影資料 (5,000+ 部)
└── package.json
```

---

## 常見問題

### Q: 前端顯示「Failed to fetch movies」？
A: 請確認後端 API Server 已啟動 (`node server/index.js`)

### Q: Port 3000 被占用？
A: 可修改 `vite.config.ts` 中的 port 設定，或關閉占用該 port 的程式

### Q: 如何使用 PostgreSQL 而非 SQLite？
A: 執行 `docker-compose up -d` 啟動 PostgreSQL 容器，並修改 `server/index.js` 中的資料庫連線設定

---

## 授權

MIT License
