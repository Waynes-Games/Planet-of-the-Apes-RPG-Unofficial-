# 1.1.0 build and deployment

See [release notes](docs/RELEASE-1.1.0.md), [installation and recovery](docs/INSTALL.md) and [acceptance checklist](docs/TEST-CHECKLIST.md). Verify the published release status and exact archive checksum before installing.

## Build locally
From the repository root (Node 22+; zip and unzip installed):
```sh
node tools/restore-portraits.mjs
for f in scripts/*.mjs tools/*.mjs tests/*.mjs; do node --check "$f" || exit 1; done
for f in tests/*.mjs; do node "$f" || exit 1; done
node tools/package.mjs Waynes-Games/Planet-of-the-Apes-RPG-Unofficial- v1.1.0
```
**Maintenance note:** the published v1.1.0 artifacts are immutable for this project. The packaging tool includes README and docs, so building from a later documentation commit can change ZIP bytes even when the runtime is unchanged. For reproduction use the approved v1.1.0 tag and published hashes in [installation](docs/INSTALL.md); never replace its assets with a documentation rebuild. Later workflow build artifacts are not release assets.

The generated dist/system.json and dist/pota-d6mv.zip are the versioned manifest and inner system-only archive. The package adds version-pinned HTTPS release URLs. Compare the standalone manifest byte-for-byte to the embedded manifest, verify referenced files, and calculate SHA-256 for both artifacts. Generated dist files and extracted portrait assets are not tracked; the historical portrait archive restores the 92 verified assets.

## Release and deployment
1. Use the exact accepted release ZIP and manifest. ZIP timestamps in a local rebuild can change the hash; do not silently substitute rebuilt bytes for a tested release.
2. Read documented known issues in the release notes. The optional visual dice renderer is not certified; authoritative chat remains available.
3. Before production deployment, create a current world backup and keep the exact previous system archive. Close existing clients, stop affected worlds, install just the system package, lock to the approved version and verify live operation.
4. If an upgrade fails, close clients, stop affected worlds and restore the verified previous package and lock. System rollback is separate from world-data rollback.
5. Keep private QA evidence, credentials, backups and fixture configurations out of the public repository.
