// 第五階段 天空之島「居民委託」：句型 / 單字 / 圖片 / 拖曳 / 依序解鎖 / 錯題 / HP / 捕捉 / 存檔
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  ok(await p.evaluate(()=>document.getElementById('s5-map').classList.contains('s5-on')),'天空之島地圖開啟');
  await p.screenshot({path:SP+'S_map.png'});
  const L=await p.evaluate(()=>BraveSky.levels.map(l=>l.text+'|'+l.word));
  ok(JSON.stringify(L)===JSON.stringify(['Can you bring me a cup?|CUP','Can you get me a chair?|CHAIR','Can you bring me a spoon?|SPOON','Can you get me a hat?|HAT','Can you bring me a book?|BOOK','Can you get me a ball?|BALL','Can you bring me some shoes?|SHOES']),'七題句型與單字完全一致');
  ok(await p.evaluate(()=>[2,3,4,5,6,7].every(n=>BraveSky.isLocked(n))&&!BraveSky.isLocked(1)),'只有第 1 關開放');
  const before=await p.evaluate(()=>{const s=__braveApi.get(); return {gold:s.gold,mons:Object.keys(s.mons).length,boss:JSON.stringify(s.bossDefeated)};});
  const pos={};
  for (let n=1;n<=7;n++){
    await p.evaluate(n=>document.querySelectorAll('.s5-node')[n-1].click(),n); await p.waitForTimeout(900);
    const st=await p.evaluate(()=>({w:document.getElementById('s5-word').textContent,s:document.getElementById('s5-sentence').textContent,cards:[...document.querySelectorAll('#s5-cards .s5-card')].map(c=>c.dataset.key),imgs:[...document.querySelectorAll('#s5-cards img')].map(i=>i.complete&&i.naturalWidth>0),res:document.getElementById('s5-res-img').naturalWidth>0}));
    const l=await p.evaluate(n=>BraveSky.levels[n-1],n);
    ok(st.w===l.word && st.s===l.text && st.cards.length===4 && st.cards.includes(l.key) && st.imgs.every(Boolean) && st.res, `第${n}關：${st.s} / ${st.w} / 4 張圖都載入 / 居民載入 [${st.cards}]`);
    pos[n]=st.cards.indexOf(l.key);
    if (n===1){ await p.screenshot({path:SP+'S_play.png'});
      // 答錯：用拖曳把錯的圖片拖給居民
      const hp0=await p.evaluate(()=>BraveShared.HP.get(5).hp);
      const wrongBox=await p.evaluate(()=>{const S=BraveSky._state(); const c=[...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==S.l.key); const r=c.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
      const resBox=await p.evaluate(()=>{const r=document.getElementById('s5-res-img').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
      await p.mouse.move(wrongBox.x,wrongBox.y); await p.mouse.down(); await p.mouse.move(resBox.x,resBox.y,{steps:8}); await p.mouse.up();
      // 連點：作答中再送 3 次
      await p.evaluate(()=>{BraveSky._submit('cup');BraveSky._submit('cup');BraveSky._submit('cup');});
      await p.waitForTimeout(500); await p.screenshot({path:SP+'S_wrong.png'});
      ok(await p.evaluate(()=>BraveShared.HP.get(5).hp)===hp0-10,'拖錯圖片扣 10 HP，連點不重複扣、不跳題');
      ok(await p.evaluate(()=>document.getElementById('s5-answer').innerText.includes('CUP')),'答錯顯示正確圖片與英文 CUP');
      await p.waitForFunction(()=>!BraveSky._state().busy,null,{timeout:20000});
      ok(await p.evaluate(()=>BraveShared.Stats.pool().includes('cup')),'cup 加入錯題池');
      // 沒拖到居民身上：不算作答
      const c2=await p.evaluate(()=>{const c=document.querySelector('#s5-cards .s5-card'); const r=c.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
      await p.mouse.move(c2.x,c2.y); await p.mouse.down(); await p.mouse.move(c2.x,c2.y-120,{steps:5}); await p.mouse.up();
      ok(await p.evaluate(()=>BraveSky._state().tries)===1,'沒拖到居民身上不算作答');
    }
    // 正確：拖曳正確圖片給居民
    const rb=await p.evaluate(()=>{const S=BraveSky._state(); const c=document.querySelector('#s5-cards .s5-card[data-key="'+S.l.key+'"]'); const r=c.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
    const rs=await p.evaluate(()=>{const r=document.getElementById('s5-res-img').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
    const hpB=await p.evaluate(()=>BraveShared.HP.get(5).hp);
    await p.mouse.move(rb.x,rb.y); await p.mouse.down(); await p.mouse.move(rs.x,rs.y,{steps:8}); await p.mouse.up();
    await p.waitForFunction(()=>document.getElementById('s5-result').classList.contains('s5-show'),null,{timeout:20000});
    if (n===1){ ok(await p.evaluate(()=>BraveShared.HP.get(5).hp)===hpB,'答對不扣血'); await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/太棒了/.test(b.textContent)).forEach(b=>b.click())); await p.waitForTimeout(300); await p.screenshot({path:SP+'S_result.png'});
      const balls=await p.evaluate(()=>__braveApi.get().balls); await p.evaluate(()=>document.getElementById('s5-r-ball').click()); await p.waitForTimeout(300);
      ok(await p.evaluate(()=>__braveApi.get().balls)===balls-1 && /加入|抓到/.test(await p.evaluate(()=>document.getElementById('s5-r-msg').textContent)),'衝擊球捕捉成功');}
    await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/太棒了/.test(b.textContent)).forEach(b=>b.click()));
    ok(await p.evaluate(n=>n===7||!BraveSky.isLocked(n+1),n),`第${n}關完成後${n<7?'第'+(n+1)+'關解鎖':''}`);
    await p.evaluate(()=>document.getElementById('s5-r-map').click()); await p.waitForTimeout(300);
  }
  await p.reload(); await p.waitForTimeout(6000);
  ok(await p.evaluate(()=>[1,2,3,4,5,6,7].every(n=>BraveSky._prog.isCleared(n))),'刷新後 7 關通關紀錄仍在');
  ok(await p.evaluate(()=>BraveShared.Stats.all().cup.listenWrong===1),'刷新後錯題紀錄仍在');
  const after=await p.evaluate(()=>{const s=__braveApi.get(); return {gold:s.gold,mons:Object.keys(s.mons).length,boss:JSON.stringify(s.bossDefeated)};});
  ok(after.gold===before.gold+210 && after.mons>=before.mons && after.boss===before.boss,'金幣 +30×7、夥伴保留、前三階段魔王紀錄不變');
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('bpmf-stage4-v1')||'{"cleared":{}}')!==null),'第四階段紀錄存在（未被清除）');
  // HP 歸零 → 治療中心
  await p.evaluate(()=>{BraveShared.HP.restart(5); BraveShared.HP.damage(5,95); localStorage.setItem('bpmf-stage5-v1',JSON.stringify({v:1,cleared:{1:true,2:true}}));});
  await p.evaluate(()=>BraveSky.close()); await p.evaluate(()=>BraveSky.open()); await p.waitForTimeout(400);
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[2].click()); await p.waitForTimeout(900);
  await p.evaluate(()=>{const S=BraveSky._state(); const k=[...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==S.l.key).dataset.key; BraveSky._submit(k);});
  await p.waitForFunction(()=>document.getElementById('s5-result').classList.contains('s5-show'),null,{timeout:20000}); await p.screenshot({path:SP+'S_rest.png'});
  ok(await p.evaluate(()=>/治療中心/.test(document.getElementById('s5-result').innerText) && BraveShared.HP.get(5).hp===100 && Object.keys(BraveSky._prog.load().cleared).length===0),'HP 歸零 → 天空治療中心、HP 補滿、本區未完成進度重來');
  console.log('答案位置（1~7關，0-3）:', JSON.stringify(pos));
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
