import test from 'node:test';
import assert from 'node:assert/strict';
import { Storm } from '../src/game/Storm.js';
import { STORM, makeRng } from '../src/core/config.js';
const world = { bounds: { minX:-8200,maxX:2200,minZ:-2400,maxZ:1800 }, areaAt:()=> 'grass', blockedAt:()=>false };
test('storm-free opening covers every POI without damage or atmosphere intensity',()=>{
 const s = new Storm({world}).reset(makeRng(42),{x:-8000,z:0});
 assert.equal(s.active,false);
 for(const [x,z] of [[-8200,-2400],[2200,1800],[-8200,1800],[2200,-2400]]){
 assert.equal(s.isOutside(x,z),false); assert.equal(s.intensityAt(x,z),0); assert.equal(s.distanceOutside(x,z),0);
 }
 assert.equal(s.dps,0); s.update(STORM.graceSeconds-0.01); assert.equal(s.active,false);
 s.update(0.02); assert.equal(s.active,true);
});
test('circles progress to zero, never grow, and update handles large deltas',()=>{
 const s=new Storm({world}).reset(makeRng(7),{x:0,z:0});
 let previous=s.r;
 for(let i=0;i<Math.ceil(s.totalTime)+3;i++) {s.update(1); assert.ok(s.r<=previous+1e-6); previous=s.r;}
 assert.equal(s.mode,'done'); assert.equal(s.r,0);
 const other=new Storm({world}).reset(makeRng(7),{x:0,z:0});other.update(1e6);assert.equal(other.mode,'done');
});
test('disabled storm stays inert indefinitely and reset re-enables battle royale',()=>{
 const s=new Storm({world}).reset(makeRng(1),{x:0,z:0},{enabled:false});s.update(1e6);
 assert.equal(s.active,false);assert.equal(s.dps,0);assert.equal(s.isOutside(1e6,1e6),false);
 s.reset(makeRng(1),{x:0,z:0});s.update(STORM.graceSeconds+1);assert.equal(s.active,true);
});
test('each target fits world bounds and closing edge is traversable at sprint speed',()=>{
 const s=new Storm({world}).reset(makeRng(49),{x:-7900,z:-500});s.skip();
 for(let i=0;i<s.phases.length;i++){
   const b=world.bounds;assert.ok(s.nextCx-s.nextR>=b.minX-1e-6);assert.ok(s.nextCx+s.nextR<=b.maxX+1e-6);
   assert.ok(s.nextCz-s.nextR>=b.minZ-1e-6);assert.ok(s.nextCz+s.nextR<=b.maxZ+1e-6);
   const travel=s.r-s.nextR+Math.hypot(s.cx-s.nextCx,s.cz-s.nextCz);
   assert.ok(1.5*travel/s.phases[s.phaseIndex].shrink<=8.8*.7+1e-6);
   s.skip();s.skip();
 }
});
