# Troubleshooting and user support — v1.1.0

Start with [installation](INSTALL.md), [player quick start](PLAYER-GUIDE.md), or [Lawgiver guide](LAWGIVER-GUIDE.md). This guide applies to the published v1.1.0 package, not old RC builds. A correction to this document is not a runtime update.

## Installation and permissions

| Symptom | Check first |
|---|---|
| System does not appear or reports the wrong version | Confirm Foundry v14, the exact published manifest/ZIP and SHA-256. For manual installs, check `Data/systems/pota-d6mv/system.json` is at the correct level. For Forge, analyze the system-only ZIP with no world/module selection. |
| Forge package cannot be replaced | Stop affected worlds. Check the package lock; only the owner/admin should temporarily unlock the POTA package. Re-lock after verification. |
| Player cannot open/edit their character | Lawgiver checks actor and token ownership in a separate ordinary player session. Only grant necessary permission. |
| Library content is missing | Lawgiver reviews the actor's Lawgiver tab, imports the intended character library or installs compendiums, then verifies records/permissions. Do not import an entire private world as a workaround. |

If an upgrade fails, stop and follow [recovery](INSTALL.md#recovery). Do not overwrite a production world to fix the system or change host settings without permission.

## Actor sheet windows

- Use the visible resize grip, not the scroll bar. Drag inward and outward with a real mouse on a desktop browser; release the pointer.
- Double-click the title bar to minimize, then double-click and let the restore transition settle. If the window is cramped, try browser zoom at 100%, a larger viewport, or closing and reopening the actor.
- If the sheet still stays at minimum size, reproduce in QA, not production. Record the actor type, browser and version, viewport dimensions, zoom, input method (physical mouse vs. remote gesture), initial and restored size, and exact actions.
- Physical desktop tests passed v1.1.0 acceptance; a remote-browser outward resize discrepancy remains a documented limitation with an unconfirmed cause. Do not assume every resizing report has that same cause.

## Dice, chat and optional 3D

| Symptom | Check first |
|---|---|
| Wild Die is not distinct in 3D | Inspect the colored chat result first. Check personal Wild and standard color settings. A 3D renderer or asset-loading problem is not proof of an incorrect roll. |
| No 3D animation | Check whether Dice So Nice is enabled in the intended world and **Dice So Nice: animate my system rolls** is on for the client. Blind system rolls deliberately never animate. |
| 3D textures fail or dice disagree between clients | In QA, run native `/r 3d6` on both desktop clients and record whether it renders normally. If it fails, leave chat working, disable client system animation and investigate the renderer. |
| Chat shows Omega | It represents the numerical Wild Die result 1; the other face values remain numeric. |
| No Wild Die explosion prompt or bonus HP on a blind player check | Expected. The Lawgiver privately adjudicates this result. |
| Player is blocked from marketplace/PSI/vehicle hit location in blind mode | Expected: automation could expose an outcome via observable changes. Ask the Lawgiver to adjudicate manually or agree on non-blind mode. |

Independent 3D visual synchronization is not certified. Chat is authoritative. Do not send hidden dice totals or inspect private browser internals to diagnose a visibility issue.

## Combat and resource checks

- When **Targeted attack** is unavailable, check you own the attacker and targeted exactly one eligible character token (targeting differs from token selection). Confirm with the Lawgiver. Otherwise use manual rolls and Lawgiver adjudication.
- A targeted attack is a disclosed GM whisper; only the Lawgiver reviews/commits injury. Do not trigger another damage sequence for the same attack.
- For ammo, check the weapon tracks ammunition, has loaded rounds, and is reloaded according to campaign rules. Confirm explicit resource changes before rolling.
- If an automated action appears to apply twice or changes the wrong actor, stop using that automation, preserve a private backup and report a sanitized reproduction. Do not manually reverse arbitrary resource updates without the Lawgiver's review.

## Report a bug or request an improvement

1. Check the [known release limitations](RELEASE-1.1.0.md#acceptance-and-known-limitations) and search [existing issues](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/issues).
2. Reproduce once in a disposable world with a generic actor. Record the exact installed system version, Foundry build, local/Forge hosting, browser/OS, enabled relevant modules and module versions, role (Lawgiver/player), and whether a physical mouse or remote gesture was used when relevant.
3. State expected vs. actual behavior, concise numbered reproduction steps, frequency and whether chat remained correct. If possible provide a minimal sanitized console excerpt (not a full console dump) or cropped screenshot.
4. Use the [GitHub issue chooser](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/issues/new/choose) for bug reports or feature requests. Do not include names of real players/private actors, campaign URLs or exports, access tokens, IDs, credentials, session cookies, private chat/dice outcomes or copyrighted rulebook excerpts. Public GitHub issues are visible to others. If a report cannot be sanitized, use an existing private maintainer contact channel instead of posting it publicly.

For a privacy issue, stop the affected workflow and preserve the evidence privately; share only a safe reproduction and general impact publicly. For outages or hosting account problems, work with the hosting provider rather than disclosing account details here.
