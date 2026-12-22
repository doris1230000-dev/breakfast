// 答錯一律扣血、紅色藥水（商店購買、戰鬥中喝）、HP 歸零換夥伴重新開始本關
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  // 商店
  await p.evaluate(()=>{BraveSky.close(); const s=__braveApi.get(); __braveApi.set(Object.assign({},s,{gold:350}));}); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('.dock-btn[aria-label="商店"]').click()); await p.waitForTimeout(800);
  const cell=await p.$('.shop-cell img[src="stage4/img/potion_red.webp"]'); ok(!!cell,'商店有紅色藥水（含圖示）');
  await p.screenshot({path:SP+'P_shop.png'});
  await p.evaluate(()=>[...document.querySelectorAll('.shop-cell')].find(c=>c.textContent.includes('紅色藥水')).click()); await p.waitForTimeout(300);
  await p.evaluate(()=>[...document.querySelectorAll('.shop-cell')].find(c=>c.textContent.includes('紅色藥水')).click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BravePotion.count()===2 && __braveApi.get().gold===150),'買 2 瓶：藥水 2 瓶、金幣 350→150');
  await p.evaluate(()=>[...document.querySelectorAll('.shop-cell')].find(c=>c.textContent.includes('紅色藥水')).click());
  await p.evaluate(()=>[...document.querySelectorAll('.shop-cell')].find(c=>c.textContent.includes('紅色藥水')).click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BravePotion.count()===3 && __braveApi.get().gold===50),'金幣不夠時買不了');
  await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(400);
  // 給兩隻夥伴
  await p.evaluate(()=>{const s=__braveApi.get(); __braveApi.set(Object.assign({},s,{mons:Object.assign({},s.mons,{turtle:0})}));});
  await p.evaluate(()=>BraveSky.open()); await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click()); await p.waitForTimeout(2000);
  await p.waitForFunction(()=>!BraveSky._state().busy);
  const wrongOnce=async()=>{ await p.evaluate(()=>{const S=BraveSky._state(); BraveSky._submit([...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==S.q.key).dataset.key);}); };
  const hp0=await p.evaluate(()=>BraveShared.HP.get(5).hp);
  await wrongOnce(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BraveShared.HP.get(5).hp)===hp0-10,'第一次答錯就扣 10 HP');
  await p.waitForFunction(()=>!BraveSky._state().busy,null,{timeout:20000});
  await p.screenshot({path:SP+'P_battle.png'});
  await p.evaluate(()=>document.getElementById('s5-potion').click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BraveShared.HP.get(5).hp===100 && BravePotion.count()===2),'喝紅色藥水回復到 100、藥水 -1');
  // 連續答錯到 HP 0
  for(let g=0; g<15; g++){ if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
    await p.waitForFunction(()=>!BraveSky._state()||!BraveSky._state().busy||document.getElementById('s5-result').classList.contains('s5-show'),null,{timeout:20000});
    if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
    await wrongOnce(); await p.waitForTimeout(200); }
  await p.waitForTimeout(500);
  const picks=await p.evaluate(()=>[...document.querySelectorAll('.s5-pick-mon')].map(b=>b.dataset.id));
  ok(picks.length===1 && picks[0]==='turtle','HP 0：出現換夥伴畫面（不含累倒的火焰狐）');
  await p.screenshot({path:SP+'P_pick.png'});
  await p.evaluate(()=>document.querySelector('.s5-pick-mon').click()); await p.waitForTimeout(800);
  ok(await p.evaluate(()=>__braveApi.get().lead==='turtle' && BraveSky._state().l.n===1 && BraveShared.HP.get(5).hp===100),'換成泡泡龜、第 1 關重新開始、HP 補滿');
  ok(errs.length===0,'沒有頁面錯誤 '+errs.join(';'));
  await b.close(); })();
