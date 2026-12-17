# RC4 Phase 2 — Live acceptance report

Date: 2026-12-17 (Pacific time). Build tested: `1.0.0-rc.4-dev.3` (tag commit `7f11715b55fb0e7f8596c2c8b606bec7175f9441`), Foundry VTT 14.371 hosted on The Forge. The release artifact was unchanged. The test used a newly created private QA world, three fictional fixture actors and a test arena, not existing campaign actors. No optional modules were enabled in the clean QA world.

## Observed GM-client acceptance

| Scenario | Result | Evidence |
|---|---|---|
| No target and multiple targets | Pass | The UI warned to target exactly one token; weapon stayed at 10/10. |
| Target stance and difficulty | Pass (basic) | Readied and Surprised options, baseline DN 9 for fixtures, and manual DN override; different numerical stance baselines not exercised. |
| Deliberate miss | Pass | Attack 37 vs DN 999, request closed without applying damage. |
| Cancel before damage; decline after rolls | Pass | The request remained pending on early cancellation, then closed after explicit decline of 53 damage vs 11 resistance. |
| Attack Hero Point and tracked ammo | Pass | 10D attack became 20D when spending one point; attacker HP 6 → 5. Seven completed attack rolls consumed seven shots, remaining 3/10. |
| Armored unlinked token, Flesh Wound | Pass | Attack 72 vs DN 1; damage 46 (15D) vs resistance 10 (2D = STR 1D + armor 1D). Mortal incoming injury reduced to stunned using a target HP; token HP 3 → 2; base actor stayed healthy at 3 HP. |
| Linked Cannon Fodder defeat | Pass | Attack 36 vs DN 1. Confirmed quick defeat; linked actor defeated=true and injury remained healthy. Subsequent targeting rejected defeated actor without ammunition spend. |
| Exact-DN partial (declined) | Pass | Attack total 32, confirmed DN 32, partial acceptance unchecked; no damage applied. |
| Exact-DN partial (accepted), normal injury | Pass | Attack total 39, confirmed DN 39, partial acceptance checked; damage 56 vs resistance 7; previously stunned token became mortal, target HP unchanged. |
| Stale target during final approval | Pass | Pending roll damage 51 vs resistance 5, proposed death; deliberately changed only QA target HP 2 → 3 while approval dialog was open. Confirmation rejected: combat request or target changed, no automatic update; request flagged needsReview, target remained mortal. |
| Request visibility | Pass (persisted recipients) | Read-only audit found 7/7 targeted request messages and 15/15 targeted dice messages had nonempty GM-only whisper recipients. No separate player client was used. |
| Persistent applied receipts | Pass | 3/3 applied requests matched stored receipt flags on the exact target actor. Resolved requests no longer showed a review button; Lawgiver queue returned no pending attacks. |
| Reconnect | Pass | Earlier damage results, chat flags, and actors persisted after reconnecting. |

Final read-only audit: seven request statuses `declined, declined, applied, applied, declined, applied, needsReview`; zero pending. Armored unlinked token mortal, HP 3 after the deliberate stale-test edit; base actor healthy, HP 3. Linked Cannon Fodder defeated, injury healthy. The needsReview request is intentional test evidence, not a spontaneous runtime failure.

## Remaining acceptance

- Witness true non-GM player-to-active-Lawgiver flow using a separate authorized player session, including defense data without observer permissions and no GM-only action button. The live audit confirms stored recipient IDs are GMs, not that a non-GM client was tested.
- Witness a natural six and accepted Wild Die explosion in the targeted UI (the live rolls did not exercise that outcome); offline tests cover explosion totals. Test secondary GM restrictions, manual weapon/vehicle workflows and optional dice/module compatibility as applicable. Duplicate replay via crafted flag state, missing-token and interrupted-write cases remain offline automated checks; the live test covered receipt persistence, UI queue/removal and stale rejection.
- This is a prerelease, not a stable or complete rules implementation. Vehicle/scale, PSI, area attacks and exceptional hit effects remain manual.

## Deployment note

A manual campaign save point was created before the upgrade. The original campaign was returned to service after the QA world was stopped; Foundry reached its normal landing scene, original actor directory and settings showing dev.3, with no campaign actor edits or combat rolls used for QA. Any existing third-party module issues are separate from this clean-world acceptance. The private QA world and its fixture/audit macros remain available for further testing. No user account details, world URLs, campaign records or credentials are included here.
