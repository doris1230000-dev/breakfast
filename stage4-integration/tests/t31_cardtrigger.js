// 字卡觸發：第四階段氣球關、天空之島第1層、第2層 開始關卡前出現字卡，語音唸完出現 Go，按下才進入原關卡；原狀態不被重置
const {chromium}=require('playwright');
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const URL='http://localhost:8766/preview-cards/index.html';
async function fresh(b,hash){const p=await b.newPage({viewport:{width:1280,height:720}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(URL+hash);await p.waitForTimeout(500);return p;}
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  // ---- 第四階段 ----
  let p=await fresh(b,'#stage4-play');
  await p.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  const g0=await p.evaluate(()=>({gold:__braveApi.get().gold,balls:__braveApi.get().balls,wins:__braveApi.get().wins}));
  await p.$eval('#s4-st-go',e=>e.click());
  await p.waitForSelector('#wc-root.wc-open',{timeout:3000});
  ok(true,'第四階段：按「開始戰鬥」→ 先出現單字魔法卡');
  const balloonsDuring=await p.evaluate(()=>document.querySelectorAll('.s4-balloon').length);
  ok(balloonsDuring===0,'字卡顯示中，氣球關尚未開始');
  await p.waitForSelector('#wc-go',{state:'visible',timeout:20000});
  ok(await p.evaluate(()=>document.querySelectorAll('.s4-balloon').length===0),'語音唸完出現 Go，氣球關仍未開始');
  await p.click('#wc-go');
  await p.waitForSelector('#wc-root:not(.wc-open)',{state:'attached',timeout:3000});
  ok(true,'按 Go 字卡關閉');
  await p.waitForSelector('.s4-balloon',{state:'attached',timeout:15000});
  const g1=await p.evaluate(()=>({gold:__braveApi.get().gold,balls:__braveApi.get().balls,wins:__braveApi.get().wins}));
  ok(JSON.stringify(g0)===JSON.stringify(g1),'進入原關卡後：金幣／球／勝場沒變 '+JSON.stringify(g1));
  ok(p.errs.length===0,'第四階段無 JS 錯誤 '+p.errs.join('|'));
  await p.close();
  // ---- 第四階段：略過 ----
  p=await fresh(b,'#stage4-play');
  await p.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  await p.$eval('#s4-st-go',e=>e.click());await p.waitForSelector('#wc-root.wc-open',{timeout:3000});
  await p.waitForSelector('#wc-go',{state:'visible',timeout:20000});await p.click('#wc-go');
  await p.waitForSelector('.s4-balloon',{state:'attached',timeout:8000});
  ok(true,'第四階段：再次進入 → 按 Go 進入原關卡');
  await p.close();
  // ---- 天空之島 第1層 ----
  p=await fresh(b,'#sky');
  await p.waitForSelector('#s5-root, #s5',{timeout:40000});
  const lv=await p.evaluate(()=>{const e=document.querySelector('#s5 .s5-lvlcard, #s5 .s5-level, #s5 [data-lv], #s5 button');return e?e.outerHTML.slice(0,120):null});
  console.log('s5 first button',lv);
  await p.close();
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0);
})();
