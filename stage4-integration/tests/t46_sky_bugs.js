// 天空之島 1～4 層除錯：遙控器操作、答錯後馬上答對、重播語音、靜音、體力歸零時離開、喝藥水、森林不出天空單字
const { chromium } = require('playwright');
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const U=process.env.BASE||'http://localhost:8766/';
async function page(b,dir){ const c=await b.newContext({viewport:{width:1600,height:900}}); const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(()=>{ window.__plays=[]; const o=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ window.__plays.push([Date.now(),this.src.split('/').pop(),this.muted]); return o.apply(this,arguments); };
    window.__osc=0; const s=OscillatorNode.prototype.start; OscillatorNode.prototype.start=function(){ window.__osc++; return s.apply(this,arguments); }; });
  await p.goto(U+dir+'/index.html'); await p.waitForFunction(()=>window.__braveApi&&__braveApi.get()&&window.BraveShared,null,{timeout:30000}); await p.waitForTimeout(2500); return p; }
const ready=(p,k)=>p.waitForFunction(k=>{const S=window[k]._state();return S&&!S.busy&&(k!=='BraveSky'||S.q);},k,{timeout:20000});
const T={};
T.l1keys=async b=>{ const p=await page(b,'preview-sky');
  ok(!/準備中/.test(await p.evaluate(()=>{localStorage.setItem('bpmf-stage5-v1',JSON.stringify({v:1,cleared:{1:1,2:1,3:1,4:1,5:1,6:1,7:1}}));BraveSky.close();BraveSky.open();return document.getElementById('s5-tip').textContent;})),'第一層全破後的提示不再說「第二層準備中」');
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[1].click()); await ready(p,'BraveSky');
  await p.keyboard.press('ArrowRight'); ok(await p.evaluate(()=>!!document.activeElement.closest('#s5-cards')),'第一層：遙控器方向鍵可以選到圖片');
  await p.evaluate(()=>document.querySelector('#s5-cards .s5-card[data-key="'+BraveSky._state().q.key+'"]').focus()); await p.keyboard.press('Enter');
  await p.waitForFunction(()=>BraveSky._state().i===1&&!BraveSky._state().busy,null,{timeout:15000});
  await p.keyboard.press('ArrowRight'); ok(await p.evaluate(()=>!!document.activeElement.closest('#s5-cards')),'第一層：第 2 題之後遙控器仍可操作');
  // 第一張圖答錯後被停用，方向鍵不能卡住
  await p.evaluate(()=>{const cs=[...document.querySelectorAll('#s5-cards .s5-card')],k=BraveSky._state().q.key; if(cs[0].dataset.key===k) cs[0].parentNode.appendChild(cs[0]); const f=document.querySelector('#s5-cards .s5-card'); f.focus();}); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  await p.keyboard.press('ArrowRight'); ok(await p.evaluate(()=>{const e=document.activeElement;return !!e.closest('#s5-cards')&&!e.disabled;}),'第一層：答錯後方向鍵會跳過已停用的圖片');
  ok(!p.errs.length,'第一層遙控器無錯誤 '+p.errs); };
T.l1quick=async b=>{ const p=await page(b,'preview-sky'); await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click()); await ready(p,'BraveSky');
  await p.evaluate(()=>{const k=BraveSky._state().q.key;BraveSky._submit([...document.querySelectorAll('#s5-cards .s5-card')].find(c=>c.dataset.key!==k).dataset.key);}); await p.waitForTimeout(700);
  await p.evaluate(()=>BraveSky._submit(BraveSky._state().q.key)); await p.waitForTimeout(650);
  const r=await p.evaluate(()=>({b:document.getElementById('s5-bubble').innerHTML,c:document.getElementById('s5-resident').className}));
  ok(/img/.test(r.b)&&/happy/.test(r.c),'第一層：答錯後馬上答對，居民維持開心（不會跳回問號） '+r.c); };
