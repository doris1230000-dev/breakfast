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
  // ---- 第 1 關：戰鬥型態與介面同森林第四階段 ----
  const st4=()=>p.evaluate(()=>{const S=BraveStage4._debug.state();return S&&{foeHp:S.foeHp,foeMax:S.foeMax,q:S.q,n:S.qs.length,key:S.qs[S.q]&&S.qs[S.q].key,busy:S.busy}});
  const waitReady=async()=>{for(let i=0;i<40;i++){const s=await st4();if(s&&!s.busy&&await p.$('#s4-choices .s4-balloon'))return s;await W(250)}return st4()};
  await p.$eval('#s8-nodes .s8-node',e=>e.click());
  await p.waitForSelector('#s4.s4-open.s4-ext',{timeout:8000});let s=await waitReady();
  ok(await p.$eval('#s4-bg',e=>/sky4-battle\.jpg/.test(e.src)&&e.naturalWidth===1600),'第 1 關：用第四階段的戰鬥畫面，背景是預先刷淡壓暗的第四層地圖');
  ok(await p.$eval('#s4-bg',e=>getComputedStyle(e).filter==='none'),'背景不用即時模糊濾鏡（電視比較不會卡）');
  ok(await p.$$eval('#s8-play,#s8-targets,.s8-q',e=>e.length)===0,'舊的第四層戰鬥畫面已移除');
  ok(await p.$eval('#s4-foe-name',e=>e.textContent)==='磁力鼴鼠'&&s.foeMax===150&&s.n===3,'野生 磁力鼴鼠 HP 150、共 3 題');
  ok(await p.$$eval('#s4-hud,#s4-panel,#s4-btn-hint,#s4-btn-replay,#s4-combo-pill,#s4-potion',e=>e.length)===6,'介面同森林第四階段：上方血量卡、題數、COMBO、藥水、提示、再聽一次');
  ok(await p.$$eval('#s4-choices .s4-balloon',e=>e.length)===4,'4 顆氣球');
  const ws=await p.$eval('#s4-wordshow',e=>e.textContent);
  ok(ws.replace(/\s/g,'').toLowerCase()===('Findthe'+s.key).toLowerCase().replace(/_/g,''),'題目顯示單字字母：'+ws);
  ok(await p.evaluate(t=>window.__played.includes('audio/lauren/find_'+t+'.mp3'),s.key),'播放 Lauren「Find the '+s.key+'」');
  await p.screenshot({path:SP+'s8t_balloons.png'});
  const hp0=await p.evaluate(()=>BraveShared.HP.get(8).hp);
  await p.evaluate(()=>window.__played=[]);
  await p.evaluate(()=>BraveSky4._answer(false));await W(2000);
  let s2=await st4();
  ok(await p.evaluate(()=>BraveShared.HP.get(8).hp)===hp0-10&&s2.foeHp===150,'答錯：夥伴 -10（第四層自己的體力），怪獸不扣血');
  ok(await p.evaluate(t=>window.__played.includes('audio/lauren/find_'+t+'.mp3'),s.key),'答錯後重新聽一次');
  await p.evaluate(()=>BraveSky4._answer(true));await W(3500);
  s2=await st4();ok(s2.foeHp<150,'答對：氣球破掉、夥伴攻擊（150→'+s2.foeHp+'）');
  for(let i=0;i<8&&!(await p.isVisible('#s4-result.s4-show'));i++){await waitReady();await p.evaluate(()=>BraveSky4._answer(true));await W(3500)}
  await p.waitForSelector('#s4-result.s4-show',{timeout:10000});await W(300);
  ok(await p.evaluate(()=>BraveSky4._prog.isCleared(1)),'第 1 關完成記錄（bpmf-sky4-v1）');
  ok(await p.$eval('#s4-r-catch',e=>e.textContent.includes('第 2 關開通')),'結果畫面：第四層第 2 關開通了');
  ok(await p.$eval('#s4-r-again',e=>e.textContent.includes('下一關')),'結果畫面有「下一關」');
  ok(await p.evaluate(()=>(__braveApi.get().zoneWins||{}).sky4===1),'過關獎勵記在 sky4');
  ok(await p.isVisible('#s4-r-ball'),'過關後可以丟衝擊球捕捉');
  await p.screenshot({path:SP+'s8t_win1.png'});
  const balls=await p.evaluate(()=>__braveApi.get().balls);
  if(balls>0){await p.click('#s4-r-ball');await W(2500);ok(await p.evaluate(()=>__braveApi.get().mons.magnetic_mole!=null),'捕捉成功：磁力鼴鼠加入隊伍');}
  else ok(true,'（沒有衝擊球，略過捕捉）');
  await p.$eval('#s4-r-map',e=>e.click());await W(800);
  ok(await p.isVisible('#s8-map')&&!(await p.$eval('#s4',e=>e.classList.contains('s4-open'))),'回地圖 → 回到第四層地圖');
  // ---- 魔王關 ----
  await p.evaluate(()=>{const d=BraveSky4._prog.load();[1,2,3,4,5,6].forEach(n=>d.cleared[n]=true);BraveSky4._prog.save(d);window.__played=[]});
  await p.evaluate(()=>BraveSky4._begin(7));await W(1300);
  ok(await p.isVisible('#s8-intro'),'魔王關：天空龍大大登場');
  ok(await p.$eval('#s8-intro .s8-bubble',e=>e.textContent.includes('我是天空龍')&&e.textContent.includes('爆米花')),'天空龍說：我是天空龍！來搶我的爆米花！');
  ok(await p.evaluate(()=>window.__played.includes('audio/sky4/dragon_intro_zh.mp3')),'播放天空龍語音');
  await p.screenshot({path:SP+'s8t_intro.png'});
  await p.waitForSelector('#s4-choices .s4-crystal',{timeout:15000});s=await waitReady();
  const gems=await p.$$eval('#s4-choices .s4-crystal .s4-skin',e=>e.map(x=>(x.style.backgroundImage.match(/crystal_(\w+)/)||[])[1]));
  ok(gems.length===4&&new Set(gems).size===4&&await p.$$eval('#s4-choices .s4-crystal .s4-skin img',e=>e.length)===4,'魔王關：氣球改成 4 顆不同水晶、各有物品圖片（'+gems+'）');
  ok(s.foeMax===800&&s.n===16,'天空龍血量 800、共 16 題');
  ok(await p.$eval('#s4-foe-name',e=>e.textContent.includes('天空龍')),'對手是大魔王天空龍');
  const bhp0=await p.evaluate(()=>BraveShared.HP.get(8).hp);
  await p.evaluate(()=>BraveSky4._answer(false));await W(150);
  ok(await p.$$eval('.s4-shard',e=>e.length)>0,'射錯：水晶碎裂');
  await W(2000);
  ok(await p.evaluate(h=>BraveShared.HP.get(8).hp===h-15,bhp0),'射錯：天空龍反擊 -15，再聽一次');
  await waitReady();await p.evaluate(()=>BraveSky4._answer(true));await W(150);
  ok(await p.$$eval('.s4-shard',e=>e.length)>0,'射中正確水晶：水晶碎裂');
  await W(3500);s=await st4();ok(s.foeHp<800,'天空龍扣血（800→'+s.foeHp+'）');
  // 快速打倒
  await waitReady();
  await p.evaluate(()=>{const st=BraveStage4._debug.state();st.qs=st.qs.slice(0,st.q+1);st.foeHp=20;window.__played=[]});
  await p.evaluate(()=>BraveSky4._answer(true));
  await p.waitForSelector('.s8-chest',{state:'visible',timeout:20000});await W(2800);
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
  await p.click('#s8-draw-ok');await W(600);
  ok(await p.isVisible('#s4-result.s4-show'),'按「太好了」→ 回到戰鬥結果畫面');
  ok(await p.$eval('#s4-result',e=>e.textContent.includes('寶箱禮物')&&e.textContent.includes('第四層全部完成')),'結果畫面顯示寶箱禮物、第四層全部完成');
  ok(!(await p.isVisible('#s4-r-ball')),'天空龍不能用衝擊球捕捉');
  await p.screenshot({path:SP+'s8t_bossres.png'});
  // 再打一次：不再抽寶箱
  await p.$eval('#s4-r-again',e=>e.click());await W(800);await p.click('#s8-skip').catch(()=>{});
  await p.waitForSelector('#s4-choices .s4-crystal',{timeout:15000});await waitReady();
  await p.evaluate(()=>{const st=BraveStage4._debug.state();st.qs=st.qs.slice(0,st.q+1);st.foeHp=20});
  await p.evaluate(()=>BraveSky4._answer(true));
  await p.waitForSelector('#s4-result.s4-show',{timeout:20000});await W(300);
  ok(!(await p.isVisible('.s8-chest')),'再次打倒天空龍：只有一般關卡獎勵，不再抽寶箱（避免無限刷 1000 金幣）');
  await p.$eval('#s4-r-map',e=>e.click());await W(600);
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
