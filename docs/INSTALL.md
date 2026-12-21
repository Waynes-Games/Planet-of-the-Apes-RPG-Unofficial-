# Installation and recovery — 1.1.0

> Verify the release status and exact archive checksum before installation. An unpublished or unapproved 1.1.0 package is for private disposable QA only. See [release notes](RELEASE-1.1.0.md) and [deployment](../DEPLOY.md).

## Before installing

Use Foundry v14. The system ID is pota-d6mv. Keep the prior system ZIP, separate world backup, and a record of modules and settings. Use a disposable world or cloned world for acceptance. Do not install an unpublished candidate in the main campaign. A system installation can affect multiple worlds sharing the same system.

## Local Foundry

1. Stop the Foundry server. Back up both the world and existing system.
2. Extract the inner pota-d6mv.zip to a temporary directory. Its system.json is at the root.
3. Copy the extracted system into Data/systems/pota-d6mv, with system.json directly inside that folder; avoid an extra nested directory or mixing old and new files.
4. Restart Foundry and open a disposable world. Verify system version and the checks in TEST-CHECKLIST.md. Before opening a production world, verify acceptance and obtain the campaign owner’s approval.

## The Forge

The previously verified custom-system method is a system-only ZIP import through the Import Wizard:

1. Ensure no players are in session, create a fresh manual Save Point or world export, and retain the exact current system ZIP. Close old production clients to prevent reconnects; stop every applicable world sharing the POTA system before changing the installation.
2. If the POTA package is locked, unlock only that package temporarily. Use Import Wizard > ZIP File and choose the **inner** pota-d6mv.zip, not a backup bundle.
3. If offered, disable Bazaar substitution. Analyze the import and verify that only the POTA system is selected (no worlds or modules).
4. Import into the private QA setup first. Verify the installed version and restore the package lock after validation.
5. Open QA, confirm actor sheets, token behavior, dice, module settings, and the acceptance checklist. Back out if any regression is observed. Restart the original campaign only after approval.
6. The manifest URL in the archive points to the final versioned release. Until published it is a planned URL, not a working install link. Use only a verified published manifest for manifest-based installation.

## Dice So Nice (optional)

Enable the module only in the intended world. Version 6.4.6 was used in prior QA. Confirm native dice work, set contrasting Wild and standard colors in the system settings, and leave **Dice So Nice: animate my system rolls** enabled when healthy. If 3D fails, the colored chat display is independent of dice assets. Turn off that client-only setting for chat-only play if needed, without changing other users' preferences. Blind system rolls never use the optional animation path in 1.1.0, even for the Lawgiver. Test the actual permitted visibility of non-blind animations with two independent desktop clients, as well as blind chat-only visibility; see TEST-CHECKLIST.md.

## Recovery

System rollback and world rollback are separate:
- Stop the game, unlock only POTA if necessary, and import the exact previously installed system-only ZIP. Re-lock, check version, and restart the campaign.
- A system rollback does not undo world document edits. Restore a world backup only when explicitly approved, since newer world changes may be lost. Prefer retaining a current copy before any restore.
- Keep private backups and keys out of the public repository. Do not delete prior releases or save points.
