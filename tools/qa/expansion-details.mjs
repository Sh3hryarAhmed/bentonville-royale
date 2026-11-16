import assert from 'node:assert/strict';
export default async function(page,h) {
 await page.locator('.mn-title [data-act=settings]').click();
 await page.locator('[data-bind=KeyW]').click();await page.keyboard.press('i');
 assert.equal(await page.locator('[data-bind=KeyW]').innerText(),'I');
 await page.locator('[data-name=fov]').fill('90');await page.locator('[data-name=showFPS]').check();
 await page.locator('.mn-settings [data-act=back]').click();
 await page.locator('[data-ref=startingPoi]').selectOption('bentonville_west');
 await page.locator('[data-act=creative]').click();
 await page.waitForFunction(()=>window.__game?.game.loaded && window.__game.game.state==='play',null,{timeout:120000});
 await page.waitForTimeout(1200);
 const settings=await page.evaluate(()=>{const g=window.__game.game;g.input._down({code:'KeyI'});const rebound=g.input.down('KeyW');g.input.releaseAll();return {rebound,fov:g.camera.fov,scale:g.renderer.getPixelRatio(),key:g.settings.keybindings.KeyW,spawn:g.settings.spawnPoi,persisted:JSON.parse(localStorage.getItem('bentonville-royale.settings.v1')),position:{x:g.player.pos.x,z:g.player.pos.z}};});
 assert.equal(settings.rebound,true);assert.equal(settings.key,'KeyI');assert.ok(Math.abs(settings.fov-90)<.2);assert.equal(settings.persisted.keybindings.KeyW,'KeyI');assert.ok(settings.position.x < -7800);
 console.log('[rebind-settings]',JSON.stringify(settings));
 await page.evaluate(()=>{const g=window.__game.game;g.paused=true;g.player.pitch=-.12;});await page.waitForTimeout(300);await h.shot('west-ground');
 const pois=['bentonville_high','square','home_office','crystal_bridges','memorial_park'];
 for(const key of pois){
  const r=await page.evaluate((key)=>{const g=window.__game.game;const l=g.world.landmarks[key];g.startMatch(123,{mode:'creative',poi:key});g.paused=true;g.player.pitch=-.15;g._present(.1);return {key,x:g.player.pos.x,z:g.player.pos.z,dist:Math.hypot(g.player.pos.x-l.x,g.player.pos.z-l.z),errors:g.errors};},key);
  assert.ok(r.dist<60);assert.equal(r.errors.length,0);await page.waitForTimeout(300);await h.shot(key);console.log('[poi]',JSON.stringify(r));
 }
 const inside=await page.evaluate(()=>{const g=window.__game.game;g.startMatch(88,{mode:'creative',poi:'bentonville_west'});g.paused=true;const b=g.mapData.buildings.find(b=>b.poiKey==='bentonville_west');const a=b.p[0],end=b.p[1],x=(a[0]+end[0])/2,z=(a[1]+end[1])/2;g.player.pos.set(x-3,0,z);g.player.heading=Math.PI/2;g.player.pitch=0;
 let displacement=0;for(let i=0;i<40;i++){const p={x:x-3+i*.15,y:0,z};g.world.resolveCircle(p,.42,1.8);displacement=Math.max(displacement,Math.abs(p.x-(x-3+i*.15)),Math.abs(p.z-z));}return {displacement,roof:g.world.groundHeight(x+5,z,20),interior:g.world.groundHeight(x+5,z,0)};});
 assert.ok(inside.displacement<.01);assert.equal(inside.interior,0);assert.ok(inside.roof>0);await page.waitForTimeout(300);await h.shot('school-door');console.log('[entry]',JSON.stringify(inside));
 await page.evaluate(()=>{const g=window.__game.game;g.startMatch(57,{mode:'battle',poi:'square'});g.jump();g.player.god=true;g.player.pos.set(32,0,28);g.player.mode='ground';g.player.grounded=true;});await page.waitForTimeout(7000);
 const perf=await page.evaluate(async()=>{const frames=[];let last=performance.now();await new Promise(resolve=>{function tick(t){frames.push(t-last);last=t;if(frames.length<120)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});const g=window.__game.game;return {fps:1000/(frames.reduce((s,v)=>s+v,0)/frames.length),errors:g.errors,actors:g.totalActors,alive:g.combat.aliveCount};});assert.equal(perf.errors.length,0);console.log('[downtown-performance]',JSON.stringify(perf));await h.shot('downtown-100');
 await page.evaluate(()=>{window.__game.game.leave();});await page.locator('.mn-title [data-act=settings]').click();await page.locator('[data-bind=KeyW]').scrollIntoViewIfNeeded();await page.waitForTimeout(300);await h.shot('keybindings');
 await page.setViewportSize({width:800,height:600});await page.waitForTimeout(300);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);await h.shot('settings-small-screen');
}
