// 天空之島第四層：Find the ___ 氣球戰鬥、魔王天空龍（水晶）、抽寶箱、地圖寶箱、入口
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1600,height:900}});const errs=[],miss=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
  await p.goto('http://localhost:8766/preview-sky4/index.html');await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();
  await p.waitForSelector('#s8-map.s5-on',{timeout:40000});await p.waitForTimeout(800);
  // 播放紀錄
  await p.evaluate(()=>{window.__played=[];const V=BraveShared.Voice,o=V.play.bind(V);V.play=function(s){window.__played.push(s);return o(s)}});
  // ---- 地圖 ----
  ok(await p.$$eval('#s8-nodes .s8-node',e=>e.length)===7,'地圖：7 個關卡');
  ok(await p.$$eval('#s8-nodes .sc-chest',e=>e.length)===2,'地圖：2 個寶箱');
  ok(await p.$eval('#s8-nodes .s8-bossnode .s8-tag',e=>e.textContent.includes('魔王')),'第 7 關標示「魔王關」');
  ok(await p.$eval('.s8-mapdragon img',e=>e.naturalWidth>0),'宇宙世界出口前有天空龍的圖');
  ok(await p.$('#s8-map .wm-inmap')!==null,'地圖上有「大地圖」按鈕');
  const ov=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),hit=(a,b)=>!(a.right<b.left||b.right<a.left||a.bottom<b.top||b.bottom<a.top);
    const ch=[...document.querySelectorAll('#s8-nodes .sc-chest')],nd=[...document.querySelectorAll('#s8-nodes .s8-node, #s8-nodes .s8-node *')];
    return ch.filter(c=>nd.some(n=>[c,...c.querySelectorAll('*')].some(x=>hit(R(x),R(n))))).map(c=>c.dataset.chest)});
  ok(ov.length===0,'地圖寶箱沒有擋到關卡 '+ov);
  const g0=await p.evaluate(()=>__braveApi.get().gold);await p.$eval('#s8-nodes .sc-chest',e=>e.click());await W(1200);
  ok(await p.evaluate(()=>__braveApi.get().gold)===g0+50,'地圖寶箱可打開 +50 金幣');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#s8-nodes .s8-node')].slice(1).every(n=>n.classList.contains('s8-locked'))),'第 2～7 關一開始鎖住');
  // ---- 第 1 關 ----
  await p.$eval('#s8-nodes .s8-node',e=>e.click());
  await p.waitForSelector('.s8-balloon',{state:'attached',timeout:8000});await W(400);
  const q=await p.evaluate(()=>{const S=BraveSky4._state();return {n:S.targets.length,t:S.q.t.key,keys:S.targets.map(o=>o.w.key),imgs:S.targets.every(o=>o.el.querySelector('.s8-item img').src.length>10)}});
  ok(q.n===4&&new Set(q.keys).size===4&&q.keys.includes(q.t)&&q.imgs,'第 1 關：4 顆氣球、各一個不同物品圖片，其中一個是答案（'+q.keys+'）');
  ok(await p.evaluate(t=>window.__played.some(s=>s==='audio/lauren/find_'+t+'.mp3'),q.t),'播放 Lauren「Find the '+q.t+'」');
  await p.screenshot({path:SP+'s8t_balloons.png'});
  // 答錯
  const hp0=await p.evaluate(()=>BraveShared.HP.get(8).hp);
  await p.evaluate(()=>window.__played=[]);
  await p.evaluate(()=>BraveSky4._answer(false));await W(2300);
  const st=await p.evaluate(()=>{const S=BraveSky4._state();return {gone:S.targets.filter(o=>o.gone).length,foe:S.foeHp,busy:S.busy,hp:BraveShared.HP.get(8).hp}});
  ok(st.gone===1&&st.hp===hp0-10&&st.foe===150,'答錯：該氣球破掉、怪獸反擊夥伴 -10（'+hp0+'→'+st.hp+'），怪獸不扣血');
  ok(await p.evaluate(t=>window.__played.includes('audio/lauren/find_'+t+'.mp3'),q.t)&&!st.busy,'答錯後重新播放「Find the '+q.t+'」，可以再選');
  // 答對三次 → 勝利
  for(let i=0;i<3;i++){await p.evaluate(()=>BraveSky4._answer(true));await W(i<2?2500:400);
    if(i===0){ok(await p.evaluate(()=>BraveSky4._state().foeHp)===100,'答對：氣球破掉、夥伴攻擊 -50（150→100）');}}
  await p.waitForSelector('#s8-result.s5-show',{timeout:8000});
  ok(await p.$('#s8-r-ball')!==null,'第 1 關勝利：結果畫面有「丟衝擊球捕捉」');
  ok(await p.evaluate(()=>BraveSky4._prog.isCleared(1)),'第 1 關完成記錄');
  await p.screenshot({path:SP+'s8t_win1.png'});
  // ---- 魔王關 ----
  await p.evaluate(()=>{const d=BraveSky4._prog.load();[1,2,3,4,5,6].forEach(n=>d.cleared[n]=true);BraveSky4._prog.save(d);window.__played=[]});
  await p.evaluate(()=>BraveSky4._begin(7));await W(1300);
  ok(await p.isVisible('#s8-intro'),'魔王關：天空龍大大登場');
  ok(await p.$eval('#s8-intro .s8-bubble',e=>e.textContent.includes('我是天空龍')&&e.textContent.includes('爆米花')),'天空龍說：我是天空龍！來搶我的爆米花！');
  ok(await p.evaluate(()=>window.__played.includes('audio/sky4/dragon_intro_zh.mp3')),'播放天空龍語音');
  await p.screenshot({path:SP+'s8t_intro.png'});
  await p.waitForSelector('.s8-crystal',{state:'attached',timeout:15000});await W(500);
  const bq=await p.evaluate(()=>{const S=BraveSky4._state();return {n:S.targets.length,gems:S.targets.map(o=>o.el.querySelector('.s8-gem').src.split('/').pop()),hp:S.foeHp,max:S.foeMax,items:S.targets.every(o=>o.el.querySelector('.s8-item img'))}});
  ok(bq.n===4&&new Set(bq.gems).size===4&&bq.items,'魔王關：4 顆不同顏色水晶、各有物品圖片（'+bq.gems+'）');
  ok(bq.max===800,'天空龍血量 800（一般關 150～250）');
  const bhp0=await p.evaluate(()=>BraveShared.HP.get(8).hp);
  await p.evaluate(()=>BraveSky4._answer(false));await W(2300);
  ok(await p.evaluate(h=>BraveShared.HP.get(8).hp===h-15&&BraveSky4._state().targets.filter(o=>o.gone).length===1,bhp0),'射錯水晶：水晶碎裂、天空龍反擊 -15、再聽一次');
  await p.evaluate(()=>BraveSky4._answer(true));await W(500);
  await p.screenshot({path:SP+'s8t_shatter.png'});await W(1900);
  ok(await p.evaluate(()=>BraveSky4._state().foeHp)===750,'射中正確水晶：水晶碎裂、天空龍 -50（800→750）');
  // 快速打倒
  await p.evaluate(()=>{BraveSky4._state().foeHp=50});
  const before=await p.evaluate(()=>({g:__braveApi.get().gold,b:__braveApi.get().balls,pt:BravePotion.count()}));
  await p.evaluate(()=>{window.__played=[];BraveSky4._answer(true)});
  await p.waitForSelector('.s8-chest',{state:'attached',timeout:10000});await W(2800);
  ok(await p.$$eval('.s8-chest',e=>e.length)===3,'打倒天空龍：出現 3 個寶箱');
  ok(await p.evaluate(()=>window.__played.includes('audio/sky4/pick_chest_zh.mp3')&&window.__played.includes('audio/sky4/pick_chest_en.mp3')),'語音：來抽寶箱！ Pick a treasure chest!');
  await p.screenshot({path:SP+'s8t_draw.png'});
  const mid=await p.evaluate(()=>({g:__braveApi.get().gold,b:__braveApi.get().balls,pt:BravePotion.count()}));
  await p.$eval('.s8-chest[data-i="1"]',e=>e.click());await W(2000);
  const prize=await p.evaluate(()=>BraveSky4._state().drawPrizes[1]);
  const after=await p.evaluate(()=>({g:__braveApi.get().gold,b:__braveApi.get().balls,pt:BravePotion.count()}));
  ok(after.g-mid.g===prize.gold&&after.b-mid.b===prize.balls&&after.pt-mid.pt===prize.potions,'抽到「'+prize.text+'」並確實發放（金幣 +'+(after.g-mid.g)+'、衝擊球 +'+(after.b-mid.b)+'、紅色藥水 +'+(after.pt-mid.pt)+'）');
  ok(await p.$$eval('.s8-ch-p',e=>e.every(x=>x.textContent.length>0)),'其他兩個寶箱的內容也打開給玩家看');
  const texts=await p.evaluate(()=>BraveSky4._state().drawPrizes.map(x=>x.text).sort().join('|'));
  ok(texts==='1000 金幣|200 金幣 ＋ 3 顆衝擊球|5 瓶紅色藥水 ＋ 3 顆衝擊球','三個寶箱的禮物：'+texts);
  await p.screenshot({path:SP+'s8t_drawn.png'});
  await p.click('#s8-draw-ok');await W(400);
  ok(await p.$eval('#s8-result',e=>e.textContent.includes('寶箱禮物')&&e.textContent.includes('第四層全部完成')),'結果畫面顯示寶箱禮物、第四層全部完成');
  ok(await p.$('#s8-r-ball')===null,'天空龍不能用衝擊球捕捉');
  // 再打一次：不再抽寶箱
  await p.evaluate(()=>BraveSky4._begin(7));await p.click('#s8-skip').catch(()=>{});
  await p.waitForSelector('.s8-crystal',{state:'attached',timeout:15000});await W(300);
  await p.evaluate(()=>{BraveSky4._state().foeHp=50;BraveSky4._answer(true)});
  await p.waitForSelector('#s8-result.s5-show',{timeout:10000});await W(300);
  ok(await p.$$eval('.s8-chest',e=>e.length)===0,'再次打倒天空龍：只有一般關卡獎勵，不再抽寶箱（避免無限刷 1000 金幣）');
  // 地圖狀態
  await p.click('#s8-r-map');await W(500);
  ok(await p.$eval('#s8-next',e=>e.classList.contains('s8-show')),'全部完成後，宇宙世界入口亮起（點了提示準備中）');
  // ---- 第三層入口 ----
  await p.evaluate(()=>{BraveSky4.close();const d=BraveSky3._prog.load();[1,2,3,4,5,6,7].forEach(n=>d.cleared[n]=true);BraveSky3._prog.save(d);BraveSky3.open()});await W(600);
  ok(await p.$eval('#s7-next span',e=>e.textContent.includes('第四層')),'第三層完成後，入口顯示「第四層 ➜」');
  await p.$eval('#s7-next',e=>e.click());await W(600);
  ok(await p.evaluate(()=>document.getElementById('s8').classList.contains('s8-open')),'按第三層的入口 → 進入第四層');
  // ---- 世界地圖 ----
  await p.evaluate(()=>BraveWorldMap._render&&BraveWorldMap._render());
  ok(await p.evaluate(()=>document.body.textContent.includes('天空之島 第四層')),'世界地圖有「天空之島 第四層」');
  // ---- 存檔 ----
  const keys=await p.evaluate(()=>Object.keys(localStorage).sort().join(','));
  ok(/bpmf-sky4-v1/.test(keys),'第四層進度另存 bpmf-sky4-v1');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));ok(miss.length===0,'沒有缺檔 '+miss.join(','));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
