# Deployment guide — 1.0.0 (unpublished release-preparation candidate)

Source baseline: the live-tested RC5 system, 1.0.0-rc.5. The 1.0.0 preparation build changes metadata and documentation only. Build and publish only after acceptance and owner approval. A version number is not evidence of a stable publication.

## Build
From the repository root (Node 22+; zip and unzip installed):
```sh
node tools/restore-portraits.mjs
for f in scripts/*.mjs tools/*.mjs; do node --check "$f" || exit 1; done
for f in tests/*.mjs; do node "$f" || exit 1; done
node tools/package.mjs Waynes-Games/Planet-of-the-Apes-RPG-Unofficial- v1.0.0
```

The GitHub Actions build performs these checks and uploads the two release assets. It does not publish them. The version in source system.json must match the release tag. The packaged manifest includes version-pinned GitHub URLs, unlike the local source manifest.

## Publish (only once release gates pass)
1. Confirm the source changes and the exact ZIP/manifest pair, hashes, and regression results. Keep the dev.5 prerelease and its tag/assets intact.
2. RC5 live QA passed gameplay/chat privacy and immediate-chat fallback with Dice So Nice active. Non-blind multiplayer desktop 3D was blocked by renderer asset loading, so do not claim animation certification. Obtain independent desktop acceptance or an explicit owner decision to defer optional visuals and document limitations. Verify the exact 1.0.0 ZIP in private QA before promotion. If any runtime code changes, rebuild and repeat affected tests.
3. Commit the approved source changes to an appropriate release branch and tag the exact accepted source v1.0.0 only after the gates are satisfied. If releasing RC5 separately, use the unchanged 1.0.0-rc.5 package and matching tag instead. Do not reuse old tags or publish staged metadata as if that exact package had been tested live.
4. Create the approved GitHub release with the exact matching system.json and pota-d6mv.zip. Attach the reviewed public release notes. Keep private QA logs, backups, and rollback kits private.
5. Verify the published manifest and ZIP resolve, the ZIP and external manifest are identical internally, and their hashes match the approved package. Only then use the published manifest for installation.

For a private Forge ZIP import, follow docs/INSTALL.md. A system package rollback does not restore world data. Never restore a world save point without explicit approval.
