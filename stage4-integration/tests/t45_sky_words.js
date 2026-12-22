// 新單字太陽、月亮、星星（天空之島第一層起）＋單字卡（太陽、月亮、星星、湯匙）
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const NEW=['sun','moon','star'];
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[],miss=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
  await p.goto('http://localhost:8766/preview-map/index.html'); await p.waitForTimeout(500); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(5000);
  const files=await p.evaluate(async()=>{const fs=[];['sun','moon','star'].forEach(k=>fs.push('words/img/'+k+'.webp','audio/english/words/'+k+'.mp3','audio/lauren/find_'+k+'.mp3'));['sun','moon','star','spoon'].forEach(k=>fs.push('audio/wordcard/'+k+'_en.mp3','audio/wordcard/'+k+'_zh.mp3'));const r={};for(const f of fs)r[f]=(await fetch(f)).ok;return r;});
  ok(Object.values(files).every(Boolean),'圖片與語音檔都在（'+Object.keys(files).length+' 個）');
  ok(await p.evaluate(()=>['sun','moon','star'].every(k=>BraveNewWords.some(w=>w.key===k&&w.sky))),'新單字資料：太陽、月亮、星星');
  // 第一層
  const l1=await p.evaluate(()=>BraveSky.levels.map(l=>l.qs.map(q=>q.key)));
  ok(['sun','moon','star'].every(k=>l1.some(ks=>ks.includes(k)))&&!l1[0].some(k=>['sun','moon','star'].includes(k)),'第一層：第 2～7 關有太陽／月亮／星星 '+l1.slice(1).map(x=>x[5]).join(','));
  ok(await p.evaluate(()=>BraveSky.levels[1].qs[5].text==='Can you get me a sun?'||BraveSky.levels[1].qs[5].text==='Can you bring me a sun?'),'第一層題目句子：'+await p.evaluate(()=>BraveSky.levels[1].qs[5].text));
  // 第二層、第三層
  ok(await p.evaluate(()=>{const w=BraveSky2._words().map(x=>x.key);return ['sun','moon','star'].every(k=>w.includes(k))}),'第二層（拼字）有太陽、月亮、星星');
  ok(await p.evaluate(()=>{const w=BraveSky3._words().map(x=>x.key);return ['sun','moon','star'].every(k=>w.includes(k))}),'第三層（翻翻樂）有太陽、月亮、星星');
  // 森林第四階段不出
  ok(await p.evaluate(()=>!BraveStage4._debug.learned().some(w=>['sun','moon','star'].includes(w.key))),'森林第四階段不會出太陽、月亮、星星');
  // 單字卡
  const wc=await p.evaluate(()=>BraveWordCard._debug.enabledIds());
  ok(wc.includes('spoon')&&!wc.some(k=>['sun','moon','star'].includes(k)),'天空之島還沒解鎖：單字卡有湯匙，沒有太陽／月亮／星星');
  await p.evaluate(()=>BraveStage4.world.unlock('sky'));
  const wc2=await p.evaluate(()=>BraveWordCard._debug.enabledIds());
  ok(['sun','moon','star','spoon'].every(k=>wc2.includes(k)),'天空之島解鎖後：單字卡有太陽、月亮、星星、湯匙');
  for(const k of ['sun','moon','star','spoon']){ await p.evaluate(k=>{window.__wcDone=false;BraveWordCard.show({word:k,preview:true}).then(()=>window.__wcDone=true)},k); await p.waitForTimeout(400);
    await p.evaluate(()=>{const t=document.getElementById('wc-tapbtn');if(t&&t.offsetParent)t.click();}); await p.waitForTimeout(3200);
    const t=await p.evaluate(()=>({en:document.getElementById('wc-en').textContent,zh:document.getElementById('wc-zh').textContent,img:[...document.querySelectorAll('#wc-scene img')].every(i=>i.complete&&i.naturalWidth>0)}));
    ok(t.img&&t.en.length>0&&t.zh.length>0,'單字卡 '+k+'：'+t.en+' '+t.zh+'（圖片有顯示）');
    await p.screenshot({path:SP+'wc_'+k+'.png'});
    await p.waitForFunction(()=>document.getElementById('wc-go')&&document.getElementById('wc-go').offsetParent,null,{timeout:20000}).catch(()=>{}); await p.evaluate(()=>document.getElementById('wc-go').click()); await p.waitForFunction(()=>window.__wcDone,null,{timeout:10000}); await p.waitForTimeout(400);}
  // 第四層：外部關卡會出（在第四層戰鬥中檢查單字池）
  await p.goto('http://localhost:8766/preview-sky4/index.html'); await p.waitForTimeout(5500);
  const ext=await p.evaluate(()=>new Promise(r=>{BraveStage4.battle({stage:8,foe:'fox',foeHp:100,questions:4,bg:'',label:'t',hit:5,onWin:()=>null}); setTimeout(()=>{r(BraveStage4._debug.learned().map(w=>w.key));BraveStage4.close();},800);}));
  ok(['sun','moon','star'].every(k=>ext.includes(k)),'第四層（氣球／水晶）有太陽、月亮、星星');
  ok(errs.length===0,'無錯誤 '+errs); ok(miss.length===0,'無缺檔 '+miss);
  console.log(`\n${pass} pass, ${fail} fail`); await b.close(); process.exit(fail?1:0);})();
