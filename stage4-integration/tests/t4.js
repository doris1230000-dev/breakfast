const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs=[]; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('http://localhost:8766/preview/index.html#stage4-map');
  await p.waitForTimeout(4000);
  // 1) words / images / audio
  const res = await p.evaluate(async () => {
    const ws = BraveStage4._debug.words(); const out=[];
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    for (const w of ws) {
      const im = (window.__img? __img(w.img):w.img);
      let au='?';
      try { const r = await fetch(w.audio); if(!r.ok) au='HTTP '+r.status; else { const buf = await ctx.decodeAudioData(await r.arrayBuffer()); au = buf.duration.toFixed(2)+'s'; } } catch(e){ au='ERR '+e.message; }
      out.push([w.key,w.en,w.zh,w.stage,w.id,w.refs.join('|'),w.img, im.startsWith('data:image')?'img-ok':'IMG-MISSING', au]);
    }
    const extra=[];
    for (const f of ['great_job','awesome','combo','try_again','victory','intro']) { const r=await fetch('audio/lauren/'+f+'.mp3'); const buf=await ctx.decodeAudioData(await r.arrayBuffer()); extra.push(f+' '+buf.duration.toFixed(2)+'s'); }
    return {out, extra};
  });
  res.out.forEach(r=>console.log(r.join('\t'))); console.log(res.extra.join(', '));
  // 2) real <audio> playback via element in page (headless has no sink but play() resolves & ended fires)
  const play = await p.evaluate(() => new Promise(r => { const a=new Audio('audio/lauren/find_apple.mp3'); a.onended=()=>r('ended ok'); a.onerror=()=>r('error'); a.play().catch(e=>r('reject '+e.name)); setTimeout(()=>r('timeout'),5000); }));
  console.log('element playback:', play);
  // 3) tiers balloon counts
  for (const t of ['中級','進階','高級','高級']) {
    await p.evaluate(t => { BraveStage4.close(); BraveStage4.open(t); }, t);
    await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('s4-st-go').click());
    await p.waitForFunction(() => document.querySelectorAll('#s4-choices .s4-balloon').length>0, null, {timeout:30000});
    const n = await p.evaluate(() => document.querySelectorAll('#s4-choices .s4-balloon').length);
    console.log('tier', t, 'balloons', n);
    if (t==='高級') await p.screenshot({path:SP+'s8_tier4.png'});
  }
  await p.evaluate(() => BraveStage4.close());
  // 4) priority & mastery
  const pr = await p.evaluate(() => {
    const d = BraveStage4._debug; const W = d.words(); const by=k=>W.find(w=>w.key===k);
    const st = JSON.parse(localStorage.getItem('bpmf-wordstats-v1')||'{"v":1,"round":0,"words":{}}');
    st.words = { dog:{wrong:3,right:1,hints:1,replays:0,streak:0,stage:1}, cup:{wrong:1,right:5,hints:0,replays:0,streak:0,stage:2}, ear:{wrong:0,right:1,hints:2,replays:0,streak:0,stage:3},
      fork:{wrong:0,right:1,hints:0,replays:0,streak:0,stage:3}, bed:{wrong:2,right:6,hints:0,replays:0,streak:3,stage:2} };
    localStorage.setItem('bpmf-wordstats-v1', JSON.stringify(st));
    location.reload; return null; });
  await p.reload(); await p.waitForTimeout(4000);
  const pr2 = await p.evaluate(() => { const d=BraveStage4._debug; const W=d.words(); const sc={}; ['dog','cup','ear','fork','bed','apple'].forEach(k=>sc[k]=Math.round(d.score(W.find(w=>w.key===k))));
    const rounds=[]; for(let i=0;i<5;i++) rounds.push(d.pickRound().map(w=>w.key).join(',')); return {sc, rounds}; });
  console.log('scores', JSON.stringify(pr2.sc)); pr2.rounds.forEach(r=>console.log('round', r));
  console.log(errs.join('\n')||'no page errors');
  await b.close();
})();
