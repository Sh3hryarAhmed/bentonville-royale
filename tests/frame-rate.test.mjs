import test from 'node:test';
import assert from 'node:assert/strict';
import { FrameRate } from '../src/core/frameRate.js';
test('FPS uses real elapsed time even when simulation clamps to 50ms',()=>{
 const fps=new FrameRate();let sample;
 for(let i=0;i<5;i++)sample=fps.update(.1);
 assert.equal(sample,10);
});
test('FPS ignores invalid elapsed samples and resets each measurement window',()=>{
 const fps=new FrameRate();assert.equal(fps.update(Infinity),null);assert.equal(fps.update(0),null);assert.equal(fps.update(-1),null);
 assert.equal(fps.update(.25),null);assert.equal(fps.update(.25),4);
 assert.equal(fps.update(.5),2);
});
