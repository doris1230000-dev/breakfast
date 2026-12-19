// 15 隻新怪獸：資料、圖鑑、圖片、天空第一層遇到、捕捉、當夥伴戰鬥、舊存檔不受影響
const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const IDS="amber_beetle crescent_otter windbell_lizard lava_pangolin stardust_crab moss_sloth thunder_drum crystal_snail dune_fennec coral_deer magnetic_mole frost_ram mist_bat molten_salamander vine_spider".split(' ');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-sky/index.html'); await p.waitForTimeout(800); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(6000);
  const kt=await p.evaluate(()=>__braveApi.kt);
  ok(IDS.every(i=>kt[i]&&kt[i].s.length===2&&kt[i].hp>=100),'15 隻新怪獸資料都在，各有 2 個技能');
  ok(kt.amber_beetle.hp===120&&kt.amber_beetle.atk===22&&kt.amber_beetle.t==='岩石'&&kt.vine_spider.hp===135&&kt.vine_spider.atk===25&&kt.molten_salamander.atk===29,'數值照規格（抽查）');
  ok(['fox','turtle','magicdragon','horndino'].every(i=>kt[i]),'原有怪獸仍存在');
  const imgs=await p.evaluate(async ids=>{const r=[];for(const i of ids){const u=__braveApi.img('/game/'+i+'.png');const res=await fetch(u);r.push(res.ok&&u.startsWith('stage5/mon/'));}return r;},IDS);
  ok(imgs.every(Boolean),'15 張圖片都能載入');
  ok(await p.evaluate(()=>__braveApi.img('/game/fox.png').startsWith('data:')),'舊怪獸圖片不受影響');
  // 第一關遇到琥珀甲蟲 → 打贏 → 捕捉
  await p.evaluate(()=>BraveSky.open()); await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BraveSky._state().foe)==='amber_beetle','第 1 關野生怪獸是琥珀甲蟲（新怪獸）');
  for(let g=0;g<80;g++){ await p.waitForFunction(()=>{const S=BraveSky._state();return document.getElementById('s5-result').classList.contains('s5-show')||(S&&!S.busy);},null,{timeout:30000});
    if(await p.evaluate(()=>document.getElementById('s5-result').classList.contains('s5-show'))) break;
    if(await p.evaluate(()=>BraveSky._state().phase)==='battle' && !g.shot){ g.shot=1; }
    await p.evaluate(()=>BraveSky._submit(BraveSky._state().q.key)); await p.waitForTimeout(150);
    if(await p.evaluate(()=>BraveSky._state().phase==='battle')) await p.screenshot({path:SP+'M_battle.png'}).catch(()=>{});
  }
  await p.screenshot({path:SP+'M_result.png'});
  await p.evaluate(()=>{const s=__braveApi.get(); __braveApi.set(Object.assign({},s,{balls:Math.max(5,s.balls)}));});
  await p.evaluate(()=>BraveSky.close&&0);
  const btn=await p.$('#s5-r-ball'); if(btn){ await p.evaluate(()=>document.getElementById('s5-r-ball').disabled=false); await p.evaluate(()=>document.getElementById("s5-r-ball").click()); await p.waitForTimeout(4000);}
  const s=await p.evaluate(()=>__braveApi.get());
  ok(s.mons.amber_beetle!=null,'捕捉後琥珀甲蟲加入隊伍');
  // 重新整理：存檔保留新怪獸
  await p.reload(); await p.waitForTimeout(6000);
  ok(await p.evaluate(()=>__braveApi.get().mons.amber_beetle!=null),'重新整理後新怪獸仍在存檔中（存檔未損壞）');
  // 當夥伴：攻擊公式用新數值
  ok(await p.evaluate(()=>__braveApi.gg(__braveApi.kt.amber_beetle,0,false)-__braveApi.gg(__braveApi.kt.fox,0,false)===4),'當夥伴時攻擊力套用新數值');
  ok(errs.length===0,'沒有頁面錯誤 '+errs.join('; '));
  await b.close(); })();
