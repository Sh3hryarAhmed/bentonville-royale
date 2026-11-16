// Bounded defensive patterns. All placements go through Structures.plan so the
// regular occupancy, map bounds and structure cap apply to bots as to players.
import { BUILD, MATERIALS } from '../core/config.js';

const FRONT = Object.freeze({ kind: 'wall', turn: 0, pitch: 0 });
const RAMP = Object.freeze({ kind: 'ramp', turn: 0, pitch: -1.2 });
const RIGHT = Object.freeze({ kind: 'wall', turn: 1, pitch: 0 });
const LEFT = Object.freeze({ kind: 'wall', turn: -1, pitch: 0 });
const BACK = Object.freeze({ kind: 'wall', turn: 2, pitch: 0 });
const ROOF = Object.freeze({ kind: 'cone', turn: 0, pitch: 1 });
export const BOT_BUILD_PROFILES = Object.freeze({
  easy: Object.freeze({ interval: 0.65, cooldown: 9, steps: Object.freeze([FRONT]) }),
  normal: Object.freeze({ interval: 0.35, cooldown: 6, steps: Object.freeze([FRONT, RAMP, RIGHT]) }),
  hard: Object.freeze({ interval: 0.18, cooldown: 3, steps: Object.freeze([FRONT, RAMP, RIGHT, LEFT, BACK, ROOF]) }),
});

function fundedMaterial(inventory) {
  let selected = null;
  let most = BUILD.cost - 1;
  for (const mat of MATERIALS) {
    if (inventory.mats[mat] > most) {
      selected = mat;
      most = inventory.mats[mat];
    }
  }
  return selected;
}

function finish(brain, profile, time) {
  brain.buildSequence = null;
  brain.buildCooldown = time + profile.cooldown;
}

function begin(brain, time, rng, fx, fz, profile, chance) {
  if (time < brain.buildCooldown) return null;
  // Failed probability rolls also wait: difficulty should not become 100%
  // building probability just because perception runs several times per second.
  brain.buildCooldown = time + profile.cooldown;
  if (rng() >= chance || !fundedMaterial(brain.actor.inventory)) return null;
  const pos = brain.actor.pos;
  return {
    anchor: {
      x: (Math.floor(pos.x / BUILD.cell) + 0.5) * BUILD.cell,
      y: Math.max(0, Math.floor(pos.y / BUILD.level + 0.34)) * BUILD.level,
      z: (Math.floor(pos.z / BUILD.cell) + 0.5) * BUILD.cell,
    },
    heading: Math.round(Math.atan2(fx, -fz) / (Math.PI / 2)) * Math.PI / 2,
    index: 0,
    nextAt: time,
  };
}

/** At most one validated placement per call, with no per-frame pattern allocation. */
export function advanceBotBuild(brain, structures, difficulty, time, rng, fx, fz, distance, chance) {
  const profile = BOT_BUILD_PROFILES[difficulty] || BOT_BUILD_PROFILES.normal;
  const actor = brain.actor;
  if (!structures || !actor.alive || !actor.grounded || !brain.targetVisible || distance < 5) {
    if (brain.buildSequence) finish(brain, profile, time);
    return;
  }
  if (!brain.buildSequence) brain.buildSequence = begin(brain, time, rng, fx, fz, profile, chance);
  const sequence = brain.buildSequence;
  if (!sequence) return;
  if (Math.hypot(actor.pos.x - sequence.anchor.x, actor.pos.z - sequence.anchor.z) > BUILD.cell ||
      Math.abs(actor.pos.y - sequence.anchor.y) > BUILD.level) {
    finish(brain, profile, time);
    return;
  }
  if (time < sequence.nextAt) return;
  const mat = fundedMaterial(actor.inventory);
  if (!mat) return finish(brain, profile, time);
  const step = profile.steps[sequence.index];
  const placement = structures.plan(step.kind, sequence.anchor, sequence.heading + step.turn * Math.PI / 2, step.pitch);
  if (placement && placement.valid && actor.inventory.spendMats(mat, BUILD.cost)) {
    const piece = structures.place(placement, mat, actor);
    if (piece) brain.builds++;
    else actor.inventory.add({ type: 'material', mat, count: BUILD.cost });
  }
  sequence.index++;
  sequence.nextAt = time + profile.interval;
  if (sequence.index >= profile.steps.length) finish(brain, profile, time);
}
