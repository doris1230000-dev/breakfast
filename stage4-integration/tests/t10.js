const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p = await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(4500);
  console.log('tags', await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent).join(' | ')));
  await p.screenshot({path:SP+'L1_map.png'});
  await p.evaluate(()=>BraveStage4.open('中級')); await p.waitForTimeout(400);
  console.log('open 中級 while locked → opened?', await p.evaluate(()=>!!document.querySelector('#s4.s4-open')), '| toast:', await p.evaluate(()=>document.body.innerText.match(/先打贏[^\n]*/)?.[0]));
  const foes=new Set(); for(let i=0;i<8;i++){ await p.evaluate(()=>{BraveStage4.close();BraveStage4.open('初級');}); await p.waitForTimeout(150); foes.add(await p.evaluate(()=>document.getElementById('s4-st-tag').textContent)); }
  console.log('foes', [...foes].join(' ; '));
  await p.evaluate(()=>BraveStage4.close()); await p.reload(); await p.waitForTimeout(4500);
  await p.evaluate(()=>BraveStage4.open('初級')); await p.waitForTimeout(400);
  await p.screenshot({path:SP+'L2_start.png'});
  await p.evaluate(()=>document.getElementById('s4-st-go').click());
  for (let q=0;q<5;q++){ await p.waitForFunction(()=>{const S=BraveStage4._debug.state(); return (S&&!S.busy&&document.querySelectorAll('#s4-choices .s4-balloon').length)||(S&&S.foeHp<=0);},null,{timeout:40000}); if (await p.evaluate(()=>BraveStage4._debug.state().foeHp<=0)) {console.log('KO after',q,'questions'); break;}
    await p.evaluate(()=>{const S=BraveStage4._debug.state(); const k=S.qs[S.q].key; [...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key===k).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});
    await p.waitForFunction(qq=>{const S=BraveStage4._debug.state(); return !S||S.q>qq;},q,{timeout:40000}); }
  await p.waitForTimeout(3500);
  console.log('result msg:', await p.evaluate(()=>document.getElementById('s4-r-catch').textContent), '| progress', await p.evaluate(()=>localStorage.getItem('bpmf-stage4-v1')));
  await p.screenshot({path:SP+'L3_result.png'});
  await p.evaluate(()=>BraveStage4.close()); await p.waitForTimeout(600);
  console.log('tags after', await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent).join(' | ')));
  await p.evaluate(()=>BraveStage4.open('中級')); await p.waitForTimeout(300);
  console.log('中級 opens now?', await p.evaluate(()=>!!document.querySelector('#s4.s4-open')), await p.evaluate(()=>[...document.querySelectorAll('#s4-diff button')].map(b=>b.innerText.replace(/\n/g,' ')).join(' | ')));
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
