import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Player } from '../src/game/Player.js';
import { Inventory } from '../src/game/Inventory.js';
import { Combat } from '../src/game/Combat.js';
const quiet={play(){},stopLoop(){}};
const feedback={toast(){},prompt(){},floatText(){}};
test('harvesting yields five times the previous wood/brick/metal per swing',()=>{
 for(const [mat,count] of [['wood',50],['brick',40],['metal',35]]){
 const collider={mat,hp:500,type:'circle',ref:[],x:0,z:-2,r:1,h:4};
 const world={raycast:()=>({collider,t:2,x:0,y:1,z:-2,nx:0,ny:0,nz:1,kind:'tree'})};
 const combat=new Combat({world}); const res=combat.swingPickaxe({pos:new THREE.Vector3()},new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));
 assert.equal(res.harvested.count,count);assert.equal(collider.hp,450);
 }
});
test('creative building preserves materials but retains placement validation; BR spends',()=>{
 const p=new Player({inventory:new Inventory()}); p.buildPiece='wall';p.placement={valid:true};
 const g={mode:'creative',structures:{place:()=>({kind:'wall'})},sfx:quiet,hud:feedback};
 assert.ok(p.tryPlace(g));assert.equal(p.inventory.mats.wood,0);
 g.mode='battle';assert.equal(p.tryPlace(g),null);
 p.inventory.add({type:'material',mat:'wood',count:50});assert.ok(p.tryPlace(g));assert.equal(p.inventory.mats.wood,40);
 p.placement={valid:false};g.mode='creative';assert.equal(p.tryPlace(g),null);
});
test('auto ammo pickup takes nearby ammo without swapping guns or churn at cap',()=>{
 const p=new Player({inventory:new Inventory()});let takes=0;
 const ammo={type:'ammo',ammo:'light',count:30};
 const g={settings:{autoPickupAmmo:true},loot:{nearbyAmmo:()=>[{id:1,item:ammo}],take:()=>{takes++;return {...ammo};},drop() {throw Error('should not drop')}},hud:feedback,sfx:quiet};
 p._autoPickupAmmo(g);assert.equal(p.inventory.ammo.light,30);assert.equal(takes,1);
 p.inventory.ammo.light=999;p._autoPickupAmmo(g);assert.equal(takes,1);
 g.settings.autoPickupAmmo=false;p.inventory.ammo.light=0;p._autoPickupAmmo(g);assert.equal(takes,1);
 p.god=true;p.invulnerable=true;p.reset();assert.equal(p.god,false);assert.equal(p.invulnerable,false);
});
test('Combat applies real rarity damage to shield/health without double scaling',()=>{
 const world={raycast:()=>null};const c=new Combat({world});
 const shooter={pos:new THREE.Vector3(0,0,0)};
 const target={pos:new THREE.Vector3(0,0,-10),height:1.8,radius:.42,alive:true,shield:20,health:100};c.register(target);
 c.fireWeapon(shooter,{id:'rifle',rarity:'legendary'},new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1),0);
 assert.equal(target.shield,0);assert.equal(target.health,84);
});
test('player burst fires exactly three cartridges at intra-burst cadence then locks out',()=>{
 const p=new Player({inventory:new Inventory({items:[{type:'weapon',id:'burstRifle',rarity:'rare',mag:30}],selected:0})});let shots=0;
 const g={combat:{fireWeapon(){shots++;return[];}},sfx:quiet,hud:feedback};
 p.fire(g);assert.equal(p.inventory.current().mag,29);assert.equal(p.cooldown,.1);
 p.fire(g,true);assert.equal(shots,1,'cooldown blocks early bullet');
 p.cooldown=0;p.fire(g,true);p.cooldown=0;p.fire(g,true);
 assert.equal(shots,3);assert.equal(p.burstRemaining,0);assert.equal(p.inventory.current().mag,27);assert.ok(p.cooldown>.5);
});
test('rarity reload timing is used and reserve ammo is conserved',()=>{
 const p=new Player({inventory:new Inventory({items:[{type:'weapon',id:'sniper',rarity:'legendary',mag:0}],ammo:{heavy:5},selected:0})});
 assert.equal(p.startReload({sfx:quiet,hud:feedback}),true);assert.equal(p.reloadTotal,2.7);p._finishReload();assert.equal(p.inventory.current().mag,1);assert.equal(p.inventory.ammo.heavy,4);
});
test('ammo capacity retains only overflow on ground after a single partial pickup',()=>{
 const p=new Player({inventory:new Inventory({ammo:{light:990}})});let dropped=null;let takes=0;
 const g={loot:{nearbyAmmo:()=>[{id:1,item:{type:'ammo',ammo:'light',count:30}}],take:()=>{takes++;return {type:'ammo',ammo:'light',count:30};},drop:(left)=>dropped=left},sfx:quiet,hud:feedback};
 p._autoPickupAmmo(g);assert.equal(p.inventory.ammo.light,999);assert.equal(dropped.count,21);p._autoPickupAmmo(g);assert.equal(takes,1);
});
test('remote ammo preference is independent of host settings',()=>{
 const p=new Player({inventory:new Inventory()});p.local=false;p.autoPickupAmmo=false;let takes=0;
 const g={settings:{autoPickupAmmo:true},loot:{nearbyAmmo:()=>[{id:1,item:{type:'ammo',ammo:'light',count:10}}],take:()=>{takes++;return {type:'ammo',ammo:'light',count:10};}},sfx:quiet,hud:feedback};
 p._autoPickupAmmo(g);assert.equal(takes,0);
 p.autoPickupAmmo=true;g.settings.autoPickupAmmo=false;p._autoPickupAmmo(g);assert.equal(takes,1);
});
test('harvested world resources restore for the next match with the same boosted yield',async()=>{
 const { World }=await import('../src/world/World.js');
 const world=new World({meta:{bounds:{minX:-20,maxX:20,minZ:-20,maxZ:20}},buildings:[]});
 const tree=world.addCircle(0,-2,.75,4,'tree','wood',50,[]);
 const combat=new Combat({world});const actor={pos:new THREE.Vector3()};
 const swing=()=>combat.swingPickaxe(actor,new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));
 assert.equal(swing().harvested.count,50);assert.equal(tree.alive,false);assert.equal(combat.destroyed.length,1);
 combat.restoreWorld();assert.equal(tree.alive,true);assert.equal(tree.hp,50);assert.equal(combat.destroyed.length,0);
 assert.equal(swing().harvested.count,50);
});
