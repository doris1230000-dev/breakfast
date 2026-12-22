// 太空船玩法介紹（2-1）＋字卡版面
const {chromium}=require('playwright');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};const SH='/tmp/claude-0/s/441944472482/scratchpad/shots/';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const bad=[];
const open=async(vp)=>{const p=await(await b.newContext({viewport:vp})).newPage();p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
await p.addInitScript(()=>{window.__a=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__a.push(this);return o.call(this)};});
await p.goto('http://localhost:8766/preview-all/index.html');await p.waitForSelector('#s9-enter',{timeout:60000,state:'attached'});await p.waitForTimeout(1500);return p};
await Promise.all([(async()=>{const p=await open({width:1600,height:900});
const cur=()=>p.evaluate(()=>{const a=__a.filter(x=>/ship_how_zh/.test(x.src)).pop();return a?{t:a.currentTime,p:a.paused,d:a.duration}:null});const vis=()=>p.isVisible('#s9-how-go');
await p.evaluate(()=>BraveMole.open(2));await p.click('.s9-node:nth-child(1)');await p.waitForTimeout(1500);
let c=await cur();ok(await vis()&&c&&!c.p&&c.t>.3&&c.d>6,'2-1 開始前出現玩法介紹並播放中文語音 '+(c&&c.d.toFixed(1))+' 秒');await p.screenshot({path:SH+'how_tv.png'});
ok(await p.evaluate(()=>document.activeElement.id==='s9-how-go'),'遙控器焦點在開始');await p.keyboard.press('ArrowLeft');ok(await p.evaluate(()=>document.activeElement.id==='s9-how-say'),'方向鍵可移到再聽一次');
await p.keyboard.press('Escape');await p.waitForTimeout(300);c=await cur();ok(!await vis()&&(!c||c.p),'返回鍵關閉並停止語音');
await p.click('.s9-node:nth-child(1)');await p.waitForTimeout(900);await p.keyboard.press('Enter');await p.waitForTimeout(2000);ok(!await vis()&&await p.isVisible('#s9-slots')&&await p.evaluate(()=>!__a.some(a=>/ship_how/.test(a.src)&&!a.paused)),'按開始進入太空船，介紹語音停止');
await p.evaluate(()=>BraveMole.close());await p.evaluate(()=>BraveMole.open(2));await p.click('.s9-node:nth-child(2)');await p.waitForTimeout(900);ok(!await vis(),'2-2 不重複介紹');})(),
(async()=>{const p=await open({width:390,height:844});await p.evaluate(()=>{BraveWordCard.show({word:'sun',preview:true})});await p.waitForTimeout(3500);await p.screenshot({path:SH+'wc_phone.png'});
const g=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return{sub:r('.wc-sub').bottom,sc:r('.wc-scene').top,btn:r('.wc-btns').bottom,card:r('.wc-card').bottom,zh:r('.wc-zh').bottom,bt:r('.wc-btns').top}});ok(g.sub<=g.sc&&g.btn<g.card-4&&g.zh<=g.bt+4,'手機字卡：副標題不被圖蓋、按鈕不貼底 '+JSON.stringify(g));
const s=await p.evaluate(()=>__a.map(a=>a.src));await p.evaluate(()=>BraveMole.open(2));})()]);
ok(!bad.length,'無錯誤缺檔 '+bad);console.log(pass+' pass, '+fail+' fail');await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
