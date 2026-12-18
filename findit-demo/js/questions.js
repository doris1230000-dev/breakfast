/* =========================================================
 * 題庫（5 題）
 * answer：正確物品 id（對應 assets/items/<id>.svg 與語音 key）
 * options：干擾選項（會與答案一起隨機排列）
 * damage：此題攻擊傷害（總和 = 敵方 HP 100）
 * ========================================================= */
window.FINDIT_QUESTIONS = [
  { answer: 'apple',  options: ['orange', 'ball', 'book'],                     damage: 18, note: '基礎尋物' },
  { answer: 'banana', options: ['carrot', 'apple', 'hat'],                     damage: 18, note: '改變排列位置' },
  { answer: 'milk',   options: ['juice', 'cup', 'bread', 'banana', 'socks'],   damage: 20, note: '6 選 1，增加干擾' },
  { answer: 'chair',  options: ['table', 'bed', 'lamp', 'book', 'ball'],       damage: 20, note: '連擊特效加強' },
  { answer: 'shoes',  options: ['socks', 'hat', 'chair', 'milk', 'orange'],    damage: 24, note: '最後挑戰' }
];
