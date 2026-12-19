// 天空之島地圖：設定／背包／夥伴／商店按鈕，關掉後回天空之島；捕捉按鈕有衝擊球圖示
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  const isSky=()=>p.evaluate(()=>document.getElementById('s5').classList.contains('s5-open'));
  ok(await p.evaluate(()=>document.querySelectorAll('.s5-dock-btn').length)===4,'天空之島地圖有 4 個功能按鈕');
  ok(await p.evaluate(()=>[...document.querySelectorAll('.s5-dock-btn img')].every(i=>i.complete&&i.naturalWidth>0)),'按鈕圖片都有載入');
  await p.screenshot({path:SP+'K_map.png'});
  for(const [lab,scr] of [['背包','bag'],['夥伴','team'],['商店','shop']]){
    await p.evaluate(l=>document.querySelector('.s5-dock-btn[data-label="'+l+'"]').click(),lab); await p.waitForTimeout(800);
    const s=await p.evaluate(()=>__braveApi.screen());
    ok(s===scr && !(await isSky()),lab+' → 開啟原本的「'+lab+'」畫面');
    if(lab==='背包') await p.screenshot({path:SP+'K_bag.png'});
    await p.evaluate(()=>__braveApi.toMap()); await p.waitForTimeout(1200);
    ok(await isSky(),'離開'+lab+'後回到天空之島');
  }
  await p.evaluate(()=>document.querySelector('.s5-dock-btn[data-label="設定"]').click()); await p.waitForTimeout(800);
  await p.screenshot({path:SP+'K_set.png'});
  ok(!(await isSky()),'設定 → 開啟原本的設定');
  // 打完第 1 關看捕捉按鈕
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.sheet button, button')].find(x=>/關閉|知道了|返回/.test(x.textContent)); if(b) b.click();});
  await p.evaluate(()=>BraveSky.open()); await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click()); await p.waitForTimeout(400);
  for(let g=0;g<40;g++){ await p.waitForFunction(()=>{const S=BraveSky._state();return document.getElementById('s5-result').classList.contains('s5-show')||(S&&!S.busy);},null,{timeout:30000});
    if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
    await p.evaluate(()=>BraveSky._submit(BraveSky._state().q.key)); await p.waitForTimeout(100); }
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('太棒了'));if(b)b.click();}); await p.waitForTimeout(600);
  ok(await p.evaluate(()=>{const i=document.querySelector('#s5-r-ball .s5-ball-ico');return !!i&&i.naturalWidth>0;}),'捕捉按鈕有衝擊球圖示');
  await p.screenshot({path:SP+'K_ball.png'}); await p.locator('#s5-r-ball').screenshot({path:SP+'K_btn.png'});
  ok(errs.length===0,'沒有頁面錯誤 '+errs.join(';'));
  await b.close(); })();
