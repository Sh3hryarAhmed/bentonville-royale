// BENTONVILLE ROYALE — persisted player settings.

export const SPAWN_POIS = Object.freeze({ square: 'Bentonville Square', bentonville_west: 'Bentonville West', bentonville_high: 'Bentonville High School', home_office: 'Walmart Home Office', crystal_bridges: 'Crystal Bridges', memorial_park: 'Memorial Park' });

export const SETTINGS_KEY = 'bentonville-royale.settings.v1';

export const BINDING_LABELS = Object.freeze({
  KeyW: 'Move forward', KeyS: 'Move backward', KeyA: 'Move left', KeyD: 'Move right',
  ShiftLeft: 'Sprint', Space: 'Jump / deploy glider', ControlLeft: 'Crouch', KeyZ: 'Crouch (alternate)',
  Digit1: 'Hotbar 1', Digit2: 'Hotbar 2', Digit3: 'Hotbar 3', Digit4: 'Hotbar 4', Digit5: 'Hotbar 5',
  KeyF: 'Pickaxe', KeyQ: 'Build wall', KeyC: 'Build floor', KeyV: 'Build ramp', KeyX: 'Build cone',
  KeyG: 'Change material', KeyR: 'Reload', KeyE: 'Interact', KeyB: 'Emote', KeyM: 'Map',
});
export const DEFAULT_BINDINGS = Object.freeze(Object.fromEntries(Object.keys(BINDING_LABELS).map((key) => [key, key])));

export function isBindableKey(code) {
  return typeof code === 'string' && /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|ControlLeft|Tab|Backquote|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Comma|Period|Slash|Backslash)$/.test(code);
}

export function sanitizeBindings(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const chosen = {};
  const used = new Set();
  for (const key of Object.keys(DEFAULT_BINDINGS)) {
    const value = source[key];
    if (isBindableKey(value) && !used.has(value)) {
      chosen[key] = value;
      used.add(value);
    }
  }
  for (const key of Object.keys(DEFAULT_BINDINGS)) {
    if (chosen[key]) continue;
    const value = !used.has(key) ? key : Object.values(DEFAULT_BINDINGS).find((fallback) => !used.has(fallback));
    chosen[key] = value;
    used.add(value);
  }
  return chosen;
}

/** Reassign an action; swap an existing assignment so no action becomes unreachable. */
export function rebindKey(raw, action, code) {
  const current = sanitizeBindings(raw);
  if (!Object.hasOwn(DEFAULT_BINDINGS, action) || !isBindableKey(code)) return current;
  const conflict = Object.keys(current).find((key) => current[key] === code);
  return { ...current, ...(conflict ? { [conflict]: current[action] } : {}), [action]: code };
}

export function keyLabel(code) {
  return code.replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Left', '').replace('Backquote', '`');
}

export const DEFAULT_SETTINGS = Object.freeze({
  sensitivity: 1, // 0.2 .. 3
  quality: 'medium', // 'low' | 'medium' | 'high'
  volume: 0.7, // 0 .. 1
  invertY: false,
  difficulty: 'normal', // 'easy' | 'normal' | 'hard'
  keybindings: DEFAULT_BINDINGS,
  fov: 68,
  spawnPoi: 'square',
  renderScale: 1,
  musicVolume: 0.7,
  showFPS: false,
  autoPickupAmmo: true,
  toggleSprint: false,
  googleTiles: false, // optional Google Photorealistic 3D Tiles view (needs VITE_GOOGLE_MAPS_API_KEY)
});

export const QUALITY_OPTIONS = ['low', 'medium', 'high'];
export const DIFFICULTY_OPTIONS = ['easy', 'normal', 'hard'];

const num = (v, lo, hi, fallback) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};

/** Returns a clean settings object no matter what was passed in. */
export function sanitizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const d = DEFAULT_SETTINGS;
  return {
    sensitivity: num(s.sensitivity, 0.2, 3, d.sensitivity),
    quality: QUALITY_OPTIONS.includes(s.quality) ? s.quality : d.quality,
    volume: num(s.volume, 0, 1, d.volume),
    invertY: typeof s.invertY === 'boolean' ? s.invertY : d.invertY,
    difficulty: DIFFICULTY_OPTIONS.includes(s.difficulty) ? s.difficulty : d.difficulty,
    googleTiles: s.googleTiles === true,
    keybindings: sanitizeBindings(s.keybindings),
    spawnPoi: Object.hasOwn(SPAWN_POIS, s.spawnPoi) ? s.spawnPoi : d.spawnPoi,
    fov: num(s.fov, 50, 110, d.fov),
    renderScale: num(s.renderScale, 0.5, 1.5, d.renderScale),
    musicVolume: num(s.musicVolume, 0, 1, d.musicVolume),
    showFPS: s.showFPS === true,
    autoPickupAmmo: s.autoPickupAmmo !== false,
    toggleSprint: s.toggleSprint === true,
  };
}

export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) return sanitizeSettings(JSON.parse(raw));
  } catch (err) {
    /* private mode / blocked storage / bad JSON: fall through to defaults */
  }
  return sanitizeSettings(null);
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch (err) {
    return false;
  }
}
