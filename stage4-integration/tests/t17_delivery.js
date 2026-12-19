// 天空之島第一層：每關 5 道送貨題 → 多回合戰鬥 → 結算 → 解鎖；句型、錯題、HP、存檔
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const st=p=>p.evaluate(()=>{const S=BraveSky._state(); return S&&{phase:S.phase,i:S.i,key:S.q&&S.q.key,busy:S.busy,foeHp:S.foeHp,foeMax:S.foeMax,turn:S.turn};});
async function idle(p){ await p.waitForFunction(()=>{const S=BraveSky._state(); return document.getElementById('s5-result').classList.contains('s5-show')||(S&&!S.busy);},null,{timeout:30000}); }
async function playLevel(p,n,opts={}){
  await p.evaluate(n=>document.querySelectorAll('.s5-node')[n-1].click(),n); await p.waitForTimeout(300);
  const seen=[]; let hits=0, firstHp=null, shots={}; 
  for(let g=0; g<60; g++){ await idle(p); if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
    const s=await st(p); const sent=await p.evaluate(()=>document.getElementById('s5-sentence').textContent);
    seen.push(s.phase+':'+sent);
    if(s.phase==='battle'){ if(firstHp===null) firstHp=s.foeMax; hits++; if(!shots.battle){shots.battle=1; await p.screenshot({path:SP+'D_battle.png'});} }
    else if(!shots.deliver){shots.deliver=1; await p.screenshot({path:SP+'D_deliver.png'});}
    if(opts.wrongFirst && g===0){ const hp0=await p.evaluate(()=>BraveShared.HP.get(5).hp);
      await p.evaluate(()=>{const S=BraveSky._state(); BraveSky._submit([...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==S.q.key).dataset.key);});
      await p.waitForTimeout(300); await p.screenshot({path:SP+'D_hint.png'});
      ok(await p.evaluate(()=>BraveShared.HP.get(5).hp)===hp0,'第一次答錯：溫和提示，不扣血');
      await idle(p);
      await p.evaluate(()=>{const S=BraveSky._state(); BraveSky._submit([...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==S.q.key).dataset.key);});
      await p.waitForTimeout(300); ok(await p.evaluate(()=>BraveShared.HP.get(5).hp)===hp0-10,'同一題第二次答錯：扣 10 HP、顯示正確答案');
      await idle(p); continue; }
    // 點一下正確圖片（點選＝交給居民）
    const c=await p.evaluate(()=>{const S=BraveSky._state(); const el=document.querySelector('#s5-cards .s5-card[data-key="'+S.q.key+'"]'); const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
    await p.mouse.click(c.x,c.y);
    await p.waitForFunction(g=>{const S=BraveSky._state(); return document.getElementById('s5-result').classList.contains('s5-show')||(S&&S.busy);},g,{timeout:10000});
  }
  return {seen,hits,firstHp};
}
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  await p.screenshot({path:SP+'D_map0.png'});
  const L=await p.evaluate(()=>BraveSky.levels.map(l=>l.qs.map(q=>q.text)));
  ok(L.length===7 && L.every(x=>x.length===5),'七關，每關 5 道送貨題');
  ok(L.flat().every(t=>/^Can you (bring|get) me (a|an|some) [a-z]+\?$/.test(t)),'句型只有 Can you bring me / Can you get me');
  ok(L.every(x=>new Set(x.map(t=>t.split(' ').pop())).size===5),'每關 5 題物品都不同');
  ok(L.map(x=>x[0]).join('|')==='Can you bring me a cup?|Can you get me a chair?|Can you bring me a spoon?|Can you get me a hat?|Can you bring me a book?|Can you get me a ball?|Can you bring me some shoes?','每關第 1 題與原本七題一致');
  const before=await p.evaluate(()=>{const s=__braveApi.get(); return {gold:s.gold,boss:JSON.stringify(s.bossDefeated)};});
  for(let n=1;n<=7;n++){
    const r=await playLevel(p,n,{wrongFirst:n===1});
    const del=r.seen.filter(x=>x.startsWith('deliver')).length;
    ok(del>=5 && r.hits>=4, `第${n}關：送貨題 ${del} 次（含重試）→ 戰鬥 ${r.hits} 回合才擊敗（怪獸 HP ${r.firstHp}）`);
    if(n===1){ await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/太棒了/.test(b.textContent)).forEach(b=>b.click())); await p.waitForTimeout(300); await p.screenshot({path:SP+'D_result.png'}); }
    await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/太棒了/.test(b.textContent)).forEach(b=>b.click()));
    ok(n===7||await p.evaluate(n=>!BraveSky.isLocked(n+1),n), `第${n}關完成${n<7?'，第'+(n+1)+'關解鎖':''}`);
    await p.evaluate(()=>document.getElementById('s5-r-map').click()); await p.waitForTimeout(300);
    if(n===3) await p.screenshot({path:SP+'D_map3.png'});
  }
  await p.screenshot({path:SP+'D_map7.png'});
  ok(await p.evaluate(()=>document.getElementById('s5-next').classList.contains('s5-show')),'七關完成後顯示第二層入口（仍未開放）');
  await p.reload(); await p.waitForTimeout(6000);
  ok(await p.evaluate(()=>[1,2,3,4,5,6,7].every(n=>BraveSky._prog.isCleared(n))),'刷新後七關紀錄仍在');
  const w=await p.evaluate(()=>BraveShared.Stats.all()); ok(Object.values(w).some(r=>r.listenWrong>0)&&Object.values(w).some(r=>r.listenRight>0),'答對 / 答錯紀錄保存');
  const after=await p.evaluate(()=>{const s=__braveApi.get(); return {gold:s.gold,boss:JSON.stringify(s.bossDefeated)};});
  ok(after.gold===before.gold+210 && after.boss===before.boss,'金幣 +30×7、前三階段紀錄不變');
  // 中途離開：進度顯示「進行中」
  await p.evaluate(()=>localStorage.setItem('bpmf-stage5-v1',JSON.stringify({v:1,cleared:{1:true},qdone:{2:3}}))); await p.evaluate(()=>{BraveSky.close();BraveSky.open();}); await p.waitForTimeout(300);
  ok(/進行中 3\/5/.test(await p.evaluate(()=>document.querySelectorAll('.s5-node')[1].textContent)),'地圖顯示「進行中 3/5」');
  console.log('audio files needed:', await p.evaluate(()=>BraveSky.audioList().length));
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
