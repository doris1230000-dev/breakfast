// 第四階段：錯題池 / 錯題重出 / 位置隨機 / 跨回合熟練度 / 聽力解鎖 / 重新整理後紀錄保留
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const st = p => p.evaluate(()=>{const S=BraveStage4._debug.state(); return S&&{q:S.q,n:S.qs.length,busy:S.busy,hp:S.foeHp,key:S.qs[S.q]&&S.qs[S.q].key,base:S.baseN};});
async function ready(p){ await p.waitForFunction(()=>{const S=BraveStage4._debug.state(); return document.getElementById('s4-result').classList.contains('s4-show')||(S&&!S.busy&&document.querySelectorAll('#s4-choices .s4-balloon:not(.s4-gone)').length);},null,{timeout:60000}); }
function pop(p, right){ return p.evaluate(r=>{const S=BraveStage4._debug.state(); const k=S.qs[S.q].key; const bs=[...document.querySelectorAll('#s4-choices .s4-balloon:not(.s4-gone):not(.s4-wrong)')];
  const b = r ? bs.find(x=>x.dataset.key===k) : bs.find(x=>x.dataset.key!==k); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return b.dataset.key;}, right); }
async function play(p, plan){ // plan: array of 'R' or 'W' per base question (W = 先答錯一次再答對)
  await p.evaluate(()=>document.getElementById('s4-st-go').click());
  const pos=[]; let i=0;
  while (true){ await ready(p); if (await p.evaluate(()=>document.getElementById('s4-result').classList.contains('s4-show'))) break;
    const s=await st(p);
    pos.push(await p.evaluate(k=>{const b=[...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key===k); return Math.round(parseFloat(b.style.left)||b.getBoundingClientRect().x);}, s.key));
    const mode = s.q < s.base ? plan[s.q] : 'R';
    if (mode==='W'){ await pop(p,false); await p.waitForTimeout(300);
      if (i++===0){ await p.waitForTimeout(700); await p.screenshot({path:SP+'R_answer.png'}); console.log('answer card:', await p.evaluate(()=>document.getElementById('s4-answer').innerText.replace(/\n/g,' '))); }
      await ready(p); }
    await pop(p,true);
    await p.waitForFunction(q=>{const S=BraveStage4._debug.state(); return S.q>q||document.getElementById('s4-result').classList.contains('s4-show');}, s.q, {timeout:60000}); }
  const S = await p.evaluate(()=>{const S=BraveStage4._debug.state(); return {keys:S.qs.map(w=>w.key),n:S.qs.length,base:S.baseN,passed:S.passed,ft:S.firstTry,msg:document.getElementById('s4-r-catch').textContent};});
  return Object.assign(S,{pos}); }
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p = await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(800);
  await p.evaluate(()=>{localStorage.clear();}); await p.reload(); await p.waitForTimeout(4500);
  const heroBefore = await p.evaluate(()=>localStorage.getItem('bpmf-hero-v2'));
  // 回合1：答錯 3 題 → 不應開通
  await p.evaluate(()=>BraveStage4.open('初級1')); await p.waitForTimeout(400);
  let r = await play(p, ['W','W','W','R','R']);
  console.log('R1 qs', r.n, '(base', r.base+') passed', r.passed, 'firstTry', r.ft, '|', r.msg);
  console.log('pool', await p.evaluate(()=>JSON.stringify(BraveStage4._debug.stats().pool)));
  await p.evaluate(()=>BraveStage4.close()); await p.waitForTimeout(400);
  console.log('初級2 locked?', await p.evaluate(()=>BraveStage4.isLocked('初級2')));
  // 重新整理 → 紀錄要在
  await p.reload(); await p.waitForTimeout(4500);
  const stats = await p.evaluate(()=>BraveStage4._debug.stats());
  const ws = Object.entries(stats.words||stats).filter(([k,v])=>v&&v.listenWrong).map(([k,v])=>k+':R'+v.listenRight+'/W'+v.listenWrong+'/m'+v.mastery);
  console.log('after reload wrong words', ws.join(' '), 'pool', JSON.stringify(stats.pool));
  // 回合2：全對 → 開通；錯題池單字應被優先出題
  await p.evaluate(()=>BraveStage4.open('初級1')); await p.waitForTimeout(400);
  r = await play(p, ['R','R','R','R','R']);
  console.log('R2 asked', r.keys.join(','), 'contains pool?', stats.pool.every(k=>r.keys.includes(k)));
  console.log('R2 passed', r.passed, r.msg, 'pool now', await p.evaluate(()=>JSON.stringify(BraveStage4._debug.stats().pool)));
  const s2 = await p.evaluate(()=>BraveStage4._debug.stats());
  console.log('mastery', Object.entries(s2.words||s2).filter(([k,v])=>v&&v.mastery).map(([k,v])=>k+':'+v.mastery).join(' '));
  console.log('初級2 locked?', await p.evaluate(()=>BraveStage4.isLocked('初級2')));
  // 位置分布：正確氣球不能固定在同一處
  const all=[]; for (let k=0;k<3;k++){ await p.evaluate(()=>BraveStage4.close()); await p.evaluate(()=>BraveStage4.open('初級1')); await p.waitForTimeout(300); const rr=await play(p,['R','R','R','R','R']); all.push(...rr.pos);} 
  console.log('answer x positions distinct', new Set(all.map(x=>Math.round(x/100))).size, 'of', all.length);
  console.log('hero save untouched except rewards:', JSON.parse(heroBefore||'{}').zone, '->', await p.evaluate(()=>__braveApi.get().zone));
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
