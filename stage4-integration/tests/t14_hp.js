// 第四階段 HP 系統 / 戰敗回治療中心 / 資料保留 / 連點不重複扣血 / 第五階段沿用 / 世界解鎖
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
async function ready(p){ await p.waitForFunction(()=>{const S=BraveStage4._debug.state(); return document.getElementById('s4-result').classList.contains('s4-show')||document.getElementById('s4-rest').classList.contains('s4-show')||(S&&!S.busy&&document.querySelectorAll('#s4-choices .s4-balloon:not(.s4-gone)').length);},null,{timeout:60000}); }
const hp = p => p.evaluate(()=>BraveStage4._debug.state().myHp);
async function pick(p,right,times){ return p.evaluate(([r,t])=>{const S=BraveStage4._debug.state(); const k=S.qs[S.q].key; const bs=[...document.querySelectorAll('#s4-choices .s4-balloon:not(.s4-gone):not(.s4-wrong)')]; const b=r?bs.find(x=>x.dataset.key===k):bs.find(x=>x.dataset.key!==k); for(let i=0;i<t;i++) b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));},[right,times]); }
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(4500);
  // 模擬已有資料：前三階段、金幣、怪獸、道具、第四階段已過 2 關、學習紀錄
  await p.evaluate(()=>{const s=__braveApi.get(); __braveApi.set(Object.assign({},s,{gold:777,balls:5,food:9,mons:Object.assign({},s.mons,{rabbit:30})})); localStorage.setItem('bpmf-stage4-v1',JSON.stringify({v:1,cleared:{'初級1':true,'初級2':true}})); BraveStage4.hp.addItem('potion_s',2);});
  const before=await p.evaluate(()=>{const s=__braveApi.get(); return JSON.stringify({gold:s.gold,balls:s.balls,food:s.food,mons:s.mons,boss:s.bossDefeated,bag:s.bag,eq:s.equip||s.gear})});
  await p.evaluate(()=>BraveStage4.open('初級3')); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('s4-st-go').click());
  await ready(p); ok(await hp(p)===100,'開局 HP 100');
  await pick(p,true,1); await p.waitForFunction(()=>BraveStage4._debug.state().q>0,null,{timeout:60000}); ok(await hp(p)===100,'答對不扣血');
  await ready(p); await pick(p,false,5); await p.waitForTimeout(400); ok(await hp(p)===90,'射錯一次扣 10（連點 5 下只扣一次） HP='+await hp(p));
  await p.waitForTimeout(500); await p.screenshot({path:SP+'H_hurt.png'});
  await p.reload(); await p.waitForTimeout(4500); ok(await p.evaluate(()=>BraveStage4.hp.get(4).hp)===90,'刷新後 HP 保留 90');
  // 再進戰鬥，連續答錯到 0
  await p.evaluate(()=>BraveStage4.open('初級3')); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('s4-st-go').click());
  for(let i=0;i<20;i++){ await ready(p); if(await p.evaluate(()=>document.getElementById('s4-rest').classList.contains('s4-show'))) break;
    if(await p.evaluate(()=>document.querySelectorAll('#s4-choices .s4-balloon:not(.s4-gone):not(.s4-wrong)').length<2)){ await pick(p,true,1); } else await pick(p,false,1); await p.waitForTimeout(300); }
  await p.waitForTimeout(800); await p.screenshot({path:SP+'H_rest.png'});
  ok(await p.evaluate(()=>document.getElementById('s4-rest').classList.contains('s4-show')),'HP 歸零 → 治療中心畫面');
  console.log('  ', await p.evaluate(()=>document.getElementById('s4-rest').innerText.replace(/\n/g,' / ')));
  ok(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('bpmf-stage4-v1')).cleared))==='{}','第四階段未完成關卡進度歸零');
  ok(await p.evaluate(()=>BraveStage4.hp.get(4).hp)===100,'重新挑戰 HP 補滿');
  const after=await p.evaluate(()=>{const s=__braveApi.get(); return JSON.stringify({gold:s.gold,balls:s.balls,food:s.food,mons:s.mons,boss:s.bossDefeated,bag:s.bag,eq:s.equip||s.gear})});
  {const B=JSON.parse(before),A=JSON.parse(after); const monsKept=Object.keys(B.mons).every(k=>k in A.mons && A.mons[k]>=B.mons[k]); delete B.mons; delete A.mons; ok(JSON.stringify(B)===JSON.stringify(A)&&monsKept,'金幣、衝擊球、食物、前三階段紀錄、裝備不變；怪獸全在、經驗只增不減');}
  ok(await p.evaluate(()=>BraveStage4.hp.items().potion_s===2),'道具保留');
  const st=await p.evaluate(()=>BraveStage4._debug.stats()); ok(st.pool.length>0 && Object.values(st.words).some(w=>w.listenWrong>0),'學習紀錄、錯題池保留 pool='+st.pool.length);
  await p.evaluate(()=>document.getElementById('s4-rest-go').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>document.getElementById('s4-start').classList.contains('s4-show') && BraveStage4.isLocked('初級2')),'回到第四階段入口，初級2 重新上鎖');
  await p.reload(); await p.waitForTimeout(4500);
  ok(await p.evaluate(()=>BraveStage4._debug.stats().pool.length>0 && __braveApi.get().gold===777),'刷新後學習紀錄與金幣仍在');
  // 第五階段沿用 / 道具
  const s5=await p.evaluate(()=>{const H=BraveStage4.hp; H.restart(5); const a=H.damage(5,H.damageTable.advanced).hp; H.useItem(5,'potion_s'); const c=H.get(5).hp; H.addItem('guard_charm'); H.useItem(5,'guard_charm'); const d=H.damage(5,20).dealt; return [a,c,d];});
  ok(s5.join()==='85,100,10','第五階段 HP：進階扣15→85、小藥水回到100、護符讓下一擊 20→10 ('+s5+')');
  // 世界解鎖
  await p.evaluate(()=>{localStorage.setItem('bpmf-stage4-v1',JSON.stringify({v:1,cleared:{'初級1':1,'初級2':1,'初級3':1,'中級1':1,'中級2':1,'中級3':1,'進階':1}}));});
  await p.evaluate(()=>BraveStage4.open('高級')); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('s4-st-go').click());
  for(let i=0;i<20;i++){ await ready(p); if(await p.evaluate(()=>document.getElementById('s4-result').classList.contains('s4-show'))) break; const q=await p.evaluate(()=>BraveStage4._debug.state().q); await pick(p,true,1); await p.waitForFunction(q=>{const S=BraveStage4._debug.state(); return S.q>q||document.getElementById('s4-result').classList.contains('s4-show')},q,{timeout:60000}); }
  await p.waitForTimeout(1500); await p.screenshot({path:SP+'H_world.png'});
  ok(await p.evaluate(()=>BraveStage4.world.has('sky')),'第四階段完成 → 天空浮島王國解鎖');
  await p.evaluate(()=>document.getElementById('s4-world-go').click()); await p.waitForTimeout(300); await p.screenshot({path:SP+'H_map.png'});
  console.log(errs.join('\n')||'no page errors'); await b.close(); })();
