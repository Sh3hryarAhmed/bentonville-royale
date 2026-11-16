# Game expansion checklist

Requested 2026-11-16. Build on the existing Vite/Three.js game; keep work local and preserve asset credits.

## Design

Battle royale has 100 total participants (human host/guests plus bots), preserving the existing eight-human WebRTC lobby cap. A dedicated 100-human matchmaking service is not part of the existing architecture. Solo free build has one invulnerable player, unlimited construction materials, and no storm. Opening battle royale exploration is storm-free for 120 seconds; later circles progressively shrink and damage increases. Use Chapter 1 Season 5 weapon stat references with explicit limits on reproduced physics. POIs use geographically faithful public exterior footprints and recognizable procedural features, with invented playable interiors.

## Implementation / to do

- [x] More loot and evenly distributed reachable chests/ammo.
- [x] Enterable ground-floor buildings and tested door/collision geometry.
- [x] Bentonville West / Centerton, Bentonville High, Square, Walmart Home Office, Crystal Bridges, Memorial Park exterior POIs.
- [x] Storm-free opening and progressive shrinking, including HUD/map/network state.
- [x] Classic Season 5 weapon stats and additional archetypes with existing original models.
- [x] Automatic nearby ammo pickup with cap/vertical/wall checks.
- [x] Expanded persisted settings, conflict-safe keyboard rebinding, defaults.
- [x] Solo free-build mode and correct reset back to battle royale.
- [x] 100 participants and unique bot names, performance verification.
- [x] Fivefold harvested material yield.
- [x] Difficulty-scaled bot build sequences with real material/cooldown rules.
- [x] Unit/integration/browser verification, review, documentation, source provenance.

## Ownership and verification

Root: match lifecycle, storm, combat/player integration, configuration, documentation, browser integration. Workers: settings/input/UI, world/loot/enterable geometry, POI data/meshes, bot behavior, weapon-stat module. Each owns its files and writes failing tests before implementation. Use Node's built-in test runner without new runtime dependencies. Verify pure logic, actual subsystem integrations, then the production build and WebGL browser flows. Inspect errors and frame timing at 100 actors; do not present a load result as comprehensive multiplayer certification. No commit, push, deployment, or third-party changes are needed.

## Risks to verify

- Creative invulnerability/resources must reset on switching to battle royale.
- A storm-free opening must hide wall, minimap and warnings on host and guests.
- Geographic expansion must keep loot and drop targets usable at all named POIs.
- Hollow building collisions must match visible door openings and loot reachability.
- Weapon rarity/reload/burst math must affect real player/bot combat, not only metadata.
- Rebinding must affect actual gameplay and serialized network input.


## Verification results (2026-11-16)

- AGENTS.md read; implementation kept local. No commits, push, deployment, credentials, paid services, or public multiplayer rooms created.
- `npm test`: 56 tests passed. Tests cover production subsystem behavior, not only metadata. RED failures were observed for the new storm lifecycle, match policy, materials, creative affordability, ammo pickup/preferences, short-house entry, museum pavilion replacement, and worker-owned feature APIs.
- `npm run build`: passed. Production preview served at `http://127.0.0.1:4173/` for browser verification.
- `npm run test:coverage`: passed as a command; measured Node line coverage 84.70%, branch coverage 80.91%, and function coverage 80.84% across imported/tested modules, meeting the 80% target in that scope. Browser-only Game/UI/rendering modules are outside this Node report, so it is not claimed as whole-repository coverage. New bot-building, roster-policy, weapon-stat, and POI-data modules each have 100% line coverage; POI meshes have 93.85%. Browser checks are separate from this Node coverage number.
- `expansion.mjs`: creative has one invulnerable actor, no bots/storm and unlimited materials; transition to battle creates 99 bots/100 total and clears invulnerability; 240 chests and 160 ammo boxes placed; opening storm inactive then activates; settings surface renders.
- `expansion-details.mjs` against the production build: actual keybinding UI persisted W-to-I, FOV 90 applied, all six POI starts worked, school doorway traversal had zero collision displacement, roof/interior heights stayed correct, 800x600 settings stayed within viewport. Short downtown 100-actor sample measured about 57–59 FPS on Apple M1/Metal; this is not a general performance guarantee.
- `expansion-longrun.mjs`: 120 simulated hard-mode seconds, 539 bot shots, 45 placed pieces, 52 survivors for the sampled run, all actor values finite, no game-loop errors. In-memory seven-guest host snapshot preserved 100 total (92 bots + eight humans) and inactive storm on the client. This does not certify real network connectivity.
- Browser runs had no uncaught page errors and no Game.errors entries. The optional absent personal music probe produced the expected single HEAD 404/console resource error; early dev-server runs also reported dependency-prebundle request aborts. The production run had only that optional music failure.
- `git diff --check` and documentation links/code-fence checks passed. Source/diff inspection covered new public inputs, settings sanitization, peer auto-pickup preference, no new secrets, scope of prototype network trust, and map/weapon provenance.
- `npm audit`: one existing high-severity `sharp@0.33.5` development-tool dependency finding, unchanged. The imagery decoder was not run in this expansion.

