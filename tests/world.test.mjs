import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
const data = {meta:{bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100}}, buildings:[]};
const footprint = [[-10,-10],[10,-10],[10,10],[-10,10]];
function world(){ const w=new World(data); w.addBuilding({p:footprint,h:8,mat:'brick'}); return w; }
test('building ground floor is open and its doors admit a player cylinder',()=>{
 const w=world(); assert.equal(w.blockedAt(0,0,0.5),false);
 for(let z=-12;z<=0;z+=0.2){const p={x:0,y:0,z}; w.resolveCircle(p,0.42,1.8); assert.ok(Math.abs(p.x)<0.01); assert.ok(Math.abs(p.z-z)<0.01);}
 assert.equal(w.blockedAt(5,-10,0.5),true);
 const p={x:5,y:0,z:-9.9}; assert.equal(w.resolveCircle(p,0.42,1.8),true);
});
test('building roof remains walkable, blocks rays, and acts as an interior ceiling',()=>{
 const w=world(); assert.equal(w.groundHeight(0,0,0),0); assert.equal(w.groundHeight(0,0,9),8);
 assert.equal(w.ceilingAbove(0,0,0),7.82);
 assert.ok(w.clearLine(0,1, -12,0,1,0)); assert.equal(w.clearLine(5,1,-12,5,1,0),false);
 const hit=w.raycast(0,12,0,0,-1,0,20); assert.equal(hit.y,8);
 assert.equal(w.clearLine(0,1,0,0,10,0),false);
});
test('single-storey homes also have usable doors below their intact roof',()=>{
 const w=new World(data);w.addBuilding({p:footprint,h:3,mat:'brick'});
 assert.equal(w.blockedAt(0,-10,.5),false);
 const p={x:0,y:0,z:-10};w.resolveCircle(p,.42,1.8);assert.equal(p.z,-10);
 assert.equal(w.ceilingAbove(0,0,0),2.82);
});
