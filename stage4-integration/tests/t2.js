const { chromium } = require('playwright');
const SP='/tmp/claude-0/s/441944472482/scratchpad/';
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8766/preview-play/index.html#stage4-play');
  await p.waitForTimeout(4500);
  const before = await p.evaluate(() => JSON.parse(JSON.stringify(__braveApi.get())));
  await p.screenshot({ path: SP+'s2_start.png' });
  await p.click('#s4-st-go', {force:true});
  await p.waitForTimeout(5000);
  await p.screenshot({ path: SP+'s3_balloons.png' });
  const log=[];
  for (let q=0;q<5;q++){
    await p.waitForFunction(() => { const S=BraveStage4._debug.state(); return S && !S.busy && document.querySelectorAll('#s4-choices .s4-balloon').length; }, null, {timeout:40000});
    const st = await p.evaluate(() => { const S=BraveStage4._debug.state(); return {q:S.q, key:S.qs[S.q].key, n:document.querySelectorAll('#s4-choices .s4-balloon').length, foeHp:S.foeHp, myHp:S.myHp}; });
    if (q===0){ // wrong first
      await p.evaluate(k => { const b=[...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key!==k); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }, st.key);
      await p.waitForTimeout(600); await p.screenshot({ path: SP+'s4_wrong.png' });
      const after = await p.evaluate(() => { const S=BraveStage4._debug.state(); return {myHp:S.myHp, foeHp:S.foeHp}; });
      st.afterWrong=after;
      await p.waitForFunction(() => !BraveStage4._debug.state().busy);
      await p.waitForTimeout(2500);
    }
    await p.evaluate(k => { const b=[...document.querySelectorAll('#s4-choices .s4-balloon')].find(x=>x.dataset.key===k); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }, st.key);
    if (q===1){ await p.waitForTimeout(1500); await p.screenshot({ path: SP+'s5_attack.png' }); }
    await p.waitForFunction(qq => { const S=BraveStage4._debug.state(); return !S || S.q>qq; }, q, {timeout:40000});
    st.after = await p.evaluate(() => { const S=BraveStage4._debug.state(); return {foeHp:S.foeHp, myHp:S.myHp}; });
    log.push(st);
  }
  await p.waitForTimeout(3500);
  await p.screenshot({ path: SP+'s6_result.png' });
  const mid = await p.evaluate(() => JSON.parse(JSON.stringify(__braveApi.get())));
  const foe = await p.evaluate(() => BraveStage4._debug.state().foe);
  // close reward popup if any then throw ball
  await p.evaluate(() => document.getElementById('s4-r-ball').click());
  await p.waitForTimeout(800);
  await p.screenshot({ path: SP+'s7_catch.png' });
  const end = await p.evaluate(() => JSON.parse(JSON.stringify(__braveApi.get())));
  const stats = await p.evaluate(() => BraveStage4._debug.stats());
  console.log(JSON.stringify(log));
  console.log('before', JSON.stringify({gold:before.gold,wins:before.wins,food:before.food,balls:before.balls,correct:before.correct,mons:before.mons}));
  console.log('mid', JSON.stringify({gold:mid.gold,wins:mid.wins,food:mid.food,balls:mid.balls,correct:mid.correct,mons:mid.mons,zoneWins:mid.zoneWins}));
  console.log('foe', foe, 'end', JSON.stringify({gold:end.gold,balls:end.balls,mons:end.mons,seen:end.seen}));
  console.log('stats', JSON.stringify(stats));
  // reload persistence
  await p.reload(); await p.waitForTimeout(4000);
  const pers = await p.evaluate(() => ({ls: !!localStorage.getItem('bpmf-wordstats-v1'), round: BraveStage4._debug.pickRound().map(w=>w.key), gold: __braveApi.get().gold, mons:__braveApi.get().mons}));
  console.log('reload', JSON.stringify(pers));
  console.log(errs.join('\n'));
  await b.close();
})();
