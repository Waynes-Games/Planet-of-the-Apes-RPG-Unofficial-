# Step 84 — 1.1.0 final release review
Date: December 21, 2026. **Decision: hold stable promotion; RC5 remains the QA baseline.**

## Evidence
- The RC5 source checkpoint at `4fb4bc850d87631a7bb22f4c8d8e2a3547ebf54f` was checked against all 93 tracked Git blobs before the review-only changes.
- All 38 regression test files pass on RC5, including the new passive expanded-window regression. The earlier acceptance fixture continues to pass 200 independent restore cycles.
- The new test delivers 206 synthetic expanded-size observations, including the observed inward/unchanged-outward/delayed-minimum sequence, independent windows, horizontal and vertical geometry changes, viewport clamp, and disposal. No ordinary expanded observation schedules a restore or causes a controller position write.
- The tracker only requests a position write during an outstanding minimize/restore cycle. With no observed collapse state and no outstanding restore, it captures dimensions rather than changing them. This is a source-level finding, not a diagnosis of the native pointer handler. A brief unobserved transition or other live factor cannot be excluded by the prior trace.
- A physical tester reported smooth expansion and minimize/restore. The supplemental remote observation disagreed on outward resizing; after a later minimum reading, minimize/restore correctly returned to that actual pre-collapse baseline. It did not establish an RC5 defect or an automation-only cause.
- Prior live GM and player settled restoration, non-GM management-tab exclusion, and the player roll/chat fallback passed. Optional independent 3D dice visuals were not certified.

## Release-build rehearsal
The earlier geometry test incorrectly required the exact RC5 manifest version to execute. A test-only adjustment retains validation of the system identifier and version syntax while running the same regression on future versions. Archive identity is verified by hashes independently of the test.
A disposable local copy with manifest version 1.1.0 ran all 38 tests and the existing package tool successfully. The rehearsal ZIP retained all 120 runtime files byte-for-byte, including 92 portraits, compared with the exact previously tested RC5 archive. Its embedded and standalone manifests matched, and the only differences from the RC5 packaged manifest were version and version-pinned manifest/download endpoints. The rehearsal includes candidate-era documentation and is **not** a final installation artifact or a published build.

Only tests and review documentation change in this checkpoint. Runtime files and the RC5 source manifest remain unchanged. No new live session, tag, hosted manifest, stable release, or deployment was performed.

## Remaining gates
1. Close the remote outward-size discrepancy through additional independently captured native-hardware testing (including separate horizontal, vertical and diagonal expansion, multiple actor types and viewport changes) or explicitly accept it as a documented limitation; if a reproducible native defect is identified, address it in a new candidate and rerun QA.
2. Validate optional independent 3D dice visuals or explicitly defer them; the authoritative chat result remains the supported fallback.
3. After approval, update release documentation and the manifest, build an exact final proposed ZIP and standalone manifest from the chosen commit, verify runtime and asset identity, run all tests, and verify that exact artifact in an isolated Foundry v14 QA world. No final artifact exists yet.
4. Preserve the existing 1.0.0 tag, release assets and rollback hash. Obtain separate approval for release publication and for production deployment. Before deployment, make a current world backup, close old sessions, stop worlds sharing the package and verify the new installation, lock and production smoke test. Rollback is a separate verified package operation; do not assume a package rollback restores data.

Reference: [Foundry v14 ApplicationV2 public API](https://foundryvtt.com/api/classes/foundry.applications.api.ApplicationV2.html#setPosition), which documents the public positioning contract, not the cause of the observed native input behavior.
