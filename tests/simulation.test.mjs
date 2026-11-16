import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world/World.js';
import { Inventory } from '../src/game/Inventory.js';
import { Loot } from '../src/game/Loot.js';
import { Structures } from '../src/game/Structures.js';
import { Combat } from '../src/game/Combat.js';
import { Bots } from '../src/game/Bots.js';
import { Storm } from '../src/game/Storm.js';
import { Player } from '../src/game/Player.js';
import { NetInput } from '../src/net/NetInput.js';
import { makeRng, WEAPONS } from '../src/core/config.js';
import { sanitizeSettings } from '../src/ui/settings.js';

function fixture() {
 const data={meta:{bounds:{minX:-180,maxX:180,minZ:-180,maxZ:180}},landmarks:{square:{x:0,z:0,r:100}},buildings:[{p:[[-50,-40],[-50,-10],[-30,-10],[-30,-40]],h:6,mat:'brick'}],roads:[],areas:[]};
 const world=new World(data);for(const b of data.buildings)world.addBuilding(b);
 for(let i=0;i<18;i++)world.addCircle(-120+i*14,70+(i%3)*10,1,5,'tree','wood',150,[]);
 const structures=new Structures({world,scene:null});
 const loot=new Loot({world});loot.spawnMatch(makeRng(52),{chests:25,ammoBoxes:20,floorLoot:70});
 const combat=new Combat({world,structures});
 const player=new Player({inventory:new Inventory()});player.pos.set(0,0,30);player.invulnerable=true;combat.register(player);
 return {world,structures,loot,combat,player,dispose(){structures.dispose();loot.dispose();}};
}

test('actual bot simulation fights, heals, harvests and constructs under all difficulties',()=>{
 for(const difficulty of ['easy','normal','hard']) {
 const f=fixture();const rng=makeRng(71);const bots=new Bots({...f});
 bots.spawn(18,rng,{difficulty,dropPoints:[{x:0,z:0,r:65}],loadout:{items:[{type:'weapon',id:'rifle',rarity:'rare',mag:30},{type:'weapon',id:'burstRifle',rarity:'rare',mag:30},{type:'consumable',id:'medkit',count:2},{type:'consumable',id:'tonic',count:2}],ammo:{medium:180},mats:{wood:200,brick:100},selected:0}});
 for(let i=0;i<6;i++)bots.list[i].health=25;
 const storm=new Storm({world:f.world}).reset(rng,{x:0,z:0});storm.skip();storm.skip();
 for(let frame=0;frame<1800;frame++) {bots.update(.05,{player:f.player,storm:frame>1000?storm:null,viewer:f.player.pos});f.structures.update(.05);f.loot.update(.05,f.player.pos);if(frame>1000)storm.update(.05);}
 assert.ok(bots.brains.reduce((s,b)=>s+b.shots,0)>0);
 assert.ok(bots.list.every(a=>[a.pos.x,a.pos.y,a.pos.z,a.health,a.shield].every(Number.isFinite)));
 assert.ok(bots.alive>0 && bots.alive<=18);assert.ok(f.structures.count<=900);
 bots.setQuality('low');bots.setQuality('high');bots.update(0);bots.clear();assert.equal(bots.list.length,0);f.dispose();
 }
});

test('actual player movement, loadout, healing, building and camera remain finite',()=>{
 const f=fixture();const p=f.player;p.pos.set(20,0,20);p.inventory.reset({items:[{type:'weapon',id:'rifle',rarity:'rare',mag:30},{type:'consumable',id:'tonic',count:2},{type:'consumable',id:'medkit',count:2}],ammo:{medium:90},mats:{wood:500},selected:0});
 const hud=new Proxy({}, {get:()=>()=>{}});const sfx=new Proxy({}, {get:()=>()=>{}});
 const g={...f,fx:new Proxy({}, {get:()=>()=>{}}),settings:sanitizeSettings({toggleSprint:true}),hud,sfx,mode:'creative',time:0,project:()=>null};
 const input=new NetInput();const camera=new THREE.PerspectiveCamera(68,1.7,.3,3000);
 const step=(keys=[],hit=[],btn=0,click=0)=>{input.apply({keys,hit,btn,click});g.time+=.05;p.update(.05,input,g);p.updateCamera(camera,.05,f.world,90);input.endFrame();};
 for(let i=0;i<100;i++)step(['KeyW','ShiftLeft'],i===0?['ShiftLeft']:[]);
 step(['Space'],['Space']);for(let i=0;i<30;i++)step(['KeyD']);
 for(let i=0;i<20;i++)step(['ControlLeft','KeyA']);
 for(let i=0;i<60;i++)step([],[],1,i===0?1:0);
 step([],['KeyR']);for(let i=0;i<60;i++)step();
 p.health=30;p.inventory.select(2);p.startUse(g);for(let i=0;i<70;i++)step();assert.ok(p.health>30);
 p.inventory.select(1);p.startUse(g);for(let i=0;i<55;i++)step();assert.ok(p.shield>0);
 p.inventory.select(-1);for(const key of ['KeyQ','KeyC','KeyV','KeyX']){step([],[key]);step([],[],1,1);step([],['KeyG']);}
 step([],['KeyF']);step([],['KeyB']);for(let i=0;i<10;i++)step();
 assert.ok([p.pos.x,p.pos.y,p.pos.z,camera.fov].every(Number.isFinite));assert.ok(camera.fov>0);
 p.spawnDrop(0,0);for(let i=0;i<240;i++)step(i===0?['Space']:[],i===0?['Space']:[]);
 assert.equal(p.airborneDrop,false);assert.ok(p.health>0);
 p.alive=false;step();assert.equal(p.mode,'dead');p.reset();assert.equal(p.alive,true);f.dispose();
});

