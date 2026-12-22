// 宇宙世界第一層：七關全部打到贏、怪獸分配、新怪獸可捕捉；天空之島不會出現這 3 隻
const {chromium}=require('playwright');const N=['thunder_drum','molten_salamander','vine_spider'];let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch();const q=[7,6,5,4,3,2,1];
const run=async n=>{const p=await(await b.newContext({viewport:{width:1600,height:900}})).newPage();const bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
 await p.goto('http://localhost:8766/preview-all/index.html');await p.waitForSelector('#s9-enter',{timeout:60000,state:'attached'});await p.waitForTimeout(2000);
 if(n===1)ok(await p.evaluate(N=>{for(let L=1;L<=4;L++)for(let k=1;k<=7;k++)for(let i=0;i<30;i++)if(N.includes(BraveSky.foeFor(L,k)))return false;return true;},N),'天空之島 1～4 層不會出現這 3 隻');
 await p.evaluate(n=>{BraveMole.open();document.querySelectorAll('.s9-node')[n-1].click();},n);await p.waitForTimeout(1500);
 const f=await p.evaluate(()=>BraveMole._state().foe);await p.waitForTimeout(600);if(n===1||n===3||n===5)await p.screenshot({path:'/tmp/claude-0/s/441944472482/scratchpad/shots/sf'+n+'.png'});
 for(let i=0;i<900&&!(await p.$('#s9-again'));i++){await p.evaluate(()=>{const S=BraveMole._state();if(S&&!S.busy&&!S.over){const h=document.querySelector('.s9-up[data-key="'+S.w.key+'"]');h&&h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}});await p.waitForTimeout(120);}
 const st=await p.evaluate(n=>JSON.parse(localStorage.getItem('bpmf-space1-v1')).stars[n],n);const want=n===7?N.includes(f):n%2?f===N[(n-1)/2]:!N.includes(f);
 let c=true;if(n%2){await p.click('#s9-ball');await p.waitForTimeout(6500);c=await p.evaluate(f=>__braveApi.get().mons[f]!=null,f);}
 ok(want&&st===3&&c&&!bad.length,`1-${n} 打贏 ${f} 星=${st} 捕捉=${n%2?c:'-'} ${bad}`);await p.context().close();};
await Promise.all([0,1,2,3].map(async()=>{while(q.length){const n=q.shift();await run(n).catch(e=>ok(false,'1-'+n+' '+e.message.split('\n')[0]));}}));console.log(pass+' pass, '+fail+' fail');await b.close();})();
