# Development build and release gate — 1.1.0-rc.5

This branch preserves the tested RC5 runtime atop the published 1.0.0 source. It is a development checkpoint, not an installation recommendation. Read [the acceptance report](docs/RELEASE-1.1.0-rc.5.md). Existing stable release/tag and manifest assets remain unchanged.

## Build locally
From the repository root (Node 22+; zip and unzip installed):
```sh
node tools/restore-portraits.mjs
for f in scripts/*.mjs tools/*.mjs; do node --check "$f" || exit 1; done
for f in tests/*.mjs; do node "$f" || exit 1; done
node tools/package.mjs Waynes-Games/Planet-of-the-Apes-RPG-Unofficial- v1.1.0-rc.5
```

The development build creates dist/system.json and dist/pota-d6mv.zip locally. The package adds version-pinned release URLs. They are planned URLs, **not published installation endpoints**, unless a separate release has been authorized and verified. Generated dist files and extracted portrait assets are not tracked. The original portrait archive is already tracked and restores the verified WebPs.

## Before promotion
1. Review acceptance and investigate the remote outward resize discrepancy; do not label it as confirmed fixed solely from mock tests or a physical tester report.
2. Review the exact proposed release ZIP/manifest pair and run the core tests. Complete or explicitly defer optional desktop 3D visualization acceptance; native chat remains authoritative.
3. Verify the exact artifact in disposable QA and obtain separate approval before any tag, public prerelease, final stable release, or Forge production deployment. Preserve the stable 1.0.0 tag and artifacts.
4. Maintain the previous stable system package, package lock, and current world backup. Stop applicable worlds before changing the shared system package; never open production using a test version. Close old game clients first to prevent reconnect.
5. Verify exact published artifact URLs and checksums after publication, if approved. A system package rollback is not a world data rollback. Never restore a world backup without separate authorization.

Keep private QA logs, diagnostic configurations, credentials, backups, and rollback kits private.
