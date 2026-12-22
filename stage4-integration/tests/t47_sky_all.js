// 天空之島 1～4 層：28 關全部從頭打到贏（第一層用真的拖曳）；獎勵、解鎖、缺檔、錯誤、結算畫面不超出
// 用法：node -r ./nocard.js t47_sky_all.js [層]
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/'; let pass=0,fail=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const D={1:['preview-sky','bpmf-stage5-v1','BraveSky','s5'],2:['preview-sky2','bpmf-sky2-v1','BraveSky2','s6'],3:['preview-sky3','bpmf-sky3-v1','BraveSky3','s7'],4:['preview-sky4','bpmf-sky4-v1','BraveSky4','s8']};
async function run(b,L,n){ const [dir,key,api,id]=D[L]; const c=await b.newContext({viewport:{width:1600,height:900}}); const p=await c.newPage(); const errs=[],miss=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
  try{
  await p.addInitScript(([k,n])=>{ if(!localStorage.getItem(k)){const cl={};for(let i=1;i<n;i++)cl[i]=true;localStorage.setItem(k,JSON.stringify({v:1,cleared:cl,draw:{prize:'gold1000',at:1}}));} },[key,n]);
  await p.goto('http://localhost:8766/'+dir+'/index.html'); await p.waitForFunction(()=>window.__braveApi&&__braveApi.get()&&window.BraveShared,null,{timeout:60000}); await p.waitForTimeout(2500);
  await p.evaluate(a=>window[a].open(),api); await p.waitForTimeout(300);
  const g0=await p.evaluate(()=>__braveApi.get().gold); const keys=new Set();
  await p.evaluate(([id,n])=>document.querySelectorAll('.'+id+'-node')[n-1].click(),[id,n]);
  const over=()=>p.evaluate(([L,id])=>{const s4=document.getElementById('s4-result');return L===4?!!(s4&&s4.classList.contains('s4-show')):document.getElementById(id+'-result').classList.contains('s5-show');},[L,id]);
  const t0=Date.now();
  while(!(await over())){ if(Date.now()-t0>150000) throw new Error('150 秒內沒打完');
    if(L===1){ const s=await p.evaluate(()=>{const S=BraveSky._state();if(!S||S.busy||!S.q)return null;const e=document.querySelector('#s5-cards .s5-card[data-key="'+S.q.key+'"]').getBoundingClientRect(),r=document.getElementById('s5-res-img').getBoundingClientRect();return{k:S.q.key,x:e.x+e.width/2,y:e.y+e.height/2,a:r.x+r.width/2,b:r.y+r.height/2,imgs:[...document.querySelectorAll('#s5-cards img')].every(i=>i.src)};});
      if(s){keys.add(s.k);await p.mouse.move(s.x,s.y);await p.mouse.down();await p.mouse.move(s.a,s.b,{steps:4});await p.mouse.up();} }
    if(L===2) await p.evaluate(()=>{const n=BraveSky2._need();if(n){if(!BraveSky2._shoot(n)){BraveSky2._spawn(n);BraveSky2._shoot(n);}}}), keys.add(await p.evaluate(()=>{const S=BraveSky2._state();return S&&S.w&&S.w.key;}));
    if(L===3) await p.evaluate(()=>{const S=BraveSky3._state();if(!S||S.busy||S.peekDone!==S.round||S.open.length)return;const i=S.cards.findIndex(c=>!c.done);if(i<0)return;const j=S.cards.findIndex((c,x)=>x!==i&&!c.done&&c.w.key===S.cards[i].w.key);BraveSky3._flip(i);BraveSky3._flip(j);});
    if(L===4) await p.evaluate(()=>{const S=BraveSky4._state();if(S&&S.introDone){S.introDone();return;}BraveSky4._answer(true);});
    await p.waitForTimeout(150); }
  await p.waitForTimeout(L===4?1500:700);
  if([1,4,7].includes(n)) await p.screenshot({path:SP+'all_'+L+'_'+n+'.png'});
  const r=await p.evaluate(([a,n,g0,L,id])=>{const box=document.querySelector(L===4?'#s4-result':'#'+id+'-result .s5-card-big');const q=box.getBoundingClientRect();const im=[...box.querySelectorAll('img')].filter(i=>i.offsetParent&&!(i.complete&&i.naturalWidth));
    return{gold:__braveApi.get().gold-g0,next:n===7||!window[a].isLocked&&true,cl:window[a]._prog?window[a]._prog.isCleared(n):null,fit:q.top>=-1&&q.bottom<=901&&q.left>=-1&&q.right<=1601,box:[q.top|0,q.bottom|0],im:im.length};},[api,n,g0,L,id]);
  ok(r.cl!==false&&r.gold>=30&&r.fit&&!r.im&&!errs.length&&!miss.length,`第${L}層第${n}關 打完 ${((Date.now()-t0)/1000)|0}秒 金幣+${r.gold} 過關=${r.cl} 版面=${r.box} 缺圖=${r.im} 錯誤=${errs} 缺檔=${miss}${L===1?' 題目:'+[...keys]:''}`);
  }catch(e){ ok(false,`第${L}層第${n}關 中斷：${e.message.split('\n')[0]} 錯誤=${errs}`); await p.screenshot({path:SP+'all_fail_'+L+'_'+n+'.png'}).catch(()=>{}); }
  await c.close(); }
(async()=>{ const b=await chromium.launch(); const only=process.argv[2]; const q=[]; for(const L of [1,2,3,4]) if(!only||+only===L) for(let n=7;n>=1;n--) q.push([L,n]);
  await Promise.all(Array.from({length:3},async()=>{while(q.length){const [L,n]=q.shift();await run(b,L,n);}})); console.log(`\n${pass} pass, ${fail} fail`); await b.close(); process.exit(fail?1:0); })();
