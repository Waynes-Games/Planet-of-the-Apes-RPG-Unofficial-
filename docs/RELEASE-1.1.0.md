# 1.1.0 — Actor sheet and window lifecycle

## Changes since 1.0.0
- Species-specific actor-sheet themes, optional archetype accents, responsive layout, persistent navigation, scrollable panels and a separate visible native resize grip.
- Actor-only tracking of the last expanded window size across native minimize and restore. The frame observer coordinates with Foundry’s transitions, respects viewport bounds, and cleans up scheduled work when the sheet closes.
- Existing creation, inventory, skill rolls, distinct Wild Die, combat, advancement, vehicle and other rules features retained. Item sheets, dice mechanics, world schema and the 92 bundled portrait files are unchanged from their prior applicable baselines; no new world-data migration introduced.
- The runtime payload is the one tested in RC5. This version changes the package version, pinned release URLs and release documentation, not RC5 runtime behavior.

## Acceptance and known limitations

v1.1.0 is a published stable release. The exact release passed the 38 automated regression scripts, private QA and all six owner-reported production smoke checks. Those checks do not certify the deferred visual limitations below. See the [installation guide](INSTALL.md) for the exact versioned release URLs and SHA-256 digests.
The previous RC5 acceptance included live GM/non-GM settled full and compact sheet restoration, a player roll with distinct Wild Die, and owner-reported successful physical desktop outward resize and minimize/restore. Deterministic tests covered 200 independent restore cycles and ordinary expanded geometry observations; simulation is not native pointer or rendering certification.

Two limitations were explicitly accepted for 1.1.0 release preparation on December 21, 2026:
- A supplemental remote-browser outward resize did not produce the requested expansion and a later minimum-size reading was observed. The later minimize/restore returned to the actual pre-collapse baseline. The cause is unconfirmed. Physical desktop testing was reported successful. If the issue occurs with a real mouse, record the browser, viewport, actor type and steps; do not assume that the cause is the restore controller or input automation.
- Independent Dice So Nice 3D animation and renderer synchronization are not certified. The module is optional; the immediate colored chat result remains authoritative. If the renderer fails, disable the system’s client-only animation preference. Blind system rolls are always chat-only. No new change to dice behavior is introduced here.

These limitations are documented rather than described as fixed or passed. Use the exact published artifact and verify its checksum before installing. Any future candidate requires its own private QA and approved deployment; this release's accepted bytes remain unchanged.

## Installation and recovery
Requires Foundry v14; the prior live QA environment was v14 build 371. Back up worlds and keep the exact previous 1.0.0 system archive. Use the [installation instructions](INSTALL.md) and [acceptance checklist](TEST-CHECKLIST.md). System rollback does not revert world data. Never restore a world backup without explicit approval.

This is an unofficial fan-maintained implementation. It does not include the official game book, adventures or new proprietary game assets. The original rulebook is needed for full play.
