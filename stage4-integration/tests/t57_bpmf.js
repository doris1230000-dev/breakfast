// 注音打方塊（試玩）：注音資料正確、整局打完（遙控器／手機點選）、答錯提示、不寫存檔
const {chromium}=require('playwright');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};const SH='/tmp/claude-0/s/441944472482/scratchpad/shots/';
const WANT={'杯子':'ㄅㄟ1 ㄗ0','獅子':'ㄕ1 ㄗ0','雞蛋':'ㄐㄧ1 ㄉㄢ4','湯匙':'ㄊㄤ1 ㄔ2','蘋果':'ㄆㄧㄥ2 ㄍㄨㄛ3'};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const run=async(vp,touch,tag)=>{const p=await(await b.newContext({viewport:vp,hasTouch:touch})).newPage();const bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
await p.addInitScript(()=>{window.__s=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__s.push(this.src);return o.call(this)}});
await p.goto('http://localhost:8766/preview-all/index.html');await p.waitForSelector('#bp-enter',{timeout:60000,state:'attached'});await p.waitForTimeout(1500);
const dump=()=>p.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage[k]])));const before=await dump();
await p.screenshot({path:SH+'bp_map_'+tag+'.png'});ok(await p.isVisible('#bp-enter'),tag+' 地圖上有試玩按鈕');touch?await p.tap('#bp-enter'):await p.click('#bp-enter');
if(!touch)ok(await p.evaluate(W=>BraveBpmf.words.every(w=>w.s.map(c=>c.a+c.b+c.t).join(' ')===W[w.zh]&&w.s.map(c=>c.c).join('')===w.zh),WANT),'五個詞的注音正確');
const rdy=()=>p.waitForFunction(()=>{const S=BraveBpmf._state();return S&&!S.busy||document.querySelector('#bp-result.s5-show')},null,{timeout:12000});
const shoot=async right=>{if(touch){const r=await p.evaluate(right=>{const S=BraveBpmf._state(),a=BraveBpmf._answer(),q=S.blocks.find(x=>(x._v===a)===right&&!x.classList.contains('bp-off')).getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]},right);await p.touchscreen.tap(...r)}else{for(let i=0;i<8;i++){await p.keyboard.press('ArrowRight');if(await p.evaluate(right=>{const x=document.activeElement;return x._v!==undefined&&(x._v===BraveBpmf._answer())===right&&!x.classList.contains('bp-off')},right))break}await p.keyboard.press('Enter')}};
let n=0,good=true,over=[];await rdy();await p.waitForTimeout(300);
for(;;){await rdy();const st=await p.evaluate(()=>{if(document.querySelector('#bp-result.s5-show'))return null;const S=BraveBpmf._state(),v=S.blocks.map(b=>b._v);const R=e=>e.getBoundingClientRect(),c=R(document.getElementById('bp-card')),sp=[...document.querySelectorAll('#bp-card .bp-col, #bp-card .bp-col *, #bp-pic')].some(e=>{const r=R(e);return r.width&&(r.left<c.left||r.right>c.right||r.top<c.top||r.bottom>c.bottom)});return{v,step:S.step,ok:v.includes(BraveBpmf._answer()),q:S.q,ci:S.ci,sp}});if(!st)break;
good=good&&st.ok&&new Set(st.v).size===st.v.length&&st.v.length===(st.step==='t'?5:4);if(st.sp)over.push(st.q+'-'+st.ci+st.step);
if([0,1,2,3,4,5,8,17,18,19,20,21].includes(n))await p.screenshot({path:SH+'bp_'+n+'_'+tag+'.png'});
if(n===1){await shoot(false);await p.waitForTimeout(600);await shoot(false);await p.waitForTimeout(600);const h=await p.evaluate(()=>[BraveBpmf._state().hp,document.querySelectorAll('.bp-hint').length,document.querySelector('.bp-hint')&&document.querySelector('.bp-hint')._v===BraveBpmf._answer()]);ok(h[0]===94&&h[1]===1&&h[2],tag+' 射錯兩次：扣 6 體力，正確方塊發亮');await p.screenshot({path:SH+'bp_hint_'+tag+'.png'})}
await shoot(true);n++;if(n>40)break;await p.waitForTimeout(80)}
ok(n===26,tag+' 整局共 '+n+' 步，打完五個詞');ok(good,tag+' 每題 4 個方塊（聲調 5 個），都有正確答案');ok(!over.length,tag+' 題目牌沒有東西超出 '+over);
await p.waitForTimeout(400);await p.screenshot({path:SH+'bp_end_'+tag+'.png'});ok(await p.locator('.bp-first').count()===4,tag+' 結算：4 個一次答對');
const s=await p.evaluate(()=>['cup_zh','lion_zh','egg_zh','spoon_zh','apple_zh'].every(k=>__s.some(x=>x.includes(k))));ok(s,tag+' 五個詞的中文語音都有播放');
if(!touch){await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter')}else await p.tap('#bp-home');await p.waitForTimeout(400);ok(!await p.isVisible('#bp')&&await p.isVisible('#bp-enter'),tag+' 回到地圖');
ok(await dump()===before,tag+' 存檔完全沒有變');ok(!bad.length,tag+' 無錯誤 '+bad);await p.context().close()};
await Promise.all([run({width:1600,height:900},false,'tv'),run({width:844,height:390},true,'phone')]);console.log(pass+' pass, '+fail+' fail');await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
