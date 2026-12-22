// 宇宙龍出場語音：進場播放、開始戰鬥／返回鍵會停止、檔案存在
const {chromium}=require('playwright');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await(await b.newContext({viewport:{width:1600,height:900}})).newPage();const bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
await p.addInitScript(()=>{window.__a=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__a.push(this);return o.call(this)};});
await p.goto('http://localhost:8766/preview-all/index.html');await p.waitForSelector('#s9-enter',{timeout:60000,state:'attached'});await p.waitForTimeout(1500);
const cur=()=>p.evaluate(()=>{const a=__a.filter(x=>/space_dragon_zh/.test(x.src)).pop();return a?{t:a.currentTime,p:a.paused,d:a.duration}:null});
const intro=async()=>{await p.evaluate(()=>BraveMole.open(4));await p.click('.s9-node:nth-child(7)');};
await intro();await p.waitForTimeout(1800);const c=await cur();ok(c&&!c.p&&c.t>.3&&c.d>3,'出場時播放語音，長度 '+(c&&c.d.toFixed(1))+' 秒');
await p.click('#s9-go');await p.waitForTimeout(300);const d=await cur();ok(!d||d.p,'按開始戰鬥，語音停止');
await p.click('#s9-back');await intro();await p.waitForTimeout(1500);await p.keyboard.press('Escape');await p.waitForTimeout(300);const e=await cur();ok((!e||e.p)&&await p.evaluate(()=>!document.getElementById('s9-intro').classList.contains('s5-show')),'返回鍵回地圖，語音停止');
ok(!bad.length,'無錯誤缺檔 '+bad);console.log(pass+' pass, '+fail+' fail');await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
