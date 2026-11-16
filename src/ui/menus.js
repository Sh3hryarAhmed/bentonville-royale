// BENTONVILLE ROYALE — menu screens: title, settings, loading, pause, result,
// plus the drop-phase banner. DOM only; styles in menus.css (tokens from hud.css).
//
//   const menus = createMenus(root, {
//     settings,                       // current settings object (src/ui/settings.js shape)
//     onPlay(), onSettings(settings), onResume(), onLeave(), onPlayAgain(),
//     googleTilesAvailable,          // false -> "Real-world 3D view" toggle shown disabled with a hint
//   });
//   menus.setSettings(settings)       // update the shown settings without firing onSettings
//   menus.showTitle() / showSettings(from) / showLoading(pct, label) / showPause()
//   menus.showResult({ victory, placement, kills, total, time, killer })
//   menus.showDropBanner(on, secondsLeft, zoneLabel)
//   menus.hideAll()

import './hud.css';
import './menus.css';
import { icon } from './icons.js';
import { QUALITY_OPTIONS, DIFFICULTY_OPTIONS, DEFAULT_SETTINGS, SPAWN_POIS, BINDING_LABELS, isBindableKey, keyLabel, rebindKey, sanitizeSettings } from './settings.js';

const TIPS = [
  'Swing your pickaxe at trees, rocks and parked cars to gather building materials.',
  'Choose wall, floor, ramp or cone. Rebind build controls in Settings.',
  'Shield Tonics stack on top of your health. Drink them before a fight.',
  'The storm hurts more every phase. Watch the timer in the top left.',
  'Chests glow and hum. Listen for them inside buildings.',
  'Hold right mouse to aim down sights for tighter shots.',
  'Headshots deal bonus damage with every weapon.',
];

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

function hillsSVG() {
  return `<svg class="mn-hills" viewBox="0 0 1600 420" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 250 C 180 170 320 210 470 160 C 640 105 760 200 930 150 C 1100 100 1260 170 1400 130 C 1490 105 1560 120 1600 112 L1600 420 L0 420Z" fill="#5d4fb8" opacity=".55"/>
  <path d="M0 300 C 160 250 300 290 450 250 C 620 205 760 280 940 240 C 1120 200 1250 260 1420 225 C 1500 210 1560 220 1600 214 L1600 420 L0 420Z" fill="#3c2f8f" opacity=".8"/>
  <path d="M0 350 C 200 320 360 352 560 330 C 760 308 900 350 1100 328 C 1300 306 1450 340 1600 322 L1600 420 L0 420Z" fill="#221a5c"/>
</svg>`;
}

