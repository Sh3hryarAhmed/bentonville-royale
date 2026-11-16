import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_BINDINGS, sanitizeBindings, sanitizeSettings, rebindKey } from '../src/ui/settings.js';

test('old settings retain new defaults and values are clamped', () => {
  const s = sanitizeSettings({ volume: 0.4, fov: 999, renderScale: 0, autoPickupAmmo: false, showFPS: true });
  assert.equal(s.volume, 0.4);
  assert.equal(s.fov, 110);
  assert.equal(s.renderScale, 0.5);
  assert.equal(s.autoPickupAmmo, false);
  assert.equal(s.showFPS, true);
  assert.deepEqual(s.keybindings, DEFAULT_BINDINGS);
});
test('bindings reject unknown, reserved and duplicate keys without mutating input', () => {
  const raw = { KeyW: 'KeyI', KeyS: 'KeyI', KeyA: 'Escape', KeyD: 'AltLeft', unknown: 'KeyP' };
  const original = structuredClone(raw);
  const bindings = sanitizeBindings(raw);
  assert.equal(bindings.KeyW, 'KeyI');
  assert.equal(new Set(Object.values(bindings)).size, Object.keys(bindings).length);
  assert.equal(bindings.KeyA, 'KeyA');
  assert.equal(bindings.KeyD, 'KeyD');
  assert.deepEqual(raw, original);
  assert.equal(bindings.unknown, undefined);
});
test('rebind swaps conflicts and rejects unsupported keys', () => {
  const changed = rebindKey(DEFAULT_BINDINGS, 'KeyW', 'KeyS');
  assert.equal(changed.KeyW, 'KeyS');
  assert.equal(changed.KeyS, 'KeyW');
  assert.equal(DEFAULT_BINDINGS.KeyW, 'KeyW');
  assert.deepEqual(rebindKey(changed, 'KeyW', 'Escape'), changed);
});
test('binding sanitization tolerates malformed persisted data', () => {
  for (const raw of [null, 'abc', [], { KeyW: {}, KeyS: '__proto__' }]) {
    assert.deepEqual(sanitizeBindings(raw), DEFAULT_BINDINGS);
  }
});

test('spawn POI is allowlisted for battle royale and free build', () => {
  assert.equal(sanitizeSettings({ spawnPoi: 'bentonville_west' }).spawnPoi, 'bentonville_west');
  assert.equal(sanitizeSettings({ spawnPoi: '__proto__' }).spawnPoi, 'square');
});
