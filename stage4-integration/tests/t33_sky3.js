// 天空之島第三層「英文翻翻樂」：相同卡片配對、戰鬥、勝利、捕捉、HP 0 重新挑戰
const {chromium}=require('playwright');
const SP=process.env.OUT||'/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const errs=[],miss=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)miss.push(r.url())});
  const audio=[];await p.exposeFunction('__log',s=>audio.push(s));
  await p.goto('http://localhost:8766/preview-sky3/index.html');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();
  await p.waitForSelector('#s7.s7-open',{timeout:40000});await p.waitForTimeout(800);
  await p.evaluate(()=>{const P=BraveShared.Voice.play;BraveShared.Voice.play=function(s){__log(s);return P.apply(this,arguments)}});
  ok(await p.evaluate(()=>document.querySelectorAll('.s7-node').length===7),'第三層地圖有 7 個關卡');
  await p.screenshot({path:SP+'s7_map.png'});
  ok(await p.evaluate(()=>{document.querySelectorAll('.s7-node')[1].click();return !BraveSky3._state()}),'第 2 關鎖住');
  await p.evaluate(()=>document.querySelectorAll('.s7-node')[0].click());await p.waitForTimeout(1800);
  ok(audio.some(s=>/sky3\/flip_intro_zh\.mp3/.test(s)),'第 1 關開始：中文語音說明玩法（翻出兩張一樣的單字卡）');
  ok(/一樣的單字卡/.test(await p.evaluate(()=>document.getElementById('s7-msg').textContent)),'畫面文字也說明玩法');
  await p.waitForSelector('.s7-card.s7-peek',{timeout:12000});await p.waitForTimeout(300);await p.screenshot({path:SP+'s7_peek.png'});
  ok(await p.evaluate(()=>{const c=[...document.querySelectorAll('.s7-card')];return c.length===6&&c.every(e=>e.classList.contains('s7-up'))&&BraveSky3._state().busy}),'先翻到正面讓玩家看（此時還不能翻牌）');
  await p.waitForFunction(()=>{const S=BraveSky3._state();return S&&S.cards.length&&!S.busy},null,{timeout:20000});await p.waitForTimeout(200);audio.length=0;
  const st=await p.evaluate(()=>{const S=BraveSky3._state();return {n:S.cards.length,keys:S.cards.map(c=>c.w.key),front:[...document.querySelectorAll('.s7-card')].map(e=>!!e.querySelector('.s7-front img')&&!!e.querySelector('.s7-front b').textContent)}});
  const cnt={};st.keys.forEach(k=>cnt[k]=(cnt[k]||0)+1);
  ok(st.n===6,'初級：6 張卡片');
  ok(Object.keys(cnt).length===3&&Object.values(cnt).every(v=>v===2),'3 個單字，每個單字剛好 2 張：'+JSON.stringify(cnt));
  ok(st.front.every(x=>x),'每張卡片正面都有圖片＋英文');
  ok(await p.evaluate(()=>[...document.querySelectorAll('.s7-card')].every(e=>!e.classList.contains('s7-up'))),'看完後全部翻回背面，才開始玩');
  await p.screenshot({path:SP+'s7_back.png'});
  // 翻錯一次
  const k=st.keys, i0=0, j=k.findIndex((x,i)=>i>0&&x!==k[0]);
  const hp0=await p.evaluate(()=>BraveShared.HP.get(7).hp);
  await p.evaluate(i=>BraveSky3._flip(i),i0);await p.waitForTimeout(150);await p.evaluate(i=>BraveSky3._flip(i),j);
  await p.waitForTimeout(600);await p.screenshot({path:SP+'s7_wrong.png'});
  await p.waitForTimeout(1900);
  const after=await p.evaluate(()=>({up:document.querySelectorAll('.s7-card.s7-up').length,hp:BraveShared.HP.get(7).hp,foe:BraveSky3._state().foeHp}));
  ok(after.up===0,'不同的卡片約 1 秒後蓋回');
  ok(after.hp===hp0-10&&after.foe===150,'翻錯 → 怪獸反擊一次（夥伴 -10，怪獸不扣）'+JSON.stringify(after));
  ok(audio.length>=2&&audio.every(s=>/audio\/english\/words\/[a-z]+\.mp3/.test(s)),'翻牌時播放 Lauren 單字語音：'+audio.slice(0,2).join(','));
  // 依序配對
  let rounds=0;
  for(let g=0;g<20;g++){
    const s=await p.evaluate(()=>{const S=BraveSky3._state();if(!S||!S.cards.length||S.busy)return null;const left=S.cards.filter(c=>!c.done);if(!left.length)return null;const a=left[0];const b=left.find(c=>c!==a&&c.w.key===a.w.key);return [a.i,b.i,S.round]});
    const res=await p.evaluate(()=>document.getElementById('s7-result').classList.contains('s5-show'));if(res)break;
    if(!s){await p.waitForTimeout(400);continue;}
    rounds=Math.max(rounds,s[2]);
    await p.evaluate(i=>BraveSky3._flip(i),s[0]);await p.waitForTimeout(120);await p.evaluate(i=>BraveSky3._flip(i),s[1]);
    if(g===0){await p.waitForTimeout(800);await p.screenshot({path:SP+'s7_match.png'});
      ok(await p.evaluate(()=>document.querySelectorAll('.s7-card.s7-done.s7-up').length===2),'配對成功：兩張保持翻開並標示完成');}
    await p.waitForTimeout(2600);
  }
  const fin=await p.evaluate(()=>({res:document.getElementById('s7-result').classList.contains('s5-show'),cleared:BraveSky3._prog.isCleared(1),foe:BraveSky3._state()&&BraveSky3._state().foeHp,hits:BraveSky3._state()&&BraveSky3._state().hits}));
  ok(fin.res&&fin.cleared&&fin.foe===0&&fin.hits===3,'第 1 關：配對 3 組 → 怪獸 HP 0 → 勝利畫面 '+JSON.stringify(fin));
  await p.screenshot({path:SP+'s7_win.png'});
  // 捕捉
  const g0=await p.evaluate(()=>__braveApi.get().gold);
  ok(g0===80,'勝利獎勵金幣 +30（'+g0+'）');
  const hadBall=await p.evaluate(()=>!document.getElementById('s7-r-ball').disabled);
  if(hadBall){await p.evaluate(()=>{document.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('太棒了'))b.click()});document.getElementById('s7-r-ball').click()});await p.waitForTimeout(1200);
    ok(await p.evaluate(()=>!!document.getElementById('s5-catch')),'衝擊球捕捉動畫出現');await p.waitForTimeout(5000);
    ok(await p.evaluate(()=>__braveApi.get().mons[BraveSky3._state().foe]!=null),'怪獸加入隊伍');}
  // 第 2、3 關：需要第二輪
  await p.evaluate(()=>document.getElementById('s7-r-next').click());await p.waitForTimeout(1800);
  // 直接進第 3 關測兩輪（HP 200）
  await p.evaluate(()=>{BraveSky3._prog.clear(2);BraveSky3.open();});await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelectorAll('.s7-node')[2].click());await p.waitForTimeout(1800);
  let maxRound=1;
  for(let g=0;g<30;g++){
    if(await p.evaluate(()=>document.getElementById('s7-result').classList.contains('s5-show')))break;
    const s=await p.evaluate(()=>{const S=BraveSky3._state();if(!S||!S.cards.length||S.busy)return null;const left=S.cards.filter(c=>!c.done);if(!left.length)return null;const a=left[0];const b=left.find(c=>c!==a&&c.w.key===a.w.key);return [a.i,b.i,S.round,S.cards.map(c=>c.w.key)]});
    if(!s){await p.waitForTimeout(400);continue;}
    if(s[2]===2&&maxRound===1){const c={};s[3].forEach(k=>c[k]=(c[k]||0)+1);ok(s[3].length===6&&Object.values(c).every(v=>v===2),'第二輪重新發 6 張新卡');}
    maxRound=Math.max(maxRound,s[2]);
    await p.evaluate(i=>BraveSky3._flip(i),s[0]);await p.waitForTimeout(120);await p.evaluate(i=>BraveSky3._flip(i),s[1]);await p.waitForTimeout(2600);
  }
  ok(maxRound===2&&await p.evaluate(()=>BraveSky3._prog.isCleared(3)),'第 3 關（HP 200）：配完一輪後進入第二輪，打倒怪獸');
  // HP 0 → 治療中心
  await p.evaluate(()=>{document.getElementById('s7-r-map').click();});await p.waitForTimeout(400);
  await p.evaluate(()=>document.querySelectorAll('.s7-node')[0].click());await p.waitForTimeout(1800);await p.waitForFunction(()=>{const S=BraveSky3._state();return S&&S.cards.length&&!S.busy},null,{timeout:20000});
  await p.evaluate(()=>{const H=BraveShared.HP;const h=H.get(7).hp;H.damage(7,h-10)});
  const k2=await p.evaluate(()=>BraveSky3._state().cards.map(c=>c.w.key));const jj=k2.findIndex(x=>x!==k2[0]);
  await p.evaluate(i=>BraveSky3._flip(i),0);await p.waitForTimeout(120);await p.evaluate(i=>BraveSky3._flip(i),jj);await p.waitForTimeout(3200);
  ok(await p.evaluate(()=>!!document.querySelector('#s7-result .s5-rest')),'夥伴 HP 0 → 沿用治療中心＋換夥伴重新挑戰');
  await p.screenshot({path:SP+'s7_rest.png'});
  // 鍵盤：方向鍵
  await p.evaluate(()=>document.querySelector('#s7-result .s5-pick-mon').click());await p.waitForTimeout(1800);await p.waitForFunction(()=>{const S=BraveSky3._state();return S&&S.cards.length&&!S.busy},null,{timeout:20000});
  await p.evaluate(()=>BraveSky3._state().cards[0].el.focus());await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');
  ok(await p.evaluate(()=>BraveSky3._state().cards.map(c=>c.el).indexOf(document.activeElement))===4,'遙控器方向鍵可在卡片間移動（右、下）');
  await p.keyboard.press('Enter');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>BraveSky3._state().cards[4].up),'確認鍵翻牌');
  ok(errs.length===0,'沒有 JS 錯誤 '+errs.join('|'));
  ok(miss.filter(u=>!/none/.test(u)).length===0,'沒有缺檔 '+miss.join(','));
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0);
})();