T.l1replay=async b=>{ const p=await page(b,'preview-sky'); await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click()); await ready(p,'BraveSky'); await p.waitForTimeout(300);
  await p.evaluate(()=>{window.__plays.length=0;document.getElementById('s5-say').click();}); await p.waitForTimeout(9000);
  const w=await p.evaluate(()=>window.__plays.map(x=>x[1])); ok(w.filter(x=>x==='cup.mp3').length===1,'第一層：按一次🔊只唸一次單字 '+w.join(',')); };
T.l2=async b=>{ const p=await page(b,'preview-sky2'); 
  await p.evaluate(()=>localStorage.setItem('bpmf-mute','1')); await p.reload(); await p.waitForFunction(()=>window.__braveApi&&__braveApi.get()&&__braveApi.muted(),null,{timeout:30000}); await p.waitForTimeout(2500);
  await p.evaluate(()=>{BraveSky2.open();document.querySelectorAll('.s6-node')[0].click();}); await ready(p,'BraveSky2'); await p.waitForFunction(()=>BraveSky2._state().blocks.length>0);
  const o=await p.evaluate(()=>{const n=window.__osc;const S=BraveSky2._state();S.blocks[0].el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return window.__osc-n;}); ok(o===0,'第二層：靜音時沒有雷射音效（發出 '+o+' 個音）');
  await p.evaluate(()=>{BraveShared.HP.restart(6);BraveShared.HP.damage(6,98);BraveSky2._spawn();const S=BraveSky2._state();BraveShared.HP.addItem&&BraveShared.HP.addItem('potion_red',2);});
  await p.evaluate(()=>{const n=BraveSky2._need();BraveSky2._spawn(n==='K'?'M':'K');BraveSky2._shoot(n==='K'?'M':'K');}); 
  const h=await p.evaluate(()=>{const c=BravePotion.count();document.getElementById('s6-potion').click();return [BraveShared.HP.get(6).hp,c-BravePotion.count()];}); ok(h[1]===0,'第二層：體力歸零時不會浪費藥水 hp='+h[0]+' 用掉='+h[1]);
  await p.evaluate(()=>document.getElementById('s6-back').click()); await p.waitForTimeout(1300);
  ok(!p.errs.length,'第二層：體力歸零瞬間回地圖不出錯 '+p.errs);
  p.errs.length=0; };
T.l2b=async b=>{ const p=await page(b,'preview-sky2'); await p.evaluate(()=>{localStorage.setItem('bpmf-sky2-v1',JSON.stringify({v:1,cleared:{1:true}}));BraveSky2.open();document.querySelectorAll('.s6-node')[0].click();}); await ready(p,'BraveSky2');
  await p.evaluate(()=>{BraveShared.HP.restart(6);BraveShared.HP.damage(6,98);const n=BraveSky2._need();BraveSky2._spawn(n==='K'?'M':'K');BraveSky2._shoot(n==='K'?'M':'K');document.getElementById('s6-back').click();document.querySelectorAll('.s6-node')[0].click();}); await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>!document.getElementById('s6-result').classList.contains('s5-show')),'第二層：離開後重進關卡，不會被舊的治療中心畫面蓋住'); };
T.l3=async b=>{ const p=await page(b,'preview-sky3'); await p.evaluate(()=>{BraveSky3.open();document.querySelectorAll('.s7-node')[0].click();}); await p.waitForFunction(()=>{const S=BraveSky3._state();return S&&S.peekDone===1&&!S.busy;},null,{timeout:30000});
  await p.evaluate(()=>{BraveShared.HP.addItem('potion_red',2);BraveShared.HP.restart(7);BraveShared.HP.damage(7,95);const c=BraveSky3._state().cards;const j=c.findIndex(x=>x.w.key!==c[0].w.key);BraveSky3._flip(0);BraveSky3._flip(j);});
  await p.waitForFunction(()=>BraveShared.HP.get(7).hp<=0,null,{timeout:8000});
  const u=await p.evaluate(()=>{const c=BravePotion.count();document.getElementById('s7-potion').click();return c-BravePotion.count();}); ok(u===0,'第三層：體力歸零時不會浪費藥水 用掉='+u);
  await p.waitForTimeout(400); await p.evaluate(()=>{document.getElementById('s7-back').click();document.querySelectorAll('.s7-node')[0].click();}); await p.waitForTimeout(900);
  ok(await p.evaluate(()=>!document.getElementById('s7-result').classList.contains('s5-show')),'第三層：離開後重進關卡，不會被舊的治療中心畫面蓋住'); ok(!p.errs.length,'第三層無錯誤 '+p.errs); };
