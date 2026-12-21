# 1.1.0-rc.5 — development checkpoint and acceptance status

**Status: pre-release source checkpoint; not a published release.** The stable 1.0.0 release and tag remain unchanged. This branch is based on the existing 1.0.0 release commit. It is intended for developer review and disposable QA only; do not install it in a production world.

## Changes since 1.0.0

- Species-specific actor-sheet palettes, optional archetype accents, responsive layout, scrollable panels, and a separate visible native resize grip.
- Actor-only window lifecycle tracking of the last expanded size; observer and animation-frame coordination across native minimize/restore transitions, viewport bounds, and cleanup on close.
- Updated actor template and sheet helpers; no intended new rules, dice mechanics, item-sheet behavior or world-data schema change.
- Existing portrait archive retained without changed assets (92 preview WebP slots). No new third-party game assets or rulebook material.
- Added lifecycle, responsive-sheet, and deterministic restore regressions. The optional standalone trace analyzer screens observations without claiming native input or visual certification.

## Acceptance evidence (sanitized, December 2026)

| Check | Result |
|---|---|
| Local baseline regression files | 35 passed |
| Independent restoration simulation | 200 cycles passed; maximum four simulated frames to settle |
| Live Foundry v14 build 371 GM and non-GM sheet | Full/compact settled restore passed; player management controls hidden |
| Live player roll | 6D displayed a separate Wild Die and correct total; tested resources unchanged |
| Physical desktop observation | Tester reported outward resize and minimize/restore worked smoothly |
| Supplemental remote-browser native interaction | Inward resize passed; outward resize requested +160×120 CSS px but measured zero change, followed by a later minimum-size reading |
| Live diagnostic recorder | Start/stop and recording verified in private QA; its private configuration and raw logs are not distributed |
| Independent optional 3D dice visuals | Not certified; immediate authoritative chat result remains available |

The hardware user's report is not an instrumented physical-mouse trace. The remote discrepancy is real in that test environment but does not demonstrate a confirmed runtime defect or a failure of the hardware user's test. The compact minimum-size minimize/restore pair then correctly restored that minimum size. Do not claim all resize gates passed or infer painted smoothness from sampled geometry.

**Release decision:** Hold 1.1.0 promotion pending the discrepancy review. Test width-only/height-only expansion, a second actor type, and viewport shrink/restore if practical. Retain stable 1.0.0 as rollback. No automatic update, stable tag, published RC5 manifest or production deployment is authorized by this checkpoint.

## Reproducibility

The runtime files (scripts, styles, templates, language and all 92 portraits) were matched byte-for-byte to the previously live-tested RC5 installation archive, SHA-256:

`37afda2d7011fdc28ccb001ae1454a060638265025371da46049a072249dacb7`

The source manifest is the same except the package tool adds the version-pinned repository/manifest/download URLs. Source documentation has been updated and historical repository files retained; ZIP timestamps/metadata can differ. A newly packaged development ZIP is therefore not claimed to have the same archive hash or to be the exact previously tested binary. Do not publish it without reviewing and testing the exact proposed release artifact.

The private backup, QA world, player configuration, diagnostic macro with private fixture identifiers, and raw trace are not part of this public branch.

**Step 84 follow-up:** [Final release review](STEP84-RELEASE-REVIEW.md) — 38 test files pass, including a fresh passive-resize regression and versioned packaging rehearsal. Stable promotion remains on hold.
