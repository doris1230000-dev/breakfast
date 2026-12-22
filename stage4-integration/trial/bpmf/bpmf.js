/* 注音打方塊（試玩版，只放在測試網址）
 * 看圖、看國字、聽中文 → 射中正確方塊：子音 → 韻母／結合韻 → 聲調。拼完一個詞攻擊一次。
 * 試玩版不發獎勵、不寫入任何存檔；體力只存在這一局。
 * 對外：window.BraveBpmf = { open, close, words, _state } */
(function () {
  'use strict';
  var DIR = 'bpmf/', DMG = 50, WRONG = 3, HPMAX = 100;
  // c：國字、a：子音、b：韻母（結合韻兩個符號）、t：聲調 1～4，0＝輕聲。ㄕㄗㄔ 等可以自己成音，沒有韻母
  var WORDS = [
    { zh: '杯子', img: '/game/en2-cup.png', voice: 'audio/wordcard/cup_zh.mp3', s: [{ c: '杯', a: 'ㄅ', b: 'ㄟ', t: 1 }, { c: '子', a: 'ㄗ', b: '', t: 0 }] },
    { zh: '獅子', img: 'words/img/lion.webp', voice: DIR + 'audio/lion_zh.mp3', s: [{ c: '獅', a: 'ㄕ', b: '', t: 1 }, { c: '子', a: 'ㄗ', b: '', t: 0 }] },
    { zh: '雞蛋', img: 'words/img/egg.webp', voice: 'audio/wordcard/egg_zh.mp3', s: [{ c: '雞', a: 'ㄐ', b: 'ㄧ', t: 1 }, { c: '蛋', a: 'ㄉ', b: 'ㄢ', t: 4 }] },
    { zh: '湯匙', img: '/game/en2-spoon.png', voice: 'audio/wordcard/spoon_zh.mp3', s: [{ c: '湯', a: 'ㄊ', b: 'ㄤ', t: 1 }, { c: '匙', a: 'ㄔ', b: '', t: 2 }] },
    { zh: '蘋果', img: '/game/en-apple.png', voice: DIR + 'audio/apple_zh.mp3', s: [{ c: '蘋', a: 'ㄆ', b: 'ㄧㄥ', t: 2 }, { c: '果', a: 'ㄍ', b: 'ㄨㄛ', t: 3 }] }
  ];
  var POOL = {
    a: 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ'.split(''),
    b: 'ㄚㄛㄜㄞㄟㄠㄡㄢㄣㄤㄥㄧㄨㄩ'.split(''),
    bb: ['ㄧㄥ', 'ㄨㄛ', 'ㄧㄠ', 'ㄧㄚ', 'ㄨㄞ', 'ㄨㄢ', 'ㄧㄡ', 'ㄧㄝ', 'ㄨㄟ']
  };
  // 聽起來太像的不會同時出現
  var ALIKE = ['ㄓㄗ', 'ㄔㄘ', 'ㄕㄙ', 'ㄋㄌ', 'ㄌㄖ', 'ㄈㄏ', 'ㄢㄤ', 'ㄣㄥ', 'ㄛㄜ'];
  var TONE = { 1: ['一聲', 'M8 50H92'], 2: ['二聲', 'M18 84L82 16'], 3: ['三聲', 'M10 22L50 80L90 22'], 4: ['四聲', 'M18 16L82 84'], 0: ['輕聲', ''] };
  var COLORS = [['#ff7a8a', '#d8365a'], ['#ffa93a', '#d9700a'], ['#5fc552', '#2f8f2a'], ['#5ab0ff', '#2468c8'], ['#b98aff', '#7040c8']];
  function SH() { return window.BraveShared; } function A() { return window.__braveApi; }
  function $(id) { return document.getElementById(id); }
  function wait(ms) { return SH().wait(ms); }
  function svg(t) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + (t === 0 ? '<circle cx="50" cy="50" r="24" fill="currentColor"/>' : '<path d="' + TONE[t][1] + '" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>') + '</svg>'; }

  var root, stage, S = null, isOpen = false;
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 'bp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '注音打方塊');
    root.innerHTML = '<div id="bp-stage"><img class="s5-bg" src="stage6/img/sky2-battle.webp" alt="">' +
      '<div class="bp-hud"><div class="s5-me"><img id="bp-me" alt=""><div><div class="s5-me-name" id="bp-name"></div><div class="s5-me-hp">❤ <span id="bp-hp"></span> / ' + HPMAX + '</div><div class="s5-bar"><div id="bp-hpfill"></div></div></div></div>' +
      '<div class="bp-foe"><div class="s5-foe-name" id="bp-foename"></div><div class="s5-foebar"><span>💀</span><div><div id="bp-foefill"></div></div><b id="bp-foehp"></b></div></div></div>' +
      '<div id="bp-steps"></div><div id="bp-blocks"></div><div id="bp-msg" role="status"></div>' +
      '<div id="bp-hero"><img id="bp-hero-img" alt=""></div><div id="bp-foe"><img id="bp-foe-img" alt=""></div>' +
      '<div id="bp-card"><button id="bp-say" type="button" aria-label="再聽一次">🔊</button><img id="bp-pic" alt=""><div id="bp-c0"></div><div id="bp-c1"></div></div>' +
      '<div id="bp-stars"></div><button class="s5-back" id="bp-back" type="button">← 回地圖</button><div id="bp-fx"></div><div id="bp-result" class="s5-overlay"></div></div>';
    document.body.appendChild(root); stage = $('bp-stage');
    $('bp-say').addEventListener('click', function () { if (S && S.w) say(); });
    $('bp-back').addEventListener('click', function () { SH().sfx('tap'); close(); });
    window.addEventListener('resize', fit); document.addEventListener('keydown', onKey, true);
  }
  function fit() { if (stage) stage.style.transform = 'scale(' + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ')'; }
  function open() { build(); SH().sfxUnlock(); SH().Voice.unlock(); isOpen = true; document.documentElement.classList.add('brave-overlay'); root.classList.add('bp-open'); fit(); start(); }
  function close() { SH().Voice.stop(); S = null; isOpen = false; root.classList.remove('bp-open'); document.documentElement.classList.remove('brave-overlay'); var b = $('bp-enter'); if (b) b.focus({ preventScroll: true }); }
  function say() { return SH().Voice.play(S.w.voice); }
  function msg(t, bad) { var m = $('bp-msg'); m.textContent = t; m.className = ''; void m.offsetWidth; m.className = 'bp-show' + (bad ? ' bp-bad' : ''); }
  function cls(id, c) { var e = $(id); e.className = ''; void e.offsetWidth; e.className = c; }
  function floatText(t, x, y, bad) { var f = document.createElement('div'); f.className = 's5-float' + (bad ? ' s5-bad' : ''); f.textContent = t; f.style.left = x + 'px'; f.style.top = y + 'px'; $('bp-fx').appendChild(f); setTimeout(function () { f.remove(); }, 1400); }
  function hud() {
    var r = S.hp / HPMAX, f = $('bp-hpfill'), full = WORDS.length * DMG, left = full - S.done * DMG, t = '';
    $('bp-hp').textContent = S.hp; f.style.width = 100 * r + '%'; f.className = r > .5 ? 's5-good' : r > .25 ? 's5-mid' : 's5-low';
    $('bp-foefill').style.width = 100 * left / full + '%'; $('bp-foehp').textContent = left + ' / ' + full;
    WORDS.forEach(function (w, i) { t += '<i class="' + (i < S.done ? 'bp-on' : '') + '">★</i>'; }); $('bp-stars').innerHTML = t;
  }

  /* ---------- 流程 ---------- */
  function start() {
    var a = A(), s = a.get(), foe = 'octopus', keys = S && S.keys;
    $('bp-result').classList.remove('s5-show');
    S = { q: -1, done: 0, hp: HPMAX, busy: true, w: null, ci: 0, step: 'a', bad: 0, first: {}, keys: keys, blocks: [] };
    $('bp-me').src = $('bp-hero-img').src = SH().img('/game/' + s.lead + '.png'); $('bp-name').textContent = a.kt[s.lead].n;
    $('bp-foe-img').src = SH().img('/game/' + foe + '.png'); $('bp-foename').textContent = '注音關卡　野生 ' + a.kt[foe].n; $('bp-foe').className = $('bp-hero').className = '';
    SH().Voice.preload(WORDS.map(function (w) { return w.voice; }));
    hud(); next();
  }
  function next() {
    S.q++; S.w = WORDS[S.q]; S.ci = 0; S.step = 'a'; S.first[S.w.zh] = true;
    $('bp-pic').src = SH().img(S.w.img); $('bp-pic').alt = S.w.zh; ask(); say();
  }
  function steps(c) { return c.b ? ['a', 'b', 't'] : ['a', 't']; }
  // 國字旁邊的直寫注音；done：已經拼好的步驟數，here：正在拼
  function charHtml(c, done, here) {
    var st = steps(c), rows = '', n = 1 + c.b.length, h = 72, ta = done >= st.length;
    rows += done > 0 ? '<i>' + c.a + '</i>' : '<i class="bp-q' + (here ? ' bp-here' : '') + '">?</i>';
    if (c.b) for (var i = 0; i < c.b.length; i++) rows += done > 1 ? '<i>' + c.b[i] + '</i>' : '<i class="bp-q' + (here && done === 1 ? ' bp-here' : '') + '">?</i>';
    // 聲調位置：輕聲在最上面，其他在最後一個符號右上
    var top = 131 - n * h / 2, y = top + (n - 1) * h - 4, mark = '';
    if (ta) mark = c.t === 1 ? '' : c.t === 0 ? '<span style="position:absolute;left:16px;top:' + (top - 34) + 'px;width:42px;height:42px;display:block">' + svg(0) + '</span>' : svg(c.t).replace('<svg', '<svg style="top:' + y + 'px"');
    else mark = '<i class="bp-tq' + (here && done === st.length - 1 ? ' bp-here' : '') + '" style="top:' + y + 'px">?</i>';
    return '<div class="bp-char' + (here ? ' bp-cur' : '') + (ta ? ' bp-done' : '') + '"><b>' + c.c + '</b><div class="bp-col">' + rows + mark + '</div></div>';
  }
  function draw() {
    S.w.s.forEach(function (c, i) { var st = steps(c); $('bp-c' + i).innerHTML = charHtml(c, i < S.ci ? 9 : i > S.ci ? 0 : st.indexOf(S.step), i === S.ci && !S.all); });
    if (S.all) return;
    var c = S.w.s[S.ci], st = steps(c), now = st.indexOf(S.step), nm = { a: '子音', b: c.b.length > 1 ? '結合韻' : '韻母', t: '聲調' };
    $('bp-steps').innerHTML = st.map(function (k, i) { return '<span class="' + (i === now ? 'bp-now' : i < now ? 'bp-ok' : '') + '">' + (i < now ? '✓ ' : '') + nm[k] + '</span>'; }).join('<i>▶</i>');
  }
  function answer() { return S.w.s[S.ci][S.step]; }
  function choices() {
    var ans = answer(); if (S.step === 't') return [1, 2, 3, 4, 0];
    var p = S.step === 'a' ? POOL.a : ans.length > 1 ? POOL.bb : POOL.b;
    var out = [ans]; SH().shuffle(p).forEach(function (x) {
      if (out.length < 4 && out.indexOf(x) < 0 && !out.some(function (o) { return ALIKE.some(function (g) { return g.indexOf(x) >= 0 && g.indexOf(o) >= 0; }); })) out.push(x);
    });
    return SH().shuffle(out);
  }
  function ask() {
    S.all = false; draw(); S.bad = 0; var box = $('bp-blocks'); box.innerHTML = '';
    S.blocks = choices().map(function (v, i) {
      var b = document.createElement('button'), t = S.step === 't'; b.type = 'button'; b._v = v;
      b.className = 'bp-block' + (t ? ' bp-tone' : String(v).length > 1 ? ' bp-two' : ''); b.style.setProperty('--c1', COLORS[i][0]); b.style.setProperty('--c2', COLORS[i][1]);
      b.setAttribute('aria-label', t ? TONE[v][0] : v);
      b.innerHTML = t ? svg(v) + '<small>' + TONE[v][0] + '</small>' : '<span>' + String(v).split('').map(function (x) { return '<em style="font-style:normal">' + x + '</em>'; }).join('') + '</span>';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (S) S.keys = false; shoot(b); });
      b.addEventListener('click', function (e) { if (e.detail === 0) shoot(b); }); // 遙控器確認鍵
      box.appendChild(b); return b;
    });
    S.busy = false; if (S.keys) S.blocks[0].focus();
  }
  function beam(b) {
    var x0 = 250, y0 = 600, x = b.offsetLeft + b.offsetWidth / 2, y = 172 + b.offsetHeight / 2, e = document.createElement('div');
    e.className = 'bp-beam'; e.style.left = x0 + 'px'; e.style.top = y0 + 'px'; e.style.width = Math.hypot(x - x0, y - y0) + 'px'; e.style.transform = 'rotate(' + Math.atan2(y - y0, x - x0) + 'rad)';
    $('bp-fx').appendChild(e); setTimeout(function () { e.remove(); }, 330);
  }
  function shoot(b) {
    if (!S || S.busy || b.classList.contains('bp-off')) return;
    var me = S; SH().sfxUnlock(); beam(b); cls('bp-hero', 'bp-shoot');
    if (b._v !== answer()) {
      S.bad++; S.first[S.w.zh] = false; S.hp -= WRONG; if (S.hp <= 0) S.hp = HPMAX; hud();
      SH().sfx('bad'); b.classList.add('bp-no'); setTimeout(function () { b.classList.remove('bp-no'); b.classList.add('bp-off'); }, 450);
      floatText('-' + WRONG, 60, 500, true); msg('再聽一次，再試試看！', true); say();
      if (S.bad >= 2) S.blocks.forEach(function (x) { if (x._v === answer()) x.classList.add('bp-hint'); });
      return;
    }
    S.busy = true; SH().sfx('pop'); b.classList.add('bp-pop'); S.blocks.forEach(function (x) { if (x !== b) x.classList.add('bp-off'); });
    var st = steps(S.w.s[S.ci]), i = st.indexOf(S.step);
    if (i < st.length - 1) S.step = st[i + 1];
    else if (S.ci < S.w.s.length - 1) { S.ci++; S.step = 'a'; msg('「' + S.w.s[S.ci - 1].c + '」拼好了！'); }
    else return wordDone();
    draw(); wait(480).then(function () { if (me === S) ask(); });
  }
  function wordDone() {
    var me = S; S.all = true; S.ci = 9; draw(); SH().sfx('ok'); msg(S.w.zh + '，答對了！');
    wait(500).then(function () { if (me === S) return say(); })
      .then(function () { if (me !== S) return; cls('bp-hero', 'bp-attack'); return wait(320); })
      .then(function () { if (me !== S) return; S.done++; hud(); SH().sfx('hit'); cls('bp-foe', 'bp-hit'); floatText('-' + DMG, 1310, 500); return wait(900); })
      .then(function () { if (me !== S) return; if (S.done < WORDS.length) return next(); $('bp-foe').className = 'bp-down'; SH().sfx('win'); return wait(1000).then(function () { if (me === S) result(); }); });
  }
  function result() {
    var n = WORDS.filter(function (w) { return S.first[w.zh]; }).length;
    $('bp-result').innerHTML = '<div class="s5-card-big"><div class="s5-ribbon">注音關卡 過關！</div><div class="bp-list">' + WORDS.map(function (w) {
      return '<div class="' + (S.first[w.zh] ? 'bp-first' : '') + '"><img src="' + SH().img(w.img) + '" alt=""><div class="bp-row">' + w.s.map(function (c) { return charHtml(c, 9); }).join('') + '</div><div class="bp-star">' + (S.first[w.zh] ? '⭐ 一次答對' : '') + '</div></div>';
    }).join('') + '</div><div class="s5-row" style="display:flex;gap:24px"><button class="s5-btn s5-sub" id="bp-home" type="button">回地圖</button><button class="s5-btn s5-go" id="bp-again" type="button">再玩一次</button></div></div>';
    $('bp-result').classList.add('s5-show');
    $('bp-home').addEventListener('click', close); $('bp-again').addEventListener('click', function () { SH().sfx('tap'); start(); });
    if (S.keys) $('bp-again').focus(); S.score = n;
  }
  /* ---------- 遙控器 ---------- */
  function onKey(e) {
    if (!isOpen) return; var k = e.key;
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || e.keyCode === 461) { e.preventDefault(); e.stopPropagation(); return close(); }
    if (!/^Arrow/.test(k)) return; e.preventDefault(); e.stopPropagation(); if (!S) return; S.keys = true;
    var res = $('bp-result').classList.contains('s5-show'), cur = document.activeElement;
    if (!res && k === 'ArrowDown') return $(cur === $('bp-say') ? 'bp-back' : 'bp-say').focus();
    var l = res ? [$('bp-home'), $('bp-again')] : S.blocks, i = l.indexOf(cur);
    if (!res && k === 'ArrowUp' && cur === $('bp-back')) return $('bp-say').focus();
    if (i < 0) return l[0] && l[0].focus(); if (/Up|Down/.test(k)) return;
    l[(i + (k === 'ArrowRight' ? 1 : l.length - 1)) % l.length].focus();
  }
  window.BraveBpmf = { open: open, close: close, words: WORDS, _state: function () { return S; }, _answer: answer };
  (function entry() {
    if (!document.body || !A() || !A().get() || !SH() || !$('s9-enter')) return setTimeout(entry, 200);
    var b = document.createElement('button'); b.id = 'bp-enter'; b.type = 'button'; b.textContent = 'ㄅㄆㄇ 注音打方塊（試玩）'; b.addEventListener('click', open); document.body.appendChild(b);
    (function vis() { b.style.display = getComputedStyle($('s9-enter')).display === 'none' ? 'none' : ''; setTimeout(vis, 400); })();
  })();
})();
