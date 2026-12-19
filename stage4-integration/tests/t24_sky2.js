// 天空之島第二層：字母方塊大作戰
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
async function spellWord(p,wrongFirst){
  await p.waitForFunction(()=>BraveSky2._need(),null,{timeout:20000});
  if(wrongFirst){ const r=await p.evaluate(()=>{const n=BraveSky2._need();const c=n==='Z'?'X':'Z';BraveSky2._spawn(c);const i0=BraveSky2._state().idx;BraveSky2._shoot(c);return {i0,i1:BraveSky2._state().idx};}); if(r.i0!==r.i1) return 'bad'; }
  for(let g=0;g<12;g++){ const n=await p.evaluate(()=>BraveSky2._need()); if(!n) break;
    await p.evaluate(n=>{ if(!BraveSky2._shoot(n)){BraveSky2._spawn(n);BraveSky2._shoot(n);} },n); await p.waitForTimeout(60); }
}
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[],bad=[]; p.on('pageerror',e=>errs.push(e.message));
  p.on('response',r=>{ if(r.status()>=400) bad.push(r.url()); });
  await p.goto('http://localhost:8766/preview-sky2/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6500);
  ok(await p.evaluate(()=>document.getElementById('s6').classList.contains('s6-open')),'預覽直接開啟第二層地圖');
  ok(await p.evaluate(()=>document.querySelectorAll('#s6-map .s5-dock-btn').length===4),'地圖下方有 4 個選單按鈕');
  const L=await p.evaluate(()=>BraveSky2.levels.map(l=>l.hp+':'+l.words));
  ok(L.join()==='150:3,200:4,250:5,300:6,350:7,400:8,450:9','HP 與單字數 '+L.join());
  await p.screenshot({path:SP+'G_map.png'});
  ok(await p.evaluate(()=>{document.querySelectorAll('.s6-node')[1].click(); return !BraveSky2._state();}),'第 2 關鎖住');
  const used=[];
  for(let n=1;n<=7;n++){
    await p.evaluate(n=>document.querySelectorAll('.s6-node')[n-1].click(),n); await p.waitForTimeout(300);
    let words=0, lens=[];
    for(let g=0;g<14;g++){
      await p.waitForFunction(()=>document.getElementById('s6-result').classList.contains('s5-show')||BraveSky2._need(),null,{timeout:30000});
      if(await p.evaluate(()=>document.getElementById('s6-result').classList.contains('s5-show'))) break;
      const k=await p.evaluate(()=>BraveSky2._state().w.key); lens.push(k.length);
      if(n===1&&g===0){ await p.waitForTimeout(2500); await p.screenshot({path:SP+'G_play.png'}); }
      const r=await spellWord(p,n===2&&g===0); if(r==='bad') ok(false,'射錯字母卻增加進度');
      if(n===1){ await p.waitForTimeout(400); await p.screenshot({path:SP+'G_done.png'}); }
      words++;
      const fh=await p.evaluate(()=>BraveSky2._state()&&BraveSky2._state().foeHp); if(fh<0) ok(false,'HP 出現負數');
    }
    const S=await p.evaluate(()=>{const s=BraveSky2._state();return {w:s.list.slice(0,s.wi).map(x=>x.key),hp:s.foeHp};});
    const bandOK=lens.every(l=>n<=3?l>=3&&l<=4:n<=5?l>=4&&l<=5:l>=5);
    ok(words===BraveSky2_levels(n)&&S.hp===0&&new Set(S.w).size===S.w.length&&bandOK,`第${n}關 拼 ${words} 個字 ${S.w.join('/')} 怪獸HP=${S.hp}`);
    if(n===1){ await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('太棒了'));if(b)b.click();}); await p.waitForTimeout(400);
      await p.screenshot({path:SP+'G_result.png'});
      const had=await p.evaluate(()=>!document.getElementById('s6-r-ball').disabled);
      if(had){ await p.evaluate(()=>document.getElementById('s6-r-ball').click()); await p.waitForTimeout(1500); await p.screenshot({path:SP+'G_catch.png'}); ok(await p.evaluate(()=>!!document.getElementById('s5-catch')),'第二層也有衝擊球捕捉畫面'); await p.waitForTimeout(5000); }
    }
    await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('太棒了'));if(b)b.click();}); await p.waitForTimeout(300);
    await p.evaluate(()=>document.getElementById('s6-r-map').click()); await p.waitForTimeout(400);
  }
  ok(await p.evaluate(()=>BraveSky2._prog.allDone()),'七關全部完成');
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('bpmf-wordstats-v1')||'null'));
  ok(!!st,'拼字紀錄有寫入學習統計');
  ok(errs.length===0,'沒有頁面錯誤 '+errs.join(';'));
  ok(bad.filter(u=>/audio|stage[456]/.test(u)).length===0,'沒有缺檔 '+bad.join(','));
  await b.close(); })();
function BraveSky2_levels(n){return [3,4,5,6,7,8,9][n-1];}
