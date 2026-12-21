// 第四階段戰鬥：紅色藥水按鈕（商店購買 → 戰鬥中按下補血）
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-play/index.html#stage4-play');await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();
  await p.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  // 商店買 2 瓶（新圖示）
  await p.evaluate(()=>{BraveStage4.close&&BraveStage4.close();const s=__braveApi.get();__braveApi.set(Object.assign({},s,{gold:300}))});await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('.dock-btn[aria-label="商店"]').click());await p.waitForTimeout(800);
  ok(!!(await p.$('.shop-cell img[src="stage4/img/potion_red.webp"]')),'商店有紅色藥水');
  await p.screenshot({path:SP+'shop_potion.png'});
  for(let i=0;i<2;i++){await p.evaluate(()=>[...document.querySelectorAll('.shop-cell')].find(c=>c.textContent.includes('紅色藥水')).click());await p.waitForTimeout(300);}
  ok(await p.evaluate(()=>BravePotion.count()===2&&__braveApi.get().gold===100),'買 2 瓶：藥水 2、金幣 300→100');
  // 進入第四階段戰鬥
  await p.reload();
  await p.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});await p.$eval('#s4-st-go',e=>e.click());
  await p.waitForSelector('.s4-balloon',{timeout:15000});
  ok(await p.isVisible('#s4-potion'),'戰鬥畫面有紅色藥水按鈕');
  let top=0;for(let i=0;i<20;i++){top+=await p.evaluate(()=>{const r=document.getElementById('s4-potion').getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&e.closest('#s4-potion')?1:0});await p.waitForTimeout(150);}
  ok(top===20,'氣球飄過時，藥水按鈕仍在最上層可以按（'+top+'/20）');
  ok(await p.$eval('#s4-potion-n',e=>e.textContent)==='2','按鈕顯示 2 瓶');
  // 滿血按下：不消耗
  await p.$eval('#s4-potion',e=>e.click());await p.waitForTimeout(200);
  ok(await p.evaluate(()=>BravePotion.count())===2,'滿血時按下不會用掉藥水');
  // 讓夥伴受傷
  const before=await p.evaluate(()=>{BraveHP.damage(4,30);return BraveHP.get(4).hp});
  await p.$eval('#s4-potion',e=>e.click());await p.waitForTimeout(500);
  const after=await p.evaluate(()=>({hp:BraveHP.get(4).hp,shown:+document.getElementById('s4-my-hp').textContent,n:BravePotion.count(),badge:document.getElementById('s4-potion-n').textContent}));
  ok(after.hp===Math.min(100,before+100)&&after.shown===after.hp,'喝藥水：HP '+before+' → '+after.hp+'（畫面顯示 '+after.shown+'）');
  ok(after.n===1&&after.badge==='1','藥水 2 → 1，按鈕數字同步');
  await p.evaluate(()=>BraveHP.damage(4,50));await p.$eval('#s4-potion',e=>e.click());await p.waitForTimeout(300);
  await p.screenshot({path:SP+'s4_potion.png'});
  ok(await p.evaluate(()=>BravePotion.count()===0&&document.getElementById('s4-potion').classList.contains('s4-empty')),'用完後按鈕變灰');
  await p.$eval('#s4-potion',e=>e.click());await p.waitForTimeout(200);
  ok(await p.evaluate(()=>BravePotion.count())===0,'沒藥水時按下不會出錯');
  ok(await p.evaluate(()=>document.querySelectorAll('.s4-balloon').length>0),'喝藥水不會打斷戰鬥（氣球還在）');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
