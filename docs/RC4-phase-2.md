# RC4 Phase 2 — Targeted Combat preview (dev.3)

## Scope
Targeted, physical combat for existing character, NPC, and creature actors in Foundry v14. Manual Attack, Damage, Resistance and Resolve Damage workflows remain available. No change to core D6 totals, Wild Die, Hero Point attack spending, existing weapon damage formulas, armor penalties, injury escalation or template data. No new copyrighted game text or artwork. Vehicle/scaled damage, ranged modifiers, line of sight, area/multi-target attacks, exceptional hit effects and PSI-related combat are still adjudicated manually.

## Player or GM
1. Select exactly one other character, NPC or creature **target token** on the current canvas using Foundry's targeting tool, not merely token selection. The system rejects zero targets, multiple targets, vehicle targets or a dead/defeated target.
2. Open the attacker's Inventory, choose a weapon and click **Targeted attack**.
3. Choose Readied or Surprised stance and review the proposed difficulty. If you cannot observe the target actor, enter the Lawgiver's difficulty instead; no private defense data is revealed automatically. Adjust for the circumstances. Dice modifier, Basic Actions, Hero Points, armor penalties and tracked ammunition work as in the manual attack.
4. Roll. The final total, including an accepted Wild Die explosion, determines the recorded attack result. A miss closes the request without a damage roll. A partial or successful hit is sent privately to the Lawgiver rather than silently changing the target.

Targeted attack/damage rolls and associated notices use a GM whisper, irrespective of the user's ordinary-roll visibility selection; the dialog discloses this. The existing manual rolls retain their visibility behavior. The Lawgiver reviews the submitted roll and DN; this is not an anti-cheat mechanism.

## Lawgiver
1. Click **Review & resolve damage (LG)** on the targeted attack chat request, or use **Review pending targeted attacks (LG)** on the Lawgiver tab. Only the active GM can resolve a request.
2. Verify the attack outcome and difficulty (including the current target defense baseline), explicitly allowing a partial hit if appropriate. A confirmed miss performs no damage. A confirmed Cannon Fodder hit can instead mark the target defeated after confirmation.
3. The system rolls damage using the attack-time weapon damage pool, then resistance using the target's STR plus equipped armor. Review both dice messages and proposed injury, including Just a Flesh Wound where available.
4. Confirm **Apply injury**. Damage is applied to the original token's actual Actor (including synthetic unlinked Actor). Linked tokens share their Actor and therefore share changes. The optional Hero Point spend is in the same actor update. Cancelling before rolling leaves the request pending; declining after damage rolls closes it without applying injury. No automatic reroll.
5. Requests have persistent state and an applied receipt on the target actor. The active-Lawgiver restriction plus reservation state, exact UUID and target-state checks prevent normal duplicate or stale application. Interrupted writes require manual review rather than automatic retry. Requests do not migrate existing actor data; the receipt is a system flag created only as part of a confirmed targeted update.

## Acceptance tests in a disposable world (backup before installation)
- Target zero, one, or two tokens; confirm only a single eligible target permits a roll. Check target selection is distinct from control/selection, and linked/unlinked token behavior.
- Check defense stance defaults, player without observer access, DN override, normal attack, tracked ammo, cancel, hero points and a Wild 6 explosion. Confirm final exploded total in the request.
- Try miss, exact-DN partial (declined and allowed), hit and exceptional success. Check damage/STR formula, armor resistance, escalation and Flesh Wound spend.
- Confirm cancelling before/after damage does not write target state. Try reviewing as non-GM, inactive/secondary GM, and active Lawgiver. Reopen applied chat request: no second damage. Delete or change target token during review: no automatic update.
- Verify Cannon Fodder quick defeat does not set death.
- Repeat the portrait gallery and sheet navigation checks from dev.2. Verify console, optional DSN module, and existing manual weapon and vehicle workflows.

## Current test coverage and limitations
Offline tests exercise the combat helper logic and mocked Foundry adapter, including permission checks, exact token identity, whisper mode, partial outcomes, armor, injury, Hero Point spend, cancel, quick defeat, reservation, duplicate application, stale target and interrupted writes. Actual Foundry VTT testing is still required, especially player-to-GM permissions, actor flags on synthetic tokens, chat rendering and Foundry dice notifications. Automated attack, damage and resistance pools are capped at 300 pips (100D), while manual tools remain available for unusual values. A zero resistance total, invalid target state, or changed source weapon is flagged for manual resolution. Rule interpretation is unchanged from the existing project logic rather than a new rulebook implementation.

Not a stable release. RC4 dev.2 remains the verified UI preview and should remain installed in existing campaign worlds until this combat preview completes live acceptance.
