const {chromium}=require('playwright');
const OUT=process.env.OUT||'/tmp/claude-0/s/441944472482/scratchpad/shots';
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8766/preview-cards/index.html#cards');
  await p.waitForSelector('#wc-menu.wc-open',{timeout:30000});
  const res={};
  const ids=['table','chair','fork','plate','cup','socks','shoes'];
  for(const id of ids){
    await p.click(`#wc-menu button[data-w="${id}"]`);
    await p.waitForTimeout(3600);
    await p.screenshot({path:`${OUT}/card_${id}.png`});
    res['en_'+id]=await p.textContent('#wc-en'); res['zh_'+id]=await p.textContent('#wc-zh');
    await p.waitForTimeout(3500);
    res['log_'+id]=await p.evaluate(()=>BraveWordCard._debug.lastLog());
    await p.click('#wc-go'); await p.waitForTimeout(200);
  }
  console.log(JSON.stringify(res,null,1));console.log('errors',errs);
  await b.close();
})();
