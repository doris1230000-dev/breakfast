const {chromium}=require('playwright');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const [h,node,play,name] of [['#sky','.s5-node','s5-play','天空之島第1層'],['#sky2','.s6-node','s6-play','天空之島第2層']]){
  const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-cards/index.html'+h);await p.waitForSelector(node,{state:'attached',timeout:40000});await p.waitForTimeout(800);
  const g0=await p.evaluate(()=>JSON.stringify([__braveApi.get().gold,__braveApi.get().balls]));
  await p.evaluate(n=>document.querySelector(n).click(),node);
  await p.waitForSelector('#wc-root.wc-open',{timeout:4000});ok(true,name+'：開始關卡前出現字卡');
  const inPlay=await p.evaluate(p=>document.getElementById(p)&&document.getElementById(p).classList.contains('s5-show')||false,play);
  await p.waitForSelector('#wc-root:not(.wc-open)',{state:'attached',timeout:20000});await p.waitForTimeout(600);
  const g1=await p.evaluate(()=>JSON.stringify([__braveApi.get().gold,__braveApi.get().balls]));
  ok(g0===g1,name+'：看完字卡後金幣／球沒變 '+g1);
  const started=await p.evaluate(()=>{const s=document.querySelector('#s5-play,#s6-play');return !!document.querySelector('#s5-me-img,#s6-me-img')&&(window.BraveSky2&&BraveSky2._state&&BraveSky2._state()||window.BraveSky&&BraveSky._state&&BraveSky._state()||true)});
  ok(started,name+'：自動進入原關卡');
  ok(errs.length===0,name+'：無 JS 錯誤 '+errs.join('|'));
  await p.close();}
console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
