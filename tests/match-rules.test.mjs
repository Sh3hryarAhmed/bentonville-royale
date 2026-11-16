import test from 'node:test';
import assert from 'node:assert/strict';
import { matchRules, botNames } from '../src/game/matchRules.js';
test('battle royale fills 100 slots regardless of friend roster',()=>{for(const humans of [1,2,8]) {const r=matchRules('battle',humans);assert.equal(r.bots+humans,100); assert.equal(r.storm,true);}});
test('free build has nobody else, unlimited materials, no storm',()=>{const r=matchRules('creative',8);assert.equal(r.bots,0);assert.equal(r.humans,1);assert.equal(r.unlimitedMaterials,true);assert.equal(r.storm,false);});
test('99 bots have unique names with short readable suffixes',()=>{const names=botNames(99,['Ozark','Trail']); assert.equal(names.length,99);assert.equal(new Set(names).size,99);});