T.l4=async b=>{ const p=await page(b,'preview-sky4'); await p.evaluate(()=>{BraveSky4.open();BraveSky4._begin(1);}); await p.waitForFunction(()=>{const s=BraveStage4._debug.state();return s&&!s.busy;},null,{timeout:20000});
  const inn=await p.evaluate(()=>BraveStage4._debug.learned().map(w=>w.key)); ok(inn.includes('sun'),'第四層戰鬥中會出 Sun');
  await p.evaluate(()=>{BraveShared.Stats.answer('sun',false,'stage8');BraveStage4.close();}); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!BraveStage4.isExt()&&!BraveStage4._debug.learned().some(w=>['sun','moon','star'].includes(w.key))),'打完第四層（而且 Sun 答錯過）回森林，森林仍不會出 Sun／Moon／Star');
  ok(!p.errs.length,'第四層無錯誤 '+p.errs); };
T.keys=async b=>{ const p=await page(b,'preview-sky3'); await p.evaluate(()=>BraveSky3.open()); await p.waitForTimeout(200);
  // 單字魔法卡開著時按返回／方向鍵：第三層地圖不能被關掉
  await p.evaluate(()=>{const c=BraveWordCard._debug.enabledIds;BraveWordCard.setEnabled(true);BraveWordCard.show({word:'sun',preview:true});}); await p.waitForTimeout(600);
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur()); await p.keyboard.press('ArrowRight'); const inCard=await p.evaluate(()=>!!document.activeElement.closest('#wc-root')); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(inCard&&await p.evaluate(()=>document.getElementById('s7').classList.contains('s7-open')),'單字卡開著時，遙控器按鍵不會動到後面的地圖');
  await p.evaluate(()=>{document.getElementById('wc-root').remove();});
  // 每一層地圖都能用方向鍵走到「下一層」
  for(const [k,id] of [['BraveSky','s5'],['BraveSky2','s6'],['BraveSky3','s7'],['BraveSky4','s8']]){ await p.evaluate(k=>{['BraveSky','BraveSky2','BraveSky3','BraveSky4'].forEach(x=>window[x].close());window[k].open();},k); await p.waitForTimeout(200);
    let hit=false; for(let i=0;i<20&&!hit;i++){ await p.keyboard.press('ArrowRight'); hit=await p.evaluate(i=>document.activeElement.id===i+'-next',id); } ok(hit,id+' 地圖：遙控器可以走到下一層按鈕'); }
  // 地圖寶箱的獎勵視窗：方向鍵停在「太棒了」，確認鍵關閉
  await p.evaluate(()=>{BraveSky4.close();BraveSky.open();__braveApi.reward([{kind:'coin',n:1}],'打開寶箱！');}); await p.waitForTimeout(300);
  await p.keyboard.press('ArrowRight'); ok(await p.evaluate(()=>!!document.activeElement.closest('.reward-overlay')),'獎勵視窗開著時，方向鍵選到「太棒了」'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.querySelector('.reward-overlay')&&document.getElementById('s5').classList.contains('s5-open')),'確認鍵關閉獎勵視窗，地圖還在'); ok(!p.errs.length,'按鍵測試無錯誤 '+p.errs); };
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const only=process.argv[2]; const ks=Object.keys(T).filter(k=>!only||k===only);
  for(let i=0;i<ks.length;i+=4) await Promise.all(ks.slice(i,i+4).map(k=>T[k](b).catch(e=>ok(false,k+' 測試中斷：'+e.message.split('\n')[0])))); 
  console.log(`\n${pass} pass, ${fail} fail`); await b.close(); process.exit(fail?1:0); })();
