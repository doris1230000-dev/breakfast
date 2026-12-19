const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
async function win(p){ await p.evaluate(()=>document.getElementById('s4-st-go').click());
  for (let q=0;q<6;q++){ await p.waitForFunction(()=>{const S=BraveStage4._debug.state(); return (S&&!S.busy&&document.querySelectorAll('#s4-choices .s4-balloon').length)||(S&&S.foeHp<=0);},null,{timeout:40000});
    if (await p.evaluate(()=>BraveStage4._debug.state().foeHp<=0)) break;
    if (q===0){ await p.waitForTimeout(1600); await p.screenshot({path:SP+'W_word.png'}); }
    await p.evaluate(()=>{const S=BraveStage4._debug.state(); const k=S.qs[S.q].key; [...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key===k).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});
    await p.waitForFunction(qq=>{const S=BraveStage4._debug.state(); return !S||S.q>qq||S.foeHp<=0;},q,{timeout:40000}); }
  await p.waitForFunction(()=>document.getElementById('s4-result').classList.contains('s4-show'),null,{timeout:20000}); }
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p = await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(4500);
  console.log('tags', await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent).join(' | ')));
  await p.screenshot({path:SP+'W_map.png'});
  await p.evaluate(()=>BraveStage4.open('初級1')); await p.waitForTimeout(400);
  await p.screenshot({path:SP+'W_start.png'});
  await win(p);
  const foe = await p.evaluate(()=>BraveStage4._debug.state().foe);
  console.log('result:', await p.evaluate(()=>document.getElementById('s4-r-catch').textContent), '| ball btn:', await p.evaluate(()=>document.getElementById('s4-r-ball').textContent));
  await p.evaluate(()=>document.getElementById('s4-r-ball').click()); await p.waitForTimeout(400);
  console.log('after catch:', await p.evaluate(()=>document.getElementById('s4-r-catch').textContent), 'gold', await p.evaluate(()=>__braveApi.get().gold));
  await p.screenshot({path:SP+'W_catch.png'});
  // simulate 3 more catches of same foe via hook, then one more in battle-like flow
  await p.evaluate(f=>{ __braveWordLog; window.__braveCatch(f); window.__braveCatch(f); window.__braveCatch(f); }, foe);
  console.log('count', await p.evaluate(f=>BraveStage4.catchCount(f),foe), 'evolve?', await p.evaluate(f=>BraveStage4.canEvolve(f),foe), '| toast:', await p.evaluate(()=>(document.body.innerText.match(/🌟[^\n]*/)||[''])[0]));
  await p.evaluate(()=>BraveStage4.close()); await p.waitForTimeout(500);
  console.log('tags after win', await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent).join(' | ')));
  await p.evaluate(()=>BraveStage4.open('初級3')); await p.waitForTimeout(300);
  console.log('初級3 opens?', await p.evaluate(()=>!!document.querySelector('#s4.s4-open')));
  // original battle repeat catch: owned monster in dawn
  await p.evaluate(()=>{const s=__braveApi.get(); __braveApi.set(Object.assign({},s,{zone:'dawn',x:.1,mons:Object.assign({},s.mons,{rabbit:0,dino:0,bee:0}),balls:9}));});
  const sv = await p.evaluate(()=>JSON.stringify(__braveApi.get())); const cc = await p.evaluate(()=>localStorage.getItem('bpmf-catches-v1'));
  await p.goto('http://localhost:8766/integrated/index.html'); await p.waitForTimeout(800);
  await p.evaluate(([a,c])=>{localStorage.setItem('bpmf-hero-v2',a); localStorage.setItem('bpmf-catches-v1',c);},[sv,cc]);
  await p.reload(); await p.waitForTimeout(4500); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  await p.evaluate(()=>[...document.querySelectorAll('.spot')].find(x=>/？？？|野生/.test(x.textContent)).click()); await p.waitForTimeout(3000);
  for (let i=0;i<20;i++){ const st=await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent).join('|')); if (/交朋友/.test(st)) break;
    await p.evaluate(i=>{const q=[...document.querySelectorAll('button.qbtn')]; if(q.length) q[i%q.length].click();}, i); await p.waitForTimeout(1500); }
  const foe2 = await p.evaluate(()=>document.body.innerText.match(/野生(\S+)/)?.[1]);
  const before = await p.evaluate(()=>localStorage.getItem('bpmf-catches-v1'));
  const has = await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/交朋友/.test(x.textContent)); if(b){b.click(); return true;} return false;});
  await p.waitForTimeout(1800);
  console.log('original battle foe', foe2, 'catch button shown for owned monster:', has, '| catches', before, '→', await p.evaluate(()=>localStorage.getItem('bpmf-catches-v1')));
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
