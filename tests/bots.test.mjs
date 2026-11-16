import test from 'node:test';
import assert from 'node:assert/strict';
import { Bots } from '../src/game/Bots.js';
import { advanceBotBuild, BOT_BUILD_PROFILES } from '../src/game/botBuilding.js';
import { Inventory } from '../src/game/Inventory.js';

function fixture(difficulty = 'hard', mats = 100) {
  const placed = [];
  const plans = [];
  const brain = {
    actor: { alive: true, grounded: true, pos: { x: 1, y: 0, z: 1 }, inventory: new Inventory({ mats: { wood: mats } }) },
    targetVisible: true, buildCooldown: 0, buildSequence: null, builds: 0,
  };
  const structures = {
    plan(kind, pos, heading, pitch) {
      const p = { kind, pos: { ...pos }, heading, pitch, valid: true };
      plans.push(p);
      return p;
    },
    place(plan) { placed.push(plan); return plan; },
  };
  const advance = (time) => advanceBotBuild(brain, structures, difficulty, time, () => 0, 0, -1, 35, 1);
  return { brain, structures, placed, plans, advance };
}

test('hard bots place connected box/ramp/roof sequence over time, not all at once', () => {
  const f = fixture();
  f.advance(0);
  assert.equal(f.placed.length, 1);
  f.advance(0.01);
  assert.equal(f.placed.length, 1, 'respects inter-piece placement cooldown');
  for (let i = 1; i < 6; i++) f.advance(i);
  assert.deepEqual(f.placed.map(p => p.kind), ['wall', 'ramp', 'wall', 'wall', 'wall', 'cone']);
  assert.equal(new Set(f.placed.filter(p => p.kind === 'wall').map(p => p.heading)).size, 4);
  assert.equal(f.brain.actor.inventory.mats.wood, 40);
  assert.equal(f.brain.builds, 6);
  assert.equal(f.brain.buildSequence, null);
  assert.ok(f.brain.buildCooldown > 5);
  assert.ok(f.plans.every(p => p.pos.x === 2 && p.pos.z === 2));
  assert.equal(f.placed[1].pitch, -1.2, 'ramp inside its defensive cell');
  assert.equal(f.placed.at(-1).pitch, 1, 'roof over its defensive cell');
});

test('difficulty progressively increases structure size and speed', () => {
  for (const [difficulty, count] of [['easy', 1], ['normal', 3], ['hard', 6]]) {
    const f = fixture(difficulty);
    for (let i = 0; i < count; i++) f.advance(i);
    assert.equal(f.placed.length, count);
    assert.equal(f.brain.actor.inventory.mats.wood, 100 - count * 10);
  }
  assert.ok(BOT_BUILD_PROFILES.hard.interval < BOT_BUILD_PROFILES.normal.interval);
  assert.ok(BOT_BUILD_PROFILES.normal.interval < BOT_BUILD_PROFILES.easy.interval);
});

test('invalid slots and failed placements never spend materials', () => {
  const f = fixture('normal');
  f.structures.plan = () => ({ valid: false });
  f.advance(0);
  assert.equal(f.brain.actor.inventory.mats.wood, 100);
  f.structures.plan = () => ({ valid: true });
  f.structures.place = () => null;
  f.advance(1);
  assert.equal(f.brain.actor.inventory.mats.wood, 100);
  assert.equal(f.brain.builds, 0);
});

test('bots stop at available materials and cannot build while airborne or blind', () => {
  const f = fixture('hard', 10);
  f.advance(0);
  f.advance(1);
  assert.equal(f.placed.length, 1);
  assert.equal(f.brain.buildSequence, null);
  assert.equal(f.brain.actor.inventory.mats.wood, 0);
  for (const condition of ['grounded', 'alive']) {
    const next = fixture(); next.brain.actor[condition] = false; next.advance(0);
    assert.equal(next.placed.length, 0);
  }
  const blind = fixture(); blind.brain.targetVisible = false; blind.advance(0);
  assert.equal(blind.placed.length, 0);
});

test('sequence cancels if actor leaves its anchored cell or loses target', () => {
  const f = fixture(); f.advance(0); f.brain.actor.pos.x = 20; f.advance(1);
  assert.equal(f.placed.length, 1); assert.equal(f.brain.buildSequence, null);
  const g = fixture(); g.advance(0); g.brain.targetVisible = false; g.advance(1);
  assert.equal(g.brain.buildSequence, null);
});

test('build probability and cooldown apply to repeat sequences', () => {
  const f = fixture('easy');
  advanceBotBuild(f.brain, f.structures, 'easy', 0, () => 0.9, 0, -1, 35, 0.15);
  assert.equal(f.placed.length, 0);
  assert.ok(f.brain.buildCooldown > 0);
  f.advance(0.1); assert.equal(f.placed.length, 0);
  f.advance(20); assert.equal(f.placed.length, 1);
});

test('chooses a funded material per piece and skips targets too close', () => {
  const f = fixture('hard', 10);
  f.brain.actor.inventory.mats.brick = 20;
  f.advance(0); f.advance(1); f.advance(2);
  assert.equal(f.placed.length, 3);
  assert.equal(f.brain.actor.inventory.mats.brick, 0);
  assert.equal(f.brain.actor.inventory.mats.wood, 0);
  const close = fixture();
  advanceBotBuild(close.brain, close.structures, 'hard', 0, () => 0, 0, -1, 2, 1);
  assert.equal(close.placed.length, 0);
});

test('Bots delegates building to the difficulty profile and initializes 99 independent brains', () => {
  const world = {
    bounds: { minX: -1000, minZ: -1000, maxX: 1000, maxZ: 1000 }, landmarks: {},
    randomOpenPoint: () => ({ x: 1, z: 1 }),
  };
  const f = fixture('hard');
  const bots = new Bots({ world, structures: f.structures });
  bots.spawn(99, () => 0.25, { difficulty: 'hard', loadout: { mats: { wood: 100 } } });
  assert.equal(bots.list.length, 99);
  assert.equal(new Set(bots.list.map(a => a.id)).size, 99);
  const b = bots.brains[0]; b.actor.grounded = true; b.actor.pos.set(1, 0, 1); b.targetVisible = true;
  bots.rng = () => 0; bots._maybeBuild(b, 0, -1, 35);
  assert.equal(f.placed.length, 1);
  assert.ok(b.buildSequence);
  assert.equal(bots.brains[1].buildSequence, null);
});

test('hard sequence uses distinct real Structure slots and stops at occupied slots', async () => {
  const { Structures } = await import('../src/game/Structures.js');
  const structures = new Structures({ scene: null, world: null });
  const f = fixture('hard'); f.structures.plan = structures.plan.bind(structures);
  f.structures.place = structures.place.bind(structures);
  try {
    for (let i = 0; i < 6; i++) f.advance(i);
    assert.equal(structures.count, 6);
    assert.equal(structures.slots.size, 6);
    const walls = structures.pieces.filter(p => p.kind === 'wall');
    assert.equal(walls.length, 4);
    assert.deepEqual(walls.map(p => [p.x, p.z]).sort(), [[0, 2], [2, 0], [2, 4], [4, 2]].sort());
    for (let i = 20; i < 26; i++) f.advance(i);
    assert.equal(structures.count, 6, 'occupied slots are not duplicated');
    assert.equal(f.brain.actor.inventory.mats.wood, 40, 'blocked pieces spend nothing');
  } finally { structures.dispose(); }
});
