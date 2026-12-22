// 天空之島 1～3 層地圖寶箱：每層 2 個、不擋關卡、打開一次 +50 金幣 +1 食物、存檔分開
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch();
  for(const [d,map,nodes,layer] of [['preview-sky','#s5-map','#s5-nodes',1],['preview-sky2','#s6-map','#s6-nodes',2],['preview-sky3','#s7-map','#s7-nodes',3],['preview-sky4','#s8-map','#s8-nodes',4]]){
    const p=await b.newPage({viewport:{width:1600,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('http://localhost:8766/'+d+'/index.html');await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();
    await p.waitForSelector(map+'.s5-on',{timeout:40000});await p.waitForTimeout(800);
    const n=await p.$$eval(nodes+' .sc-chest',e=>e.length);ok(n===1,`第${layer}層：地圖上有 1 個一般寶箱`);
    // 不和關卡按鈕／標籤／彼此重疊
    const overlap=await p.evaluate(sel=>{const R=e=>e.getBoundingClientRect();const hit=(a,b)=>!(a.right<b.left||b.right<a.left||a.bottom<b.top||b.bottom<a.top);
      const ch=[...document.querySelectorAll(sel+' .sc-chest')];const others=[...document.querySelectorAll(sel+' > button:not(.sc-chest), '+sel+' > button:not(.sc-chest) *')];let bad=[];
      ch.forEach(c=>{[c,...c.querySelectorAll('*')].forEach(x=>others.forEach(o=>{if(hit(R(x),R(o)))bad.push(c.dataset.chest)}))});return [...new Set(bad)]},nodes);
    ok(overlap.length===0,`第${layer}層：寶箱沒有擋到關卡按鈕 ${overlap.join(',')}`);
    // 最上層可點
    const top=await p.evaluate(sel=>[...document.querySelectorAll(sel+' .sc-chest')].every(c=>{const r=c.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&e.closest('.sc-chest')===c}),nodes);
    ok(top,`第${layer}層：寶箱點得到`);
    await p.screenshot({path:SP+'chest_'+layer+'.png'});
    const g0=await p.evaluate(()=>({g:__braveApi.get().gold,f:__braveApi.get().food}));
    const id=await p.$eval(nodes+' .sc-chest',e=>e.dataset.chest);
    await p.$eval(nodes+' .sc-chest',e=>{e.click();e.click();e.click()});await p.waitForTimeout(1200);
    const g1=await p.evaluate(()=>({g:__braveApi.get().gold,f:__braveApi.get().food}));
    ok(g1.g===g0.g+50&&g1.f===g0.f+1,`第${layer}層：打開寶箱 金幣 ${g0.g}→${g1.g}、食物 ${g0.f}→${g1.f}（連點只算一次）`);
    if(layer===1)await p.screenshot({path:SP+'chest_open_reward.png'});
    ok(await p.$eval(nodes+` .sc-chest[data-chest="${id}"]`,e=>e.classList.contains('sc-open')&&e.textContent.includes('空寶箱')),`第${layer}層：打開後變成「空寶箱」`);
    await p.reload();await p.waitForSelector(map+'.s5-on',{timeout:40000});await p.waitForTimeout(600);
    ok(await p.$eval(nodes+` .sc-chest[data-chest="${id}"]`,e=>e.classList.contains('sc-open')),`第${layer}層：重新整理後仍是空寶箱`);
    const g2=await p.evaluate(()=>__braveApi.get().gold);
    await p.$eval(nodes+` .sc-chest[data-chest="${id}"]`,e=>e.click());await p.waitForTimeout(800);
    ok(await p.evaluate(()=>__braveApi.get().gold)===g2,`第${layer}層：空寶箱再點不會再給金幣`);
    const keys=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bpmf-skychest-v1'));return Object.keys(s.opened)});
    ok(keys.length===1&&keys[0]===id,`第${layer}層：開箱紀錄另存 bpmf-skychest-v1（${keys}）`);
    ok(errs.length===0,`第${layer}層：沒有 JS 錯誤 ${errs.join('|')}`);
    await p.close();
  }
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
