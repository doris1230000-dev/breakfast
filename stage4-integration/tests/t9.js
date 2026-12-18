const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/integrated/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(()=>localStorage.setItem('bpmf-hero-v2', JSON.stringify({v:2,hero:'boy',lead:'fox',mons:{fox:0,dino:0},seen:{fox:1,dino:1},gold:300,balls:3,food:2,correct:0,wins:0,crown:false,done:{},coach:true,zoneWins:{},items:{},bossDefeated:{},zone:'dawn',x:.1,y:.58,areas:{}})));
  await p.reload(); await p.waitForTimeout(4000); await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(600);
  const bs = await p.evaluate(()=>[...document.querySelectorAll('button')].map((x,i)=>i+':'+x.className+':'+(x.getAttribute('aria-label')||'')+':'+x.innerText.replace(/\n/g,' ')));
  console.log(bs.join('\n'));
  const idx = await p.evaluate(()=>[...document.querySelectorAll('button')].map((x,i)=>[i,(x.getAttribute('aria-label')||'')+x.innerText]).filter(a=>/背包|商店|夥伴|設定|圖鑑/.test(a[1])).map(a=>a[0]));
  for (const i of idx) { const lbl = await p.evaluate(i=>{const x=document.querySelectorAll('button')[i]; const t=(x.getAttribute('aria-label')||'')+x.innerText; x.click(); return t.replace(/\n/g,' ');}, i);
    await p.waitForTimeout(900); console.log('opened', lbl, '→ screen', await p.evaluate(()=>__braveApi.screen()), '| text:', (await p.evaluate(()=>document.body.innerText.slice(0,80))).replace(/\n/g,' '));
    await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(400); }
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
