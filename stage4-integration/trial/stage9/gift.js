/* 測試網址專用：送宇宙怪獸 9 種各 5 隻，讓家長直接測試進化（只送一次；正式版不會載入） */
(function () {
  var G = 'bpmf-preview-space-gift', K = 'bpmf-hero-v2', C = 'bpmf-catches-v1';
  try {
    if (localStorage.getItem(G)) return;
    var s = JSON.parse(localStorage.getItem(K) || 'null'); if (!s || !s.mons) return;
    var c = JSON.parse(localStorage.getItem(C) || 'null'); if (!c || typeof c.counts !== 'object') c = { v: 1, counts: {}, seeded: false };
    s.seen = s.seen || {};
    ['star_baby', 'nebula_owl', 'bubble_fish', 'clock_beast', 'origami_bird', 'lantern_beast', 'dice_beast', 'umbrella_beast', 'peacock_beast'].forEach(function (id) { c.counts[id] = Math.max(c.counts[id] || 0, 5); if (s.mons[id] == null) s.mons[id] = 0; s.seen[id] = 1; });
    localStorage.setItem(C, JSON.stringify(c)); localStorage.setItem(K, JSON.stringify(s)); localStorage.setItem(G, '1');
  } catch (e) {}
})();
