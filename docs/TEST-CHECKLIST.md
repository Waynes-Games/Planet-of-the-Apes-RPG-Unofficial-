# Foundry v14 acceptance checklist — 1.1.0

Use a disposable world, backup and two ordinary desktop browser sessions with distinct GM/player identities. Record build, system and Dice So Nice versions, results and reproducible errors. Restore all temporary permissions, resources and settings. Do not publish private actor names or session information.

## System and rules
- [ ] Verify system ID, version, ZIP root system.json and matching external manifest.
- [ ] Check each Actor/Item type, creation, editing, reopened state and portrait/token selection.
- [ ] Install starter/world compendiums twice; verify no duplicates and review permissions.
- [ ] Roll attributes/skills; verify pips, totals, ordinary dice, Wild Die and Omega (numeric 1).
- [ ] Eligible failed natural-six public roll: accept explosion, verify running and final totals, continued six chain when applicable, and exactly one awarded Hero Point. Verify decline/cancel separately. Set a high DN using disposable actor data; repeat naturally as needed.
- [ ] Verify advancement, armor, resistance, injury, Flesh Wound, tracked ammo/reload, PSI, vehicle and NPC actions.
- [ ] Player targets zero/one/two tokens; only one eligible target permits targeted attack. Verify the GM receives private request, corrects DN, confirms damage and injury exactly once, and only the actual unlinked token actor is affected.
- [ ] Verify owned and unowned actors and restricted GM controls; check native messages in public, GM, blind and self modes.
- [ ] Non-GM blind check with a high DN: repeat natural rolls until the Lawgiver sees a failed natural six. The player must see the identical pre-roll notice, one hidden chat entry, no explosion prompt, no bonus HP or outcome-specific notification. The Lawgiver receives the original faces/total and DN. Repeat for successful natural six, ordinary failure and Omega.
- [ ] Non-GM blind weapon attack with explicit HP spending: one ammunition unit and the explicitly selected HP only, no outcome-dependent changes. Cancel before roll: no resources consumed.
- [ ] GM blind failed six: only the GM can choose explosion; chat remains blind. GM determines when to communicate consequences. All blind system rolls (including GM rolls) are chat-only; no 3D.
- [ ] Attempt marketplace, PSI activation and vehicle hit location in blind mode: neutral Lawgiver-adjudication warning before any roll, no state changes or messages. Repeat deliberately in a non-blind mode and verify normal operation; PSI summaries follow the captured mode.
- [ ] With blind ordinary mode selected, verify targeted attack discloses its GM-whisper exception before the roll, so attacker and GM can see it. Its review remains GM-only.
- [ ] Reload/reopen both clients; verify public faces/total arrive identically, private messages remain appropriately restricted and no unexpected resource changes occur.

## Optional Dice So Nice independent desktop validation

Keep the module settings recorded. Do not change production world or use unsupported automation to force dice. Native /r 3d6 must animate on each desktop client before taking the system 3D results as evidence.

| Scenario | Expected |
|---|---|
| Player public 3D actor roll | Both clients see one matching animated roll and equal chat results. One colored Wild Die differs from the standard dice. |
| Player public Omega (natural 1) | Both clients see matching numerical result; Wild Die displays Omega in chat, and in 3D if custom preset loaded. Standard dice keep numeric faces. |
| Public failed natural six with high DN | Both see each explosion roll once, colors retained, final total equal; HP increases exactly once. |
| GM-private roll | Roller and GM see permitted dice; an independent unrelated player must not see private 3D results. If only one GM and one player are present, use a GM-originated private roll to test a non-recipient player. |
| Player or Lawgiver blind-to-GM system roll | Authorized GM sees chat result; a non-GM roller sees neither faces nor numbers. No 3D animation on any client by design; a failed natural six cannot trigger a player choice, extra roll, or bonus HP. |
| GM self-only roll | GM sees animation/results; player receives neither visible faces nor total. |
| Optional module off or client animation opt-out | Immediate colored chat works; no duplicate or blocked roll. |

Record evidence for every row (pass/fail/not tested). Avoid falsely claiming that mock integration tests or chat synchronization certify 3D animation. If native 3D fails, investigate renderer/browser first; leave the immediate chat fallback intact and record the 3D test as blocked. Close the QA clients and restore original settings rather than modifying the module or all users' preferences.

## Release gate

Prior stable and RC5 acceptance verified the chat fallback and ordinary UI privacy while Dice So Nice 6.4.6 was active; the optional renderer could not load textures in the remote environment. The owner accepted the remaining remote outward-resize discrepancy and uncertified optional 3D animation as documented known issues. The published exact v1.1.0 archive passed private QA, 38 automated regression scripts and all six owner-reported production smoke checks. The visual limitations remain deferred, not passed. For future builds, run a new private QA smoke test with the exact candidate and obtain approval before publishing or production deployment. Automated tests must all pass; any gameplay/privacy change requires a fresh build and affected retesting. Evidence for individual checks must state pass, fail, prior evidence, or deferred; do not treat waived optional checks as passed.

## Actor-window and exact-package smoke test (for future candidates)

- [ ] Confirm the exact pinned candidate in a private QA world (never production).
- [ ] Scientist and Vehicle: record original expanded dimensions; double-click title, confirm 200 × 36 collapsed header; double-click, wait for transition and confirm both original dimensions return. Repeat at least twice and with independent sheets.
- [ ] Inward/outward native resize using the 22px grip: verify compact sizes and re-expansion, release pointer, ensure movement stops, then minimize/restore again from the compact size. Use a real desktop session for outward resize, if the remote gesture cannot perform it.
- [ ] Check smaller viewport, tabs, scrolling, themes, ordinary skill roll and one temporary player-owned QA fixture (only with specific authorization); restore permission immediately afterward.
- [ ] Close/reopen sheets while testing queued restore; confirm no duplicate frame observers, warnings or runaway resizing; item sheets unchanged.
- [ ] Stop QA, restore verified stable ZIP and lock, restart original campaign, confirm live Settings and original scene.

Unit tests in tests/actor-window-lifecycle.mjs simulate native internal transition events and late native geometry overwrites. Optional tests/actor-window-browser.html uses real browser MutationObserver, ResizeObserver and CSS in an isolated local HTML fixture. Serve the dev kit locally in a browser supporting ES modules. Neither test certifies real Foundry behavior.
