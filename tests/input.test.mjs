import test from 'node:test';
import assert from 'node:assert/strict';
import { Input } from '../src/core/input.js';
const surface = () => ({ addEventListener() {}, requestPointerLock() {} });
globalThis.window = surface();
globalThis.document = { ...surface(), pointerLockElement: null };

test('rebound physical keys activate canonical gameplay actions and release cleanly', () => {
  const input = new Input(surface());
  input.setBindings({ KeyW: 'KeyI' });
  input._down({ code: 'KeyI' });
  assert.equal(input.down('KeyW'), true);
  assert.equal(input.hit('KeyW'), true);
  input._up({ code: 'KeyI' });
  assert.equal(input.down('KeyW'), false);
  input.endFrame();
  input._down({ code: 'KeyW' });
  assert.equal(input.down('KeyW'), false);
  assert.equal(input.hit('KeyW'), false);
});
test('changing bindings and blurring clears pressed and held state', () => {
  const input = new Input(surface());
  input._down({ code: 'KeyW' });
  input.setBindings({ KeyW: 'KeyI' });
  assert.equal(input.hit('KeyW'), false);
  input._down({ code: 'KeyI' });
  input._blur();
  assert.equal(input.down('KeyW'), false);
  assert.equal(input.hit('KeyW'), false);
});
