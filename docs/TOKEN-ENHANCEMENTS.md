# Token enhancements (v1.2.0-dev.2)

This is a development build for a disposable Foundry VTT v14 test world. The
accepted v1.1.0 package and release tag remain unchanged.

## Themed token frames

The system uses the same species and archetype role classification as the actor
sheet, and the native Foundry Dynamic Token Ring renderer. A two-tone metal/earth
palette is chosen using species and role:

| Species / culture | Frame inspiration |
| --- | --- |
| Gorilla | Weathered olive / iron |
| Chimpanzee | Patinated green / bronze |
| Orangutan | Antique gold / bronze |
| Tribal or other human | Terracotta / leather |
| Astro-naut | Brushed blue steel |
| Mutant | Desaturated violet / stone |
| Beast | Sandstone / bone |
| Unknown | Warm neutral |

Guardians, scholars, civic roles, commanders, explorers and technical roles
receive distinct accent tints. Roles within a group share a visual language.
Custom archetypes with unknown roles receive a species-based neutral accent.
Beasts receive their own neutral theme. Vehicles are not automatically ringed,
as their top-down/rectangular images may be unsuited to circular frames.

No original actor image, prototype image, token texture, grid size, rotation,
vision, disposition, ownership or gameplay data is replaced. The native circular
ring combines artwork with the currently selected Foundry ring texture; it is
not a new custom ring atlas or a reproduction of franchise artwork. Existing
custom ring configurations are deliberately left alone. With existing custom
artwork, inspect framing and cropping using Foundry's native token configuration;
artwork with transparent padding works best. Colors can be seen by other players,
so the Lawgiver should avoid revealing a secret archetype through its frame.

### New and already placed tokens

1. In **Configure Settings > Game System Settings**, leave **Token artwork:
   theme new tokens** enabled (world default).
2. Drop a character, NPC or beast Actor onto the map. If its token has no
   custom ring configuration, it receives a static themed ring on creation.
3. For existing tokens, open the **Token Controls** toolbar and click the
   **Apply POTA token frames** button (circle-user icon). Select the intended
   token(s) first. A Lawgiver with nothing selected may frame eligible tokens
   in the current scene; players must select an owned token.
4. Review the count and confirm. Existing configured or manually edited rings
   are skipped. A frame previously applied by POTA can be refreshed after
   changes to species/archetype only if it has not been manually changed.
5. To turn an individual frame off or customize it, open the placed token's
   Image / Dynamic Token Ring configuration. Changing the ring manually
   prevents the POTA tool from overwriting your customization. Disabling the
   game setting stops automatic framing of new tokens; it does not remove
   previously applied rings.

The tool updates ring fields and a system ownership flag, plus the verified
original-art CDN path for a bundled placed token on Forge when needed, in one
embedded-document update per affected scene. It
does not scan or alter other scenes or mass-migrate existing worlds on launch.
The actual ring rendering is native, so lighting, fog of war and disposition
borders remain controlled by Foundry.

### Bundled ring artwork and Forge (Step 90)

The 92 existing WebP portraits remain byte-for-byte unchanged. The build derives
512 × 512 transparent circular PNG subjects with padding for the native ring.
Existing Actor portraits and prototype textures are not rewritten. On Forge
the system attempts two directory listings at startup and uses only validated
CDN URLs returned by Forge's FilePicker (with the documented data-source
fallback). No account URL is guessed or downloaded during movement. If asset
listing is unavailable or incomplete, the affected bundled token is skipped;
the explicit scene tool can retry. A skipped token does not prove its original
texture is loadable. Check the Forge asset library/import path in QA.

Unchanged dev.1-managed rings can be upgraded by the scene tool. Custom rings,
subjects, scaling, disabled rings, and edited managed source art remain protected.
For custom opaque art, a native ring may be obscured; use your own transparent
subject via the native configuration. The flag retains the original texture if
the system applied a canonical URL. Do not persist dev.2 token subjects into a
world that will be reopened under v1.1.0 without removing/resetting those subjects
and restoring the original texture first. Only disposable QA scenes are approved.

Build: run `node tools/restore-portraits.mjs` and
`node tools/build-token-subjects.mjs` (requires ImageMagick). The release packaging
tool performs both automatically. Generated PNGs are not tracked in source.

## Movement and intentional facing

**Token movement: preserve facing** is enabled by default per client.

- Drag, path and ordinary keyboard movement retain the token's current facing.
- To deliberately change direction, select an owned, rotatable token and use
  **Shift + arrow keys** (or Foundry's native Shift + WASD / Shift + wheel).
- Keep Foundry's Lock Rotation / Lock Artwork Rotation disabled if you want
  the visible token art to turn. The system does not toggle those options
  or grant additional permissions.
- If preferred, disable the POTA preserve-facing setting to restore Foundry's
  normal automatic-facing behavior and its core preferences.

The v14 preMoveToken hook sets only its writable autoRotate field to false. It
does not intercept keyboard inputs, replace the movement workflow, send an
extra token update, poll the canvas, disable collisions, remove rulers or change
movement speed. Static rings do not require custom per-frame rendering. No
measured frame-rate or latency improvement is claimed without live QA.

## Development acceptance checklist

Local automated checks: archetype catalog, same-species role accent differences,
fallback/vehicle behavior, native ring update fields, custom and manually edited
ring protection, repeated actions, opt-out, permission filtering, cancel and
single batched updates. These use simulated Foundry hook callbacks.

**Live Foundry v14 / Forge test still required before promotion:**

- [ ] Drop one of each species/culture and several same-species roles. Inspect
      ring clarity at normal map zoom, on dark and light maps, and with custom
      artwork. Verify no portrait replacement or awkward overlap.
- [ ] Place a creature and a vehicle; verify appropriate behavior. Verify
      existing custom rings and manually disabled POTA rings are preserved.
- [ ] Frame selected tokens as player and Lawgiver; confirm/cancel and test
      empty selection as player; confirm the scene-only bulk action as Lawgiver.
- [ ] Drag and move by arrow keys, including diagonal movement. Check that
      facing stays fixed, movement remains smooth, no unexpected rotation
      packets or repeated updates appear, and rulers/walls still work.
- [ ] Rotate in place using Shift + arrows as owner, and verify that a player
      without ownership cannot rotate the token. Check deliberately locked
      artwork. Opt out and check native facing behavior.
- [ ] Test two clients (Lawgiver and player) in the same scene, including hidden
      tokens, vision, fog, overlapping tokens, gridless and hex maps.
- [ ] Test movement with a representative crowded encounter and common modules
      enabled/disabled. Compare visual latency with the accepted v1.1.0 baseline.
- [ ] Check reload, copied tokens, token configuration, console and network
      activity. No production upgrades or release promotion until accepted.

## Reference

- Foundry v14 preMoveToken:
  https://foundryvtt.com/api/v14/functions/hookEvents.preMoveToken.html
- Forge FilePicker: https://forums.forge-vtt.com/t/using-the-filepicker-to-interact-with-the-assets-library/98008
- Foundry v14 controls:
  https://foundryvtt.com/api/v14/functions/hookEvents.getSceneControlButtons.html
- Foundry dynamic token rings:
  https://foundryvtt.com/article/dynamic-token-rings/
- Foundry token rotation and configuration:
  https://foundryvtt.com/article/tokens/
