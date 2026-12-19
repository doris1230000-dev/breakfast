const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>{localStorage.clear(); localStorage.setItem('bpmf-stage4-v1',JSON.stringify({v:1,cleared:{'初級1':1,'初級2':1,'初級3':1,'中級1':1,'中級2':1,'中級3':1,'進階':1}}));}); await p.reload(); await p.waitForTimeout(4500);
  await p.evaluate(()=>BraveStage4.open('高級')); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('s4-st-go').click());
  for(let i=0;i<20;i++){ await p.waitForFunction(()=>{const S=BraveStage4._debug.state(); return document.getElementById('s4-result').classList.contains('s4-show')||(S&&!S.busy&&document.querySelectorAll('#s4-choices .s4-balloon').length)},null,{timeout:60000});
    if(await p.evaluate(()=>document.getElementById('s4-result').classList.contains('s4-show'))) break; const q=await p.evaluate(()=>BraveStage4._debug.state().q);
    await p.evaluate(()=>{const S=BraveStage4._debug.state(); [...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key===S.qs[S.q].key).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});
    await p.waitForFunction(q=>{const S=BraveStage4._debug.state(); return S.q>q||document.getElementById('s4-result').classList.contains('s4-show')},q,{timeout:60000}); }
  await p.waitForTimeout(2500); await p.evaluate(()=>{[...document.querySelectorAll('button')].filter(b=>/太棒了/.test(b.textContent)).forEach(b=>b.click());}); await p.waitForTimeout(500); await p.evaluate(()=>document.getElementById('s4-r-map').click()); await p.waitForTimeout(800); await p.screenshot({path:SP+'H_world.png'}); console.log('sky', await p.evaluate(()=>BraveStage4.world.has('sky')), 'hp5', await p.evaluate(()=>BraveStage4.hp.get(5).hp));
  await p.evaluate(()=>document.getElementById('s4-world-go').click()); await p.waitForTimeout(400); await p.screenshot({path:SP+'H_map.png'});
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
