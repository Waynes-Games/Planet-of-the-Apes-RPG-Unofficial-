# RC4 Phase 1 — Sheet interface preview (development only)
This branch preserves the RC3 document schemas, rules, numeric roll behavior, item action handlers, and form field names. It adds an original earth-toned sheet design, in-window portrait and identity header, actor-specific navigation, item groups, GM-only controls, item sheet navigation, and scoped chat styling.

No Foundry world is migrated by this change. Keep the published RC3 release intact. The development manifest is intentionally marked `1.0.0-rc.4-dev.1` and is not a Forge release. The source repository does not currently include the separate portrait WebP assets; these must be restored from the project's existing authorized asset set before a complete release is built. No new copyrighted game artwork or game text is added.

## Automated checks
Run `node --check` for each script and `node tests/sheet-ui.mjs` alongside all existing tests. The new test checks tab selection/fallback, tab visibility state, species styling, grouping without dropping items, and preservation of the RC3 form field and action identifiers.

## Live v14 acceptance checklist
Test only in a duplicate world with your existing RC3 artwork installed:
- Character, NPC, creature and vehicle headers, portrait and token artwork, name edits and species accents.
- Each tab selected, then edit a value and confirm the same tab remains active after re-render; scroll long skill and inventory lists with header/navigation visible.
- GM vs player: Lawgiver tab and LG actions only as GM; character-owned edits and standard rolls still work.
- Attributes and skills, defense and resistance, PSI activation and recovery, advancement, mementos, marketplace and inventory operations.
- Weapons, ammunition, reload, vehicle maneuver/pursuit, damage/repair, crew and cargo.
- All seven item types: fields save on change, action buttons work, item group counts are correct, item names containing special characters display safely.
- Check Dice So Nice and original numerical roll totals, portrait gallery, compendiums, item drag/drop, world restart, and console.
- Verify the actor/item sheet at normal and narrow window widths and with a long character name.

Automated target resolving and direct damage application are reserved for the following RC4 development phase. No automatic publishing or installation should occur from this branch.
