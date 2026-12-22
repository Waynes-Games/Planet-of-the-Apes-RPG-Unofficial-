# Planet of the Apes RPG — D6MV (Unofficial)

A fan-maintained standalone D6MV game system for Foundry Virtual Tabletop v14. It is not an official adaptation, endorsement or substitute for the game rulebook. No other game system is required.

## Stable release: v1.1.0

**Requires Foundry v14.** Tested on hosted build 14.371. Dice So Nice is optional (6.4.6 was used in QA).

- [Download v1.1.0](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/releases/tag/v1.1.0) — use the published system-only ZIP or the version-pinned manifest.
- [Install or upgrade safely](docs/INSTALL.md) — local Foundry, The Forge, checksums and rollback.
- [Player quick start](docs/PLAYER-GUIDE.md) — open a character, roll dice and use inventory.
- [Lawgiver guide](docs/LAWGIVER-GUIDE.md) — ownership, combat review, privacy and world setup.
- [Troubleshooting and support](docs/TROUBLESHOOTING.md) — including actor-sheet/window and optional dice issues.
- [Release notes](docs/RELEASE-1.1.0.md) — accepted limitations and scope.

The published v1.1.0 package is fixed. Documentation on the default branch may be newer than the documentation bundled with the release. Do not install a ZIP built from the moving default branch in place of the exact published asset.

## Development candidate: v1.2.0-dev.2 (token enhancements; Step 90 QA repair)

See [themed token frames and preserved movement facing](docs/TOKEN-ENHANCEMENTS.md). This candidate requires Foundry v14 live acceptance; it does not replace the stable v1.1.0 release.

## What's included

- Character, NPC, creature and vehicle sheets with organized sections, portrait and token selection, and GM-only controls.
- Character creation and archetype records, advancement, XP and Hero Points, inventory, equipment, marketplace and configurable weapon/ammunition records.
- Wild Die and standard dice, distinct chat colors, numeric Omega results, and eligible Wild Die explosion chains.
- Optional 3D animation for non-blind system rolls, immediate authoritative chat results, and a fallback if the renderer does not initialize. Blind system rolls intentionally use chat only.
- Targeted physical attacks with private Lawgiver review, armor-inclusive resistance and explicit injury confirmation on the selected token. Manual attack, damage and resistance remain available.
- PSI, trauma, vehicle, NPC generation and GM-created world compendium tools. The system ships no precompiled world database. Review generated records and pack permissions.
- The existing set of 92 portrait slots; many are preview-quality artwork. See the historical portrait provenance note.


## Before your first game

1. Install into a disposable Foundry v14 world using the [installation guide](docs/INSTALL.md).
2. The Lawgiver creates actors and items, checks ownership, and reviews generated records. Use the [Lawgiver guide](docs/LAWGIVER-GUIDE.md).
3. Players open an owned actor, use **Attributes & Skills** to roll, and consult the [player guide](docs/PLAYER-GUIDE.md) for dice and targeted attacks.
4. Keep world backups and the previous system archive for upgrades. Optional 3D dice are not required; the colored chat result is authoritative.

## Known limitations and support

- Physical desktop resizing and minimize/restore passed acceptance; a remote-browser outward drag discrepancy has not been resolved.
- Independent 3D dice rendering and synchronization remain uncertified. Blind system rolls intentionally use chat only. For roll visibility and automation exceptions, see the [player guide](docs/PLAYER-GUIDE.md).
- Some rule interpretation and exceptional effects require Lawgiver adjudication. The system does not automate the entire rulebook.
- If you find a problem, read [troubleshooting](docs/TROUBLESHOOTING.md) first, then search [open issues](https://github.com/Waynes-Games/Planet-of-the-Apes-RPG-Unofficial-/issues). Use the appropriate issue template and provide a minimal, sanitized reproduction. Do not post campaign data, account details, credentials or rulebook material.

For developers: [build and deployment](DEPLOY.md), [acceptance checklist](docs/TEST-CHECKLIST.md), and [portrait provenance](docs/RC4-portrait-provenance.txt). Historical RC and 1.0.0 documents describe earlier development snapshots, not current installation instructions.

<details>
<summary>Actor-window development history (RC2–RC5)</summary>

### RC2 actor window
Native Actor window resizing is enabled. Compact sheet layout is based on the sheet width, with a minimum usable internal panel and outer scrolling for unusually short windows. Item sheets, dice mechanics and combat logic are unchanged.

### RC3 resize grip
RC2 live QA confirmed compact themes and controls but did not certify expansion from compact windows. RC3 adds viewport-aware minimum dimensions, a visible 22px native resize grip separated from scrollbars, and resets the newly selected actor tab to its top. RC3 live QA confirmed minimum size, separate grip, tab scrolling and themes. Long outward drags remained unverified in the remote browser. Minimize/restore failed on both the Scientist and Vehicle fixtures: the expanded window had the correct width but lost its height.

### RC4 minimize/restore repair
Actor windows remember their last expanded layout dimensions before calling the native minimize method. After the native maximize method completes, the sheet reapplies that size through the documented Foundry setPosition API, bounded by the current viewport. Minimum CSS sizing is also suspended during the maximizing transition. No custom pointer handlers, item sheet changes, gameplay logic or data schema changes. RC4 live private QA reproduced the lost height on full-size Scientist and Vehicle sheets, and the compact Scientist restore lost width. RC4 is rejected for release.

### RC5 actor frame lifecycle repair
An actor-only frame tracker observes actual minimize/maximize classes and expanded box resize notifications, plus passive header double-click capture. After the native transition has cleared, it requests the last expanded size with Foundry setPosition, checks two consecutive browser frames, and retries at most once if native layout overwrites the result. Observers, pending frames and listeners are disposed on close. The public minimize/maximize method path uses the same tracker. Normal resize handling, sheet themes, item sheets, gameplay and data schema are unchanged.

The deterministic lifecycle tests simulate the measured native bypass and late size overwrite; the included HTML fixture is an optional DOM-level rehearsal, not a Foundry world. Prior live RC5 GM/player settled restore and a player roll passed; a physical desktop tester reported smooth outward resize and minimize/restore. A supplemental remote-browser outward drag did not produce the requested expansion and later changed to minimum geometry. Its cause remains unconfirmed; this is an accepted known limitation, not a confirmed fix. Independent 3D dice visualization also remains uncertified; chat results are authoritative. See [1.1.0 release notes](docs/RELEASE-1.1.0.md).


</details>
