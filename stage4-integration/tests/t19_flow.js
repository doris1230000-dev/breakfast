// 新流程：開場即野生怪獸、約 6 回合、只用 a 句型、語音兩段、衝擊球捕捉畫面
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[],bad=[]; p.on('pageerror',e=>errs.push(e.message));
  p.on('response',r=>{ if(r.status()>=400) bad.push(r.url()); });
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  const L=await p.evaluate(()=>BraveSky.levels.map(l=>l.qs.map(q=>q.text)));
  ok(L.flat().every(t=>/^Can you (bring|get) me (a [a-z]+( [a-z]+)?|an [aeiou][a-z]*)\?$/.test(t)),'所有題目都是 Can you bring/get me a …');
  const list=await p.evaluate(()=>BraveSky.audioList().map(x=>x.file));
  const miss=await p.evaluate(async l=>{const m=[];for(const f of l){const r=await fetch(f);if(!r.ok)m.push(f);}return m;},list);
  ok(list.length===18 && miss.length===0,'需要的語音 '+list.length+' 個全部存在 '+miss.join(','));
  const rounds=[];
  for(let n=1;n<=7;n++){
    await p.evaluate(n=>document.querySelectorAll('.s5-node')[n-1].click(),n); await p.waitForTimeout(400);
    if(n===1){ ok(await p.evaluate(()=>!document.getElementById('s5-foe').classList.contains('s5-hidden')),'關卡一開始就出現野生怪獸'); await p.waitForTimeout(1500); await p.screenshot({path:SP+'F_start.png'}); }
    let t=0;
    for(let g=0;g<40;g++){ await p.waitForFunction(()=>{const S=BraveSky._state();return document.getElementById('s5-result').classList.contains('s5-show')||(S&&!S.busy);},null,{timeout:30000});
      if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
      t++; await p.evaluate(()=>BraveSky._submit(BraveSky._state().q.key)); await p.waitForTimeout(100); }
    rounds.push(t);
    if(n===1){
      await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('太棒了'));if(b)b.click();}); await p.waitForTimeout(400); await p.evaluate(()=>document.getElementById('s5-r-ball').click());
      await p.waitForTimeout(500); await p.screenshot({path:SP+'F_catch1.png'});
      await p.waitForTimeout(1500); await p.screenshot({path:SP+'F_catch2.png'});
      ok(await p.evaluate(()=>!!document.getElementById('s5-catch')),'出現衝擊球捕捉畫面');
      await p.waitForTimeout(1500); await p.screenshot({path:SP+'F_catch3.png'});
      await p.waitForTimeout(2500);
      ok(await p.evaluate(()=>!document.getElementById('s5-catch') && /加入/.test(document.getElementById('s5-r-msg').textContent)),'捕捉畫面結束後顯示收服訊息');
      ok(await p.evaluate(()=>__braveApi.get().mons.amber_beetle!=null),'琥珀甲蟲收服成功');
    }
    await p.evaluate(()=>document.getElementById('s5-r-map').click()); await p.waitForTimeout(500);
  }
  console.log('rounds',rounds.join(','));
  ok(rounds.every(r=>r===6),'全部答對時每關剛好 6 回合打贏');
  ok(errs.length===0,'沒有頁面錯誤 '+errs.join(';'));
  ok(bad.filter(u=>/audio|stage5/.test(u)).length===0,'沒有缺檔 '+bad.join(','));
  await b.close(); })();
