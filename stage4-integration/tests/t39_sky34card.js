// 天空之島第三、四層：進關卡前先出現一張單字魔法卡；第四層題目顯示單字字母
const {chromium}=require('playwright');const SP='/tmp/claude-0/s/441944472482/scratchpad/shots/';
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  for(const [d,L,map,nodes,playSel] of [['preview-sky3',3,'#s7-map','#s7-nodes','.s7-card'],['preview-sky4',4,'#s8-map','#s8-nodes','#s4-choices .s4-balloon']]){
    const p=await b.newPage({viewport:{width:1600,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('http://localhost:8766/'+d+'/index.html');await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();
    await p.waitForSelector(map+'.s5-on',{timeout:40000});await W(800);
    const pre=`第${L}層：`;
    await p.$eval(nodes+' .s'+(L+4)+'-node',e=>e.click());await W(600);
    ok(await p.$eval('#wc-root',e=>e.classList.contains('wc-open')),pre+'按第 1 關 → 先出現單字魔法卡');
    const w1=await p.$eval('#wc-en',e=>e.textContent);
    ok(await p.$$eval(playSel,e=>e.length)===0,pre+'字卡還沒看完，關卡不會開始（'+w1+'）');
    await p.waitForSelector('#wc-go',{state:'visible',timeout:25000});
    await p.click('#wc-go');await W(1500);
    ok(!(await p.$eval('#wc-root',e=>e.classList.contains('wc-open'))),pre+'按 Go 後字卡關閉');
    await p.waitForSelector(playSel,{state:'attached',timeout:8000});
    ok(true,pre+'按 Go 後進入第 1 關');
    if(L===4){
      await W(1500);
      const q=await p.evaluate(()=>({shown:document.getElementById('s4-wordshow').textContent,key:BraveStage4._debug.state().qs[BraveStage4._debug.state().q]}));
      ok(q.shown.replace(/\s/g,'').toLowerCase()===('Findthe'+q.key.en).replace(/\s/g,'').toLowerCase(),'第4層：題目直接顯示單字字母「'+q.shown+'」');
      await p.screenshot({path:SP+'s8_letters.png'});
      for(let i=0;i<10&&!(await p.isVisible('#s4-result.s4-show'));i++){for(let k=0;k<30;k++){const st=await p.evaluate(()=>{const S=BraveStage4._debug.state();return S&&!S.busy});if(st)break;await W(250)}await p.evaluate(()=>BraveSky4._answer(true));await W(3500)}
    } else {      await p.evaluate(()=>{const S=BraveSky3._state();S.foeHp=1;S.hits=S.l.hits-1;});
      for(let k=0;k<6&&!(await p.$('#s7-r-next'));k++){
        const pair=await p.evaluate(()=>{const c=BraveSky3._state().cards;const m={};for(const x of c){if(x.done)continue;const id=x.w.key||x.w.id;if(m[id]!=null)return[m[id],x.i];m[id]=x.i}return null});
        if(!pair)break;await p.evaluate(([a,b])=>{BraveSky3._flip(a);BraveSky3._flip(b)},pair);await W(2500);
      }
    }
    const nextSel=L===4?'#s4-r-again':'#s7-r-next';
    await p.waitForSelector(nextSel,{state:'visible',timeout:15000}).catch(()=>{});
    if(await p.isVisible(nextSel)){
      await p.$eval(nextSel,e=>e.click());await W(600);
      ok(await p.$eval('#wc-root',e=>e.classList.contains('wc-open')),pre+'按「下一關」也會先出現字卡');
      const w2=await p.$eval('#wc-en',e=>e.textContent);
      ok(w2!==w1,pre+'字卡隨機換一張（'+w1+' → '+w2+'）');
    } else ok(false,pre+'找不到「下一關」按鈕');
    ok(errs.length===0,pre+'沒有 JS 錯誤 '+errs.join('|'));
    await p.close();
  }
  console.log(`\n${pass} pass, ${fail} fail`);await b.close();process.exit(fail?1:0)})();
