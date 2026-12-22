/* 宇宙世界「打地鼠」試玩版（只在測試網址載入，正式版沒有）
 * 聽 Lauren 唸「Find the ___」→ 打中舉著正確圖片的地鼠 → 夥伴攻擊；打錯 → 怪獸反擊、再唸一次；沒打到不扣血
 * 單字、圖片、語音都用遊戲現有的（audio/lauren/find_*.mp3）；HP 用 BraveHP(9)；學習紀錄 src: stage9 */
(function () {
  'use strict';
  var SH = function () { return window.BraveShared; }, A = function () { return window.__braveApi; };
  var STAGE = 9, DMG = 50, FOE_HP = 300, FOE_HIT = 10;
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

  var MOLE = '<svg viewBox="0 0 230 290" aria-hidden="true"><path d="M25 290V120a90 90 0 0 1 180 0v170z" fill="#9a6b45"/><ellipse cx="115" cy="250" rx="62" ry="60" fill="#d9b48c"/>' +
    '<circle cx="40" cy="50" r="17" fill="#9a6b45"/><circle cx="190" cy="50" r="17" fill="#9a6b45"/><ellipse cx="115" cy="78" rx="38" ry="24" fill="#d9b48c"/><ellipse cx="115" cy="68" rx="14" ry="10" fill="#f07a8a"/>' +
    '<g class="s9-ok"><circle cx="80" cy="54" r="9" fill="#2a1a10"/><circle cx="150" cy="54" r="9" fill="#2a1a10"/><circle cx="83" cy="51" r="3" fill="#fff"/><circle cx="153" cy="51" r="3" fill="#fff"/><path d="M103 84q12 10 24 0" stroke="#5a3520" stroke-width="4" fill="none"/></g>' +
    '<g class="s9-sad" stroke="#2a1a10" stroke-width="6" stroke-linecap="round" fill="none"><path d="M71 45l18 18M89 45L71 63M141 45l18 18M159 45l-18 18"/><circle cx="115" cy="90" r="6"/></g>' +
    '<g class="s9-laugh"><path d="M68 58q12-16 24 0M138 58q12-16 24 0" stroke="#2a1a10" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M96 82h38q-4 14-19 14t-19-14z" fill="#8a2a3a"/><ellipse cx="117" cy="94" rx="9" ry="8" fill="#ff8a9a"/></g></svg>';

  var root, stage, S = null, isOpen = false;
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 's9'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '宇宙世界：打地鼠試玩');
    var holes = ''; for (var i = 0; i < 6; i++) holes += '<button class="s9-hole" type="button" data-i="' + i + '" aria-label="地鼠洞 ' + (i + 1) + '"><div class="s9-pit"></div><div class="s9-win"><div class="s9-mole">' + MOLE + '<div class="s9-sign"><img alt=""></div></div></div></button>';
    root.innerHTML = '<div id="s9-stage"><div class="s9-planet"></div><div class="s9-ground"></div>' +
      '<div class="s9-hud"><div class="s5-me"><img id="s9-me-img" alt=""><div><div class="s5-me-name" id="s9-me-name"></div><div class="s5-me-hp">❤ <span id="s9-hp"></span> / <span id="s9-hpmax"></span></div><div class="s5-bar"><div id="s9-hpfill"></div></div></div></div>' +
      '<div class="s9-ask"><button id="s9-say" type="button" aria-label="再聽一次">🔊</button><b id="s9-text"></b></div>' +
      '<div class="s9-foebox"><div class="s9-foe-name" id="s9-foe-name"></div><div class="s5-foebar"><span>💀</span><div><div id="s9-foefill"></div></div><b id="s9-foehp"></b></div></div></div>' +
      '<button class="s5-potion" id="s9-potion" type="button" aria-label="喝紅色藥水"><img src="stage4/img/potion_red.webp" alt=""><b id="s9-potion-n">0</b></button>' +
      '<div id="s9-hero"><img id="s9-hero-img" alt=""></div><div id="s9-foe"><img id="s9-foe-img" alt=""></div><div id="s9-holes">' + holes + '</div>' +
      '<div class="s9-stars" id="s9-stars"></div><button class="s5-back" id="s9-back" type="button">← 離開</button><div id="s9-msg"></div><div id="s9-fx"></div><div id="s9-result" class="s5-overlay"></div></div>';
    document.body.appendChild(root); stage = $('s9-stage');
    [].forEach.call(root.querySelectorAll('.s9-hole'), function (h) {
      h.addEventListener('pointerdown', function (e) { e.preventDefault(); if (S) S.keys = false; hit(h); });
      h.addEventListener('click', function (e) { if (e.detail === 0) hit(h); }); // 遙控器確認鍵
    });
    $('s9-say').addEventListener('click', function () { if (S && S.w) { SH().Stats.replay(S.w.key); say(); } });
    $('s9-potion').addEventListener('click', drink);
    $('s9-back').addEventListener('click', close);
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
    $('s9-foefill').style.width = 100 * S.foeHp / FOE_HP + '%'; $('s9-foehp').textContent = S.foeHp + ' / ' + FOE_HP;
    for (var i = 0; i < FOE_HP / DMG; i++) t += '<i class="' + (i < (FOE_HP - S.foeHp) / DMG ? 's9-on' : '') + '">★</i>'; $('s9-stars').innerHTML = t;
  }
  function drink() {
    var sh = SH(), h = sh.HP.get(STAGE); if (!S || S.over || h.hp <= 0) return;
    if (!window.BravePotion || !window.BravePotion.count()) { sh.sfx('bad'); A().toast('沒有紅色藥水了，可以到商店購買（100 金幣）'); return; }
    if (h.hp >= h.max) { A().toast('夥伴的體力是滿的喔！'); return; }
    sh.HP.useItem(STAGE, 'potion_red'); sh.sfx('coin'); hud();
  }

  function begin() {
    var a = A(), s = a.get(); SH().HP.restart(STAGE);
    var keys = S && S.keys, foe = window.BraveSky.foeFor(4, 2);
    S = { foe: foe, foeHp: FOE_HP, list: [], w: null, wv: 0, hits: 0, wrongs: 0, wrongNow: 0, miss: 0, combo: 0, maxCombo: 0, busy: true, results: {}, keys: keys, last: -1 };
    $('s9-result').className = 's5-overlay';
    var seen = Object.assign({}, s.seen); seen[foe] = 1; a.set(Object.assign({}, s, { seen: seen }));
    $('s9-me-img').src = $('s9-hero-img').src = img('/game/' + s.lead + '.png'); $('s9-me-name').textContent = a.kt[s.lead].n + '  Lv.' + a.Kt(s.mons[s.lead] || 0);
    $('s9-foe-img').src = img('/game/' + foe + '.png'); $('s9-foe-name').textContent = '野生 ' + a.kt[foe].n; $('s9-foe').className = ''; $('s9-hero').className = '';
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
    var sh = SH(), me = S, tok = ++S.wv, n = S.hits < 3 ? 2 : 3, stay = (S.hits < 3 ? 4000 : 3200) * (S.keys ? 1.7 : 1), hs = holes();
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
  function show(html, first) { var b = $('s9-result'); b.innerHTML = '<div class="s5-card-big">' + html + '</div>'; b.className = 's5-overlay s5-show'; $('s9-again').addEventListener('click', begin); $('s9-exit').addEventListener('click', close); setTimeout(function () { try { $(first).focus(); } catch (e) {} }, 60); }
  var ROW = '<button class="s5-btn s5-sub" id="s9-exit" type="button">離開</button>', AGAIN = '<button class="s5-btn s5-go" id="s9-again" type="button">再玩一次</button>';
  function win() {
    var sh = SH(), a = A(), me = S, v = a.get(), ball = (v.wins + 1) % 2 === 0, m = Object.assign({}, v.mons); S.over = true;
    $('s9-foe').className = 's9-down'; sh.Stats.endRound(S.results); m[v.lead] = (m[v.lead] || 0) + 15;
    a.set(Object.assign({}, v, { wins: v.wins + 1, gold: v.gold + 30, food: v.food + 1, balls: v.balls + (ball ? 1 : 0), mons: m }));
    sh.sfx('win'); msg('VICTORY!');
    wait(1200).then(function () {
      if (me !== S) return; dismissReward(); var n = a.get().balls, name = a.kt[S.foe].n;
      var ws = wordList().filter(function (w) { return S.results[w.key]; }).map(function (w) { return '<span class="' + (S.results[w.key] === 'first' ? '' : 's5-miss') + '"><img src="' + img(w.img) + '" alt="">' + w.label.toUpperCase() + '</span>'; }).join('');
      show('<div class="s5-ribbon">打地鼠過關！</div><div class="s5-r-t">打敗了野生 ' + name + '！</div><div class="s5-r-words">' + ws + '</div><div class="s5-r-note">金幣 +30　怪獸食物 +1　經驗值 +15' + (ball ? '　衝擊球 +1' : '') + '　最高 COMBO ' + S.maxCombo + '　打錯 ' + S.wrongs + ' 次</div><div class="s5-r-msg" id="s9-r-msg"></div>' +
        '<div class="s5-row">' + ROW + '<button class="s5-btn s5-ball" id="s9-ball" type="button" style="display:inline-flex;align-items:center;white-space:nowrap"' + (n > 0 ? '' : ' disabled') + '><img class="s5-ball-ico" src="' + img('/game/ball-shock.png') + '" alt="">捕捉 ' + name + '（剩 ' + n + ' 顆）</button>' + AGAIN + '</div>', 's9-again');
      $('s9-ball').addEventListener('click', throwBall);
    });
  }
  function throwBall() {
    var a = A(), v = a.get(), foe = S && S.foe; if (!S || S.caught || v.balls <= 0) return; S.caught = true;
    var first = v.mons[foe] == null, m = Object.assign({}, v.mons); if (first) m[foe] = 0; a.set(Object.assign({}, v, { balls: v.balls - 1, mons: m }));
    if (window.__braveCatch) window.__braveCatch(foe); $('s9-ball').remove();
    window.BraveSky.catchScene(foe, a.kt[foe].n, $('s9-result')).then(function () { var e = $('s9-r-msg'); if (e) e.textContent = first ? '🎉 ' + a.kt[foe].n + ' 加入了你的隊伍！' : '🎉 又抓到一隻 ' + a.kt[foe].n + '！'; });
  }
  function rest() { S.over = true; SH().Stats.endRound(S.results); SH().Voice.stop(); show('<div class="s5-ribbon">休息一下！</div><div class="s5-r-t">' + A().kt[A().get().lead].n + ' 累了，補滿體力再試一次吧！</div><div class="s5-row">' + ROW + AGAIN + '</div>', 's9-again'); }

  function onKey(e) {
    if (!isOpen || window.BraveSky.popupKey(e)) return; var k = e.key;
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!/Arrow/.test(k)) return; e.preventDefault(); e.stopPropagation(); if (S) S.keys = true;
    var res = $('s9-result').classList.contains('s5-show'), l = res ? [].slice.call($('s9-result').querySelectorAll('button:not(:disabled)')) : holes(), i = l.indexOf(document.activeElement), n;
    if (i < 0) n = 0; else if (res) n = (i + (/Right|Down/.test(k) ? 1 : l.length - 1)) % l.length;
    else if (/Up|Down/.test(k)) n = (i + 3) % 6; else n = (i + (k === 'ArrowRight' ? 1 : 5)) % 6;
    if (l[n]) l[n].focus();
  }
  function open() {
    if (!A() || !A().get() || !SH()) return;
    ['BraveSky', 'BraveSky2', 'BraveSky3', 'BraveSky4'].forEach(function (k) { if (window[k]) window[k].close(); });
    SH().sfxUnlock(); try { SH().Voice.unlock(); } catch (e) {}
    build(); isOpen = true; document.documentElement.classList.add('brave-overlay'); root.classList.add('s9-open'); fit(); begin();
  }
  function close() { SH().Voice.stop(); S = null; isOpen = false; document.documentElement.classList.remove('brave-overlay'); root.classList.remove('s9-open'); }
  window.BraveMole = { open: open, close: close, words: wordList, _state: function () { return S; } };

  // 試玩入口：地圖上方按鈕；第四層地圖的「宇宙世界」也可以進來
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#s8-next') && window.BraveSky4.allDone()) { e.preventDefault(); e.stopPropagation(); open(); } }, true);
  (function entry() { if (!document.body || !A() || !A().get() || !SH()) return setTimeout(entry, 200); var b = document.createElement('button'); b.id = 's9-enter'; b.type = 'button'; b.textContent = '🔨 打地鼠試玩'; b.addEventListener('click', open); document.body.appendChild(b); })();
})();