test('inventory conserves ammo/materials and handles full-slot swaps, stack limits and death drops',()=>{
 const inv=new Inventory();for(const id of ['rifle','smg','shotgun','sniper','pistol'])assert.equal(inv.add({type:'weapon',id,rarity:'rare'}),null);
 inv.select(0);const swapped=inv.add({type:'weapon',id:'revolver',rarity:'rare'});assert.equal(swapped.id,'rifle');assert.equal(inv.wouldSwap({type:'weapon',id:'rifle'}),true);
 inv.select(-1);assert.equal(inv.add({type:'weapon',id:'rifle'}).id,'rifle');assert.equal(inv.canTake({type:'weapon',id:'rifle'}),false);
 inv.add({type:'ammo',ammo:'light',count:500});assert.equal(inv.takeAmmo('light',20),20);assert.equal(inv.reserveFor('smg'),480);
 assert.equal(inv.add({type:'ammo',ammo:'light',count:1000}).count,481);
 inv.add({type:'material',mat:'metal',count:1200});assert.equal(inv.mats.metal,999);assert.equal(inv.spendMats('metal',100),true);assert.equal(inv.spendMats('metal',1000),false);
 inv.next(1);assert.ok(inv.selected>=0);inv.next(-1);inv.hotbar();inv.weaponHud(.5);
 const drops=inv.dropAll();assert.ok(drops.length>=7);assert.equal(inv.ammo.light,0);assert.ok(inv.slots.every(s=>!s));
 inv.add({type:'consumable',id:'medkit',count:7});assert.equal(inv.slots.filter(Boolean).length,3);inv.select(0);assert.equal(inv.useConsumable().count,1);assert.equal(inv.slots[0].count,2);
 inv.add({type:'consumable',id:'medkit',count:2});assert.equal(inv.slots[0].count,3);assert.equal(inv.canTake({type:'consumable',id:'medkit',count:1}),true);
 inv.add({type:'consumable',id:'tonic',count:6});inv.add({type:'consumable',id:'medkit',count:99});inv.hotbar();assert.equal(inv.add({type:'malformed'}).type,'malformed');
});

test('opened chests and ammo boxes release valid loot, snapshot and reset preserve records',()=>{
 const f=fixture();const before=f.loot.records.length;
 const chest=f.loot.records.find(r=>r.kind==='chest');assert.equal(f.loot.open(chest.id),true);assert.equal(f.loot.open(chest.id),false);assert.ok(f.loot.records.length>before);
 const ammo=f.loot.records.find(r=>r.kind==='ammoBox');assert.equal(f.loot.open(ammo.id),true);
 const item=f.loot.records.find(r=>r.kind==='item');const rec=f.loot.nearest({x:item.x,y:item.y,z:item.z});assert.ok(rec);
 const copied=new Loot({world:f.world});copied.importNet(f.loot.exportNet());assert.equal(copied.records.length,f.loot.records.length);
 assert.ok(f.loot.blips().length>0);f.loot.setQuality('low');for(let i=0;i<20;i++)f.loot.update(.1,{x:0,y:1,z:0});
 const taken=f.loot.take(item.id);assert.ok(taken);assert.equal(f.loot.take(item.id),null);
 f.loot.drop(taken,new THREE.Vector3(10,0,10));copied.importNet(f.loot.exportNet());assert.equal(copied.records.length,f.loot.records.length);
 copied.dispose();f.dispose();
});
