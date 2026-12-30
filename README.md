# 倉頡大冒險｜香港篇

[開遊戲](https://toog.it/) · [睇測試結果](https://github.com/kwunyeung/CangjieAdventure/actions/workflows/check.yml)

由「日」同「月」砌出「明」，再用倉頡打字闖過茶餐廳、叮叮車、天星小輪同維港。練功館有小晴嘅廣東話圖文教學、拆字筆記同詞彙表。仲可以隨時練詩文，或者開房同朋友玩「天下太平」。

## 換機繼續玩

四個模式都可以直接玩。訪客嘅練習進度留喺同一個瀏覽器。首次存檔喺主選單左上角撳「雲端存檔」→「首次存檔 · 建立 Passkey」。有訪客紀錄嘅話，可以勾選帶埋入帳戶。喺共用裝置玩完記得登出。

- 見到「已同步」先轉機。新機撳「用 Passkey 登入」，用同一條 Passkey，就可以喺「我的存檔」接住練。要先同步 Passkey，或者趁仲入到帳戶時喺「管理 Passkey」新增另一條。遺失晒所有登入方法就無法取回存檔。
- 練功館、詩文照打同背誦會分開記低每課最遠打到邊個字。錯字、闖關印章同夜戰最高字數亦會同步。字體、聲音同鍵盤偏好留喺本機。
- 「天下太平 · 對戰紀錄」可以睇勝負、篇章、時間同比分。登入後開房或加入，可以喺另一部機接手未過期嘅對戰。接手會令舊機離開，直接撳離開房間就會判負。
- 新版訪客對戰完結後，本機最多保留最近 100 場嘅賽果憑證，每張有效 90 日，只可以匯入一次。舊版冇憑證嘅匿名對戰無法認領。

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

建議用 Node.js 24。開發伺服器用記憶體 SQLite 模擬 D1，重開會清空測試帳戶、存檔同房間。測試驗證碼只會喺本機終端顯示，唔會寄出。

```sh
npm ci
npm run dev
```

打開 [本機遊戲](http://localhost:4173/)。試 Passkey 要用 localhost。想試雙人對戰，可以用兩個獨立瀏覽器環境，一邊開房，另一邊輸入房號。

| 指令 | 用途 |
| --- | --- |
| `npm test` | 測試教材、遊戲規則、雙人裁決同跨站連線 |
| `node tests/keyboard.mjs` | 開咗本機伺服器之後，用 Chrome 測試手機鍵位、觸控同切換鍵盤。已安裝 Playwright WebKit 嘅話，可加 `BROWSER=webkit` 測試 |
| `npm run playtest` | 用 Chrome 試玩四個模式，先啟動本機伺服器 |
| `npm run playtest:cloud` | 自行啟動兩個本機測試伺服器，用 Chrome 模擬 Passkey、換機、對戰接手、驗證碼同登出 |
| `npm run build` | 將遊戲、圖片、字型、字碼表同授權檔打包到 `dist/client/` |
| `npm run check` | 跑測試、打包遊戲、檢查 Worker 同喺本機 D1 試行 SQL 更新，唔會上載 |
| `npm run check:live` | 比對線上版本同本機打包檔，確認房間 API 可以讀取 D1，唔會開房 |
| `npx wrangler d1 migrations apply DB --local` | 喺本機 D1 套用資料表更新 |
| `npx wrangler dev --local` | 打包同更新本機 D1 後，預覽完整 Workers 環境 |

## 部署到 Cloudflare

遊戲同 API 共用 [toog.it](https://toog.it/)。Cloudflare Workers Static Assets 提供遊戲檔案，[Worker](worker/index.js) 處理 `/api/room`、`/api/player` 同 `/api/auth/*`。[Wrangler 設定](wrangler.jsonc) 用 `DB` 連接 D1。房間等候 20 分鐘，開局後一個鐘到期，開新房時會清理過期房間。獨立嘅對戰紀錄會保留，唔會顯示對手嘅帳戶資料。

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

### 登入設定

正式登入只限 `https://toog.it`。首次部署前用 Worker secret 設定隨機產生嘅 `BETTER_AUTH_SECRET`，之後嘅部署要保留同一個值。Better Auth 用 D1 管理帳戶、Passkey 公開金鑰、登入工作階段同限流資料。只用 Passkey 嘅帳戶採用不可寄信嘅內部識別地址。用戶毋須填電郵，裝置嘅生物辨識資料亦唔會交畀遊戲。

正式版暫時關閉電郵登入。若日後有可寄畀一般玩家嘅寄件服務，核對寄件網域同費用後，先喺 Wrangler 加入 `"send_email": [{"name": "EMAIL", "allowed_sender_addresses": ["login@auth.toog.it"]}]`。冇 `EMAIL` 綁定時會收起電郵表格，同時停用發碼及驗碼。驗證碼有效 10 分鐘，每個地址最少相隔 60 秒、每小時最多 5 次，每個 IP 每小時 24 次，全遊戲每個 UTC 自然月最多 2,000 次。

第三方登入預設關閉。每個平台要喺該平台登記回調網址，再設定下表兩個 Worker secrets，先會出現對應嘅登入及連結按鈕。已有存檔時，先登入原有帳戶再按「連結」，避免開多個帳戶。

| 平台 | Worker secrets | 回調網址 |
| --- | --- | --- |
| Google | `GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET` | `https://toog.it/api/auth/callback/google` |
| Apple | `APPLE_CLIENT_ID`、`APPLE_CLIENT_SECRET`（定期更新已簽署嘅 JWT） | `https://toog.it/api/auth/callback/apple` |
| GitHub | `GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET` | `https://toog.it/api/auth/callback/github` |
| Microsoft | `MICROSOFT_CLIENT_ID`、`MICROSOFT_CLIENT_SECRET`（common 租戶） | `https://toog.it/api/auth/callback/microsoft` |

## 專案目錄

- [public/](public/) 有遊戲介面、課程、字碼、關卡、角色同光效。
- [worker/](worker/) 負責開房、加入、同步進度同裁決勝負。
- [scripts/](scripts/) 有本機預覽同打包工具。配音工具同稿件保留作開發參考，遊戲只會播放音效。
- [tests/](tests/) 有自動測試同瀏覽器試玩程式。

教材、碼表同授權見 [credits.txt](public/credits.txt)。
