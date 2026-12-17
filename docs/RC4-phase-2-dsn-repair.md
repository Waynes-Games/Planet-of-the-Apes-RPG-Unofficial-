# RC4 Phase 2 — Dice So Nice compatibility repair (Step 57)

Candidate version: `1.0.0-rc.4-dev.4`; intended for Foundry 14.371 and Dice So Nice 6.4.6. This is a source-level development candidate, not a stable release or a live deployment.

## Problem and design

Dice So Nice intercepts messages containing evaluated Roll objects and may postpone rendering until the 3D animation is complete. The previous acceptance report identified a third-party texture-loading failure and a roll that was visible only after reload. The system cannot repair Forge's CDN, a browser GPU/renderer, or Dice So Nice's own assets.

The new integration makes the Foundry chat document authoritative:

1. With Dice So Nice active, post each already-evaluated POTA roll exactly once with the documented `dice-so-nice.skip` creation flag. Retain all existing flags and core message mode. This bypasses the optional animation-dependent chat hiding path.
2. When the module has signaled readiness and its `animateRoll` API is available, call that API with the same evaluated roll and actual persisted chat document. The documented API uses the message's actual author, speaker, whisper recipients and blind setting; no public mode override or second chat message is introduced. Animation completion is deliberately not awaited by rules automation. Results are visible immediately rather than held for the 3D animation; interactive physical throws are not used for POTA system rolls. If the animation throws or rejects, later system rolls on that client use chat only until reload. A never-resolving animation also cannot block chat or combat.
3. Use explicit, texture-free inline appearance on the Wild Die and standard dice, retaining the existing selected palette, distinct-color fallback, and numeric results. Register the Omega preset after the optional module signals readiness; resolve the optional API with Foundry's route helper and preload the preset when supported. If registration or preload fails, retain the distinct-colored numeric d6 and Omega chat label; never change the numerical roll. This does not remove DSN's own built-in texture loading.
4. Apply the bridge to attribute/skill, weapon, PSI, vehicle, market availability, damage and resistance rolls, including the private targeted combat path. Keep the same Foundry message mode across ordinary/targeted Wild Die explosion roll messages and final summary.

No new required modules, no migrations, and no changes to the targeted combat authorization or dice pool/HP/ammunition mathematics. With DSN absent/inactive, normal Foundry messages continue untouched. The documented skip flag is available from DSN 6.1; the modern animation API from 6.4.4. The optional 3D path is intended for 6.4.4 or later and does not attempt a legacy manual broadcast. Use a compatible current DSN version for Foundry v14.

## Settings

In Foundry's system settings, select **Wild Die color** and **Standard dice color** as before; matching selections automatically use a distinct Wild Die. **Dice So Nice: animate my system rolls** defaults to enabled and controls animation requests for this user's own POTA system rolls. Turn it off for immediate chat-only rolls without disabling the module or changing another user's settings. Other packages' rolls are not intercepted by POTA.

## Verification

- All 29 local Node test files pass, including registration/preload failure, module unavailable, contrasting colors, numeric Omega fallback, four message modes, single chat post, no re-evaluation, synchronous and asynchronous animation failures, deliberately stalled animation, opt-out, and GM damage/resistance under active-but-not-ready DSN.
- All script/tool/test modules pass Node syntax checks; package builds and all 92 portrait files are verified by the packaging tool.
- These are mocked automated integration tests, not actual 3D renderer tests. The actual hosted asset-fetch root cause is unconfirmed and this candidate is not installed on The Forge.
- Next live gate: use a separate QA world, verify normal public, GM, blind and self chat/animation visibility (including non-author client); inspect Wild Die contrasting colors and Omega face, and confirm chat remains visible with failed/no animation. Validate natural-six targeted miss-to-hit and ammo/HP behavior. Do not mark the build stable before accepting these checks.

## API references

- [Dice So Nice integration and message flags](https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/integration/)
- [Roll API (animateRoll and skip)](https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/roll/)
- [Colors, themes and inline appearance](https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/customization/)
- [Dice systems and preset preloading](https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/dice-systems/)
- [Foundry v14 route helper](https://foundryvtt.com/api/v14/functions/foundry.utils.getRoute.html)
