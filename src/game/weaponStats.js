// Chapter 1 Season 5 reference loadout, pinned to the July 25, 2018 SMG balance.
// Numeric balance facts are re-expressed here; no Epic models/audio/code are copied.
// Official references inspected 2026-11-16:
// https://www.fortnite.com/patch-notes/v5-10 (SMG damage/rate/falloff)
// https://www.fortnite.com/patch-notes/v4-2 (epic/legendary burst damage)
// https://www.fortnite.com/patch-notes/v6-31 (prior pump damage 80/85)
// https://www.fortnite.com/patch-notes/v5-0 (consistent shotgun pattern)
// Historical cross-checks (community-maintained, not an official specification):
// https://fortnite.fandom.com/wiki/Assault_Rifle
// https://fortnite.fandom.com/wiki/Pump_Shotgun
// https://fortnite.fandom.com/wiki/Tactical_Shotgun/OG_(Low_Tier)
// IMPORTANT: this is a numeric reference reconstruction, not Fortnite's engine.
// Legacy spread, recoil, projectile gravity, equip delays and shotgun shell-by-shell
// reload are not reproduced. Non-SMG falloff uses this game's explicit approximation.

const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
const rifleFalloff = [[0, 1], [50, 1], [75, 0.8], [100, 0.65]];
const shotgunFalloff = [[0, 1], [8, 1], [20, 0.7], [40, 0.2]];
const sidearmFalloff = [[0, 1], [28, 1], [50, 0.75], [100, 0.65]];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function freezeData(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freezeData);
    Object.freeze(value);
  }
  return value;
}

function weapon(id, name, rarities, damage, reload, mechanics) {
  const byRarity = Object.fromEntries(rarities.map((rarity, i) => [rarity, {
    damage: damage[i] / (mechanics.pellets || 1), reload: reload[i],
  }]));
  return {
    id, name, ...mechanics, ...byRarity[rarities[0]],
    rarities, byRarity,
    falloffStart: mechanics.falloff[1][0],
    falloffEnd: mechanics.falloff.at(-1)[0],
    minFalloff: mechanics.falloff.at(-1)[1],
  };
}

const rifle = {
  icon: 'rifle', model: 'rifle', sound: 'shot_rifle', ammo: 'medium',
  headMult: 2, rate: 5.5, auto: true, mag: 30, pellets: 1,
  spread: 0.006, bloom: 0.0045, maxBloom: 0.03, range: 400,
  falloff: rifleFalloff, zoom: 0.72, twoHanded: true, botRange: 90, tracer: 0xfff0b0,
};
const shotgun = {
  icon: 'shotgun', model: 'shotgun', sound: 'shot_shotgun', ammo: 'shells',
  headMult: 2, rate: 0.7, auto: false, mag: 5, pellets: 10,
  spread: 0.05, bloom: 0, maxBloom: 0, range: 70,
  falloff: shotgunFalloff, zoom: 0.86, twoHanded: true, botRange: 14, tracer: 0xffd890,
};
const pistol = {
  icon: 'pistol', model: 'pistol', sound: 'shot_pistol', ammo: 'light',
  headMult: 2, rate: 6.75, auto: false, mag: 16, pellets: 1,
  spread: 0.008, bloom: 0.006, maxBloom: 0.035, range: 250,
  falloff: sidearmFalloff, zoom: 0.8, twoHanded: false, botRange: 40, tracer: 0xfff0b0,
};

