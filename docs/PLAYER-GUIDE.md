# Player quick start — v1.1.0

This guide explains the software controls, not the RPG rules. The Lawgiver (GM) is responsible for rule interpretation, character permissions and the world setup. You do not need to install a separate system or module as a player.

## 1. Open your character

Join your campaign using the invitation from your Lawgiver. Open your assigned character from the Actor directory or its scene token. If you cannot open or edit it, ask the Lawgiver to check ownership. Do not use another player's actor.

The character sheet has these sections:

| Section | Use |
|---|---|
| Overview | Character identity, species, optional archetype, portrait, condition and resistance |
| Attributes & Skills | Review dice pools and make standard checks |
| Inventory | View equipment, use weapons, manage ammunition or activate applicable PSI items |
| PSI | Review PSI information and resistance |
| Advancement | Review progression and mementos; coordinate changes with the Lawgiver |
| Notes | Store character notes |

Vehicles have their own **Overview**, **Damage & Repair**, **Inventory**, and **Crew & Cargo** tabs. GM-only actions appear to the Lawgiver, not ordinary players.

To make a sheet smaller or larger, drag the separate grip at its lower-right edge. Double-click the title bar to minimize; double-click it again and wait briefly to restore. Scroll inside the active tab. If necessary close and reopen the sheet. See [window troubleshooting](TROUBLESHOOTING.md#actor-sheet-windows).

## 2. Make a check

1. Open **Attributes & Skills** and choose the roll button next to the relevant attribute or skill.
2. Enter the Lawgiver's **Difficulty** (DN; 0 is unopposed), **Dice modifier**, and **Basic actions this round**. Select **Spend 1 Hero Point** only if you intend to spend it.
3. Choose **Roll**. Closing the dialog without rolling cancels the check.
4. Read the chat total and the highlighted Wild Die. The Omega symbol represents a numeric 1; it does not replace the numeric die result. The Lawgiver adjudicates complications.
5. If an eligible non-blind character roll shows the Wild Die Advantage prompt, decide whether to continue the explosion with the Lawgiver. The system posts the continuation and final total, and grants the associated Hero Point when accepted.

Sheet values use pips: `3D+1` is entered as `10`. Do not edit dice pool values just to apply a one-time modifier; use the roll dialog instead. Chat is the authoritative result even if optional 3D visuals disagree or do not appear.

## 3. Use equipment and attack

Open **Inventory** to view your items. A weapon's **Attack** button is a manual roll, and **Damage** rolls damage separately. Use **Reload** if the weapon tracks ammunition and requires reloading. Ask the Lawgiver before editing weapon configuration or resources.

For **Targeted attack**, select exactly one eligible character target using Foundry's targeting control on the scene (targeting is different from selecting or controlling your own token). Click the button on your weapon, review the suggested stance/DN, and apply agreed modifiers. It sends a GM whisper visible to you and the Lawgiver, even if ordinary rolls are set to blind. The Lawgiver reviews damage and confirms any injury; do not run a second manual damage/injury sequence for the same attack. Range, line of sight and exceptional cases require manual adjudication.

## 4. Know who sees the dice

Choose the desired ordinary roll mode in Foundry chat before opening a check.

| Mode | Expected visibility |
|---|---|
| Public | Everyone can see the chat result. |
| Private GM roll | The roller and Lawgiver see the result. |
| Blind GM roll | The Lawgiver sees the result; an ordinary player does not see faces, total or outcome-dependent explosion prompts. |
| Self roll | Only the roller sees the result. |

Blind checks intentionally do not animate in 3D. An ordinary player's blind check does not automatically prompt for explosions or award the outcome-dependent bonus Hero Point. The Lawgiver privately adjudicates. Explicitly committed Hero Point spending or ammunition consumption may still occur. Marketplace acquisition, PSI activation and vehicle hit-location automation are blocked in blind mode to avoid exposing hidden outcomes; use a normal blind check and manual adjudication, or agree to a non-blind mode.

Targeted attacks are the explicitly disclosed GM-whisper exception described above; their review is Lawgiver-only. Respect the campaign's privacy decisions.

## 5. Optional 3D dice

You can play entirely with chat dice. When Dice So Nice is available, your personal system settings include **Planet of the Apes: Wild Die color**, **Planet of the Apes: Standard dice color**, and **Dice So Nice: animate my system rolls**. If visuals fail or are distracting, turn off system-roll animation on your client; you do not need to change the world or other players' settings.

For a problem, send your Lawgiver the symptom, Foundry/system versions if available, and a minimal reproduction without private character or campaign information. See [troubleshooting](TROUBLESHOOTING.md).