## Remaining limitations / follow-up

- [ ] Establish combined browser/Node coverage for the entire repository; current Node-module report is 84.70% and does not measure every browser-only file.
- [ ] Obtain Greptile review after there is authorized committed/PR scope. Current edits are uncommitted and excluded by its CLI; no Greptile review was run or claimed. A local Code Reviewer inspected the restored feature integration. Two medium defects (through-wall manual loot interaction and clamped-time FPS measurement) were reproduced, fixed with regression tests, and rechecked by that reviewer. This supplements, and does not replace, the pending Greptile requirement.
- [ ] Replace approximate supplemental campuses, museum pavilion arrangement and sparse Centerton travel context with verified public footprint/survey detail when sources become available. Existing real Bentonville OSM context is preserved except the outer-ring-only museum monolith, deliberately replaced with playable separate pavilions.
- [ ] A dedicated trusted service is needed for 100 connected humans. The implemented match has 100 total combatants with the existing eight-human friend cap.
- [ ] Fortnite-exact engine physics are not claimed: numeric Season 5 stat references are integrated, but original models, spread/recoil, hitscan sniper and whole-magazine shotgun reload behavior remain this game's implementation.
- [ ] Resolve the pre-existing sharp audit finding with an independently verified compatible upgrade.

Public-reference detail is in `credits/map-data.md`, `public/data/poi-expansion.json`, and the official patch links in `src/game/weaponStats.js`. The AgenticSkills directory was consulted; no package/skill from that directory was installed or vendored.


## Existing systems retained and extended

| Original request | Existing behavior retained | Missing behavior added |
| --- | --- | --- |
| More loot / evenly spread chests | Existing loot/chest system | Increased counts, map/POI distribution and reachable interiors |
| Bentonville / Centerton POIs | Existing downtown, campus, museum and park context | Schools, western bounds, selectable starts and procedural exterior detail |
| No initial storm, then shrink | Existing progressive circle phases | Genuine inactive opening, hidden wall/map overlay and larger-map pacing |
| Enter buildings / OG guns | Existing world and weapon interfaces | Open doorway shells, floors, eight Season 5 archetypes and integrated rarity stats |
| Auto ammo | Existing inventory caps | Reachable automatic ammo pickup, overflow conservation and guest preference |
| More settings / keybindings | Existing graphics/audio/difficulty controls | FOV, resolution scale, music volume, FPS, toggle sprint, pickup setting and saved conflict-safe bindings |
| Free build | Existing construction system | One-player sandbox with no storm/damage and unlimited materials |
| 100 total | Existing eight-human friend lobby | Bots fill a 100-combatant roster |
| 5x materials | Existing harvesting | Fivefold yield without changing durability damage |
| Smarter building by difficulty | Existing basic bot building | Coherent multi-piece sequences and difficulty-scaled placement cadence |

Scope remains local source changes. No working system was added a second time; the existing subsystems provide the shared implementation for both original and expanded behavior. Supplemental geometry and engine-physics approximation limits above remain explicit.
