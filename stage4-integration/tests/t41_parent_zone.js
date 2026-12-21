const {chromium}=require('playwright');
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[],miss=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
const R='http://localhost:8767/';
// 1) 孩子的正式存檔
await p.goto(R+'index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('bpmf-hero-v2',JSON.stringify({v:2,hero:'girl',lead:'fox',mons:{fox:0},seen:{fox:1},gold:777,balls:1,food:0,zone:'frost',x:.1,areas:{}}))});
const before=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
// 2) 家長專區
await p.goto(R+'parent/');await p.waitForFunction(()=>!!window.BraveSky4,null,{timeout:30000});await p.waitForTimeout(3000);
ok(await p.evaluate(()=>window.BRAVE_PARENT_ZONE===1&&document.title.includes('家長測試專區')&&!!document.getElementById('brave-parent-tag')),'家長專區標示（標題＋上方小標籤）');
const st=await p.evaluate(()=>({s2:BraveSky2._prog.allDone(),s3:BraveSky3.allDone(),s4:BraveSky4.allDone(),gold:__braveApi.get().gold,hero:__braveApi.get().hero}));
ok(st.s2&&st.s3&&st.s4,'天空之島各層全開放 '+JSON.stringify(st));
ok(st.gold!==777&&st.hero!=='girl','家長專區讀不到孩子的存檔（自己一份）');
await p.evaluate(()=>{const v=__braveApi.get();__braveApi.set(Object.assign({},v,{gold:99999}))});await p.waitForTimeout(500);
await p.evaluate(()=>BraveSky4.open());await p.waitForTimeout(2000);
ok(await p.evaluate(()=>document.querySelectorAll('.s8-node.s8-locked').length===0),'第四層沒有鎖住的關卡');
const broken=await p.evaluate(()=>[...document.images].filter(i=>i.offsetParent&&i.src&&!(i.complete&&i.naturalWidth>0)).length);
ok(broken===0,'圖片都正常顯示');
await p.screenshot({path:'shots/parent_sky4.png'});
// 3) 回到正式遊戲：存檔完全沒變
await p.goto(R+'index.html');await p.waitForTimeout(1500);
const after=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.indexOf('brave-parent:')!==0)o[k]=localStorage.getItem(k)}return o});
const pk=await p.evaluate(()=>{const a=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.indexOf('brave-parent:')===0)a.push(k)}return a});
const changed=Object.keys(after).filter(k=>before[k]!==after[k]);
ok(JSON.parse(after['bpmf-hero-v2']).gold===777,'孩子存檔的金幣還是 777');
ok(changed.every(k=>!/stage4|stage5|sky|world/.test(k))&&!after['bpmf-sky4-v1']&&!after['bpmf-stage5-v1'],'孩子存檔沒有被標成全開放（改動的 key：'+changed.join(',')+'）');
ok(pk.length>=5&&pk.includes('brave-parent:bpmf-sky4-v1'),'家長專區的資料都存在 brave-parent: 前綴下（'+pk.length+' 個）');
ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));ok(miss.length===0,'沒有缺檔 '+miss.join(','));
console.log(`\n${pass} pass, ${fail} fail`);await b.close();})();
