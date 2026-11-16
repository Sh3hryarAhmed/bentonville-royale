import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { augmentMapData, projectLocation } from '../src/world/pois.js';
import { createPoiMeshes } from '../src/world/PoiMeshes.js';

const base = () => ({meta:{origin:{lat:36.3729,lon:-94.2088},bbox:[36.355,-94.23,36.4,-94.19],bounds:{minX:-1908,maxX:1723,minZ:-3007,maxZ:1991},counts:{}},buildings:[],roads:[],areas:[],trees:[],landmarks:{square:{x:32,z:28,r:39,ids:[]}}});
const supplement = () => JSON.parse(fs.readFileSync(new URL('../public/data/poi-expansion.json',import.meta.url)));

test('projection preserves meters east/south and existing origin',()=>{
 assert.deepEqual(projectLocation(36.3729,-94.2088,base().meta.origin),[0,0]);
 const [x,z]=projectLocation(36.3776,-94.2970,base().meta.origin);
 assert.ok(x < -7800 && x > -8000); assert.ok(z < -500 && z > -550);
});

test('map augmentation preserves input and extends bounds to all six real POIs',()=>{
 const input=base();const before=JSON.stringify(input);const data=augmentMapData(input,supplement());
 assert.equal(JSON.stringify(input),before);
 for(const key of ['bentonville_west','bentonville_high','square','home_office','crystal_bridges','memorial_park']) {
  const p=data.landmarks[key];assert.ok(p?.found,key);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
  assert.ok(p.x-p.r>=data.meta.bounds.minX && p.x+p.r<=data.meta.bounds.maxX,key);
  assert.ok(p.z-p.r>=data.meta.bounds.minZ && p.z+p.r<=data.meta.bounds.maxZ,key);
 }
 assert.ok(data.meta.bounds.minX < -8000); assert.ok(data.meta.bounds.maxZ>2500);
 assert.ok(data.buildings.some(b=>b.poiKey==='bentonville_west'));
 assert.ok(data.buildings.some(b=>b.poiKey==='bentonville_high'));
});

test('augmentation deduplicates OSM records and rejects malformed supplement',()=>{
 const s=supplement();const once=augmentMapData(base(),s);const twice=augmentMapData(once,s);
 assert.equal(twice.buildings.length,once.buildings.length);
 assert.equal(twice.roads.length,once.roads.length);
 assert.throws(()=>augmentMapData(base(),{...s,pois:[{key:'bad',lat:Infinity,lon:0}]}),/POI|coordinate/i);
});

test('POI details have six distinct groups, finite geometry, visibility culling and cleanup',()=>{
 const mapData=augmentMapData(base(),supplement());const scene=new THREE.Scene();
 const view=createPoiMeshes({scene,mapData}); assert.equal(view.root.children.length,6);
 for(const group of view.root.children){assert.ok(group.children.length>=3,group.name);group.traverse(o=>{if(o.geometry){o.geometry.computeBoundingBox();assert.ok(Number.isFinite(o.geometry.boundingBox.max.x));}});}
 view.update({x:1e6,z:1e6},500);assert.ok(view.root.children.every(g=>!g.visible));
 view.update({x:mapData.landmarks.square.x,z:mapData.landmarks.square.z},500);assert.ok(view.root.children.find(g=>g.name==='square').visible);
 view.dispose();assert.equal(scene.children.length,0);
});
test('museum has separate playable pavilions instead of a single roof spanning the ponds',()=>{
 const data=base();data.landmarks.crystal_bridges={x:470,z:-1090,r:187,ids:[8240824]};data.buildings=[{id:8240824,p:[[0,0],[1,0],[1,1]],h:12}];
 const map=augmentMapData(data,supplement());assert.equal(map.buildings.some(b=>b.id===8240824),false);
 assert.ok(map.buildings.filter(b=>b.poiKey==='crystal_bridges').length>=5);
});
