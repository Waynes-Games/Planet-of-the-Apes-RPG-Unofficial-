# Installation, upgrade and recovery — v1.1.0

The stable v1.1.0 release is published and accepted. Use the exact published assets, not a source-code archive, development kit, release candidate, or ZIP rebuilt from the default branch. Foundry **v14** is required (hosted build 14.371 was tested). The system ID is `pota-d6mv`.

## Get the stable version

- [Release page](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/tag/v1.1.0)
- [System-only ZIP — pota-d6mv.zip](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/download/v1.1.0/pota-d6mv.zip)
- [Installation manifest — system.json](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/download/v1.1.0/system.json)

For a manifest-based installation, copy this exact URL:

```text
https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/download/v1.1.0/system.json
```

Compare downloaded files with these SHA-256 values before using them for an upgrade:

| Published file | SHA-256 |
|---|---|
| `pota-d6mv.zip` | `70469bc8770171088e9388a239f3821ab7da117958a9aa6600336d24976ab989` |
| `system.json` | `4dea5213179fe6f66eeda580a3ad388ba82e80c8b745353a99b8ecb2445f6682` |

Windows PowerShell (from your download folder): `Get-FileHash .\pota-d6mv.zip -Algorithm SHA256`. On macOS: `shasum -a 256 pota-d6mv.zip`; on Linux: `sha256sum pota-d6mv.zip`. Repeat for `system.json` if downloaded separately. Stop if the digest differs. The ZIP includes its own matching manifest at the root.

## Before installing or upgrading

For an existing campaign, retain a fresh world backup **and** the previously installed system archive. Record Foundry, system and enabled module versions. Close game clients and stop all affected worlds before changing the shared installation. A system upgrade can affect every world using that system; selecting a QA world does not isolate the system install. Test in a disposable world or a private clone before reopening production. Keep the original backup until acceptance.

## Local Foundry

### New installation using the manifest

1. Open Foundry's Setup screen (as an administrator), choose **Game Systems**, then **Install System**.
2. Paste the versioned manifest URL above into the manifest URL field and install. Verify the displayed system title and version 1.1.0.
3. Create a disposable world using this system, launch as Lawgiver and follow the smoke test below. Create your real campaign only after validation.

This uses [Foundry's manifest installation mechanism](https://foundryvtt.com/article/package-management/). If installation fails or you need exact downloaded bytes, use the ZIP method below.

### Manual ZIP installation or upgrade

1. Stop the Foundry server and back up the existing world and system.
2. Extract the verified `pota-d6mv.zip` into a temporary directory.
3. Place the extracted system in the Foundry user data directory at `Data/systems/pota-d6mv/`, with `system.json` directly inside that folder. Replace the old system directory as a unit (retain a backup); do not mix old and new files or create an extra nested folder.
4. Restart, check the installed version and open a disposable world for validation. Before opening an existing production world, obtain the campaign owner's approval.

## The Forge

Use the previously verified system-only Import Wizard route (not a world import).

1. For an upgrade, arrange downtime, make a fresh manual Save Point or world export, and retain the exact current system ZIP. Close player clients and stop all worlds sharing POTA.
2. If the POTA package is locked, unlock only that package temporarily. Open the **Import Wizard**, choose **ZIP File**, and select the verified `pota-d6mv.zip`.
3. If offered, disable Bazaar substitution. Analyze the ZIP and confirm the selection contains only the POTA system — no worlds or modules. Abort if the selection is different.
4. Import, verify version 1.1.0, and restore the package lock if the host provides that control. Launch only the private QA world first.
5. Run the smoke test. If it fails, restore the previous verified archive and lock before reopening production. For a successful upgrade, confirm the campaign owner's approval, then open production and repeat essential checks.

See also [Forge backup and Import Wizard guidance](https://forums.forge-vtt.com/t/backing-up-your-forge-content/16215).

## Quick smoke test

- Open an actor and vehicle. Switch tabs, scroll, resize in both directions with the visible grip, and double-click the title bar to minimize/restore. Check close/reopen.
- Sign in with a permitted test player and open the owned test actor. Roll an attribute/skill and inspect the distinct Wild Die in chat. Check ordinary private/blind visibility with a separate Lawgiver session.
- Verify portrait/token, inventory, and a representative combat or vehicle action on disposable records. Check for unexpected errors.
- Remove temporary player permissions; close QA sessions. Keep the full [acceptance checklist](TEST-CHECKLIST.md) for releases and regressions.

## Dice So Nice (optional)

Start with basic chat dice working. Enable the module only in the intended QA world; version 6.4.6 was previously used. Check a native `/r 3d6` first on independent desktop clients. Under system settings, choose contrasting Wild and standard colors; enable **Dice So Nice: animate my system rolls** only if desired. If rendering fails, turn off that client-only animation preference; chat continues to show the authoritative result. Blind system rolls never animate. Independent 3D synchronization is not certified.

## Recovery

- **System rollback:** close clients, stop all affected worlds, unlock only POTA if necessary, reinstall the exact previous system-only archive, re-lock, verify version and test before restarting production. The [v1.0.0 release](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/tag/v1.0.0) remains available when that was the previously accepted version.
- **World rollback:** reinstalling a system does not reverse world document edits. Restore a world backup only with explicit approval because later world changes can be lost. Preserve a current copy first.
- Never publish private backups, credentials or Save Point contents. For symptoms and safe triage, see [troubleshooting](TROUBLESHOOTING.md).
