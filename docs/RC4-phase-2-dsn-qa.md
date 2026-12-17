# RC4 Phase 2 — Dice So Nice QA gate (Step 59)

Scope: candidate `1.0.0-rc.4-dev.4`, Foundry 14.371, Dice So Nice 6.4.6. This update adds tests and a diagnostic checklist; it does not change runtime code or declare a stable release.

## Deterministic verification

Run `node tests/roll-flow.mjs` from the repository root. This imports the actual actor-sheet module and invokes its roll and targeted-attack actions with deterministic Foundry fixtures. It covers:

- The four core message modes, keeping the initial roll, repeated sixes, and final aggregate result consistent.
- A natural-six miss converted into a hit after two chained dice, with one Hero Point award and no re-evaluation of dice.
- A player-initiated targeted attack requesting GM review even if the core chat mode is public; exactly one ammo deduction and no target injury before approval.
- Declining an explosion or canceling the dialog, a successful natural six, and the numeric-one Omega complication.
- Immediate chat via the Dice So Nice skip flag when the module exists but its renderer has not signaled readiness; distinct inline colors and the numeric Wild Die fallback.

The existing `tests/dsn.mjs` and `tests/targeted-combat-ui.mjs` exercise the animation bridge and confirmed GM damage application separately. All 30 test files pass in the local Node test harness. These are not evidence of actual 3D rendering or two independent Foundry clients.

## Hosted asset-failure diagnostic sequence

1. Back up the existing world and record the installed system/module versions and package locks. Test in a separate, private QA world. Avoid changing shared package installations or opening the production world under the candidate.
2. Confirm Dice So Nice is compatible with the running Foundry build. Version 6.4.6 is listed as verified for 14.371. Enable only Dice So Nice and necessary system dependencies in QA. Restore temporary module/settings changes afterward.
3. After a fresh reload, check whether the module initializes and whether a normal Foundry `/r 3d6` chat roll produces 3D dice. Repeat with the system's roller and compare. If native dice fail too, the issue is not exclusive to the system roller; if only system dice fail, inspect term appearance, preset and readiness separately.
4. In the browser developer tools Network panel, filter failed requests during startup and record the asset type, HTTP status (or browser failure), and origin/redirect category. Inspect console errors. Do not share signed asset URLs, credentials, cookies, or private identifiers. A generic `Failed to fetch` alone does not prove missing files, CORS, caching, or a CDN outage.
5. If necessary, try a fresh browser session with the module's 3D dice visibility enabled and default/basic appearance, preserving the user's existing settings. Do not reset all profiles, disable browser security, or patch the hosting provider's module assets. Escalate persistent native asset failures to the host/module maintainers with the sanitized diagnostics.
6. On a healthy renderer, verify differently colored standard and Wild Dice, Omega on the Wild Die only, and chained sixes with correct totals. Exercise GM-private targeted attack and GM confirmation without touching a real campaign actor. Verify all four message modes on separate GM, initiating player and unrelated player clients. Compare both chat and animation visibility to Foundry/DSN's supported behavior, including any configured ghost dice.
7. Restore the previous system and verify the actual installed version and lock in the Forge Bazaar before restarting the original campaign. No stable release until the remaining live acceptance checks pass.

## References

- Official Foundry module listing: https://foundryvtt.com/packages/dice-so-nice
- Dice So Nice integration: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/integration/
- Dice So Nice preferences: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/guide/preferences/
- Historical Forge texture/redirect issue (different versions and circumstances, not proof of the current root cause): https://forums.forge-vtt.com/t/dice-so-nice-module-failing-to-load-textures/17860/11
