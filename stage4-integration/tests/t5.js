const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs=[]; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  // A) fresh player, release build: title screen
  await p.goto('http://localhost:8766/integrated/index.html');
  await p.waitForTimeout(4000);
  await p.screenshot({path:SP+'r1_title.png'});
  console.log('fresh buttons:', await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,12).join(' | ')));
  console.log('preview hook absent:', await p.evaluate(()=>!window.BRAVE_PREVIEW_ROUTE && !document.querySelector('script[src*=preview]')));
  // B) existing player in creek (stage 2)
  await p.evaluate(()=>{ localStorage.setItem('bpmf-hero-v2', JSON.stringify({v:2,hero:'girl',lead:'turtle',mons:{turtle:30},seen:{turtle:1},gold:120,balls:3,food:2,correct:10,wins:4,crown:false,done:{},coach:true,zoneWins:{},items:{},bossDefeated:{dawn:true},zone:'creek',x:.1,y:.58,areas:{}})); localStorage.removeItem('bpmf-wordstats-v1'); });
  await p.reload(); await p.waitForTimeout(4000);
  await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(800);
  const spots = await p.evaluate(()=>[...document.querySelectorAll('.spot')].map(s=>s.textContent));
  console.log('creek spots', spots.join(' | '));
  await p.evaluate(()=>{ const s=[...document.querySelectorAll('.spot')].find(x=>/？？？|野生/.test(x.textContent)); s.click(); });
  await p.waitForTimeout(3000);
  console.log('screen', await p.evaluate(()=>__braveApi.screen()));
  await p.screenshot({path:SP+'r2_battle.png'});
  const dom = await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>(b.className+'#'+b.textContent.trim()+'#'+(b.querySelector('img')?b.querySelector('img').src.slice(0,30):''))).join('\n'));
  console.log(dom);
  for (let i=0;i<14;i++){ const sc=await p.evaluate(()=>__braveApi.screen()); if(sc!=='battle') break;
    await p.evaluate(i=>{ const q=[...document.querySelectorAll('button.qbtn')]; if(q.length) q[i%q.length].click(); }, i); await p.waitForTimeout(1600); }
  await p.screenshot({path:SP+'r3_after.png'});
  const after = await p.evaluate(()=>({save:(({gold,wins,correct,mons})=>({gold,wins,correct,mons}))(__braveApi.get()), ws:JSON.parse(localStorage.getItem('bpmf-wordstats-v1')||'null'), qs:Object.keys(JSON.parse(localStorage.getItem('bpmf-qstats-v2')||'{}')).length}));
  console.log(JSON.stringify(after));
  console.log(errs.join('\n')||'no page errors');
  await b.close();
})();
