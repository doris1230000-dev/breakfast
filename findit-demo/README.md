# 勇者大冒險－FIND IT 戰鬥試玩版（獨立原型）

眼明手快 FIND IT！尋物攻擊：聽 Lauren 的英文指令，找出正確物品，讓小火龍攻擊史萊姆大王。

> ⚠️ 這是 **獨立展示版**，自成一個資料夾，不引用、不修改正式遊戲的任何檔案，也 **不讀寫 localStorage**（不影響任何進度）。

## 開啟方式
- **直接開啟**：雙擊 `index.html`（Chrome / Safari 皆可）。
- **部署**：把整個 `findit-demo` 資料夾上傳到任何靜態網站（例如 GitHub Pages），開啟 `…/findit-demo/index.html`。
- **LG 電視**：用電視瀏覽器開啟部署後的網址；遙控器 ← → 選物品、↑ 移到「再聽一次」、OK 確認。
- **iPhone**：Safari 開啟網址，手機轉橫向；可「加入主畫面」全螢幕遊玩。

## 怎麼玩
1. 按「⚔️ 開始戰鬥」（這一下同時解鎖手機/電視的聲音）。
2. Lauren 說 "Find the ___!"，點正確的物品圖片（畫面不顯示英文字）。
3. 聽不清楚就按「🔊 再聽一次」。
4. 答對：GREAT JOB! → 物品發光 → 小火龍蓄力 → 物品飛向敵人 → 傷害數字 → 敵方 HP 減少 → 連擊特效 → Lauren 鼓勵。
5. 答錯：TRY AGAIN! → 溫和音效 + Lauren 鼓勵，錯的選項變灰，可以繼續選。**不會輸**（我方 HP 最低保留 30）。
6. 5 題後敵人 HP 歸零 → 勝利動畫 → 任務完成、星星、金幣、經驗值（展示用，不寫入正式遊戲）。

| 題 | 答案 | 選項數 | 重點 |
|---|---|---|---|
| 1 | Apple | 4 | 基礎尋物 |
| 2 | Banana | 4 | 位置每次隨機 |
| 3 | Milk | 6 | 干擾選項（果汁、杯子…） |
| 4 | Chair | 6 | 連擊強化特效（閃光 + 大字） |
| 5 | Shoes | 6 | 最後挑戰（襪子、帽子…） |

## 檔案結構
```
findit-demo/
├─ index.html            畫面結構
├─ css/style.css         樣式與所有動畫（1600×900 舞台，等比縮放不變形）
├─ js/audio-config.js    ★ 語音路徑集中管理
├─ js/questions.js       ★ 題庫（答案、干擾選項、傷害）
├─ js/game.js            戰鬥流程（Stage / Voice / Sfx / Battle 模組）
├─ audio/*.mp3           Lauren 語音（11 個）
└─ assets/               背景、怪獸、17 個物品圖（SVG 向量，任何解析度都清晰）
```

## 語音
`audio/` 內的 11 個 mp3 已用 **ElevenLabs「Lauren - Empathetic and Encouraging」** 聲音（eleven_v4 模型）實際產生：

| 檔名 | 內容 |
|---|---|
| intro.mp3 | A monster appears! Listen carefully, and find the right item to attack! |
| find_apple / banana / milk / chair / shoes.mp3 | Find the ___! |
| great_job.mp3 | Great job! |
| awesome.mp3 | Awesome! You found it! |
| combo.mp3 | Wow! Combo attack! Keep going! |
| try_again.mp3 | Oops! Try again. You can do it! |
| victory.mp3 | You did it! Victory! Mission complete! |

**替換語音**：把你自己的 Lauren mp3 用相同檔名覆蓋到 `audio/`，或修改 `js/audio-config.js` 的路徑。
新增題目：在 `questions.js` 加一題、在 `assets/items/` 放 `<id>.svg`、在 `audio-config.js` 的 `find` 加 `<id>` 的語音。
語音檔遺失時畫面會提示「找不到語音檔」，**不會**改用瀏覽器朗讀。音效（命中、答錯等）是 Web Audio 即時合成，不是語音。

## 相容性設計
- 觸控用 `click` + `touch-action:manipulation`，不依賴 hover；選項卡 200px 以上、按鈕高 72–96px（舞台座標）。
- 首次語音在使用者點擊「開始」時啟動，符合 iOS / 電視自動播放限制。
- 動畫只用 transform / opacity，粒子數量少，避免電視卡頓；不使用 async/await，較舊的 webOS 瀏覽器也能跑。
- 直向手機會提示轉橫向。

## 未來整合到正式遊戲
玩法集中在 `game.js` 的 Battle 區塊，資料（題庫、語音路徑）與程式分離。
整合時可把 `questions.js`、`audio-config.js` 併入正式遊戲資料，Battle 流程改呼叫正式遊戲的怪獸/HP/獎勵系統即可。
