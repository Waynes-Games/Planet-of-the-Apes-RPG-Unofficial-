# RC4 dev.5 — Asset-free dice display and renderer failure isolation (Step 60)

Development candidate for Foundry VTT 14, with optional Dice So Nice 6.4.4+ animation support. Tested against a mocked Foundry/DSN integration locally. Not a stable release or a permanent campaign update.

## Changes

- POTA Wild Die rolls now include a compact, asset-free chat display of the actual evaluated dice. It uses the roll author's existing contrasting color selections, prints Ω for a numeric Wild Die 1 (standard dice still show 1), supports chained/explosion messages, and retains the Foundry roll breakdown and numerical total. For very large pools the first 24 standard dice appear, with the remainder accessible in the native roll details.
- A versioned flag stores only the two allowlisted palette identifiers; numeric results are read from the existing evaluated Roll. The renderer checks Foundry's content visibility before reading dice and never adds faces to hidden, blind, or non-recipient messages. No raw HTML or style comes from the flag.
- The optional 3D path already posts chat once and preserves the real ChatMessage visibility. A twenty-second startup check gives a one-time local warning if the renderer has not signaled readiness. If the renderer initializes later, animation can resume. At most four animation requests are outstanding on the client. A failed or thirty-second stalled animation disables subsequent POTA animations until reload, without delaying results or repeating a roll.
- No new dependency, world migration, combat rule, or shared Dice So Nice setting changes. 3D rendering still depends on the module and browser actually initializing; an official module asset-fetch failure cannot be corrected by changing the dice formula.

## Installation (private QA only until acceptance)

1. Back up the campaign and keep the known previous ZIP and manifest. Record the installed system version, package lock, QA module settings, and server state.
2. Stop the campaign and use Forge Import Wizard → ZIP File with the candidate package. Select only the POTA system (disable Bazaar substitution if needed); unlock only this system temporarily if the previous package is version-locked.
3. Verify the candidate version in the actual QA world's Foundry settings. Enable the optional Dice So Nice module only for the private QA test. Check standard/Wild Die colors from the POTA system settings, including identical selections. Run public actor rolls, eligible natural-six explosions, Omega complications, targeted attack/review and private/blind/self tests. Compare from a temporary non-recipient view.
4. To isolate the native chat-hide problem, test `/r 3d6` with Dice So Nice active, then temporarily enable the DSN GM setting **Display chat message immediately** if present and retest. This is a separate workaround for native chat hiding, not a repair of missing 3D assets. Record and restore the original setting; it can disable DSN interactive throws. A plain Foundry roll failing too indicates an issue not exclusive to POTA.
5. If asset fetching still fails, compare a supported ordinary desktop browser session and a fresh/default DSN profile without overwriting saved profiles. Record the first asset request type, status or browser failure, and sanitized console stack. Avoid sharing signed URLs, session credentials, or private game identifiers. Do not edit the third-party module, alter browser security, or reset everyone’s settings. Ask the host or module maintainer to investigate persistent native-renderer failures.
6. Restore QA settings, stop QA, re-import the exact previous ZIP, verify the original installed version and lock, and restart only the original campaign.

The system's client setting **Dice So Nice: animate my system rolls** allows immediate chat-only play without disabling the module. The local colored dice display remains in both modes. For actual 3D colors/Omega acceptance, use a healthy renderer and verify that the Wild Die retains a distinct palette and numerical results.

## Verification

Run all Node test files under `tests/`, including `tests/dice-chat.mjs`, `tests/dsn.mjs`, `tests/roll-flow.mjs`, and `tests/targeted-combat-ui.mjs`. The tests cover the asset-free result panel (including privacy guards, invalid flags, accurate numeric Omega, and bounded results), a renderer that never becomes ready or stalls, the queue bound, late readiness/replaced renderer, and the actual sheet actions using deterministic fixtures. These do not certify hosted 3D visuals, which require live acceptance.

## References

- Dice So Nice integration: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/integration/
- Dice systems and preload: https://riccisi.gitlab.io/foundryvtt-dice-so-nice/api/dice-systems/
- Interactive throws (including immediate chat setting): https://riccisi.gitlab.io/foundryvtt-dice-so-nice/guide/interactive-throws/
- Foundry v14 chat render hook: https://foundryvtt.com/api/v14/functions/hookEvents.renderChatMessageHTML.html
