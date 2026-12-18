/* =========================================================
 * 勇者大冒險－FIND IT 戰鬥試玩版
 * 獨立原型：不讀寫任何正式遊戲資料（不使用 localStorage）。
 * 模組化設計：Stage（縮放）/ Voice（語音）/ Sfx（音效）/ Battle（戰鬥流程）
 * ========================================================= */
(function () {
  'use strict';

  var AUDIO = window.FINDIT_AUDIO;
  var QUESTIONS = window.FINDIT_QUESTIONS;
  var ITEM_PATH = 'assets/items/';
  var $ = function (id) { return document.getElementById(id); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------------- Stage：16:9 等比縮放 ---------------- */
  var stage = $('stage'), scale = 1;
  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    scale = Math.min(w / 1600, h / 900);
    stage.style.transform = 'scale(' + scale + ')';
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  fit();
  // 取得元素在舞台座標系中的中心點
  function centerOf(el) {
    var s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height / 2 - s.top) / scale };
  }

  /* ---------------- Voice：Lauren 語音（單一 audio 元素，iOS/電視相容） ---------------- */
  var Voice = (function () {
    var el = new Audio();
    el.preload = 'auto';
    var btn = $('btn-replay');
    var token = 0;
    // 預先載入所有語音檔（讓電視/手機播放更即時）
    var cache = [];
    function preload() {
      var list = [AUDIO.intro, AUDIO.combo, AUDIO.tryAgain, AUDIO.victory].concat(AUDIO.praise);
      Object.keys(AUDIO.find).forEach(function (k) { list.push(AUDIO.find[k]); });
      list.forEach(function (src) { var a = new Audio(); a.preload = 'auto'; a.src = src; cache.push(a); });
    }
    function play(src) {
      var my = ++token;
      return new Promise(function (resolve) {
        if (!src) return resolve();
        var done = false;
        function finish() { if (done) return; done = true; if (my === token) btn.classList.remove('playing'); resolve(); }
        try { el.pause(); } catch (e) {}
        el.onended = finish;
        el.onerror = function () { toast('找不到語音檔：' + src); finish(); };
        el.src = src;
        btn.classList.add('playing');
        var p = el.play();
        if (p && p.catch) p.catch(function () { toast('語音需要點一下畫面才能播放 🔊'); finish(); });
        setTimeout(finish, 7000); // 保險：避免卡住流程
      });
    }
    function stop() { token++; try { el.pause(); } catch (e) {} btn.classList.remove('playing'); }
    return { play: play, stop: stop, preload: preload };
  })();

  /* ---------------- Sfx：WebAudio 合成音效（非語音，輕量） ---------------- */
  var Sfx = (function () {
    var ctx = null;
    function unlock() {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      if (!ctx) ctx = new C();
      if (ctx.state === 'suspended') ctx.resume();
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      if (!ctx) return;
      var t = ctx.currentTime + (delay || 0);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(dur, vol) {
      if (!ctx) return;
      var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol || 0.25;
      s.buffer = buf; s.connect(g); g.connect(ctx.destination); s.start();
    }
    return {
      unlock: unlock,
      tap: function () { tone(660, 0.08, 'triangle', 0.15); },
      correct: function () { tone(784, 0.12, 'triangle', 0.2); tone(1046, 0.18, 'triangle', 0.2, null, 0.1); },
      charge: function () { tone(220, 0.5, 'sawtooth', 0.06, 880); },
      whoosh: function () { tone(500, 0.35, 'sine', 0.12, 1500); },
      hit: function () { noise(0.25, 0.35); tone(160, 0.25, 'square', 0.15, 60); },
      wrong: function () { tone(392, 0.18, 'sine', 0.15); tone(330, 0.28, 'sine', 0.15, null, 0.16); },
      combo: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.15, 'square', 0.08, null, i * 0.07); }); },
      win: function () { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.18, null, i * 0.13); }); },
      coin: function () { tone(1318, 0.08, 'square', 0.06); tone(1760, 0.12, 'square', 0.06, null, 0.06); }
    };
  })();

  /* ---------------- 小工具 ---------------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:absolute;left:50%;top:120px;transform:translateX(-50%);z-index:50;background:#000c;color:#fff;font-size:26px;padding:12px 26px;border-radius:20px;pointer-events:none';
    stage.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  function setPose(el, pose, ms) {
    el.classList.remove('idle', 'charge', 'attack', 'hit', 'hurt', 'taunt');
    void el.offsetWidth; el.classList.add(pose);
    if (ms) setTimeout(function () { el.classList.remove(pose); if (!el.classList.contains('defeat') && !el.classList.contains('victory')) el.classList.add('idle'); }, ms);
  }

  /* ---------------- Battle ---------------- */
  var hero = $('hero'), enemy = $('enemy'), choicesEl = $('choices'), field = $('battlefield'), fx = $('fx-layer');
  var S;
  function resetState() {
    clearBalloons();
    S = { frozen: false, q: 0, enemyHp: 100, heroHp: 100, combo: 0, maxCombo: 0, mistakes: 0, busy: true, praiseIdx: 0 };
    hero.className = 'monster hero idle'; enemy.className = 'monster enemy idle';
    $('q-total').textContent = QUESTIONS.length;
    updateHud();
  }
  function updateHud() {
    $('q-now').textContent = Math.min(S.q + 1, QUESTIONS.length);
    $('enemy-hp').textContent = S.enemyHp; $('hero-hp').textContent = S.heroHp;
    $('enemy-hp-fill').style.width = S.enemyHp + '%'; $('enemy-hp-ghost').style.width = S.enemyHp + '%';
    $('hero-hp-fill').style.width = S.heroHp + '%';
    $('combo-num').textContent = S.combo;
    $('combo-pill').classList.toggle('on', S.combo > 0);
  }

  function currentQ() { return QUESTIONS[S.q]; }

  /* ---------------- 氣球：物品包在氣球裡，從天空飄落 ---------------- */
  var COLORS = ['#ff6b6b', '#4dabff', '#ffc93c', '#7ed957', '#c77dff', '#ff8fc8'];
  var balloons = [], rafId = 0, lastT = 0;
  var FALL_TOP = -280, FALL_BOTTOM = 800; // 800 以下會躲到下方面板後面，再從上方重新出現

  function renderChoices() {
    var q = currentQ();
    var ids = shuffle([q.answer].concat(q.options));
    var n = ids.length;
    var speed = 70 + S.q * 7;                 // 越後面的題目飄得稍快
    choicesEl.innerHTML = '';
    balloons = [];
    var lanes = shuffle(ids.map(function (_, i) { return i; }));
    ids.forEach(function (id, i) {
      var b = document.createElement('button');
      b.className = 'balloon';
      b.dataset.id = id;
      b.setAttribute('aria-label', '氣球 ' + (i + 1)); // 不顯示答案文字
      b.style.setProperty('--c', COLORS[i % COLORS.length]);
      b.innerHTML = '<span class="skin"><img src="' + ITEM_PATH + id + '.svg" alt=""></span><span class="knot"></span><span class="string"></span>';
      // 觸控用 pointerdown（移動中的目標更好點）；電視遙控器 OK 鍵走 click
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); onPick(b); });
      b.addEventListener('click', function (e) { if (e.detail === 0) onPick(b); });
      choicesEl.appendChild(b);
      var laneW = 1360 / n;
      balloons.push({
        el: b, id: id,
        baseX: 120 + laneW * lanes[i] + laneW / 2 - 95 + (Math.random() - .5) * laneW * .25,
        y: -220 + Math.random() * 120 - (i % 2) * 150,
        v: speed * (0.85 + Math.random() * 0.3),
        ph: Math.random() * 6.28, alive: true
      });
    });
    place(0);
    if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(tick); }
  }
  function place(dt) {
    balloons.forEach(function (o) {
      if (!o.alive) return;
      if (dt) {
        o.y += o.v * dt; o.ph += dt * 1.6;
        if (o.y > FALL_BOTTOM) { o.y = FALL_TOP - Math.random() * 120; } // 沒點到也沒關係，會再飄下來
      }
      var x = o.baseX + Math.sin(o.ph) * 28;
      o.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) rotate(' + (Math.sin(o.ph) * 6).toFixed(1) + 'deg)';
    });
  }
  function tick(t) {
    var dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    if (!S.frozen) place(dt);
    rafId = balloons.length ? requestAnimationFrame(tick) : 0;
  }
  function clearBalloons() { balloons = []; choicesEl.innerHTML = ''; }
  function balloonOf(el) { for (var i = 0; i < balloons.length; i++) if (balloons[i].el === el) return balloons[i]; }
  function popBalloon(btn) { // 氣球破掉的小特效
    var c = centerOf(btn.querySelector('.skin'));
    var b = document.createElement('div'); b.className = 'pop-ring'; b.style.left = c.x + 'px'; b.style.top = c.y + 'px';
    stage.appendChild(b); setTimeout(function () { b.remove(); }, 500);
  }

  function speakQuestion() { return Voice.play(AUDIO.find[currentQ().answer]); }

  function startQuestion() {
    S.busy = true;
    updateHud();
    renderChoices();
    return wait(650).then(function () { S.busy = false; speakQuestion(); });
  }

  function banner(text, bad) {
    var b = $('banner');
    b.textContent = text;
    b.className = 'banner' + (bad ? ' bad' : '');
    void b.offsetWidth; b.classList.add('show');
  }

  function onPick(btn) {
    if (S.busy || btn.classList.contains('wrong') || btn.classList.contains('popped')) return;
    Sfx.tap();
    if (btn.dataset.id === currentQ().answer) correct(btn); else wrong(btn);
  }

  function wrong(btn) {
    S.mistakes++; S.combo = 0; updateHud();
    btn.classList.add('wrong');
    var o = balloonOf(btn);
    Sfx.wrong();
    // 答錯的氣球洩氣飄走，剩下的繼續飄，可以再選
    setTimeout(function () { if (o) o.alive = false; btn.classList.add('gone'); }, 700);
    banner('TRY AGAIN!', true);
    setPose(enemy, 'taunt', 650);
    // 溫和：我方只受到小擦傷，HP 最低保持 30，絕不會輸掉
    S.heroHp = Math.max(30, S.heroHp - 6);
    setTimeout(function () { setPose(hero, 'hurt', 500); updateHud(); }, 250);
    Voice.play(AUDIO.tryAgain);
  }

  function correct(btn) {
    S.busy = true;
    Voice.stop();
    var q = currentQ();
    S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
    S.frozen = true; // 氣球全部停住
    Array.prototype.forEach.call(choicesEl.children, function (c) { if (c !== btn) c.classList.add('leave'); });

    // 1) 氣球破掉 → 正確物品發光 + GREAT JOB!
    popBalloon(btn);
    btn.classList.add('popped', 'correct');
    Sfx.correct();
    banner('GREAT JOB!');
    wait(450).then(function () {
      // 2) 我方怪獸蓄力
      setPose(hero, 'charge'); Sfx.charge();
      return wait(500);
    }).then(function () {
      // 3) 物品飛向敵方怪獸
      var src = btn.querySelector('.skin');
      setPose(hero, 'attack', 520);
      var pr = flyItem(src, q.answer);
      btn.style.visibility = 'hidden';
      return pr;
    }).then(function () {
      // 4) 敵方受擊 + 傷害數字 + HP 減少
      var bonus = S.combo >= 2 ? (S.combo - 1) * 2 : 0; // 連擊加成（顯示用）
      var dmg = Math.min(S.enemyHp, q.damage);
      if (S.q === QUESTIONS.length - 1) dmg = S.enemyHp; // 最後一題一定歸零
      hitEnemy(dmg, bonus);
      S.enemyHp -= dmg;
      updateHud();
      // 5) COMBO 特效（第 4 題起為強化版）
      if (S.combo >= 2) return wait(350).then(function () { comboFx(S.combo, S.q >= 3); });
    }).then(function () {
      return wait(300);
    }).then(function () {
      // 6) Lauren 鼓勵語音
      var praise = AUDIO.praise[S.praiseIdx++ % AUDIO.praise.length];
      return Voice.play(S.combo >= 3 && S.q < QUESTIONS.length - 1 ? AUDIO.combo : praise);
    }).then(function () {
      S.q++; S.frozen = false; clearBalloons();
      if (S.q >= QUESTIONS.length) return victory();
      startQuestion();
    });
  }

  function flyItem(btn, id) {
    return new Promise(function (resolve) {
      var from = centerOf(btn), to = centerOf(enemy);
      to.y -= 30;
      var f = document.createElement('div');
      f.className = 'fly';
      f.innerHTML = '<img src="' + ITEM_PATH + id + '.svg" alt="">';
      f.style.left = (from.x - 75) + 'px'; f.style.top = (from.y - 75) + 'px';
      stage.appendChild(f);
      Sfx.whoosh();
      var dx = to.x - from.x, dy = to.y - from.y;
      var anim = f.animate ? f.animate([
        { transform: 'translate(0,0) scale(1) rotate(0)' },
        { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 220) + 'px) scale(1.3) rotate(200deg)', offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7) rotate(420deg)' }
      ], { duration: 650, easing: 'ease-in', fill: 'forwards' }) : null;
      var end = function () { f.remove(); resolve(); };
      if (anim) anim.onfinish = end;
      else { // 舊瀏覽器（部分電視）退回 CSS transition
        f.style.transition = 'transform .65s ease-in';
        requestAnimationFrame(function () { f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.7) rotate(420deg)'; });
        setTimeout(end, 680);
      }
    });
  }

  function hitEnemy(dmg, bonus) {
    var c = centerOf(enemy);
    Sfx.hit();
    setPose(enemy, 'hit', 600);
    restartAnim(field, 'shake');
    var b = document.createElement('div'); b.className = 'burst'; b.style.left = c.x + 'px'; b.style.top = (c.y - 20) + 'px'; fx.appendChild(b);
    for (var i = 0; i < 10; i++) {
      var s = document.createElement('div'); s.className = 'spark';
      var a = (Math.PI * 2 * i) / 10, r = 140 + Math.random() * 60;
      s.style.left = c.x + 'px'; s.style.top = (c.y - 20) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      s.style.background = i % 2 ? '#ffe14a' : '#ff8a3a';
      fx.appendChild(s);
    }
    var d = document.createElement('div'); d.className = 'dmg';
    d.innerHTML = '-' + dmg + (bonus ? '<small>COMBO +' + bonus + '!</small>' : '');
    d.style.left = (c.x - 70) + 'px'; d.style.top = (c.y - 190) + 'px';
    fx.appendChild(d);
    setTimeout(function () { fx.innerHTML = ''; }, 1200);
  }

  function comboFx(n, mega) {
    var el = $('combo-burst');
    el.textContent = n + ' COMBO!' + (mega ? ' 🔥' : '');
    el.className = mega ? 'mega' : '';
    void el.offsetWidth; el.classList.add('show');
    restartAnim($('combo-pill'), 'pop');
    Sfx.combo();
    if (mega) {
      var f = document.createElement('div'); f.className = 'flash-screen'; field.appendChild(f);
      setTimeout(function () { f.remove(); }, 400);
    }
  }

  function victory() {
    S.busy = true;
    choicesEl.innerHTML = '';
    enemy.className = 'monster enemy defeat';
    return wait(900).then(function () {
      hero.className = 'monster hero victory';
      banner('VICTORY!');
      Sfx.win();
      Voice.play(AUDIO.victory);
      return wait(2200);
    }).then(showResult);
  }

  function showResult() {
    var stars = S.mistakes === 0 ? 3 : S.mistakes <= 2 ? 2 : 1;
    var coin = 50 + stars * 30 + S.maxCombo * 10, exp = 40 + stars * 20;
    $('screen-result').classList.add('show');
    var starEls = $('stars').children;
    for (var i = 0; i < 3; i++) starEls[i].className = '';
    for (var j = 0; j < stars; j++) (function (k) { setTimeout(function () { starEls[k].className = 'on'; Sfx.coin(); }, 400 + k * 350); })(j);
    countUp($('r-coin'), coin, 1400);
    countUp($('r-exp'), exp, 1400);
    $('r-combo').textContent = S.maxCombo;
    $('exp-fill').style.width = '35%';
    setTimeout(function () { $('exp-fill').style.width = Math.min(100, 35 + exp / 2) + '%'; }, 300);
  }
  function countUp(el, to, ms) {
    var t0 = performance.now();
    (function step(t) { var p = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * p); if (p < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------------- 開始 / 重玩 ---------------- */
  function begin() {
    resetState();
    choicesEl.innerHTML = '';
    enemy.style.transition = 'opacity .6s';
    enemy.style.opacity = '0';
    setTimeout(function () { enemy.style.opacity = '1'; setPose(enemy, 'taunt', 650); }, 200);
    // 開場語音必須在點擊事件中同步呼叫 play()，iPhone 才會允許之後的語音
    return Voice.play(AUDIO.intro).then(startQuestion);
  }

  $('btn-start').addEventListener('click', function () {
    Sfx.unlock(); Voice.preload();
    $('screen-start').classList.remove('show');
    begin(); // 在使用者點擊的同一個事件中開始播放 → iPhone / 電視可解鎖音訊
  });
  $('btn-again').addEventListener('click', function () {
    Sfx.unlock();
    $('screen-result').classList.remove('show');
    begin();
  });
  $('btn-replay').addEventListener('click', function () {
    Sfx.unlock();
    if (S && !S.busy && S.q < QUESTIONS.length) speakQuestion();
  });
  // 電視遙控器：方向鍵移動焦點、OK 鍵選擇（button 原生支援 Enter）
  document.addEventListener('keydown', function (e) {
    var list = Array.prototype.slice.call(choicesEl.children);
    if (!list.length) return;
    var i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowRight') { (list[i + 1] || list[0]).focus(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { (list[i - 1] || list[list.length - 1]).focus(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { $('btn-replay').focus(); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { (list[0]).focus(); e.preventDefault(); }
  });
})();
