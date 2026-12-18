const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/integrated/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{localStorage.clear(); localStorage.setItem('bpmf-hero-v2', JSON.stringify({v:2,hero:'boy',lead:'fox',mons:{fox:0},seen:{fox:1},gold:300,balls:3,food:2,correct:0,wins:0,crown:false,done:{},coach:true,zoneWins:{},items:{},bossDefeated:{},zone:'dawn',x:.1,y:.58,areas:{}}));});
  await p.reload(); await p.waitForTimeout(4000); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  await p.evaluate(()=>[...document.querySelectorAll('.spot')].find(x=>/？？？|野生/.test(x.textContent)).click()); await p.waitForTimeout(3000);
  const q = await p.evaluate(()=>({screen:__braveApi.screen(), text:document.body.innerText.slice(0,200).replace(/\n/g,' / ')}));
  console.log('dawn battle', JSON.stringify(q));
  await p.screenshot({path:SP+'r4_zhuyin.png'});
  for (let i=0;i<6;i++){ await p.evaluate(i=>{const q=[...document.querySelectorAll('button.qbtn, .qbtn')]; if(q.length) q[i%q.length].click();}, i); await p.waitForTimeout(1500); }
  console.log('wordstats after 注音 battle (should be null/empty):', await p.evaluate(()=>localStorage.getItem('bpmf-wordstats-v1')));
  console.log('correct now', await p.evaluate(()=>__braveApi.get().correct));
  await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  for (const name of ['背包','商店','夥伴','設定']) {
    const ok = await p.evaluate(n=>{const bt=[...document.querySelectorAll('button')].find(x=>x.textContent.includes(n)); if(!bt) return 'no button'; bt.click(); return 'clicked';}, name);
    await p.waitForTimeout(800); const sc = await p.evaluate(()=>__braveApi.screen());
    await p.screenshot({path:SP+'r5_'+name+'.png'});
    console.log(name, ok, 'screen=', sc);
    await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(400);
  }
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
