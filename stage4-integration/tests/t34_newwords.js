// 新單字：天空之島第一層、第三層移除 apple/banana/cat/dog/bird，新增 lion/giraffe/egg/chicken leg/bicycle；字卡新增 egg/chicken leg/bicycle
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const NEW=['lion','giraffe','egg','chickenleg','bicycle'],OLD=['apple','banana','cat','dog','bird'];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[],miss=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
  // 第一層
  await p.goto('http://localhost:8766/preview-sky/index.html');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(6000);
  const L1=await p.evaluate(()=>BraveSky.levels.map(l=>l.qs.map(q=>q.key)));
  const all1=[].concat(...L1);
  ok(OLD.every(k=>all1.indexOf(k)<0),'第一層題目沒有 蘋果／香蕉／貓／狗／鳥');
  ok(NEW.every(k=>all1.indexOf(k)>=0),'第一層題目有 5 個新單字：'+L1.map(x=>x.join(',')).join(' | '));
  const egg=await p.evaluate(()=>{for(const l of BraveSky.levels)for(const q of l.qs)if(q.key==='egg')return q;});
  ok(/an egg\?$/.test(egg.text)&&/_an\.mp3$/.test(egg.audio),'雞蛋用 "an"：'+egg.text+' '+egg.audio);
  const cl=await p.evaluate(()=>{for(const l of BraveSky.levels)for(const q of l.qs)if(q.key==='chickenleg')return q;});
  ok(cl.text==='Can you '+cl.verb+' me a chicken leg?','雞腿句子：'+cl.text);
  await p.evaluate(()=>document.querySelectorAll('.s5-node')[0].click());await p.waitForTimeout(2500);
  await p.screenshot({path:SP+'s5_new.png'});
  // 音檔都在
  const files=['audio/english/words/lion.mp3','audio/english/words/giraffe.mp3','audio/english/words/egg.mp3','audio/english/words/chickenleg.mp3','audio/english/words/bicycle.mp3','audio/lauren/sky/bring_an.mp3','audio/lauren/sky/get_an.mp3',
    'audio/wordcard/egg_en.mp3','audio/wordcard/egg_zh.mp3','audio/wordcard/chickenleg_en.mp3','audio/wordcard/chickenleg_zh.mp3','audio/wordcard/bicycle_en.mp3','audio/wordcard/bicycle_zh.mp3',
    'words/img/lion.webp','words/img/giraffe.webp','words/img/egg.webp','words/img/chickenleg.webp','words/img/bicycle.webp'];
  const st=await p.evaluate(async fs=>{const r={};for(const f of fs){r[f]=(await fetch(f)).status}return r},files);
  ok(Object.values(st).every(s=>s===200),'新音檔與圖片都存在（'+files.length+' 個）');
  // 第三層
  await p.goto('http://localhost:8766/preview-sky3/index.html');await p.waitForSelector('#s7.s7-open',{timeout:40000});await p.waitForTimeout(600);
  const seen=new Set();
  for(let i=0;i<40;i++){const ks=await p.evaluate(()=>{const S=BraveSky3;S.open();document.querySelectorAll('.s7-node')[0].click();return 1});await p.waitForTimeout(1500);
    const k=await p.evaluate(()=>BraveSky3._state().cards.map(c=>c.w.key));k.forEach(x=>seen.add(x));if(NEW.every(n=>seen.has(n)))break;}
  ok(OLD.every(k=>!seen.has(k)),'第三層抽到的單字沒有 蘋果／香蕉／貓／狗／鳥');
  const l3=await p.evaluate(()=>BraveSky3._words().map(w=>w.key)); ok(NEW.every(k=>l3.includes(k))&&NEW.filter(k=>seen.has(k)).length>=3,'第三層抽得到新單字（題庫 5 個都在；隨機抽到 '+NEW.filter(k=>seen.has(k)).length+' 個）');
  await p.evaluate(()=>{const S=BraveSky3._state();const i=S.cards.findIndex(c=>c.w.key==='chickenleg');const j=i>=0?i:0;BraveSky3._flip(j);});await p.waitForTimeout(700);
  await p.evaluate(()=>{for(let n=0;n<10;n++){BraveSky3.open();document.querySelectorAll('.s7-node')[0].click();}});
  // 找一局有雞腿來截圖
  for(let i=0;i<30;i++){await p.evaluate(()=>{BraveSky3.open();document.querySelectorAll('.s7-node')[0].click()});await p.waitForTimeout(1500);
    const has=await p.evaluate(()=>BraveSky3._state().cards.some(c=>c.w.key==='chickenleg'));if(has)break;}
  await p.evaluate(()=>{const S=BraveSky3._state();S.cards.filter(c=>c.w.key==='chickenleg').forEach(c=>{c.el.classList.add('s7-up')});const o=S.cards.find(c=>c.w.key!=='chickenleg');o.el.classList.add('s7-up')});await p.waitForTimeout(700);
  await p.screenshot({path:SP+'s7_new.png'});
  const fit=await p.evaluate(()=>[...document.querySelectorAll('.s7-front b')].every(b=>b.scrollWidth<=b.parentNode.clientWidth+2));
  ok(fit,'卡片上的英文（含 CHICKEN LEG）不會超出卡片');
  // 字卡
  await p.goto('http://localhost:8766/preview-cards/index.html#cards');await p.waitForSelector('#wc-menu.wc-open',{timeout:30000});
  ok(await p.evaluate(()=>BraveWordCard._debug.enabledIds().join())==='table,chair,fork,plate,cup,socks,shoes,egg,chickenleg,bicycle,spoon','字卡輪替共 11 個字（新增雞蛋、雞腿、腳踏車、湯匙；太陽／月亮／星星要天空之島解鎖後才有）');
  for(const id of ['egg','chickenleg','bicycle']){await p.click(`#wc-menu button[data-w="${id}"]`);await p.waitForTimeout(3700);await p.screenshot({path:SP+'card_'+id+'.png'});await p.waitForTimeout(2500);
    const lg=await p.evaluate(()=>BraveWordCard._debug.lastLog());ok(lg&&lg.join()==='ok,ok,ok','字卡 '+id+' 三段語音播完：'+lg);await p.click('#wc-go');await p.waitForTimeout(200);}
  const seq=await p.evaluate(()=>{const D=BraveWordCard._debug;D.reset();const r=[];for(let i=0;i<30;i++)r.push(D.drawNext().id);return r});
  let good=true;for(let c=0;c<2;c++){if(new Set(seq.slice(c*11,c*11+11)).size!==11)good=false;}
  ok(good,'字卡每輪 11 個字各一次');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));ok(miss.length===0,'沒有缺檔 '+miss.join(','));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
