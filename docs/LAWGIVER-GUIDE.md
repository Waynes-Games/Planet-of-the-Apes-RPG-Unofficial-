# Lawgiver quick start (GM) — v1.1.0

The Lawgiver is the Foundry game master. This is an unofficial system; use your own rulebook to adjudicate rules and cases the software does not automate.

## Prepare a world

1. Follow [installation](INSTALL.md), keep backups, and begin in a disposable world on Foundry v14.
2. Create character, NPC, creature and vehicle actors as appropriate. Use **Create new character** where offered, or use the actor's **Lawgiver** tab for character library, NPC and compendium tools. Review generated records; do not assume a template is complete.
3. Use the Actor directory's ownership configuration to give each player permission only for intended actors. Check actor and token ownership in a separate ordinary player session; GM access is not proof of player access.
4. Review attributes/skills in pips, HP, equipment/ammo, armor, portrait and prototype token artwork. The library/compendium tools create world records; review permissions before sharing. No precompiled world database is shipped.
5. Ask each player to complete the [player quick start](PLAYER-GUIDE.md). Confirm basic chat dice before optional modules or 3D visuals.

## Review a targeted attack

Targeted attacks are for one eligible character token and are sent as a GM whisper to the attacker and Lawgiver. They are **not** blind rolls. The review remains Lawgiver-only.

- Use **Review pending targeted attacks (LG)** in the Lawgiver tab. Check the named target, declaration, stance and DN against the scene; verify applicable armor/resistance.
- Review the result and confirm injury only when appropriate. Apply the result once, to the intended token actor. For unlinked tokens, verify the actual token-specific actor rather than a different directory actor.
- Use manual attack, damage and resistance tools for exceptional cases, multiple targets, range/line-of-sight judgment, vehicle/scaled targeted attacks, or special effects not covered by the automation.
- See [targeted combat development notes](RC4-phase-2.md) for detailed historical implementation context.

## Protect roll privacy

For an ordinary player blind check the original dice and difficulty are visible only to the Lawgiver. Adjudicate Wild Die effects privately; do not send outcome-dependent hints or accidentally reveal hidden chat in screenshots. The system suppresses automatic player explosion prompts and automatic bonus HP for this mode. Explicit preselected spending remains possible.

If a player wants marketplace, PSI or vehicle hit-location automation while using blind mode, arrange manual adjudication or explicitly agree to switch modes. Do not promise blind behavior for a targeted attack. Verify ordinary public/private/self/blind visibility in separate accounts using sanitized test data.

## Maintain the campaign

- Keep system and world backups separate. Do upgrades in QA with downtime where the system installation is shared; never restore a world without the owner's approval.
- Keep optional modules and client settings recorded. A renderer problem should not require broad production module changes.
- For release acceptance, use the [full checklist](TEST-CHECKLIST.md), including separate player and Lawgiver sessions. Record pass, fail, prior evidence or deferred for each result. Do not call the accepted remote resize or optional 3D limitations fixed.
- Triage user reports with [troubleshooting](TROUBLESHOOTING.md) and reproduce with a disposable actor. Restore temporary permissions and resources after QA.
