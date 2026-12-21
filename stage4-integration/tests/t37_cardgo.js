// 字卡：Go ⚔️ 要等英文→中文→英文語音唸完才出現；不會自動進入戰鬥；按 Go 才進入
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-cards/index.html#stage4-play');
  await p.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  await p.$eval('#s4-st-go',e=>e.click());await p.waitForSelector('#wc-root.wc-open',{timeout:3000});
  const t0=Date.now();
  ok(!(await p.isVisible('#wc-go')),'字卡剛出現：沒有 Go 按鈕');
  ok(await p.isVisible('#wc-replay'),'「再聽一次」按鈕在');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.getElementById('wc-root').classList.contains('wc-open')),'語音還沒唸完時按返回鍵，不會略過字卡');
  await p.$eval('#wc-go',e=>e.click());await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.getElementById('wc-root').classList.contains('wc-open')&&!document.querySelector('.s4-balloon')),'隱藏的 Go 被觸發也不會進入戰鬥');
  await p.waitForSelector('#wc-go',{state:'visible',timeout:20000});const dt=Date.now()-t0;
  const lg=await p.evaluate(()=>BraveWordCard._debug.lastLog());
  ok(lg&&lg.join()==='ok,ok,ok','Go 出現時，英文→中文→英文三段語音都已播完（'+lg+'）');
  ok(dt>2500,'Go 在語音唸完後才出現（約 '+(dt/1000).toFixed(1)+' 秒）');
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='wc-go'),'Go 出現後自動選取（電視遙控器按 OK 就能進入）');
  await p.screenshot({path:SP+'card_go_ready.png'});
  await p.waitForTimeout(4000);
  ok(await p.evaluate(()=>document.getElementById('wc-root').classList.contains('wc-open')&&!document.querySelector('.s4-balloon')),'Go 出現後不會自動進入戰鬥（等 4 秒仍停在字卡）');
  await p.click('#wc-go');
  await p.waitForSelector('.s4-balloon',{state:'attached',timeout:10000});
  ok(true,'按下 Go ⚔️ → 進入戰鬥');
  // 靜音：也會出現 Go（不卡關）
  const p2=await b.newPage({viewport:{width:1280,height:720}});
  await p2.goto('http://localhost:8766/preview-cards/index.html#stage4-play');await p2.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  await p2.evaluate(()=>{__braveApi.muted=()=>true});
  await p2.$eval('#s4-st-go',e=>e.click());await p2.waitForSelector('#wc-root.wc-open',{timeout:3000});
  await p2.waitForSelector('#wc-go',{state:'visible',timeout:8000});ok(true,'靜音時動畫播完也會出現 Go，不會卡住');
  // 音檔讀不到：也會出現 Go
  const p3=await b.newPage({viewport:{width:1280,height:720}});await p3.route('**/audio/wordcard/**',r=>r.abort());
  await p3.goto('http://localhost:8766/preview-cards/index.html#stage4-play');await p3.waitForSelector('#s4-st-go',{state:'visible',timeout:40000});
  await p3.$eval('#s4-st-go',e=>e.click());await p3.waitForSelector('#wc-root.wc-open',{timeout:3000});
  await p3.waitForSelector('#wc-go',{state:'visible',timeout:10000});ok(true,'音檔讀不到時也會出現 Go，不會卡住');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