export const OG_REFERENCE = 'Chapter 1 Season 5 — July 25, 2018 balance';
export const OG_WEAPONS = freezeData({
  rifle: weapon('rifle', 'Assault Rifle', RARITIES,
    [30, 31, 33, 35, 36], [2.3, 2.2, 2.2, 2.1, 2.1], rifle),
  smg: weapon('smg', 'Submachine Gun', RARITIES.slice(0, 3),
    [17, 18, 19], [2.42, 2.31, 2.2], {
      ...rifle, icon: 'smg', model: 'smg', sound: 'shot_smg', ammo: 'light',
      rate: 12, mag: 30, spread: 0.012, bloom: 0.004, maxBloom: 0.04,
      range: 200, falloff: [[0, 1], [20, 1], [30, 0.7], [40, 0.4]],
      zoom: 0.8, botRange: 35,
    }),
  shotgun: weapon('shotgun', 'Pump Shotgun', ['uncommon', 'rare'],
    [80, 85], [4.8, 4.6], shotgun),
  tacticalShotgun: weapon('tacticalShotgun', 'Tactical Shotgun', RARITIES.slice(0, 3),
    [67, 70, 74], [6.3, 6, 5.7], { ...shotgun, rate: 1.5, auto: true, mag: 8, spread: 0.065 }),
  sniper: weapon('sniper', 'Bolt-Action Sniper Rifle', RARITIES.slice(2),
    [105, 110, 116], [3, 2.8, 2.7], {
      ...rifle, icon: 'sniper', model: 'sniper', sound: 'shot_sniper', ammo: 'heavy',
      headMult: 2.5, rate: 0.33, auto: false, mag: 1, spread: 0.0008,
      bloom: 0, maxBloom: 0, hipSpread: 0.03, range: 700,
      falloff: [[0, 1], [700, 1]], zoom: 0.3, botRange: 160, tracer: 0xd8f4ff,
    }),
  pistol: weapon('pistol', 'Pistol', RARITIES.slice(0, 3),
    [23, 24, 25], [1.5, 1.5, 1.4], pistol),
  burstRifle: weapon('burstRifle', 'Burst Assault Rifle', RARITIES,
    [27, 29, 30, 32, 33], [2.9, 2.7, 2.6, 2.5, 2.3], {
      ...rifle, rate: 4.06, auto: false, burstCount: 3, burstInterval: 0.1,
    }),
  revolver: weapon('revolver', 'Revolver', RARITIES.slice(0, 3),
    [54, 57, 60], [2.4, 2.3, 2.2], {
      ...pistol, ammo: 'medium', rate: 0.9, mag: 6, spread: 0.004,
      bloom: 0.01, botRange: 55,
    }),
});

/** Clamp unavailable historical rarities to the nearest real variant. */
export function getWeaponStats(id, rarity = 'common') {
  if (!Object.hasOwn(OG_WEAPONS, id)) return null;
  const base = OG_WEAPONS[id];
  const requested = Math.max(0, RARITIES.indexOf(rarity));
  const selected = base.rarities.reduce((best, candidate) =>
    Math.abs(RARITIES.indexOf(candidate) - requested) < Math.abs(RARITIES.indexOf(best) - requested)
      ? candidate : best, base.rarities[0]);
  return Object.freeze({ ...base, ...base.byRarity[selected], rarity: selected });
}

/** Piecewise-linear interpolation through documented/explicit reference points. */
export function weaponFalloff(stats, distance) {
  if (!stats || !Number.isFinite(distance)) return 0;
  const d = Math.max(0, distance);
  const points = stats.falloff;
  for (let i = 1; i < points.length; i++) {
    const [end, to] = points[i];
    const [start, from] = points[i - 1];
    if (d <= end) return from + (to - from) * clamp((d - start) / (end - start), 0, 1);
  }
  return points.at(-1)[1];
}

/** Damage for a set of equal-distance/equal-headshot pellets; Combat can call per hit. */
export function computeShotDamage(id, rarity, { distance = 0, headshot = false, pelletsHit = 1, damageScale = 1 } = {}) {
  const stats = getWeaponStats(id, rarity);
  if (!stats || ![distance, pelletsHit, damageScale].every(Number.isFinite) || distance > stats.range) return 0;
  const hits = clamp(Math.floor(pelletsHit), 0, stats.pellets);
  return stats.damage * hits * weaponFalloff(stats, distance) * (headshot ? stats.headMult : 1) * Math.max(0, damageScale);
}
