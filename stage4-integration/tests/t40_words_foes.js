// 第四階段＋天空之島各層：單字（移除香蕉橘子蘋果貓狗、加入獅子長頸鹿雞蛋雞腿）與每層 3 隻新怪獸規則
const {chromium}=require('playwright');const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:900}});const errs=[],miss=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
 await p.goto('http://localhost:8766/preview-sky4/index.html');await p.waitForSelector('#s8-map.s5-on',{timeout:60000});await W(500);
 const r=await p.evaluate(async()=>{
  const DROP=['banana','orange','apple','cat','dog'],NEW=['lion','giraffe','egg','chickenleg'];
  const s4=BraveStage4._debug.learned().map(w=>w.key);
  const l2=BraveSky2._words().map(w=>w.key), l3=BraveSky3._words().map(w=>w.key);
  const l1=[].concat(...BraveSky.levels.map(l=>l.qs.map(q=>q.key)));
  const chk=(k)=>({dropped:k.filter(x=>DROP.includes(x)),newMissing:NEW.filter(x=>!k.includes(x)),n:k.length});
  // audio check for stage4 extra words
  const aud=await Promise.all(NEW.map(k=>fetch('audio/lauren/find_'+k+'.mp3').then(r=>r.status)));
  const imgs=BraveStage4._debug.learned().filter(w=>NEW.includes(w.key)).map(w=>w.en+':'+(w.img?'ok':'none'));
  // monsters
  const F=BraveSky.foeFor,SN=BraveSky.skyNew,mons={};
  for(const L of [1,2,3,4]){const rows=[];for(let n=1;n<=(L===4?6:7);n++){const seen=new Set();for(let i=0;i<40;i++)seen.add(F(L,n));rows.push(n+':'+[...seen].slice(0,6).join('/')+(seen.size>6?'…('+seen.size+')':''))}mons[L]=rows;}
  // validate rule
  const bad=[];for(const L of [1,2,3,4]){const nw=SN[L];const older=[].concat(BraveSky.oldFoes,...[1,2,3].filter(k=>k<L).map(k=>SN[k]));
    for(let n=1;n<=(L===4?6:7);n++)for(let i=0;i<60;i++){const f=F(L,n);if(n%2? !nw.includes(f): !older.includes(f))bad.push(L+'-'+n+':'+f);}}
  const allNew=[].concat(SN[1],SN[2],SN[3],SN[4]);
  return {s4:chk(s4),l1:chk(l1),l2:chk(l2),l3:chk(l3),aud,imgs,mons,bad:bad.slice(0,5),dupNew:allNew.length-new Set(allNew).size};
 });
 let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
 for(const [k,nm] of [['s4','森林第四階段＋第四層'],['l1','第一層'],['l2','第二層（拼字）'],['l3','第三層']]){ok(r[k].dropped.length===0,nm+'：沒有香蕉、橘子、蘋果、貓、狗 '+r[k].dropped);
   ok(k==='l2'?r[k].newMissing.join()==='chickenleg':r[k].newMissing.length===0,nm+'：有新單字 '+(k==='l2'?'獅子、長頸鹿、雞蛋（雞腿不適合拼字）':'獅子、長頸鹿、雞蛋、雞腿'));}
 ok(r.aud.every(x=>x===200),'Lauren「Find the …」新單字語音都在');
 ok(r.bad.length===0,'每層第 1／3／5（／7）關是本層 3 隻新怪獸，其他關是舊怪獸隨機 '+r.bad);
 ok(r.dupNew===0,'各層的新怪獸不重複');
 ok(errs.length===0&&miss.length===0,'沒有錯誤或缺檔 '+errs+miss);
 console.log(JSON.stringify(r.mons,null,1));console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
