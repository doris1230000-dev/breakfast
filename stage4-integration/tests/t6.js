const { chromium, devices } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const errs=[];
  let p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('http://localhost:8766/integrated/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.setItem('bpmf-hero-v2', JSON.stringify({v:2,hero:'boy',lead:'fox',mons:{fox:200},seen:{fox:1},gold:500,balls:3,food:2,correct:80,wins:20,crown:false,done:{},coach:true,zoneWins:{},items:{},bossDefeated:{dawn:true,creek:true,castle:true},zone:'frost',x:.9,y:.58,areas:{}})));
  await p.reload(); await p.waitForTimeout(4000); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  console.log('frost spots', await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent).join(' | ')));
  await p.evaluate(()=>[...document.querySelectorAll('.spot')].find(x=>/氣球尋物/.test(x.textContent)).click()); await p.waitForTimeout(2500);
  console.log('after gate zone:', await p.evaluate(()=>__braveApi.get().zone));
  await p.evaluate(()=>[...document.querySelectorAll('.spot')].find(x=>/冰霜/.test(x.textContent)).click()); await p.waitForTimeout(2500);
  console.log('back west zone:', await p.evaluate(()=>__braveApi.get().zone));
  // castle player gate rule unchanged
  await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bpmf-hero-v2')); s.zone='castle'; s.bossDefeated={dawn:true,creek:true}; s.x=.9; localStorage.setItem('bpmf-hero-v2',JSON.stringify(s));});
  await p.reload(); await p.waitForTimeout(4000); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  await p.evaluate(()=>[...document.querySelectorAll('.spot')].find(x=>/冰霜/.test(x.textContent)).click()); await p.waitForTimeout(2500);
  console.log('castle->frost without boss stays:', await p.evaluate(()=>__braveApi.get().zone));
  // keyboard: open stage4, arrows, escape back to map
  await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bpmf-hero-v2')); s.zone='balloon'; s.x=.36; localStorage.setItem('bpmf-hero-v2',JSON.stringify(s));});
  await p.reload(); await p.waitForTimeout(4000); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  console.log('Enter on findit spot opens stage4:', await p.evaluate(()=>document.getElementById('s4')&&document.getElementById('s4').classList.contains('s4-open')));
  const x0 = await p.evaluate(()=>__braveApi.get().x);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600);
  console.log('map did not move while open:', x0 === await p.evaluate(()=>__braveApi.get().x), 'focused:', await p.evaluate(()=>document.activeElement.textContent.trim().slice(0,10)));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  console.log('Escape closes:', await p.evaluate(()=>!document.getElementById('s4').classList.contains('s4-open') && __braveApi.screen()));
  await p.close();
  // devices
  for (const [name, opt] of [['iphone', {...devices['iPhone 13 landscape']}], ['tv', {viewport:{width:1920,height:1080}}], ['ipad',{...devices['iPad (gen 7) landscape']}]]) {
    const c = await b.newContext(opt); const q = await c.newPage(); q.on('pageerror', e => errs.push(name+' PAGEERR ' + e.message));
    await q.goto('http://localhost:8766/preview/index.html#stage4-play'); await q.waitForTimeout(4500);
    await q.evaluate(()=>document.getElementById('s4-st-go').click());
    await q.waitForFunction(() => document.querySelectorAll('#s4-choices .s4-balloon').length>0, null, {timeout:30000}); await q.waitForTimeout(1500);
    const r = await q.evaluate(()=>{const s=document.getElementById('s4-stage').getBoundingClientRect(); return [innerWidth,innerHeight,Math.round(s.width),Math.round(s.height),(s.width/s.height).toFixed(3)];});
    console.log(name, 'viewport/stage', r.join(' '));
    await q.screenshot({path:SP+'d_'+name+'.png'}); await c.close();
  }
  console.log(errs.join('\n')||'no page errors');
  await b.close();
})();
