# Planet of the Apes RPG — D6MV (Unofficial)

An unofficial fan-maintained standalone D6MV system for Foundry Virtual Tabletop v14. It is not an official adaptation, endorsement or substitute for the game rulebook.

## Version 1.0.0 — release-preparation candidate

Prepared from the live-tested RC5 system. This versioned build changes release metadata and documentation only; the runtime scripts, templates, localization, styles, artwork, numerical formulas and data schemas are identical to RC5. RC5 corrects result-dependent prompts and side effects for blind rolls and uses chat-only delivery for blind dice. This package is not certified or published stable until the release gates are met. Check the project's releases page for publication status; do not install an unpublished candidate in a production world.

- Foundry v14 is required; tested hosted environment: v14 Stable build 371.
- Optional Dice So Nice integration was exercised with version 6.4.6. The system works without the module. With the module active, Step 70 verified public, GM-private, self-only and blind chat delivery in separate GM/player connections. 3D texture loading failed in the remote test environment; animation synchronization remains unverified.
- No automatic background installation, world migration or dependency on a separate RPG system.
- Keep a world backup and previous system archive before upgrading.

## What's included

- Character, NPC, creature and vehicle sheets with organized sections, portrait and token selection, and GM-only controls.
- Character creation and archetype records, advancement, XP and Hero Points, inventory, equipment, marketplace and configurable weapon/ammunition records.
- Wild Die and standard dice, distinct chat colors, numeric Omega results, and eligible Wild Die explosion chains.
- Optional 3D animation for non-blind system rolls, immediate authoritative chat results, and a fallback if the renderer does not initialize. Blind system rolls intentionally use chat only.
- Targeted physical attacks with private Lawgiver review, armor-inclusive resistance and explicit injury confirmation on the selected token. Manual attack, damage and resistance remain available.
- PSI, trauma, vehicle, NPC generation and GM-created world compendium tools. The system ships no precompiled world database. Review generated records and pack permissions.
- The existing set of 92 portrait slots; many are preview-quality artwork. See the historical portrait provenance note.

## Quick start

1. Install the system in a disposable Foundry v14 world first; see [installation](docs/INSTALL.md).
2. As GM, create actors and items or use the existing starter/library tools. Check the actor's ownership and item details.
3. Use the Attributes & Skills section to roll. Die codes are entered in pips (for example, 3D+1 = 10). Set the difficulty and modifiers in the roll dialog.
4. For a targeted attack, select exactly one eligible target token and use **Targeted attack** in Inventory. The Lawgiver reviews and confirms the outcome before injury is applied. See [targeted combat](docs/RC4-phase-2.md).
5. For optional 3D dice, enable Dice So Nice in the world, then use the system's client color preferences and **Dice So Nice: animate my system rolls** setting. If the renderer fails, leave the chat fallback enabled or disable system-roll animation per client.

## Support and known limits

- Dice So Nice is optional and browser-dependent. Chat results remain usable if its external assets or renderer fail. A matching 3D result between independent desktop clients requires visual acceptance; automated tests alone cannot certify the renderer.
- Ordinary non-GM blind checks send one result to the Lawgiver. No outcome-dependent explosion prompt, extra roll, or automatic bonus Hero Point is emitted to the roller. The Lawgiver sees the roll and DN and may privately adjudicate an eligible explosion and award HP when appropriate; GM-originated blind checks may still use the GM-only explosion choice. Explicit preselected HP spending and ammunition consumption are unchanged. Blind system dice are chat-only; the optional renderer is not invoked. This protects the normal UI, not against someone inspecting their own browser internals.
- Marketplace acquisition, PSI activation and vehicle hit-location automation are blocked before rolling in blind mode, because observable state or dialogs could reveal the outcome. Use an ordinary blind check and let the Lawgiver adjudicate manually, or deliberately choose a non-blind mode for automation. Targeted attacks explicitly use a GM whisper visible to the attacker and Lawgiver, even if ordinary rolls are set to blind. Exceptional effects, range/line of sight, multiple targets, vehicle/scaled targeted combat, many special weapon/PSI effects and other adjudication are manual. This system is not a complete automated implementation of every game rule.
- No official rulebook text, art, adventures or game levels are added by this release preparation. Only distribute materials for which you have appropriate rights.

For acceptance, see [TEST-CHECKLIST](docs/TEST-CHECKLIST.md) and [release scope](docs/RELEASE-1.0.0.md). RC1–RC4 documents in docs/ describe historical development snapshots; their earlier version/status statements are not current installation instructions.
