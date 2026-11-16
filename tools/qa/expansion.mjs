import assert from 'node:assert/strict';
export default async function(page,h) {
  await page.locator('[data-act="creative"]').click();
  await page.waitForFunction(()=>window.__game?.game?.loaded && window.__game.game.state==='play',{timeout:120000});
  const creative=await page.evaluate(()=>{const g=window.__game.game;return {mode:g.mode,bots:g.bots.list.length,actors:g.totalActors,storm:g.storm.active,god:g.player.god,invulnerable:g.player.invulnerable,mats:g.player.inventory.mats,poiGroups:g.poiView.root.children.length,counts:{ chests:g.loot.records.filter(r=>r.kind==='chest').length, ammoBoxes:g.loot.records.filter(r=>r.kind==='ammoBox').length, items:g.loot.records.filter(r=>r.kind==='item').length },errors:g.errors};});
  assert.equal(creative.mode,'creative');assert.equal(creative.bots,0);assert.equal(creative.actors,1);assert.equal(creative.storm,false);assert.equal(creative.god,true);assert.equal(creative.poiGroups,6);
  console.log('[creative]',JSON.stringify(creative));
  await h.shot('freebuild');
  const build=await page.evaluate(()=>{const g=window.__game.game;g.paused=true;const p=g.player;p.buildPiece='wall';const before=p.inventory.mats.wood;p.placement=g.structures.plan('wall',p.pos,p.heading,0);const made=p.tryPlace(g);return {made:!!made,before,after:p.inventory.mats.wood};});
  assert.equal(build.made,true);assert.equal(build.before,build.after);
  const battle=await page.evaluate(()=>{const g=window.__game.game;g.startMatch(42,{mode:'battle',poi:'bentonville_west'});g.jump();const resetGod=g.player.god;g.player.god=true;return {resetGod,mode:g.mode,bots:g.bots.list.length,total:g.totalActors,storm:g.storm.active,dps:g.storm.dps,invulnerable:g.player.invulnerable,names:new Set(g.bots.list.map(b=>b.name)).size,bounds:g.world.bounds,counts:{ chests:g.loot.records.filter(r=>r.kind==='chest').length, ammoBoxes:g.loot.records.filter(r=>r.kind==='ammoBox').length, items:g.loot.records.filter(r=>r.kind==='item').length },marker:g.dropMarker};});
  assert.equal(battle.resetGod,false);assert.equal(battle.bots,99);assert.equal(battle.total,100);assert.equal(battle.invulnerable,false);assert.equal(battle.storm,false);assert.equal(battle.dps,0);assert.equal(battle.names,99);assert.ok(battle.marker.x < -7800);
  console.log('[battle]',JSON.stringify(battle));
  await page.waitForTimeout(4000);
  await h.shot('100-player-west');
  const performance=await page.evaluate(async()=>{const g=window.__game.game;const frames=[];let previous=performance.now();await new Promise(resolve=>{function tick(t){frames.push(t-previous);previous=t;if(frames.length<90)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});return {fps:1000/(frames.reduce((a,b)=>a+b,0)/frames.length),p95:frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)],errors:g.errors};});
  assert.equal(performance.errors.length,0);console.log('[performance]',JSON.stringify(performance));
  const storm=await page.evaluate(()=>{const g=window.__game.game;g.storm.update(121);g._present(.016);return {active:g.storm.active,mode:g.storm.mode,dps:g.storm.dps};});assert.equal(storm.active,true);assert.ok(storm.dps>0);
  await page.evaluate(()=>{const g=window.__game.game;g.leave();});
  await page.locator('[data-act="settings"]').first().click();
  await h.shot('settings');
  console.log('[settings]',await page.locator('.mn-settings').innerText());
}
