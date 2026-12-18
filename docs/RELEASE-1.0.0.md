# 1.0.0 — stable release preparation (unpublished)

Candidate: 1.0.0, based on the live-tested 1.0.0-rc.5 code. This build changes only metadata and documentation. RC5 was verified on Foundry v14 build 371 in private QA. The exact 1.0.0 archive is locally verified only; private smoke testing and owner approval remain before publication.

## Repairs
- A non-GM ordinary blind actor roll has one hidden result; it does not prompt the roller to explode an eligible failed six, roll extras automatically, award bonus Hero Points, or announce eligibility through a separate message. The Lawgiver sees the original DN, result and faces, and can adjudicate privately.
- The notice appears before evaluation for every non-GM blind check, regardless of result. Explicit pre-roll HP use and tracked ammo remain unchanged. GM-initiated blind rolls still allow the GM to make the explosion choice and decide when to announce consequences.
- Blind system dice intentionally bypass Dice So Nice animation for both player- and GM-originated rolls. The authoritative chat message remains in Foundry's blind mode. Other modes retain 3D support and fallback.
- Marketplace acquisition, PSI activation and vehicle hit-location automation stop before rolling in blind mode for everyone, because their observable effects would disclose secret outcomes. Use Lawgiver adjudication or a non-blind mode for these workflows. PSI activation/backlash messages preserve the captured non-blind mode. Manual damage/resistance explicitly use the selected mode.
- Targeted attacks retain their established GM-whisper mode and now explicitly say the attacker and Lawgiver can view the attack. Only the GM can review and confirm injury.

## Coverage and limits
RC5’s two repaired runtime modules and expanded deterministic regression tests are verified locally; the 1.0.0 candidate preserves all RC5 runtime bytes. Dice math, schemas, artwork, styles, templates and localization are unchanged. This addresses ordinary UI disclosure; it is not a server-side anti-cheat guarantee, because dice evaluated in a player's browser may be inspectable by that player. Lawgiver adjudication of a player's eligible blind explosion is manual, not an automated GM request or reward. A GM may use private manual dice and decide when to announce effects or adjust HP.

Step 70 verified live public, private-to-GM, self-only and blind chat delivery with Dice So Nice 6.4.6 active, plus an immediate-chat public smoke test. Dice So Nice texture loading failed in the remote browser even after normal reload; independent desktop animation synchronization and private non-blind animation visibility remain unverified. A healthy Dice So Nice renderer is still needed for 3D. Do not interpret chat tests as certification of 3D. No new world migration introduced. Back up worlds and retain the exact previous ZIP. Historical RC1–RC4 notes describe prior snapshots, not current installation status.
