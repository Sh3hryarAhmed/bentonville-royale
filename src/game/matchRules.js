// Pure match policy shared by lifecycle and tests. Human networking remains capped at eight.
export function matchRules(mode = 'battle', humans = 1) {
  const creative = mode === 'creative';
  const count = creative ? 1 : Math.min(8, Math.max(1, Math.floor(Number(humans) || 1)));
  return Object.freeze({ mode: creative ? 'creative' : 'battle', humans: count, bots: creative ? 0 : 100-count, storm: !creative, unlimitedMaterials: creative });
}
export function botNames(count, pool) {
  const names = pool?.length ? pool : ['Ozark'];
  return Array.from({length: count}, (_, i) => i < names.length ? names[i] : `${names[i % names.length]}${Math.floor(i/names.length)+1}`);
}
