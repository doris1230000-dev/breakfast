/* =========================================================
 * 語音集中管理（Lauren / ElevenLabs）
 * ---------------------------------------------------------
 * 要替換語音：把新的 mp3 放進 audio/ 資料夾，
 * 並修改下方路徑即可，不需要動 game.js。
 * 檔案不存在時，遊戲仍可進行（只會在畫面上顯示提示，不會改用瀏覽器朗讀）。
 * ========================================================= */
window.FINDIT_AUDIO = {
  // 開場
  intro:     'audio/intro.mp3',      // "A monster appears! Listen carefully, and find the right item to attack!"
  // 題目指令（key = 物品 id）
  find: {
    apple:  'audio/find_apple.mp3',  // "Find the Apple!"
    banana: 'audio/find_banana.mp3', // "Find the Banana!"
    milk:   'audio/find_milk.mp3',   // "Find the Milk!"
    chair:  'audio/find_chair.mp3',  // "Find the Chair!"
    shoes:  'audio/find_shoes.mp3'   // "Find the Shoes!"
  },
  // 答對鼓勵（輪流播放）
  praise:    ['audio/great_job.mp3', 'audio/awesome.mp3'], // "Great job!" / "Awesome! You found it!"
  combo:     'audio/combo.mp3',      // "Wow! Combo attack! Keep going!"
  tryAgain:  'audio/try_again.mp3',  // "Oops! Try again. You can do it!"
  victory:   'audio/victory.mp3'     // "You did it! Victory! Mission complete!"
};
