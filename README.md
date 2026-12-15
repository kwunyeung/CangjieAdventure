# 倉頡大冒險｜香港篇

[開遊戲](https://kwunyeung.github.io/CangjieAdventure/) · [睇部署進度](https://github.com/kwunyeung/CangjieAdventure/actions/workflows/pages.yml)

由「日」同「月」砌出「明」，再用倉頡打字闖過茶餐廳、叮叮車、天星小輪同維港。練功館有小晴嘅廣東話圖文教學、拆字筆記同詞彙表。仲可以隨時練詩文，或者開房同朋友玩「天下太平」。

## 手機打字

撳住字根可以睇放大預覽，手指滑到啱嘅鍵先放手，滑出鍵盤就取消。右邊嘅退格鍵可以刪走上一碼。想用手機本身嘅鍵盤，可以撳左邊嘅「ABC」，切去英文輸入。撳「字根鍵盤」就可以切返嚟，打咗嘅碼會保留。

## 本機開發

建議用 Node.js 24。開發伺服器會用記憶體 SQLite 模擬房間資料庫，重開伺服器就會清空房間。

```sh
npm ci
npm run dev
```

打開 [本機遊戲](http://127.0.0.1:4173/)。想試雙人對戰，可以用兩個瀏覽器視窗，一邊開房，另一邊輸入房號。

| 指令 | 用途 |
| --- | --- |
| `npm test` | 測試教材、遊戲規則、雙人裁決同跨站連線 |
| `node tests/keyboard.mjs` | 開咗本機伺服器之後，用 Chrome 測試手機鍵位、觸控同切換鍵盤。已安裝 Playwright WebKit 嘅話，可加 `BROWSER=webkit` 測試 |
| `npm run playtest` | 用 Chrome 試玩四個模式，先啟動本機伺服器 |
| `npm run build:pages` | 將網頁、圖片、字碼表同授權檔打包到 `outputs/pages/` |
| `npm run build` | 打包有房間 API 嘅 Worker 到 `dist/server/index.js`，同時複製資料庫遷移檔 |

## 自動部署

每次推送到 `main`，[GitHub Actions](.github/workflows/pages.yml) 會安裝鎖定版本嘅套件、跑測試、檢查 Worker 同打包遊戲。全部成功先會將 `outputs/pages/` 發佈到 GitHub Pages。毋須提交打包檔。亦可以喺 Actions 揀 `main` 手動重跑。

「天下太平」嘅房間 API 由原有伺服器提供。GitHub Pages 只會更新遊戲前端。改動 `worker/`、`drizzle/` 或者雙人對戰用嘅題庫同協議時，要另外同步更新伺服器。伺服器需要 D1 資料庫綁定 `DB`，用 `drizzle/` 嘅 SQL 初始化。部署用嘅私人設定唔會放入倉庫。

如果要用自己嘅伺服器，喺 [Pages 打包程式](scripts/build-pages.mjs) 改房間 API 網址，並喺 [Worker](worker/index.js) 設定對應嘅 Pages 來源網域。

## 專案目錄

- [public/](public/) 有遊戲介面、課程、字碼、關卡、角色同光效。
- [worker/](worker/) 負責開房、加入、同步進度同裁決勝負。
- [scripts/](scripts/) 有本機預覽同打包工具。配音工具同稿件保留作開發參考，遊戲只會播放音效。
- [tests/](tests/) 有自動測試同瀏覽器試玩程式。

教材、碼表同授權見 [credits.txt](public/credits.txt)。
