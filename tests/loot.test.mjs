import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Loot } from '../src/game/Loot.js';
import { makeRng } from '../src/core/config.js';
function fixture(){const data={meta:{bounds:{minX:-500,maxX:500,minZ:-500,maxZ:500}},buildings:[{p:[[-10,-10],[10,-10],[10,10],[-10,10]],h:8,mat:'brick'}]};const w=new World(data);w.addBuilding(data.buildings[0]);return {w,loot:new Loot({world:w})};}
test('ammo query only returns reachable same-floor ammo in radius',()=>{
 const {loot}=fixture();loot._add('item',0,0,-9,0,{type:'ammo',ammo:'light',count:10});
 loot._add('item',5,0,-9,0,{type:'ammo',ammo:'light',count:10});
 loot._add('item',0,8,-9,0,{type:'ammo',ammo:'light',count:10});
 loot._add('item',0,0,-11,0,{type:'weapon',id:'rifle',rarity:'common'});
 assert.equal(loot.nearbyAmmo({x:0,y:0,z:-11},3).length,1);
 assert.equal(loot.nearbyAmmo({x:5,y:0,z:-11},3).length,0);
 loot.dispose();
});
test('loot fills the map instead of clustering around the origin',()=>{
 const {loot,w}=fixture();const stats=loot.spawnMatch(makeRng(123),{chests:80,ammoBoxes:20,floorLoot:80});
 assert.equal(stats.chests,80);
 const chests=loot.records.filter(r=>r.kind==='chest');
 const quadrants=new Set(chests.map(r=>(r.x>=0?'E':'W')+(r.z>=0?'S':'N')));
 assert.equal(quadrants.size,4);
 assert.ok(chests.some(r=>Math.abs(r.x)>300));assert.ok(chests.some(r=>Math.abs(r.z)>300));
 for(const r of loot.records)assert.equal(w.blockedAt(r.x,r.z,0.3),false);
 loot.dispose();
});
test('POI allocation places accessible indoor chests and honors a small area',()=>{
 const {loot,w}=fixture();w.landmarks={square:{x:0,z:0,r:20}};
 const stats=loot.spawnMatch(makeRng(9),{chests:12,ammoBoxes:0,floorLoot:0,area:{x:0,z:0,r:70}});
 assert.equal(stats.chests,12);
 assert.ok(loot.records.some(r=>Math.abs(r.x)<9 && Math.abs(r.z)<9));
 for(const r of loot.records){assert.ok(Math.hypot(r.x,r.z)<=70);assert.equal(w.blockedAt(r.x,r.z,0.75),false);}
 loot.dispose();
});
test('manual chest interaction requires a doorway or clear line, never a solid wall',()=>{
 const {loot}=fixture();
 const chest=loot._add('chest',5,0,-9,0,null);
 assert.equal(loot.nearest({x:5,y:0,z:-11}),null);
 loot.clear();loot._add('chest',0,0,-9,0,null);
 assert.ok(loot.nearest({x:0,y:0,z:-11}));loot.dispose();
});
