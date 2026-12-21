// 字卡：輪替抽字、第四階段觸發、防重複、略過、不污染存檔
const {chromium}=require('playwright');
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-cards/index.html#cards');
  await p.waitForSelector('#wc-menu.wc-open',{timeout:30000});
  // 1. 隨機輪替：連抽 5 輪（N 個字 × 5）
  const N=await p.evaluate(()=>BraveWordCard._debug.enabledIds().length);
  const r=await p.evaluate(n=>{const D=BraveWordCard._debug;D.reset();const seq=[];for(let i=0;i<n*5;i++)seq.push(D.drawNext().id);return seq},N);
  let cyc=true,noRepeat=true;
  for(let c=0;c<5;c++){const g=r.slice(c*N,c*N+N);if(new Set(g).size!==N)cyc=false;if(c>0&&r[c*N]===r[c*N-1])noRepeat=false;}
  ok(cyc,'每輪 '+N+' 個字各出現一次：'+r.join(','));
  ok(noRepeat,'換輪時開頭不等於上一輪最後一張');
  const many=await p.evaluate(()=>{const D=BraveWordCard._debug;let bad=0,last=null;D.reset();for(let i=0;i<700;i++){const id=D.drawNext().id;if(id===last)bad++;last=id}return bad});
  ok(many===0,'連抽 700 次無任何連續重複（'+many+'）');
  // 2. 存檔只有四個欄位，不碰遊戲存檔
  const keysBefore=await p.evaluate(()=>JSON.stringify(__braveApi.get()));
  const st=await p.evaluate(()=>BraveWordCard._debug.state());
  ok(JSON.stringify(Object.keys(st).sort())==='["last","on","order","pos","v"]','字卡存檔欄位：'+Object.keys(st));
  // 3. 防重複觸發
  await p.evaluate(()=>{BraveWordCard._debug.reset()});
  const dbl=await p.evaluate(async()=>{let n=0;BraveWordCard.gate(()=>n++);const b1=BraveWordCard._debug.busy();BraveWordCard.gate(()=>n+=10);return {b1,n}});
  ok(dbl.b1===true&&dbl.n===10,'字卡顯示中再次觸發→不重複開卡（第二次直接進原關卡）'+JSON.stringify(dbl));
  const cards=await p.evaluate(()=>document.querySelectorAll('#wc-root.wc-open').length);
  ok(cards===1,'畫面上只有 1 張字卡');
  // 4. 語音唸完出現 Go → 按 Go：字卡關閉、計入已看過
  await p.waitForSelector('#wc-go',{state:'visible',timeout:20000});
  await p.click('#wc-go');await p.waitForTimeout(200);
  const after=await p.evaluate(()=>({busy:BraveWordCard._debug.busy(),st:BraveWordCard._debug.state()}));
  ok(!after.busy&&after.st.pos===1,'按 Go 後字卡關閉且算看過（pos=1）');
  // 5. 不會自動出發：播完只出現 Go，要按 Go 才進關卡
  await p.evaluate(()=>{window.__entered=0;BraveWordCard.gate(()=>{window.__entered=1})});
  await p.waitForSelector('#wc-go',{state:'visible',timeout:20000});await p.waitForTimeout(4000);
  ok(await p.evaluate(()=>window.__entered)===0,'不操作 → 語音播完只出現 Go，不會自動進入關卡');
  await p.click('#wc-go');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>window.__entered)===1,'按 Go → 進入關卡');
  const logs=await p.evaluate(()=>BraveWordCard._debug.lastLog());
  ok(logs&&logs.join()==='ok,ok,ok','三段語音依序播完：'+logs);
  // 6. 開關
  await p.evaluate(()=>BraveWordCard.setEnabled(false));
  const off=await p.evaluate(()=>{let n=0;BraveWordCard.gate(()=>n++);return {n,busy:BraveWordCard._debug.busy()}});
  ok(off.n===1&&!off.busy,'開關關閉 → 不出現字卡直接進關卡');
  await p.evaluate(()=>BraveWordCard.setEnabled(true));
  // 7. 音檔缺失不卡關
  const miss=await p.evaluate(()=>new Promise(res=>{const w=BraveWordCard.bank[0];const keep=[w.enAudio,w.zhAudio];w.enAudio='audio/wordcard/none.mp3';w.zhAudio='audio/wordcard/none2.mp3';const t=Date.now();const iv=setInterval(()=>{if(document.getElementById('wc-root').classList.contains('wc-go-ready')){clearInterval(iv);window.__goMs=Date.now()-t;document.getElementById('wc-go').click()}},100);BraveWordCard.show({word:'table'}).then(()=>{w.enAudio=keep[0];w.zhAudio=keep[1];res({ms:Date.now()-t,log:BraveWordCard._debug.lastLog()})});
    BraveWordCard.show;}));
  console.log('missing-audio',JSON.stringify(miss));
  ok(miss.ms<14000,'音檔缺失（404）時不卡住，照常出現 Go（'+miss.ms+' ms）');
  const keysAfter=await p.evaluate(()=>JSON.stringify(__braveApi.get()));
  ok(keysBefore===keysAfter,'遊戲存檔（進度／金幣／圖鑑）完全沒被字卡改動');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0);
})();
