# 倉頡大冒險｜香港篇

[開遊戲](https://toog.it/) · [睇測試結果](https://github.com/kwunyeung/CangjieAdventure/actions/workflows/check.yml)

由「日」同「月」砌出「明」，再用倉頡打字闖過茶餐廳、叮叮車、天星小輪同維港。練功館有小晴嘅廣東話圖文教學、拆字筆記同詞彙表。仲可以隨時練詩文，或者開房同朋友玩「天下太平」。

## 跟小晴拆字

練功館會喺字卡旁邊逐碼提示。打「休」時，小晴會解釋點解企人邊「亻」用「人」。撳 O 之後，先輪到右邊嘅「木」D。熟手可以直接打，想重溫就撳小晴嘅對話框打開拆字筆記。

喺「拆字筆記」或者「玩法說明」可以預覽同切換字卡字體。預設用「港式招牌」，亦可以揀楷書或者粗明體。之前揀過字體嘅玩家會保留原本嘅選擇。需要逐筆講解嘅字會保留分色筆畫圖。

## 打字同出招

打「明」先撳 A（日）、B（月），見到候選字「明」就撳空白鍵確認。撳齊碼之後仲可以退格修改。四個模式都要確認先計分。

手機撳住字根會見到放大預覽，滑到啱嘅鍵先放手，滑出鍵盤就取消。直放手機時，空白鍵右邊嘅 A 可以顯示或收起英文字母。撳地球掣可以用手機鍵盤輸入英文字母，或者用倉頡打一個中文字，再撳空白鍵確認。手機輸入法送出完整中文字時，遊戲只可以核對結果同顯示對應嘅倉頡碼，睇唔到實際取碼過程。

阿朗按每個字嘅碼數出招，由一碼到五碼依次係流光拳、雙龍掌、旋風拳、雷霆拳同流星拳。「香港闖關」同「天下太平」會獎勵連續打啱嘅字。一兩碼儲一格，三四碼儲兩格，五碼儲三格。未滿氣打錯會散氣，儲滿五格就可以撳「必殺」或 Enter 使出醒獅破陣。

- 闖關時敵人會退後，之後三個字唔會倒數，仲會亮起字根提示。
- 對戰時可以預先睇最多三個字嘅倉頡碼。能量同效果只喺自己部機生效。每個字仍然要由伺服器核對，先完成全文嗰個贏。

## 更新字卡字檔

遊戲已經包含三款 WOFF2 字檔，一般開發同部署唔使安裝字型工具。

「港式招牌」係為練功館畫嘅 141 個字形，包括 17 課嘅練習字同拆字部件。缺字會優先用楷書補上。要補畫新字，可以改 [scripts/signboard.py](scripts/signboard.py)，裝好 FontTools 同 Brotli 之後執行 `python3 scripts/signboard.py`。

要更新楷書同粗明體子集，可以用 FontTools 嘅 `pyftsubset` 配合 [LXGW WenKai TC Medium](https://github.com/lxgw/LxgwWenkaiTC/releases/tag/v1.530) 同 [Noto Serif CJK HK Black](https://github.com/notofonts/noto-cjk/tree/main/Serif/OTF/TraditionalChineseHK) 原檔重新產生字檔。字型版本同授權見 [font-license.txt](public/font-license.txt)。

```sh
node scripts/subset-fonts.mjs LXGWWenKaiTC-Medium.ttf NotoSerifCJKhk-Black.otf
```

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
| `npm run build` | 將遊戲、圖片、字型、字碼表同授權檔打包到 `dist/client/` |
| `npm run check` | 跑測試、打包遊戲、檢查 Worker 同喺本機 D1 試行 SQL 更新，唔會上載 |
| `npm run check:live` | 比對線上版本同本機打包檔，確認房間 API 可以讀取 D1，唔會開房 |
| `npx wrangler d1 migrations apply DB --local` | 喺本機 D1 套用資料表更新 |
| `npx wrangler dev --local` | 打包同更新本機 D1 後，預覽完整 Workers 環境 |

## 部署到 Cloudflare

遊戲同對戰 API 共用 [toog.it](https://toog.it/)。Cloudflare Workers Static Assets 直接提供遊戲檔案，[Worker](worker/index.js) 處理同一網址嘅 `POST /api/room`。[Wrangler 設定](wrangler.jsonc) 用 `DB` 連接 D1。房間等候 20 分鐘，開局後一個鐘到期，開新房時會清理過期房間。練習進度同偏好仍然儲喺玩家嘅瀏覽器。

Cloudflare Workers Builds 連接 GitHub 嘅 `main`，專案目錄用倉庫根目錄，Node.js 用 24。只部署正式分支，其他分支唔會觸發預覽建置。

1. 首次部署或者有新嘅 [SQL 更新](drizzle/) 時，喺已登入正確帳戶嘅本機執行 `npm run migrate`。新嘅資料表改動要兼容上一版伺服器，先更新正式 D1 再推送依賴新欄位嘅程式。
2. 每次推送先執行 `npm run check`。檢查通過後執行 `npm run deploy`，一併發佈遊戲同 Worker。
3. 喺 Cloudflare 嘅 Builds 睇部署結果。另有 [GitHub Actions](.github/workflows/check.yml) 喺推送同 pull request 時獨立檢查程式同本機 D1，毋須喺 GitHub 儲存 Cloudflare 密鑰。

打開 [線上版本](https://toog.it/version.json) 可以睇到 Cloudflare 今次部署用嘅 Git 提交編號。要核對本機版本、線上遊戲檔案同 D1 連線，喺已發佈嘅提交執行以下指令。

```sh
npm run build
npm run check:live -- https://toog.it/ "$(git rev-parse HEAD)"
```

如果喺另一個帳戶部署，先建立自己嘅 D1，同步修改 Wrangler 嘅 Worker 名、資料庫設定同網域，再設定 Builds。唔好將登入資料、憑證或私人設定提交到倉庫。

## 專案目錄

- [public/](public/) 有遊戲介面、課程、字碼、關卡、角色同光效。
- [worker/](worker/) 負責開房、加入、同步進度同裁決勝負。
- [scripts/](scripts/) 有本機預覽同打包工具。配音工具同稿件保留作開發參考，遊戲只會播放音效。
- [tests/](tests/) 有自動測試同瀏覽器試玩程式。

教材、碼表同授權見 [credits.txt](public/credits.txt)。
