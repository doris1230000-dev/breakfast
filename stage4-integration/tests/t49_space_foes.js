// 宇宙世界 1～4 層怪獸分配；第一層七關可打贏並收服、圖片與夥伴畫面正常；天空之島不受影響
const {chromium}=require('playwright');const SH='/tmp/claude-0/s/441944472482/scratchpad/shots/';
const W={1:['thunder_drum','molten_salamander','vine_spider'],2:['star_baby','nebula_owl','bubble_fish'],3:['clock_beast','origami_bird','lantern_beast'],4:['dice_beast','umbrella_beast','peacock_beast']};const ALL=Object.values(W).flat();
const full=process.argv[2]==='full';let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch();
const run=async n=>{const p=await(await b.newContext({viewport:{width:1600,height:900}})).newPage();const bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
 await p.goto('http://localhost:8766/preview-all/index.html');await p.waitForSelector('#s9-enter',{timeout:60000,state:'attached'});await p.waitForTimeout(2000);
 if(n===1)ok(await p.evaluate(N=>{for(let L=1;L<=4;L++)for(let k=1;k<=7;k++)for(let i=0;i<30;i++)if(N.includes(BraveSky.foeFor(L,k)))return false;return true;},ALL),'天空之島不會出現宇宙怪獸');
 if(n===1)for(const L of [1,2,3,4])ok(await p.evaluate(([W,L])=>{const later=[];for(let k=L+1;k<=4;k++)later.push(...W[k]);const seen=new Set();for(let i=0;i<300;i++)for(let k=1;k<=7;k++){const f=BraveSky.foeFor(4+L,k);if(!__braveApi.kt[f]||later.includes(f))return false;if(k<7&&k%2&&f!==W[L][(k-1)/2])return false;if(k%2===0&&W[L].includes(f))return false;if(k===7){if(!W[L].includes(f))return false;seen.add(f);}}return seen.size===3;},[W,L]),'第 '+L+' 層分配正確，後面各層的怪獸不會提早出現');
 const got=[];await p.evaluate(()=>BraveMole.open());
 for(let r=0;r<1;r++){
  await p.evaluate(n=>document.querySelectorAll('.s9-node')[n-1].click(),n);await p.waitForTimeout(1500);
  const f=await p.evaluate(()=>BraveMole._state().foe);got.push(f);if(n%2===0){await p.waitForTimeout(400);await p.screenshot({path:SH+'f_'+f+'.png'});}
  if(!full)await p.evaluate(()=>{BraveMole._state().foeHp=50});
  for(let i=0;i<900&&!(await p.isVisible('#s9-again'));i++){await p.evaluate(()=>{const S=BraveMole._state();if(S&&!S.busy&&!S.over){const h=document.querySelector('.s9-up[data-key="'+S.w.key+'"]');h&&h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}});await p.waitForTimeout(120);}
  await p.click('#s9-ball');await p.waitForFunction(f=>__braveApi.get().mons[f]!=null,f,{timeout:12000}).catch(()=>{});await p.waitForTimeout(1500);
  ok(await p.evaluate(f=>__braveApi.get().mons[f]!=null,f),`1-${n} 打贏並收服 ${f}`);await p.evaluate(()=>{BraveMole.close();BraveMole.open()});await p.waitForTimeout(300);}
 ok(got.every(f=>n===7?W[1].includes(f):n%2?f===W[1][(n-1)/2]:!ALL.includes(f)),`1-${n} 怪獸正確 ${got}`);
 if(n===6){await p.click('#s9-map .s5-dock-btn[data-label="夥伴"]');await p.waitForTimeout(1200);await p.screenshot({path:SH+'comp.png'});}
 ok(!bad.length,`1-${n} 無錯誤缺檔 ${bad}`);await p.context().close();};
const q=[6,4,2,7,5,3,1];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const n=q.shift();await run(n).catch(e=>ok(false,'1-'+n+' '+e.message.split('\n')[0]));}}));console.log(pass+' pass, '+fail+' fail');await b.close();})();
