# Bluette

一個記錄閱讀筆記的個人書庫網站。把讀過的書收進自己的書庫，為每本書記下摘錄、頁碼與想法。書籍資料透過 [Google Books API](https://developers.google.com/books) 搜尋帶入。

Design by Lan

## Demo

| Desktop                                                                              | Mobile                                                                              |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| ![書庫](https://pub-277ae1ca0a2742a39a90fad8945c6329.r2.dev/bluette-desktop-1.png)   | ![書庫](https://pub-277ae1ca0a2742a39a90fad8945c6329.r2.dev/bluette-mobile-1.png)   |
| ![筆記頁](https://pub-277ae1ca0a2742a39a90fad8945c6329.r2.dev/bluette-desktop-2.png) | ![筆記頁](https://pub-277ae1ca0a2742a39a90fad8945c6329.r2.dev/bluette-mobile-2.png) |

Live site: [bluette.vercel.app](https://bluette.vercel.app)（持續開發中）

不想註冊的話，可以在登入頁點「先逛逛，不用帳號」直接體驗。

## 系統架構

前端與伺服器端 API 都由 Nuxt 處理：頁面透過 SSR 先在伺服器端取得書庫資料再渲染，hydration 後由前端接手互動。Google Books 的搜尋請求經由 Nitro server API 轉送，API key 只存在伺服器端，不會暴露給瀏覽器。

使用者資料存放在 Supabase（Postgres + Auth）。因為 Supabase 允許前端直接連線資料庫，不能只靠前端過濾資料，所以在資料庫層設定 Row Level Security，讓每位使用者只能讀寫自己的書庫與筆記。Policy 定義見 [`supabase/schema.sql`](supabase/schema.sql)。

## 主要功能

- 註冊／登入帳號，或以訪客身分（匿名登入）免註冊試用
- 搜尋 Google Books 將書加入書庫，無搜尋結果時可手動輸入書籍資料
- 從書庫移除書
- 為每本書新增、刪除筆記，每則筆記可記下摘錄、頁碼與想法
- Mobile-first 響應式版面

## 設計協作

初版介面是用 Claude Code 輔助做出來的，之後由設計師 Evan Lan 重新設計 UI 與使用者流程，並在實作前共同確認初版的功能範圍。

## Tech Stack

- **Nuxt 4** — SSR、檔案路由、Nitro server API
- **Vue 3** — Composition API、`<script setup>`
- **TypeScript** — 定義資料表、API 與元件的型別，搭配 vue-tsc 做型別檢查
- **Supabase** — Postgres、Auth（含匿名登入）、Row Level Security
- **Tailwind CSS v4** — mobile-first 響應式設計
- **Headless UI** — Modal 等無樣式、具無障礙支援的元件
- **Nuxt Icon** — 自訂 SVG 圖示與 Material Symbols
- **Google Books API** — 書籍搜尋
- **Vercel** — 部署
