/* 宇宙世界第一～四層「打地鼠」試玩版（每層七關、2 個寶箱；存檔 bpmf-space1-v1～space4-v1；只在測試網址載入，正式版沒有）
 * 聽 Lauren 唸「Find the ___」→ 打中舉著正確圖片的地鼠 → 夥伴攻擊；打錯 → 怪獸反擊、再唸一次；沒打到不扣血
 * 單字、圖片、語音都用遊戲現有的（audio/lauren/find_*.mp3）；HP 用 BraveHP(9)；學習紀錄 src: stage9 */
(function () {
  'use strict';
  var SH = function () { return window.BraveShared; }, A = function () { return window.__braveApi; };
  var STAGE = 9, DMG = 50, FOE_HIT = 10, DIR = 'stage9/img/';
  var LAYER = 1, CN = ['', '第一層', '第二層', '第三層', '第四層'];
  function key(L) { return 'bpmf-space' + L + '-v1'; }
  // 七關：怪獸 HP、一開始／打中一半後同時冒出幾隻、停留毫秒
  var BASE = [{ hp: 250, a: 2, b: 2, stay: 4000 }, { hp: 300, a: 2, b: 3, stay: 3800 }, { hp: 300, a: 3, b: 3, stay: 3500 }, { hp: 350, a: 3, b: 3, stay: 3200 }, { hp: 400, a: 3, b: 4, stay: 3000 }, { hp: 400, a: 3, b: 4, stay: 2800 }, { hp: 500, a: 4, b: 4, stay: 2700 }];
  // 每往上一層：怪獸 HP +50、地鼠停留時間短 5%
  function level(n) { var b = BASE[n - 1], k = LAYER - 1; return { n: n, hp: b.hp + 50 * k, a: b.a, b: b.b, stay: Math.round(b.stay * (1 - .05 * k)) }; }
  // 各層地圖：關卡星星列位置、傳送門範圍、寶箱、大地圖按鈕位置（1600×900）
  var MAPS = {
    1: { img: 'map.webp', nodes: [[100, 371], [298, 424], [485, 369], [687, 321], [871, 409], [1057, 376], [1245, 427]], gate: [1360, 100, 235, 310], chests: [[470, 590], [1050, 560]], wm: 1190 },
    2: { img: 'map2.webp', nodes: [[104, 338], [337, 437], [495, 328], [735, 314], [956, 457], [1113, 333], [1294, 466]], gate: [1375, 105, 220, 230], chests: [[165, 585], [1110, 625]], wm: 1190 },
    3: { img: 'map3.webp', nodes: [[115, 430], [306, 504], [521, 597], [726, 552], [916, 513], [1095, 508], [1302, 535]], gate: [1375, 145, 215, 300], chests: [[170, 590], [1060, 655]], wm: 1190 },
    4: { img: 'map4.webp', nodes: [[133, 404], [322, 529], [553, 432], [743, 541], [900, 407], [1034, 551], [1307, 495]], gate: [1335, 160, 245, 260], chests: [[476, 610], [1190, 650]], wm: 1050 }
  };
  for (var ml0 in MAPS) window.BraveSkyChest.spots['space' + ml0] = MAPS[ml0].chests.map(function (c, i) { return ['space' + ml0 + 'ab'.charAt(i), c[0], c[1]]; });
  var DOCK = [['設定', '/assets/ui/buttons/07_settings.png'], ['背包', '/assets/ui/buttons/08_backpack.png'], ['夥伴', '/assets/ui/buttons/09_companion.png'], ['商店', '/assets/ui/buttons/10_shop.png']];
  // 宇宙世界各層的 3 隻新怪獸（規則同天空之島：第 1／3／5 關依序、第 7 關三隻隨機、其他關舊怪獸與前面各層的怪獸隨機）
  var SPACE_NEW = { 1: ['thunder_drum', 'molten_salamander', 'vine_spider'], 2: ['star_baby', 'nebula_owl', 'bubble_fish'], 3: ['clock_beast', 'origami_bird', 'lantern_beast'], 4: ['dice_beast', 'umbrella_beast', 'peacock_beast'] };
  for (var sl in SPACE_NEW) window.BraveSky.skyNew[4 + +sl] = SPACE_NEW[sl]; // 接在天空之島 1～4 層後面
  // 第二～四層的 9 隻加入可進化名單（收服 5 隻）
  [2, 3, 4].forEach(function (L) { SPACE_NEW[L].forEach(function (id) { var b = window.BraveEvolve && window.BraveEvolve.bases; if (b && b.indexOf(id) < 0) b.push(id); }); });
  function foeFor(n) { return window.BraveSky.foeFor(4 + LAYER, n); }
  function stars(L) { var d = null; try { d = JSON.parse(localStorage.getItem(key(L)) || 'null'); } catch (e) {} return d && d.stars ? d.stars : {}; }
  function layerDone(L) { var t = stars(L); for (var n = 1; n <= 7; n++) if (!t[n]) return false; return true; }
  function layerOpen(L) { return !!window.BRAVE_UNLOCK_ALL || (L === 1 ? window.BraveSky4.allDone() : layerDone(L - 1)); }
  function prog() { var d = null; try { d = JSON.parse(localStorage.getItem(key(LAYER)) || 'null'); } catch (e) {} return d && d.stars ? d : { v: 1, stars: {} }; }
  function isLocked(n) { return !window.BRAVE_UNLOCK_ALL && n > 1 && !prog().stars[n - 1]; } // 測試網址：七關全開放
  var OLD = ['ball', 'bed', 'book', 'car', 'chair', 'cup', 'ear', 'fish', 'fork', 'juice', 'milk', 'nose', 'plate', 'rabbit', 'shoes', 'socks', 'spoon', 'table', 'water'];
  var NEW = ['lion', 'giraffe', 'egg', 'chickenleg', 'sun', 'moon', 'star'];
  var ALIKE = [['cup', 'water', 'milk', 'juice'], ['shoes', 'socks']]; // 太像的圖片不同時出現
  function $(id) { return document.getElementById(id); }
  function img(p) { return SH().img(p); }
  function wait(ms) { return SH().wait(ms); }
  function wordList() {
    return SH().words().filter(function (w) { return OLD.indexOf(w.key) >= 0 && w.img; }).map(function (w) { return { key: w.key, img: w.img, label: w.key }; })
      .concat((window.BraveNewWords || []).filter(function (w) { return NEW.indexOf(w.key) >= 0; }).map(function (w) { return { key: w.key, img: w.img, label: w.label.toLowerCase() }; }));
  }
  function alike(a, b) { return ALIKE.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }

  // 被打中：眼睛變成 X（蓋在地鼠圖片的眼睛上）
  var DAZED = '<svg viewBox="0 0 1312 1199" aria-hidden="true"><g fill="#fff" stroke="#3a1c12" stroke-width="12"><ellipse cx="480" cy="457" rx="64" ry="84"/><ellipse cx="831" cy="457" rx="64" ry="84"/></g><path d="M445 415l70 84M515 415l-70 84M796 415l70 84M866 415l-70 84" stroke="#3a1c12" stroke-width="24" stroke-linecap="round"/></svg>';

  var root, stage, S = null, isOpen = false;
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 's9'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '宇宙世界：打地鼠試玩');
    var holes = ''; for (var i = 0; i < 6; i++) holes += '<button class="s9-hole" type="button" data-i="' + i + '" aria-label="地鼠洞 ' + (i + 1) + '"><img src="' + DIR + 'hole.webp" alt=""><div class="s9-win"><div class="s9-mole"><div class="s9-sign"><img alt=""></div><img class="s9-body" src="' + DIR + 'mole.webp" alt="">' + DAZED + '</div></div><img class="s9-front" src="' + DIR + 'front.webp" alt=""><span class="s9-haha">哈哈！</span></button>';
    root.innerHTML = '<div id="s9-stage"><div id="s9-map" class="s5-screen"><img class="s5-bg" id="s9-bg" alt=""><div id="s9-nodes"></div><button class="s9-next" id="s9-next" type="button"></button><button class="wm-inmap" id="s9-wm" type="button" aria-label="大地圖">🗺️ 大地圖</button>' +
      '<div class="s5-dock" role="toolbar" aria-label="功能列">' + DOCK.map(function (d) { return '<button class="s5-dock-btn" type="button" data-label="' + d[0] + '" aria-label="' + d[0] + '"><img src="' + img(d[1]) + '" alt=""></button>'; }).join('') + '</div>' +
      '<div class="s9-tip" id="s9-tip"></div><button class="s9-back4" id="s9-back4" type="button"></button></div>' +
      '<div id="s9-play" class="s5-screen"><img class="s5-bg" src="' + DIR + 'battle.webp" alt="">' +
      '<div class="s9-hud"><div class="s5-me"><img id="s9-me-img" alt=""><div><div class="s5-me-name" id="s9-me-name"></div><div class="s5-me-hp">❤ <span id="s9-hp"></span> / <span id="s9-hpmax"></span></div><div class="s5-bar"><div id="s9-hpfill"></div></div></div></div>' +
      '<div class="s9-ask"><button id="s9-say" type="button" aria-label="再聽一次">🔊</button><b id="s9-text"></b></div>' +
      '<div class="s9-foebox"><div class="s9-foe-name" id="s9-foe-name"></div><div class="s5-foebar"><span>💀</span><div><div id="s9-foefill"></div></div><b id="s9-foehp"></b></div></div></div>' +
      '<button class="s5-potion" id="s9-potion" type="button" aria-label="喝紅色藥水"><img src="stage4/img/potion_red.webp" alt=""><b id="s9-potion-n">0</b></button>' +
      '<div id="s9-hero"><img id="s9-hero-img" alt=""></div><div id="s9-foe"><img id="s9-foe-img" alt=""></div><div id="s9-holes">' + holes + '</div>' +
      '<div class="s9-stars" id="s9-stars"></div><button class="s5-back" id="s9-back" type="button">← 回地圖</button><div id="s9-msg"></div><div id="s9-fx"></div></div><div id="s9-result" class="s5-overlay"></div></div>';
    document.body.appendChild(root); stage = $('s9-stage');
    [].forEach.call(root.querySelectorAll('.s9-hole'), function (h) {
      h.addEventListener('pointerdown', function (e) { e.preventDefault(); if (S) S.keys = false; hit(h); });
      h.addEventListener('click', function (e) { if (e.detail === 0) hit(h); }); // 遙控器確認鍵
    });
    $('s9-say').addEventListener('click', function () { if (S && S.w) { SH().Stats.replay(S.w.key); say(); } });
    $('s9-potion').addEventListener('click', drink);
    $('s9-back').addEventListener('click', function () { SH().sfx('tap'); showMap(); });
    $('s9-back4').addEventListener('click', function () { SH().sfx('tap'); if (LAYER > 1) { LAYER--; return showMap(); } close(); window.BraveSky4.open(); });
    $('s9-wm').addEventListener('click', function () { window.BraveWorldMap.open(); });
    $('s9-next').addEventListener('click', function () { SH().sfx('tap'); 
      if (LAYER === 4) return A().toast(layerDone(4) || window.BRAVE_UNLOCK_ALL ? '恐龍世界還在準備中，敬請期待！' : '先完成第四層的七個關卡，才能前往恐龍世界喔！');
      if (!layerOpen(LAYER + 1)) { SH().sfx('bad'); return A().toast('先完成' + CN[LAYER] + '的七個關卡，才能前往' + CN[LAYER + 1] + '喔！'); }
      LAYER++; showMap(); });
    [].forEach.call(root.querySelectorAll('.s5-dock-btn'), function (b) { b.addEventListener('click', function () { dock(b.getAttribute('data-label')); }); });
    window.addEventListener('resize', fit); document.addEventListener('keydown', onKey, true);
  }
  function fit() { if (stage) stage.style.transform = 'scale(' + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ')'; }
  function holes() { return [].slice.call(root.querySelectorAll('.s9-hole')); }
  function msg(t, bad) { var m = $('s9-msg'); m.textContent = t; m.className = ''; void m.offsetWidth; m.className = 's9-show' + (bad ? ' s9-bad' : ''); }
  function say() { return SH().Voice.play('audio/lauren/find_' + S.w.key + '.mp3'); }
  function floatText(t, el, bad) { var f = document.createElement('div'); f.className = 's5-float' + (bad ? ' s5-bad' : ''); f.textContent = t; f.style.left = (el.offsetLeft + el.offsetWidth / 2 - 120) + 'px'; f.style.top = (el.offsetTop - 10) + 'px'; $('s9-fx').appendChild(f); setTimeout(function () { f.remove(); }, 1400); }
  function hud() {
    var h = SH().HP.get(STAGE), r = h.hp / h.max, f = $('s9-hpfill'), pn = window.BravePotion ? window.BravePotion.count() : 0, pb = $('s9-potion'), t = '';
    $('s9-hp').textContent = h.hp; $('s9-hpmax').textContent = h.max; f.style.width = 100 * r + '%'; f.className = r > .5 ? 's5-good' : r > .25 ? 's5-mid' : 's5-low';
    $('s9-potion-n').textContent = pn; pb.classList.toggle('s5-empty', !pn); pb.classList.toggle('s5-glow', pn > 0 && r <= .4);
    $('s9-foefill').style.width = 100 * S.foeHp / S.l.hp + '%'; $('s9-foehp').textContent = S.foeHp + ' / ' + S.l.hp;
    for (var i = 0; i < S.l.hp / DMG; i++) t += '<i class="' + (i < (S.l.hp - S.foeHp) / DMG ? 's9-on' : '') + '">★</i>'; $('s9-stars').innerHTML = t;
  }
  function drink() {
    var sh = SH(), h = sh.HP.get(STAGE); if (!S || S.over || h.hp <= 0) return;
    if (!window.BravePotion || !window.BravePotion.count()) { sh.sfx('bad'); A().toast('沒有紅色藥水了，可以到商店購買（100 金幣）'); return; }
    if (h.hp >= h.max) { A().toast('夥伴的體力是滿的喔！'); return; }
    sh.HP.useItem(STAGE, 'potion_red'); sh.sfx('coin'); hud();
  }

  function screen(id) { ['s9-map', 's9-play'].forEach(function (x) { $(x).classList.toggle('s5-on', x === id); }); $('s9-result').className = 's5-overlay'; }
  function starHtml(n) { return [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 's9-on' : '') + '">★</i>'; }).join(''); }
  function showMap() {
    SH().Voice.stop(); S = null; screen('s9-map'); var M = MAPS[LAYER], g = $('s9-next').style; $('s9-bg').src = DIR + M.img;
    ['left', 'top', 'width', 'height'].forEach(function (k, i) { g[k] = M.gate[i] + 'px'; }); $('s9-wm').style.left = M.wm + 'px';
    $('s9-next').setAttribute('aria-label', LAYER < 4 ? '前往宇宙世界' + CN[LAYER + 1] : '恐龍世界入口'); $('s9-back4').textContent = LAYER > 1 ? '⬅ 宇宙世界' + CN[LAYER - 1] : '⬅ 天空之島第四層';
    var st = prog().stars, box = $('s9-nodes'), n = 0; box.innerHTML = '';
    BASE.forEach(function (_, i) {
      var l = level(i + 1), NODES = M.nodes, b = document.createElement('button'), lock = isLocked(l.n), got = st[l.n] || 0; if (got) n++;
      b.type = 'button'; b.className = 's9-node ' + (lock ? 's9-locked' : got ? 's9-done' : 's9-open'); b.style.left = NODES[i][0] + 'px'; b.style.top = NODES[i][1] + 'px';
      b.innerHTML = '<span class="s9-tag">' + (lock ? '🔒' : starHtml(got)) + '</span>'; b.setAttribute('aria-label', '第 ' + LAYER + '-' + l.n + ' 關 ' + (lock ? '未開放' : got ? '已完成 ' + got + ' 顆星' : '可挑戰'));
      b.addEventListener('click', function () { if (lock) { SH().sfx('bad'); A().toast('先完成 ' + LAYER + '-' + (l.n - 1) + '，才能挑戰 ' + LAYER + '-' + l.n + ' 喔！'); return; } SH().sfxUnlock(); SH().sfx('tap'); gated(l); });
      box.appendChild(b);
    });
    window.BraveSkyChest.render(box, 'space' + LAYER); // 地圖寶箱 ×2
    $('s9-tip').textContent = CN[LAYER] + '進度 ' + n + ' / 7　聽英文，打地鼠！';
    var cur = box.querySelector('.s9-open') || box.firstChild; setTimeout(function () { try { cur.focus(); } catch (e) {} }, 60);
  }
  // 進關卡前先看一張單字魔法卡（和天空之島第三、四層相同）
  function gated(l) { var wc = window.BraveWordCard; if (wc && wc.gate) wc.gate(function () { begin(l); }); else begin(l); }
  function begin(l) {
    var a = A(), s = a.get(); if (SH().HP.get(STAGE).hp <= 0) SH().HP.restart(STAGE);
    var keys = S && S.keys, foe = foeFor(l.n);
    screen('s9-play');
    S = { l: l, foe: foe, foeHp: l.hp, list: [], w: null, wv: 0, hits: 0, wrongs: 0, wrongNow: 0, miss: 0, combo: 0, maxCombo: 0, busy: true, results: {}, keys: keys, last: -1 };
    var seen = Object.assign({}, s.seen); seen[foe] = 1; a.set(Object.assign({}, s, { seen: seen }));
    $('s9-me-img').src = $('s9-hero-img').src = img('/game/' + s.lead + '.png'); $('s9-me-name').textContent = a.kt[s.lead].n + '  Lv.' + a.Kt(s.mons[s.lead] || 0);
    $('s9-foe-img').src = img('/game/' + foe + '.png'); $('s9-foe-name').textContent = LAYER + '-' + l.n + '　野生 ' + a.kt[foe].n; $('s9-foe').className = ''; $('s9-hero').className = '';
    $('s9-text').textContent = '準備好了嗎？'; down(); hud(); msg('聽英文，打中舉著正確圖片的地鼠！');
    var me = S; wait(1900).then(function () { if (me === S) ask(); });
  }
  function ask() {
    if (!S.list.length) S.list = SH().shuffle(wordList());
    S.w = S.list.pop(); S.wrongNow = 0; S.miss = 0;
    $('s9-text').innerHTML = 'Find the <em>' + S.w.label + '</em>';
    say(); var me = S; wait(900).then(function () { if (me === S) wave(); });
  }
  function down() { holes().forEach(function (h) { h.classList.remove('s9-up', 's9-glow'); h.removeAttribute('data-key'); }); }
  // 一波地鼠：一定有一隻舉著正確答案；打中 3 次後從 2 隻變 3 隻、停留變短；用遙控器時停久一點
  function wave() {
    var sh = SH(), me = S, tok = ++S.wv, n = S.foeHp > S.l.hp / 2 ? S.l.a : S.l.b, stay = S.l.stay * (S.keys ? 1.7 : 1), hs = holes();
    var pos = sh.shuffle([0, 1, 2, 3, 4, 5].filter(function (i) { return i !== S.last; })).slice(0, n); S.last = pos[0];
    var ws = [S.w]; sh.shuffle(wordList()).forEach(function (w) { if (ws.length < n && !ws.some(function (x) { return x.key === w.key || alike(x.key, w.key); })) ws.push(w); });
    pos.forEach(function (p, i) { var h = hs[p]; h.classList.remove('s9-bonk', 's9-ha'); h.setAttribute('data-key', ws[i].key); h.querySelector('.s9-sign img').src = img(ws[i].img); h.classList.add('s9-up'); if (!i && (S.wrongNow >= 2 || S.miss >= 3)) h.classList.add('s9-glow'); });
    sh.sfx('tap'); S.busy = false;
    wait(stay).then(function () {
      if (me !== S || tok !== S.wv || S.busy) return;
      S.busy = true; S.miss++; down(); say(); // 沒打到不扣血，再唸一次
      wait(900).then(function () { if (me === S) wave(); });
    });
  }
  function hit(h) {
    if (!S || S.busy || S.over) return; SH().sfxUnlock();
    var k = h.getAttribute('data-key'); if (!k) return; // 空洞：沒事
    S.busy = true;
    var ham = document.createElement('div'); ham.className = 's9-ham'; ham.textContent = '🔨'; h.appendChild(ham); setTimeout(function () { ham.remove(); }, 420);
    var ok = k === S.w.key; SH().Stats.answer(S.w.key, ok, 'stage9'); if (!ok) S.results[S.w.key] = 'retry'; else if (!S.results[S.w.key]) S.results[S.w.key] = 'first';
    if (ok) right(h); else wrong(h);
  }
  function right(h) {
    var sh = SH(), a = A(), me = S; h.classList.add('s9-bonk'); h.classList.remove('s9-glow'); sh.sfx('ok');
    S.combo = S.wrongNow ? 0 : S.combo + 1; S.maxCombo = Math.max(S.maxCombo, S.combo); S.hits++;
    msg(S.combo >= 2 ? S.combo + ' COMBO！' : '打中了！');
    wait(700).then(function () { if (me !== S) throw 0; down(); $('s9-hero').className = 's9-attack'; a.attack(); return wait(320); })
      .then(function () {
        if (me !== S) throw 0; sh.sfx('hit'); $('s9-foe').className = 's9-hit'; S.foeHp = Math.max(0, S.foeHp - DMG); hud(); floatText('-' + DMG, $('s9-foe'), true);
        var v = a.get(), m = Object.assign({}, v.mons); m[v.lead] = (m[v.lead] || 0) + 5; a.set(Object.assign({}, v, { correct: v.correct + 1, mons: m })); return wait(650);
      }).then(function () { if (me !== S) throw 0; h.classList.remove('s9-bonk'); $('s9-hero').className = ''; $('s9-foe').className = ''; if (S.foeHp <= 0) win(); else ask(); }).catch(function () {});
  }
  function wrong(h) {
    var sh = SH(), me = S; S.wrongs++; S.wrongNow++; S.combo = 0; h.classList.add('s9-ha'); sh.sfx('bad'); msg('不是這個喔！再聽一次', true);
    wait(900).then(function () {
      if (me !== S) throw 0; down(); $('s9-foe').className = 's9-strike'; return wait(300);
    }).then(function () {
      if (me !== S) throw 0; h.classList.remove('s9-ha'); var r = sh.HP.damage(STAGE, FOE_HIT); $('s9-hero').className = 's9-hurt'; sh.sfx('hit'); hud(); floatText('-' + r.dealt, $('s9-hero'), true);
      return wait(500).then(function () { if (me !== S) throw 0; $('s9-foe').className = ''; $('s9-hero').className = ''; if (r.hp <= 0) return rest(); say(); return wait(800).then(function () { if (me === S) wave(); }); });
    }).catch(function () {});
  }
  function dismissReward() { [].forEach.call(document.querySelectorAll('button'), function (b) { if (!root.contains(b) && /太棒了/.test(b.textContent)) b.click(); }); }
  function show(html, first) { var b = $('s9-result'); b.innerHTML = '<div class="s5-card-big">' + html + '</div>'; b.className = 's5-overlay s5-show'; var l = S.l; $('s9-again').addEventListener('click', function () { begin(l); }); $('s9-exit').addEventListener('click', showMap); var nx = $('s9-r-next'); if (nx) nx.addEventListener('click', function () { gated(level(l.n + 1)); }); setTimeout(function () { try { $(first).focus(); } catch (e) {} }, 60); }
  var ROW = '<button class="s5-btn s5-sub" id="s9-exit" type="button">回地圖</button>', AGAIN = '<button class="s5-btn s5-go" id="s9-again" type="button">再玩一次</button>';
  function win() {
    var sh = SH(), a = A(), me = S, v = a.get(), ball = (v.wins + 1) % 2 === 0, m = Object.assign({}, v.mons); S.over = true;
    var d = prog(), stars = S.wrongs === 0 ? 3 : S.wrongs <= 2 ? 2 : 1, first1 = !d.stars[S.l.n]; d.stars[S.l.n] = Math.max(d.stars[S.l.n] || 0, stars); try { localStorage.setItem(key(LAYER), JSON.stringify(d)); } catch (e) {}
    $('s9-foe').className = 's9-down'; sh.Stats.endRound(S.results); m[v.lead] = (m[v.lead] || 0) + 15;
    a.set(Object.assign({}, v, { wins: v.wins + 1, gold: v.gold + 30, food: v.food + 1, balls: v.balls + (ball ? 1 : 0), mons: m }));
    sh.sfx('win'); msg('VICTORY!');
    wait(1200).then(function () {
      if (me !== S) return; dismissReward(); var n = a.get().balls, name = a.kt[S.foe].n;
      var ws = wordList().filter(function (w) { return S.results[w.key]; }).map(function (w) { return '<span class="' + (S.results[w.key] === 'first' ? '' : 's5-miss') + '"><img src="' + img(w.img) + '" alt="">' + w.label.toUpperCase() + '</span>'; }).join('');
      show('<div class="s5-ribbon">' + LAYER + '-' + S.l.n + ' 過關！</div><div class="s9-tag" style="position:static;transform:none;margin-top:16px;align-self:center;display:inline-block;font-size:44px;line-height:56px">' + starHtml(stars) + '</div><div class="s5-r-t">打敗了野生 ' + name + '！</div><div class="s5-r-words">' + ws + '</div><div class="s5-r-note">金幣 +30　怪獸食物 +1　經驗值 +15' + (ball ? '　衝擊球 +1' : '') + '　最高 COMBO ' + S.maxCombo + '　打錯 ' + S.wrongs + ' 次</div><div class="s5-r-msg" id="s9-r-msg">' + (S.l.n === 7 ? (layerDone(LAYER) ? '🎉 宇宙世界' + CN[LAYER] + '全部完成！' + (LAYER < 4 && first1 ? CN[LAYER + 1] + '開通了！' : '') : '') : first1 ? '🔓 ' + LAYER + '-' + (S.l.n + 1) + ' 開通了！' : '') + '</div>' +
        '<div class="s5-row">' + ROW + '<button class="s5-btn s5-ball" id="s9-ball" type="button" style="display:inline-flex;align-items:center;white-space:nowrap"' + (n > 0 ? '' : ' disabled') + '><img class="s5-ball-ico" src="' + img('/game/ball-shock.png') + '" alt="">捕捉 ' + name + '（剩 ' + n + ' 顆）</button>' + AGAIN + (S.l.n < 7 ? '<button class="s5-btn s5-go" id="s9-r-next" type="button">下一關</button>' : '') + '</div>', S.l.n < 7 ? 's9-r-next' : 's9-again');
      $('s9-ball').addEventListener('click', throwBall);
    });
  }
  function throwBall() {
    var a = A(), v = a.get(), foe = S && S.foe; if (!S || S.caught || v.balls <= 0) return; S.caught = true;
    var first = v.mons[foe] == null, m = Object.assign({}, v.mons); if (first) m[foe] = 0; a.set(Object.assign({}, v, { balls: v.balls - 1, mons: m }));
    if (window.__braveCatch) window.__braveCatch(foe); $('s9-ball').remove();
    window.BraveSky.catchScene(foe, a.kt[foe].n, $('s9-result')).then(function () { var e = $('s9-r-msg'); if (e) e.textContent = first ? '🎉 ' + a.kt[foe].n + ' 加入了你的隊伍！' : '🎉 又抓到一隻 ' + a.kt[foe].n + '！'; });
  }
  function rest() { S.over = true; SH().HP.restart(STAGE); SH().Stats.endRound(S.results); SH().Voice.stop(); show('<div class="s5-ribbon">休息一下！</div><div class="s5-r-t">' + A().kt[A().get().lead].n + ' 累了，補滿體力再試一次吧！</div><div class="s5-row">' + ROW + AGAIN + '</div>', 's9-again'); }

  function onKey(e) {
    if (!isOpen || window.BraveSky.popupKey(e)) return; var k = e.key;
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); e.stopPropagation(); if ($('s9-play').classList.contains('s5-on')) showMap(); else close(); return; }
    if (!/Arrow/.test(k)) return; e.preventDefault(); e.stopPropagation(); if (S) S.keys = true;
    if ($('s9-map').classList.contains('s5-on')) { var ml = window.BraveSky.mapButtons($('s9-map'), $('s9-nodes')), mi = ml.indexOf(document.activeElement); ml[mi < 0 ? 0 : (mi + (/Right|Down/.test(k) ? 1 : ml.length - 1)) % ml.length].focus(); return; }
    var res = $('s9-result').classList.contains('s5-show'), l = res ? [].slice.call($('s9-result').querySelectorAll('button:not(:disabled)')) : holes(), i = l.indexOf(document.activeElement), n;
    if (i < 0) n = 0; else if (res) n = (i + (/Right|Down/.test(k) ? 1 : l.length - 1)) % l.length;
    else if (/Up|Down/.test(k)) n = (i + 3) % 6; else n = (i + (k === 'ArrowRight' ? 1 : 5)) % 6;
    if (l[n]) l[n].focus();
  }
  function open(L) {
    if (L >= 1 && L <= 4) LAYER = +L;
    if (!A() || !A().get() || !SH()) return;
    ['BraveSky', 'BraveSky2', 'BraveSky3', 'BraveSky4'].forEach(function (k) { if (window[k]) window[k].close(); });
    SH().sfxUnlock(); try { SH().Voice.unlock(); } catch (e) {}
    build(); isOpen = true; document.documentElement.classList.add('brave-overlay'); root.classList.add('s9-open'); fit(); showMap();
  }
  function close() { SH().Voice.stop(); S = null; isOpen = false; document.documentElement.classList.remove('brave-overlay'); root.classList.remove('s9-open'); }
  // 設定／背包／夥伴／商店：開啟原本的畫面，關掉後回到宇宙世界
  var backTimer = null;
  function dock(label) {
    var a = A(); SH().sfxUnlock(); close();
    var go = function () { var b = document.querySelector('.dock-btn[aria-label="' + label + '"]'); if (b) b.click(); };
    if (a.screen() !== 'map') { a.toMap(); setTimeout(go, 300); } else go();
    clearInterval(backTimer); var t0 = Date.now();
    backTimer = setInterval(function () { if (isOpen) return clearInterval(backTimer); if (Date.now() - t0 > 600 && a.screen() === 'map' && !document.querySelector('.sheet')) { clearInterval(backTimer); open(); } }, 300);
  }
  // 大地圖選單：加上「宇宙世界」四層（選單重畫時一起更新；從宇宙世界前往別處時先關閉本畫面）
  (function world() {
    var sky = $('wm-sky'); if (!sky) return setTimeout(world, 300);
    var sec = document.createElement('div'); sec.className = 'wm-sec'; sec.innerHTML = '<h2>🚀 宇宙世界</h2><div class="wm-row" id="wm-space"></div>'; sky.parentNode.parentNode.insertBefore(sec, $('wm-close'));
    function fill() {
      var row = $('wm-space'); row.innerHTML = '';
      [1, 2, 3, 4].forEach(function (L) {
        var ok = layerOpen(L), here = isOpen && LAYER === L, why = L === 1 ? '先完成天空之島第四層' : '先完成' + CN[L - 1] + '的七個關卡', b = document.createElement('button');
        b.type = 'button'; b.className = 'wm-item wm-space' + (ok ? '' : ' wm-lock') + (here ? ' wm-here' : ''); b.innerHTML = (ok ? '' : '🔒 ') + '宇宙世界 ' + CN[L] + '<small>' + (!ok ? why : here ? '目前位置' : '英文打地鼠') + '</small>';
        b.addEventListener('click', function () {
          if (!ok) { SH().sfx('bad'); A().toast(why); return; } SH().sfx('tap'); window.BraveWorldMap.close();
          if (window.BraveStage4 && window.BraveStage4.close) window.BraveStage4.close();
          if (A().screen() !== 'map') { A().toMap(); setTimeout(function () { open(L); }, 350); } else open(L);
        });
        row.appendChild(b);
      });
    }
    new MutationObserver(fill).observe(sky, { childList: true });
    $('wm').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.wm-item'); if (b && isOpen && !b.classList.contains('wm-space') && !b.classList.contains('wm-lock')) close(); }, true);
  })();
  window.BraveMole = { layer: function () { return LAYER; }, open: open, close: close, words: wordList, _state: function () { return S; } };

  // 試玩入口：地圖上方按鈕；第四層地圖的「宇宙世界」也可以進來
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#s8-next') && window.BraveSky4.allDone()) { e.preventDefault(); e.stopPropagation(); open(1); } }, true);
  (function entry() { if (!document.body || !A() || !A().get() || !SH()) return setTimeout(entry, 200); var b = document.createElement('button'); b.id = 's9-enter'; b.type = 'button'; b.textContent = '🚀 宇宙世界試玩'; b.addEventListener('click', function () { open(1); }); document.body.appendChild(b); })();
})();