export function createMenus(root, opts = {}) {
  let settings = sanitizeSettings(opts.settings);
  const wrap = el('div', 'br-menus');
  root.appendChild(wrap);

  const bg = el('div', 'mn-bg', `<div class="mn-sun"></div>${hillsSVG()}`);
  wrap.appendChild(bg);

  // ---------------------------------------------------------------- title
  const title = el(
    'section',
    'mn-screen mn-title',
    `<div class="mn-logo">
       <div class="mn-logo-top br-ol">BENTONVILLE</div>
       <div class="mn-logo-main br-ol-xl">ROYALE</div>
       <div class="mn-logo-tag">100 combatants &middot; build to survive</div>
     </div>
     <div class="mn-stack">
       <label class="mn-start-poi"><span>Starting POI</span><select class="mn-field" data-ref="startingPoi">${Object.entries(SPAWN_POIS).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
       <button class="mn-btn mn-btn-hero" data-act="play">${icon('play')}<span>PLAY</span></button>
       <button class="mn-btn" data-act="creative"><span>FREE BUILD</span></button>
       <button class="mn-btn" data-act="friends">${icon('people')}<span>WITH FRIENDS</span></button>
       <button class="mn-btn" data-act="settings">${icon('gear')}<span>SETTINGS</span></button>
     </div>
     <div class="mn-controls">
       <span><kbd class="br-key" data-hint="movement">WASD</kbd>move</span><span><kbd class="br-key" data-hint="Space">SPACE</kbd>jump</span>
       <span><kbd class="br-key">LMB</kbd>fire</span><span><kbd class="br-key">RMB</kbd>aim</span>
       <span><kbd class="br-key" data-hint="KeyE">E</kbd>loot</span><span><kbd class="br-key" data-hint="building">Q C V X</kbd>build</span>
       <span><kbd class="br-key" data-hint="KeyF">F</kbd>pickaxe</span><span><kbd class="br-key" data-hint="KeyM">M</kbd>map</span>
     </div>
     <div class="mn-foot">Map data &copy; OpenStreetMap contributors &middot; An original fan-made game, not affiliated with any other battle royale</div>`
  );
  wrap.appendChild(title);

  // ---------------------------------------------------------------- settings
  const seg = (name, options) =>
    `<div class="mn-seg" data-name="${name}">${options.map((o) => `<button data-val="${o}">${o.toUpperCase()}</button>`).join('')}</div>`;
  const settingsEl = el(
    'section',
    'mn-screen mn-settings',
    `<div class="mn-card">
       <h2 class="mn-h br-ol">SETTINGS</h2>
       <label class="mn-row"><span>Mouse sensitivity</span><input type="range" min="0.2" max="3" step="0.05" data-name="sensitivity"><output data-out="sensitivity"></output></label>
       <h3>GAMEPLAY &amp; DISPLAY</h3>
       <label class="mn-row"><span>Drop / free-build location</span><select class="mn-field" data-name="spawnPoi">${Object.entries(SPAWN_POIS).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
       <label class="mn-row"><span>Field of view</span><input type="range" min="50" max="110" step="1" data-name="fov"><output data-out="fov"></output></label>
       <label class="mn-row"><span>Resolution scale</span><input type="range" min="0.5" max="1.5" step="0.05" data-name="renderScale"><output data-out="renderScale"></output></label>
       <label class="mn-row"><span>Master volume</span><input type="range" min="0" max="1" step="0.05" data-name="volume"><output data-out="volume"></output></label>
       <label class="mn-row"><span>Music volume</span><input type="range" min="0" max="1" step="0.05" data-name="musicVolume"><output data-out="musicVolume"></output></label>
       <div class="mn-row"><span>Graphics quality</span>${seg('quality', QUALITY_OPTIONS)}</div>
       <div class="mn-row"><span>Bot difficulty</span>${seg('difficulty', DIFFICULTY_OPTIONS)}</div>
       <label class="mn-row"><span>Invert mouse Y</span><input type="checkbox" class="mn-toggle" data-name="invertY"></label>
       <label class="mn-row"><span>Auto-pickup ammo</span><input type="checkbox" class="mn-toggle" data-name="autoPickupAmmo"></label>
       <label class="mn-row"><span>Toggle sprint</span><input type="checkbox" class="mn-toggle" data-name="toggleSprint"></label>
       <label class="mn-row"><span>Show FPS</span><input type="checkbox" class="mn-toggle" data-name="showFPS"></label>
       <label class="mn-row mn-row-gtiles"><span>Real-world 3D view (Google)<small class="mn-hint" data-ref="gtilesHint"></small></span><input type="checkbox" class="mn-toggle" data-name="googleTiles"></label>
       <h3>KEYBOARD</h3>
       <p class="mn-hint">Select an action, then press a key. Conflicts swap assignments. Escape cancels; pause stays on Escape. Mouse buttons are fixed.</p>
       <p class="mn-bind-status" data-ref="bindStatus" role="status" aria-live="polite"></p>
       <div class="mn-bindings">${Object.entries(BINDING_LABELS).map(([action, label]) => `<div class="mn-binding"><span>${label}</span><button class="mn-bind" data-bind="${action}" aria-label="Rebind ${label}"></button></div>`).join('')}</div>
       <button class="mn-btn mn-btn-small" data-act="reset-settings"><span>RESTORE DEFAULTS</span></button>
       <button class="mn-btn mn-btn-small" data-act="back">${icon('back')}<span>BACK</span></button>
     </div>`
  );
  wrap.appendChild(settingsEl);

  const NAME_KEY = 'bentonville-royale.playerName';
  const friends = el(
    'section',
    'mn-screen mn-friends',
    `<div class="mn-card">
       <h2 class="mn-h br-ol">WITH FRIENDS</h2>
       <p class="mn-note">Up to 8 friends. Bots fill the 100-combatant match.</p>
       <label class="mn-row"><span>Your name</span><input class="mn-field" data-ref="name" maxlength="16" autocomplete="nickname"></label>
       <button class="mn-btn mn-btn-hero" data-act="host">${icon('people')}<span>HOST A MATCH</span></button>
       <label class="mn-row"><span>Room code</span><input class="mn-field mn-code-input" data-ref="code" maxlength="8" autocapitalize="characters" spellcheck="false" placeholder="BR4K2M"></label>
       <button class="mn-btn" data-act="join"><span>JOIN</span></button>
       <p class="mn-note" data-ref="note"></p>
       <button class="mn-btn mn-btn-small" data-act="back">${icon('back')}<span>BACK</span></button>
     </div>`
  );
  wrap.appendChild(friends);
  const F = {};
  friends.querySelectorAll('[data-ref]').forEach((e) => (F[e.dataset.ref] = e));

  const lobby = el(
    'section',
    'mn-screen mn-lobby',
    `<div class="mn-card">
       <h2 class="mn-h br-ol">LOBBY</h2>
       <div class="mn-room br-ol" data-ref="code">------</div>
       <p class="mn-note" data-ref="status"></p>
       <ul class="mn-roster" data-ref="roster"></ul>
       <p class="mn-note mn-error" data-ref="error"></p>
       <button class="mn-btn mn-btn-hero" data-act="lobby-start">${icon('play')}<span>START MATCH</span></button>
       <button class="mn-btn mn-btn-small" data-act="copy"><span>COPY CODE</span></button>
       <button class="mn-btn mn-btn-small" data-act="lobby-back">${icon('back')}<span>BACK</span></button>
     </div>`
  );
  wrap.appendChild(lobby);
  const B = {};
  lobby.querySelectorAll('[data-ref]').forEach((e) => (B[e.dataset.ref] = e));

  // ---------------------------------------------------------------- loading
  const loading = el(
    'section',
    'mn-screen mn-loading',
    `<div class="mn-logo mn-logo-small"><div class="mn-logo-top br-ol">BENTONVILLE</div><div class="mn-logo-main br-ol-xl">ROYALE</div></div>
     <div class="mn-load">
       <div class="mn-load-label" data-ref="label">Loading</div>
       <div class="mn-load-bar"><i data-ref="fill"></i></div>
       <div class="mn-load-pct br-ol" data-ref="pct">0%</div>
     </div>
     <div class="mn-tip"><b>TIP</b><span data-ref="tip"></span></div>`
  );
  wrap.appendChild(loading);
  const L = {};
  loading.querySelectorAll('[data-ref]').forEach((e) => (L[e.dataset.ref] = e));

  // ---------------------------------------------------------------- pause
  const pause = el(
    'section',
    'mn-screen mn-pause',
    `<div class="mn-card mn-card-narrow">
       <h2 class="mn-h br-ol">PAUSED</h2>
       <button class="mn-btn mn-btn-hero" data-act="resume">${icon('play')}<span>RESUME</span></button>
       <button class="mn-btn" data-act="settings">${icon('gear')}<span>SETTINGS</span></button>
       <button class="mn-btn mn-btn-danger" data-act="leave">${icon('home')}<span>LEAVE MATCH</span></button>
     </div>`
  );
  wrap.appendChild(pause);

  // ---------------------------------------------------------------- result
  const result = el(
    'section',
    'mn-screen mn-result',
    `<div class="mn-result-inner">
       <div class="mn-result-place br-ol-xl" data-ref="place">#1</div>
       <div class="mn-result-title br-ol-xl" data-ref="title"></div>
       <div class="mn-result-sub" data-ref="sub"></div>
       <div class="mn-stats">
         <div class="mn-stat">${icon('crown')}<b class="br-ol" data-ref="placement"></b><span>PLACED</span></div>
         <div class="mn-stat">${icon('skull')}<b class="br-ol" data-ref="kills"></b><span>ELIMS</span></div>
         <div class="mn-stat">${icon('clock')}<b class="br-ol" data-ref="time"></b><span>SURVIVED</span></div>
       </div>
       <div class="mn-stack mn-stack-row">
         <button class="mn-btn mn-btn-hero" data-act="again">${icon('replay')}<span>PLAY AGAIN</span></button>
         <button class="mn-btn" data-act="menu">${icon('home')}<span>MAIN MENU</span></button>
       </div>
     </div>`
  );
  wrap.appendChild(result);
  const R = {};
  result.querySelectorAll('[data-ref]').forEach((e) => (R[e.dataset.ref] = e));

  // ---------------------------------------------------------------- drop banner
  const banner = el(
    'div',
    'mn-drop',
    `<div class="mn-drop-time br-ol-xl" data-ref="t">15</div>
     <div class="mn-drop-text"><b class="br-ol">CHOOSE YOUR DROP</b><span data-ref="zone"></span>
     <span>Click the map to move your marker &middot; <kbd class="br-key" data-hint="Space">SPACE</kbd> to jump</span></div>`
  );
  wrap.appendChild(banner);
  const D = {};
  banner.querySelectorAll('[data-ref]').forEach((e) => (D[e.dataset.ref] = e));

  const screens = [title, settingsEl, friends, lobby, loading, pause, result];
  let settingsFrom = 'title';
  let current = null;
  let pendingBinding = null;

  function show(screen, withBg) {
    pendingBinding = null;
    renderSettings();
    for (const s of screens) s.classList.toggle('is-on', s === screen);
    bg.classList.toggle('is-on', !!withBg);
    wrap.classList.toggle('is-active', !!screen);
    current = screen;
  }

  // ---------------------------------------------------------------- settings wiring
  const gtilesAvailable = !!opts.googleTilesAvailable;
  settingsEl.querySelector('.mn-row-gtiles').classList.toggle('is-disabled', !gtilesAvailable);
  settingsEl.querySelector('[data-ref=gtilesHint]').textContent = gtilesAvailable
    ? 'Visual only. Streams photorealistic tiles from Google; collision is unchanged.'
    : 'Needs VITE_GOOGLE_MAPS_API_KEY in .env.local (see .env.example).';
  function renderSettings() {
    title.querySelector('[data-ref=startingPoi]').value = settings.spawnPoi;
    wrap.querySelectorAll('[data-hint]').forEach((hint) => {
      const action = hint.dataset.hint;
      const keys = action === 'movement' ? ['KeyW', 'KeyA', 'KeyS', 'KeyD'] : action === 'building' ? ['KeyQ', 'KeyC', 'KeyV', 'KeyX'] : [action];
      hint.textContent = keys.map((key) => keyLabel(settings.keybindings[key])).join(' ');
    });
    settingsEl.querySelector('[data-name=spawnPoi]').value = settings.spawnPoi;
    settingsEl.querySelectorAll('input[type=range]').forEach((inp) => {
      inp.value = settings[inp.dataset.name];
      const out = settingsEl.querySelector(`[data-out="${inp.dataset.name}"]`);
      const name = inp.dataset.name;
      out.textContent = name === 'fov' ? Math.round(settings[name]) + '°' : name.toLowerCase().includes('volume') ? Math.round(settings[name] * 100) + '%' : settings[name].toFixed(2) + 'x';
    });
    settingsEl.querySelectorAll('.mn-seg').forEach((s) => {
      s.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b.dataset.val === settings[s.dataset.name]));
    });
    settingsEl.querySelectorAll('input[type=checkbox]').forEach((inp) => { inp.checked = settings[inp.dataset.name]; });
    settingsEl.querySelectorAll('[data-bind]').forEach((button) => {
      button.textContent = pendingBinding === button.dataset.bind ? 'PRESS A KEY…' : keyLabel(settings.keybindings[button.dataset.bind]);
      button.classList.toggle('is-listening', pendingBinding === button.dataset.bind);
    });
    const gt = settingsEl.querySelector('[data-name=googleTiles]');
    gt.disabled = !gtilesAvailable;
    gt.checked = gtilesAvailable && settings.googleTiles;
  }
  function commit(patch) {
    settings = sanitizeSettings({ ...settings, ...patch });
    renderSettings();
    if (opts.onSettings) opts.onSettings(settings);
  }
  settingsEl.querySelectorAll('input[type=range]').forEach((inp) => {
    inp.addEventListener('input', () => commit({ [inp.dataset.name]: parseFloat(inp.value) }));
  });
  settingsEl.querySelectorAll('.mn-seg button').forEach((b) => {
    b.addEventListener('click', () => commit({ [b.parentElement.dataset.name]: b.dataset.val }));
  });
  settingsEl.querySelectorAll('input[type=checkbox]').forEach((inp) => {
    inp.addEventListener('change', () => commit({ [inp.dataset.name]: inp.checked }));
  });
  settingsEl.querySelector('[data-name=spawnPoi]').addEventListener('change', (event) => commit({ spawnPoi: event.target.value }));
  title.querySelector('[data-ref=startingPoi]').addEventListener('change', (event) => commit({ spawnPoi: event.target.value }));
  const bindingStatus = settingsEl.querySelector('[data-ref=bindStatus]');
  settingsEl.querySelectorAll('[data-bind]').forEach((button) => {
    button.addEventListener('click', () => {
      pendingBinding = button.dataset.bind;
      bindingStatus.textContent = 'Press a key for ' + BINDING_LABELS[pendingBinding] + '. Escape cancels.';
      renderSettings();
    });
  });
  window.addEventListener('keydown', (event) => {
    if (!pendingBinding || current !== settingsEl) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    if (event.code === 'Escape') {
      pendingBinding = null;
      bindingStatus.textContent = 'Binding cancelled.';
      renderSettings();
      return;
    }
    if (!isBindableKey(event.code) || event.altKey || event.metaKey || (event.ctrlKey && event.code !== 'ControlLeft')) {
      bindingStatus.textContent = 'Use a letter, number, arrow, punctuation, Space, Tab, left Shift or left Control.';
      return;
    }
    const action = pendingBinding;
    pendingBinding = null;
    commit({ keybindings: rebindKey(settings.keybindings, action, event.code) });
    bindingStatus.textContent = BINDING_LABELS[action] + ' bound to ' + keyLabel(event.code) + '.';
  }, true);

  // ---------------------------------------------------------------- buttons
  const click = (fn) => () => {
    if (opts.onClick) opts.onClick();
    fn();
  };
  wrap.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('mouseenter', () => opts.onHover && opts.onHover());
    const act = b.dataset.act;
    b.addEventListener(
      'click',
      click(() => {
        if (act === 'play') opts.onPlay && opts.onPlay({ poi: settings.spawnPoi });
        else if (act === 'creative') opts.onPlayCreative && opts.onPlayCreative({ poi: settings.spawnPoi });
        else if (act === 'reset-settings') {
          pendingBinding = null;
          commit(DEFAULT_SETTINGS);
          bindingStatus.textContent = 'All settings and keyboard bindings restored.';
        }
        else if (act === 'friends') api.showFriends();
        else if (act === 'host') opts.onHost && opts.onHost(F.name.value);
        else if (act === 'join') opts.onJoin && opts.onJoin(F.code.value, F.name.value);
        else if (act === 'lobby-start') opts.onLobbyStart && opts.onLobbyStart();
        else if (act === 'copy') {
          const code = B.code.textContent || '';
          if (navigator.clipboard && code && code !== '------') navigator.clipboard.writeText(code).catch(() => {});
        } else if (act === 'lobby-back') {
          if (opts.onLobbyLeave) opts.onLobbyLeave();
          api.showTitle();
        } else if (act === 'settings') api.showSettings(current === pause ? 'pause' : current === friends || current === lobby ? 'title' : 'title');
        else if (act === 'back') settingsFrom === 'pause' ? api.showPause() : api.showTitle();
        else if (act === 'resume') opts.onResume && opts.onResume();
        else if (act === 'leave') opts.onLeave && opts.onLeave();
        else if (act === 'again') opts.onPlayAgain && opts.onPlayAgain();
        else if (act === 'menu') opts.onLeave && opts.onLeave();
      })
    );
  });

  const fmt = (s) => {
    const t = Math.max(0, Math.floor(s || 0));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  };

  const api = {
    el: wrap,
    get current() {
      return current === title ? 'title' : current === settingsEl ? 'settings' : current === friends ? 'friends' : current === lobby ? 'lobby' : current === loading ? 'loading' : current === pause ? 'pause' : current === result ? 'result' : null;
    },
    showTitle() {
      api.showDropBanner(false);
      show(title, true);
    },
    showFriends() {
      F.name.value = localStorage.getItem(NAME_KEY) || '';
      F.note.textContent = 'The host runs the match. Everyone else follows.';
      show(friends, true);
    },
    showLobby(info = {}) {
      const code = info.code || '------';
      B.code.textContent = code;
      B.status.textContent = info.status || '';
      B.error.textContent = info.error || '';
      B.roster.replaceChildren();
      for (const p of info.players || []) {
        const li = document.createElement('li');
        li.textContent = p.host ? p.name + ' · host' : p.name;
        B.roster.appendChild(li);
      }
      lobby.querySelector('[data-act="lobby-start"]').hidden = info.role !== 'host';
      lobby.querySelector('[data-act="copy"]').hidden = info.role !== 'host';
      show(lobby, true);
    },
    lobbyError(text) {
      B.error.textContent = text || '';
      if (current !== lobby && current !== friends) show(friends, true);
    },
    showSettings(from = 'title') {
      settingsFrom = from;
      renderSettings();
      show(settingsEl, from !== 'pause');
    },
    showLoading(pct = 0, label) {
      if (current !== loading) {
        L.tip.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
        show(loading, true);
      }
      api.setLoading(pct, label);
    },
    setLoading(pct, label) {
      const p = Math.max(0, Math.min(1, pct || 0));
      L.fill.style.transform = `scaleX(${p})`;
      L.pct.textContent = Math.round(p * 100) + '%';
      if (label) L.label.textContent = label;
    },
    showPause() {
      api.showDropBanner(false);
      show(pause, false);
    },
    showResult(r) {
      api.showDropBanner(false);
      result.dataset.kind = r.victory ? 'win' : 'loss';
      R.place.textContent = '#' + r.placement;
      R.title.textContent = r.victory ? 'LAST ONE STANDING' : 'ELIMINATED';
      R.sub.textContent = r.victory
        ? `You outlasted ${r.total - 1} rivals in Bentonville.`
        : r.killer
          ? `Taken out by ${r.killer}. ${r.placement - 1} left standing.`
          : `${r.placement - 1} left standing.`;
      R.placement.textContent = `${r.placement}/${r.total}`;
      R.kills.textContent = String(r.kills);
      R.time.textContent = fmt(r.time);
      show(result, false);
    },
    showDropBanner(on, secondsLeft, zone) {
      banner.classList.toggle('is-on', !!on);
      // lets the full map and the hotbar make room for the banner (menus.css)
      document.documentElement.classList.toggle('br-dropping', !!on);
      if (on) {
        D.t.textContent = String(Math.max(0, Math.ceil(secondsLeft)));
        D.zone.textContent = zone ? `Storm forming near ${zone}` : '';
      }
    },
    hideAll() {
      show(null, false);
    },
    getSettings: () => ({ ...settings }),
    setSettings(s) {
      settings = sanitizeSettings(s);
      renderSettings();
    },
  };
  renderSettings();
  return api;
}
