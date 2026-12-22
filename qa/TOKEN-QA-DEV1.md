# v1.2.0-dev.1 — Token QA and acceptance status

**Date:** December 22, 2026 (Pacific time).  
**Package:** `POTA-1.2.0-dev.1-Token-Enhancements.zip` (unchanged).  
**SHA-256:** `acce6bb95aba4cb9829899042bb30efbee543005e8d554b3bb26a11365227679`.  
**Runtime baseline:** development commit `6d766ec9c6d891257c70b946eec8971b50b382d7`; the accepted v1.1.0 release remains unchanged.  
**Verdict:** local regression and simulated acceptance **PASS**. Live Foundry/Forge acceptance **NOT RUN** — do not promote to production.

## Executed checks against the exact candidate ZIP

The archive was independently extracted and its version and checksum verified. Source test files were copied into that extraction solely for testing, and the exact packaged runtime scripts were exercised. All 39 original regression files passed again; both additional QA test files passed (**41 total, zero failures**). All script/tool/test JavaScript syntax checks passed.

| Check | Result | Evidence or limitation |
|---|---|---|
| Exact archive / manifest | PASS | ZIP integrity and SHA-256 verified; version 1.2.0-dev.1. |
| Bundled portrait files | PASS | All 92 WebPs independently decoded: 78 at 256×256 and 14 at 512×512. All 92 are opaque RGB, so native circular crop and ring visibility must be visually verified in Foundry. |
| Archetype ring mapping | PASS (simulation) | 23 catalog archetypes, linked and fallback Actor resolution, creatures, omitted vehicle rings, opt-out and artwork preserved. |
| Movement hook stress | PASS (simulation) | 100,000 simulated calls; only the documented autoRotate property was written; no token document batch or custom movement render loop. Opt-out did not write. Not an actual animation, FPS or latency measurement. |
| Existing scene frames | PASS (simulation) | A 200-token mixed scene yielded 100 eligible token patches in a single embedded-document call. Unauthorized and custom-frame tokens excluded. |
| Confirmation/permissions | PASS (simulation) | Cancel, scene navigation, duplicate clicks, deletion, permission revocation, late selection changes, concurrent custom edits. |
| Idempotence and retry | PASS (simulation) | Reapply unchanged frames without writes; refresh eligible theme changes; preserve manually disabled frames; lock released after simulated update failure. |
| QA macro | PASS (simulation) | Foundry-style asynchronous JavaScript syntax; strict scene/version/GM guard, cancel, simulated native movement, explicit rotation, failure cleanup, original position/facing restore and hook removal. |
| Real browser rehearsal | BLOCKED | Local Chromium wrapper points to a missing browser binary; no actual browser screenshot or visual acceptance result was obtained. |
| Foundry / Forge | NOT RUN | No live Forge session or licensed Foundry runtime was available in this turn. No installation, production change, module-state change or game data action. |

The ring defaults and editable movement field were checked against the public v14 API. The `preMoveToken` hook runs before the movement update concludes and allows `autoRotate` to be modified. The test suite does not establish when a particular drag preview paints or whether other modules override the final behavior. Foundry's core setting also governs native automatic facing. Manual rotation is left to Foundry's Shift+arrow control; it is not implemented as a system-specific key handler.

## Optional visual rehearsal fixture

The [local browser rehearsal](token-visual-rehearsal.html) uses the candidate assets and theme resolver in a CSS illustration. It is **not** Foundry's ring shader or movement engine. On a developer machine with a working browser, restore the bundled portrait assets with the repository's restore tool, serve the repository root over local HTTP and open `qa/token-visual-rehearsal.html`. JavaScript syntax was checked; browser execution was blocked here.

## Optional native QA script

The standalone Script macro [POTA-v1.2.0-dev.1-Token-QA-Macro.js](POTA-v1.2.0-dev.1-Token-QA-Macro.js) is a test aid; it has **not** been run in Foundry. It is not part of the installed candidate runtime.

1. Install only in an isolated/private Foundry v14 QA environment, after backing up the world and retaining/restoring the accepted system for production if the installation is shared. Never reopen production under a development build without approval.
2. Launch an unpaused, disposable square-grid scene named exactly **POTA Token QA**. No walls, regions or active combat. Drop one character, NPC or creature near the center, with rotation unlocked and the native themed ring present. Select that token; enable the POTA Preserve Facing setting.
3. Create a **Script** macro, paste the supplied JavaScript and run it. It refuses other system versions, non-GM users, nonmatching or unsuitable scenes, and missing selections or locked tokens. It asks for confirmation before any test.
4. The macro attempts two native programmatic moves with auto-rotation requested (keyboard and dragging methods); reads the actual movement hook; checks position, rotation, the ring's stored fields and texture preservation; explicitly updates rotation; then restores starting position and facing. It may leave test movement history in the disposable scene. Avoid moving or editing the test token or changing scenes until completion. In case of a failure or interrupted run, manually restore or discard the QA token.
5. Read the console's **POTA Token QA report**. A passing macro is not a substitute for real physical mouse/keyboard and multiplayer testing. In particular verify the image and frame are correctly composited, and confirm sight, lighting, walls, fog and modules in separate QA fixtures.

## Outstanding acceptance in the private Forge world

- Native visual inspection of ordinary opaque portrait and custom transparent subject textures at normal and close map zoom; dark/light maps; existing custom frames and manually disabled rings.
- User-driven drag, drag preview, keyboard, diagonal and deliberate Shift+arrow facing as owner and nonowner; opt-out behavior and intentionally locked artwork.
- Native movement ruler, walls/collision, lighting, fog, hidden/disposition borders; GM/player synchronization, crowded scene, module comparison.
- Compare repeated identical encounter movements against v1.1.0; do not claim a measured improvement without controlled timing and render evidence.
- Restore or retain the approved stable package before reopening production. Only promote after actual live acceptance and owner approval.

## Public Foundry references

- https://foundryvtt.com/api/v14/functions/hookEvents.preMoveToken.html
- https://foundryvtt.com/api/v14/classes/foundry.documents.TokenDocument.html
- https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.TokenMovementOptions.html
- https://foundryvtt.com/article/tokens/
- https://foundryvtt.com/article/dynamic-token-rings/
