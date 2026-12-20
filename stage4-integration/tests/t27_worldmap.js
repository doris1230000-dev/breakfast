const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html#stage4-map'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6500);
  await p.evaluate(()=>BraveStage4.close()); await p.waitForTimeout(1000);
  ok(await p.evaluate(()=>document.getElementById('wm-btn').classList.contains('wm-show')),'原遊戲地圖右上角有大地圖按鈕');
  await p.screenshot({path:SP+'K_mapbtn.png'});
  await p.evaluate(()=>document.getElementById('wm-btn').click()); await p.waitForTimeout(300); await p.screenshot({path:SP+'K_menu.png'});
  // 鎖定規則（關掉預覽解鎖）
  const lk=await p.evaluate(()=>{window.BRAVE_PREVIEW_ROUTE='';const s=__braveApi.get();__braveApi.set(Object.assign({},s,{bossDefeated:{dawn:true}}));BraveWorldMap._render();return [...document.querySelectorAll('.wm-item')].map(x=>x.textContent.slice(0,14)+(x.classList.contains('wm-lock')?' [鎖]':' [開]'));});
  console.log(lk.join(' | '));
  ok(lk[0].includes('[開]')&&lk[1].includes('[開]')&&lk[2].includes('[鎖]')&&lk[3].includes('[鎖]')&&lk[4].includes('[鎖]')&&lk[5].includes('[鎖]'),'只有已開放的區域可選');
  await p.screenshot({path:SP+'K_menu_lock.png'});
  // 點鎖定項目不會移動
  await p.evaluate(()=>document.querySelectorAll('.wm-item')[2].click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>__braveApi.get().zone!=='castle'),'點鎖定的區域不會過去');
  // 去溪谷木橋
  await p.evaluate(()=>document.querySelectorAll('.wm-item')[1].click()); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>__braveApi.get().zone==='creek'),'可前往溪谷木橋');
  ok(await p.evaluate(()=>!document.getElementById('wm').classList.contains('wm-open')),'選單已關閉');
  // 解鎖後去天空之島
  await p.evaluate(()=>{window.BRAVE_PREVIEW_ROUTE='';BraveShared.World.unlock('sky');document.getElementById('wm-btn').click();});
  await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const it=document.querySelectorAll('.wm-item');return !it[4].classList.contains('wm-lock')&&it[5].classList.contains('wm-lock');}),'解鎖後第一層可選、第二層仍鎖');
  await p.evaluate(()=>document.querySelectorAll('.wm-item')[4].click()); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>document.getElementById('s5').classList.contains('s5-open')),'進入天空之島第一層');
  await p.waitForTimeout(600); await p.screenshot({path:SP+'K_sky1.png'});
  ok(await p.evaluate(()=>!!document.querySelector('#s5-map .wm-inmap')),'第一層地圖右上角有大地圖按鈕');
  // 從天空回森林
  await p.evaluate(()=>document.querySelector('#s5-map .wm-inmap').click()); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelectorAll('.wm-item')[0].click()); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>__braveApi.get().zone==='dawn'&&!document.getElementById('s5').classList.contains('s5-open')),'從天空之島回到晨光森林');
  // 第二層
  await p.evaluate(()=>{window.BRAVE_PREVIEW_ROUTE='sky2';document.getElementById('wm-btn').click();}); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelectorAll('.wm-item')[5].click()); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>document.getElementById('s6').classList.contains('s6-open')),'進入第二層');
  await p.waitForTimeout(600); await p.screenshot({path:SP+'K_sky2.png'});
  ok(await p.evaluate(()=>!!document.querySelector('#s6-map .wm-inmap')),'第二層地圖右上角有大地圖按鈕');
  ok(errs.length===0,'無錯誤 '+errs);
  await b.close();})();
