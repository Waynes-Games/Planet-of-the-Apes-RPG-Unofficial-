# RC4 Phase 2 — Player permissions, Wild Die and Dice So Nice acceptance (Step 56)

Date: 2026-12-17 (Pacific time). Environment: Foundry VTT 14.371 on The Forge; system `1.0.0-rc.4-dev.3` (release tag commit `7f11715b55fb0e7f8596c2c8b606bec7175f9441`). Follow-up to [the GM live acceptance report](RC4-phase-2-live-QA.md). No package/source or release change. The same private, fictional QA world was used. Tests used Forge's supported temporary player role, followed by a return to the GM, rather than a separate external account or independent simultaneous browser session.

## Live observations

| Scenario | Outcome | Evidence |
|---|---|---|
| Actor visibility and Lawgiver-only controls | Pass | Actual non-GM session listed only the QA attacker; neither target was available in the actor directory. The owned character sheet omitted its Lawgiver tab. |
| Private historical rolls | Pass | Non-GM chat displayed masked private roll placeholders rather than previous GM-only dice totals; previous targeted request cards were not displayed. An ordinary public attack remained readable. |
| Ordinary weapon rolls / Omega and ammunition | Pass | Five genuine 1D player attacks at DN 7 with modifier -9 produced natural Wild Die results 4, 5, 1, 4, 6. Natural 1 showed Omega/Complication and ordinary failure. Five attacks consumed five rounds (9/10 → 4/10), with reserve unchanged at 3. No dice were forced. |
| Accepted Wild Die Advantage (ordinary attack) | Pass | Fifth natural 6 initially failed DN 7; UI offered explosion and one Hero Point. Accepting rolled an additional 2, final total 8 (Ordinary Success). Hero Points 5 → 6. Ammo remained 4/10 after bonus roll, no additional shot charged. |
| Player targeted attack, non-observer target | Pass | Player selected a visible unlinked armored token without target-sheet access. Dialog showed target name and required Lawgiver-assigned difficulty (manual default DN 15); no readied defense baseline was displayed. |
| Player targeted attack, private request and GM gate | Pass | 10D, DN 1, total 31 (Wild Die 6 + standard dice 25); exceptional success, no explosion prompt on successful initial roll. Ammo 4/10 → 3/10, Hero Points remained 6. Player saw own addressed request awaiting Lawgiver review and no review/resolve button. After GM role return, same persisted card displayed Review & resolve damage (LG). |
| GM difficulty override | Pass | GM review displayed submitted DN 1, readied baseline 9, attack total 31. Setting confirmed DN 999 closed request without applying damage; review button disappeared. |
| Dice So Nice 6.4.6 on v14.371 | Partial / integration issue | Module enabled only in QA and loaded its tab/welcome UI. Console reported `TypeError: Failed to fetch` in Dice So Nice's `AssetsLoader.loadAsset → DiceColors.loadTextures → Dice3D.init`. A genuine ordinary 2D attack (DN 13, -8D) deducted one round (10/10 → 9/10) but did not render its result during initial chat observation. After disabling the module and reloading, the persisted roll was visible: Wild Die 3 + ordinary die 3 = 6, failure, distinct `pota-wild` and `pota-ivory` labels. 3D colors/Omega rendering were not visually verified. Texture initialization error originated in the hosted module; cause and reproducibility in an ordinary user browser remain unconfirmed. No lost roll was observed after reload. |

## Test handling and cleanup

A temporary player role was used without external invitations. Only the fictional attacker received explicitly approved temporary default Owner permission; target permissions were unchanged. QA arena token vision was briefly disabled for test targeting. Temporary broad and named explicit attacker ownership were removed (verified default None and test player entries Default), token vision re-enabled, and QA paused. Local test user records remain in the isolated world with no external invitations. Dice So Nice was returned to disabled in QA. QA chat retains test evidence; final attacker Hero Point balance 6, ammo 3/10. QA stopped and original campaign restarted successfully: normal landing and actor directory loaded, Settings verified Foundry 14.371/system dev.3. No campaign actor, module, or system settings changed.

## Remaining release gates

- Witness targeted UI failed check with natural six and accepted explosion: ordinary 1D weapon attack passed; successful targeted natural six did not explode. Specific targeted miss-to-hit path still needs live verification.
- Independent concurrent non-GM and active GM clients, and a second non-author player observing a newly submitted request. Sequential Forge role switches demonstrated actual non-GM access and persisted player-to-GM review, not multi-client concurrency.
- Diagnose Dice So Nice initialization/texture-fetch failure; visually verify true 3D Wild Die color and Omega face in a healthy client. Investigate fallback if failed 3D initialization conceals otherwise persisted chat results.
- Manual vehicle, PSI, area-attack and exceptional-hit rules, and selected optional-module regressions remain outstanding. Do not promote this prerelease to stable yet.

No user account details, private world URLs, campaign records or credentials are included.
