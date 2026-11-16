import test from 'node:test';
import assert from 'node:assert/strict';
import { OG_WEAPONS, getWeaponStats, computeShotDamage, weaponFalloff } from '../src/game/weaponStats.js';

test('Season 5 rifle rarity stats use per-rarity values instead of generic multipliers', () => {
  assert.deepEqual(['common','uncommon','rare','epic','legendary'].map(r => getWeaponStats('rifle', r).damage), [30,31,33,35,36]);
  assert.equal(getWeaponStats('rifle','legendary').rate,5.5);
  assert.equal(getWeaponStats('rifle','legendary').mag,30);
  assert.equal(computeShotDamage('rifle','legendary',{headshot:true}),72);
});
test('Season 5 pump has only green and blue and damage is per pellet', () => {
  assert.deepEqual(OG_WEAPONS.shotgun.rarities,['uncommon','rare']);
  assert.equal(computeShotDamage('shotgun','uncommon',{pelletsHit:10}),80);
  assert.equal(computeShotDamage('shotgun','rare',{pelletsHit:10,headshot:true}),170);
  assert.equal(getWeaponStats('shotgun','rare').mag,5);
  assert.equal(getWeaponStats('shotgun','rare').rate,0.7);
  assert.equal(getWeaponStats('shotgun','legendary').rarity,'rare');
});
test('classic additions have compatible existing asset aliases and coherent fire mechanics', () => {
  assert.equal(OG_WEAPONS.tacticalShotgun.model,'shotgun');
  assert.equal(OG_WEAPONS.tacticalShotgun.sound,'shot_shotgun');
  assert.equal(getWeaponStats('tacticalShotgun','rare').reload,5.7);
  assert.equal(OG_WEAPONS.burstRifle.burstCount,3);
  assert.equal(OG_WEAPONS.burstRifle.burstInterval,0.1);
  assert.equal(getWeaponStats('revolver','rare').damage,60);
  assert.equal(getWeaponStats('revolver','rare').mag,6);
});
test('July 25 Season 5 SMG falloff matches published 20/30/40m breakpoints', () => {
  assert.equal(weaponFalloff(getWeaponStats('smg'),20),1);
  assert.equal(weaponFalloff(getWeaponStats('smg'),25),0.85);
  assert.equal(weaponFalloff(getWeaponStats('smg'),30),0.7);
  assert.equal(weaponFalloff(getWeaponStats('smg'),40),0.4);
  assert.equal(weaponFalloff(getWeaponStats('smg'),100),0.4);
});
test('damage bounds invalid inputs and respects range, pellet count and difficulty scale', () => {
  assert.equal(computeShotDamage('rifle','rare',{distance:10000}),0);
  assert.equal(computeShotDamage('rifle','rare',{damageScale:0.5}),16.5);
  assert.equal(computeShotDamage('rifle','rare',{distance:NaN}),0);
  assert.equal(computeShotDamage('shotgun','rare',{pelletsHit:100}),85);
  assert.equal(computeShotDamage('rifle','rare',{pelletsHit:-1}),0);
  assert.equal(computeShotDamage('rifle','rare',{damageScale:Infinity}),0);
  assert.equal(computeShotDamage('unknown','common'),0);
});
test('resolved stats cannot mutate shared weapon data', () => {
  const resolved=getWeaponStats('rifle','rare');
  assert.notEqual(resolved,getWeaponStats('rifle','rare'));
  assert.throws(()=>{resolved.damage=900;},TypeError);
  assert.throws(()=>{OG_WEAPONS.rifle.rarities.push('mythic');},TypeError);
  assert.equal(getWeaponStats('rifle','rare').damage,33);
  assert.equal(getWeaponStats('__proto__'),null);
  assert.equal(getWeaponStats('rifle','__proto__').rarity,'common');
});
