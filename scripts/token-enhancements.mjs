// Native Foundry v14 token rings and movement hooks. No canvas ticker, texture
// downloads during movement, token refresh handlers, keyboard interception, or movement updates.
import {actorTheme} from "./sheet-ui.mjs";
import {createTokenArtworkResolver, localTokenArtwork} from "./token-artwork.mjs";

export const TOKEN_SYSTEM_ID = "pota-d6mv";

// Warm metals, earth tones and worn fabric drawn from the actor sheet palettes.
export const framePalettes = Object.freeze({
  gorilla: "#75885b", chimpanzee: "#518978", orangutan: "#bd8950",
  human: "#b77d5c", tribal: "#ad6b44", astronaut: "#779dbb",
  mutant: "#a183b3", beast: "#9f855b", neutral: "#9d9583"
});
export const frameRoles = Object.freeze({
  guardian: "#f4c58d", scholar: "#a7e1d7", civic: "#f5d9a3",
  command: "#f0d078", explorer: "#bfe0a3", technical: "#afdcfc",
  neutral: "#d2c6a9"
});
const supportedTypes = new Set(["character", "npc", "beast"]);
const STATIC_RING_EFFECT = 1; // TokenRing.effects.ENABLED, no animated effects
const FLAG = "tokenFrame";
const mix = (a, b, weight) => "#" + [1,3,5].map(i =>
  Math.round(parseInt(a.slice(i,i+2),16)*(1-weight) + parseInt(b.slice(i,i+2),16)*weight)
    .toString(16).padStart(2,"0")).join("");

export function tokenFrameTheme(actor) {
  if (!supportedTypes.has(actor?.type)) return null;
  const {species, archetype, culture} = actor.system ?? {};
  const {palette, role} = actorTheme({type:actor.type, name:actor.name, species, archetype, culture});
  const speciesColor = framePalettes[palette] ?? framePalettes.neutral;
  const roleColor = frameRoles[role] ?? frameRoles.neutral;
  return {
    palette, role,
    ringColor: mix(speciesColor, roleColor, .38),
    backgroundColor: mix(roleColor, "#24231f", .60)
  };
}

const color = value => typeof value === "string" ? value.toLowerCase() : value;

// Refresh only an unchanged managed ring. Preserve custom art and user edits.
// The original portrait itself is never edited. Bundled tokens use a derived
// transparent native ring subject and (on Forge) the verified same-art CDN URL.
export function tokenFrameUpdate(data, actor, artwork=localTokenArtwork) {
  const theme = tokenFrameTheme(actor);
  if (!theme || !data) return null;
  const ring = data.ring ?? {};
  const previous = data.flags?.[TOKEN_SYSTEM_ID]?.[FLAG];
  const ringColor = color(ring.colors?.ring), backgroundColor = color(ring.colors?.background);
  const subject = ring.subject?.texture || null;
  if (Number(ring.subject?.scale ?? 1) !== 1 || subject !== (previous?.subjectTexture||null)) return null;
  if (previous) {
    if (!ring.enabled || ringColor !== previous.ringColor || backgroundColor !== previous.backgroundColor
        || ring.effects !== STATIC_RING_EFFECT
        || previous.sourceTexture && data.texture?.src !== previous.sourceTexture) return null;
  } else if (ring.enabled || ringColor || backgroundColor
      || ![undefined, null, 0, STATIC_RING_EFFECT].includes(ring.effects)) return null;
  const resolved=artwork.resolve(data.texture?.src);
  // Never add an unresolved bundled image to the native ring renderer.
  if(resolved.kind==="unavailable") return null;
  const bundled=resolved.kind==="bundled";
  const stamp={ringColor:theme.ringColor,backgroundColor:theme.backgroundColor};
  if(bundled) Object.assign(stamp,{
    subjectTexture:resolved.subject,sourceTexture:resolved.source,
    originalTexture:previous?.originalTexture??data.texture?.src
  });
  if(previous && Object.keys(stamp).length===Object.keys(previous).length
      && Object.keys(stamp).every(k=>stamp[k]===previous[k])) return null;
  const patch={
    "ring.enabled":true,"ring.colors.ring":theme.ringColor,
    "ring.colors.background":theme.backgroundColor,"ring.effects":STATIC_RING_EFFECT,
    [`flags.${TOKEN_SYSTEM_ID}.${FLAG}`]:stamp
  };
  if(bundled) {
    patch["ring.subject.texture"]=resolved.subject;
    if(data.texture?.src!==resolved.source) patch["texture.src"]=resolved.source;
  }
  return patch;
}

// This hook runs on the initiating client. Change only the documented mutable
// autoRotate field. Native paths, collision, vision, animation, ownership and
// explicit rotation (Shift+arrows / Shift+wheel) remain under Foundry's control.
export function preserveTokenFacing(movement, preserve = true) {
  if (preserve && movement) movement.autoRotate = false;
}

const sourceOf = token => token.toObject(true);
const actorOf = (token, currentGame) => token.actor ?? currentGame.actors?.get(token.actorId);
export function planSceneFrames(documents, user, currentGame, artwork=localTokenArtwork) {
  const updates = [];
  for (const token of documents) {
    if (!token?.id || !token.canUserModify(user,"update")) continue;
    const patch = tokenFrameUpdate(sourceOf(token), actorOf(token,currentGame), artwork);
    if (patch) updates.push({_id:token.id,...patch});
  }
  return updates;
}

export function registerTokenEnhancements({hooks = Hooks, currentGame = game,
  getCanvas = () => canvas, artwork = createTokenArtworkResolver(), notify = {
    info: message => ui.notifications.info(message),
    warn: message => ui.notifications.warn(message),
    error: message => ui.notifications.error(message)
  },
  confirm = options => foundry.applications.api.DialogV2.confirm(options)} = {}) {
  currentGame.settings.register(TOKEN_SYSTEM_ID,"preserveTokenFacing",{
    name:"Token movement: preserve facing",
    hint:"Keep the token's facing while moving. Select an owned token and use Shift + arrow keys to rotate manually. Turn off to use Foundry's normal automatic-facing preference.",
    scope:"client", config:true, type:Boolean, default:true
  });
  currentGame.settings.register(TOKEN_SYSTEM_ID,"autoTokenFrames",{
    name:"Token artwork: theme new tokens",
    hint:"Add static species and archetype rings to new character, NPC and creature tokens. Existing custom rings and vehicle artwork are left unchanged. This does not retroactively edit scenes.",
    scope:"world", config:true, type:Boolean, default:true
  });

  hooks.on("ready",()=>{void artwork.prepare();});

  hooks.on("preMoveToken", (_token, movement) => {
    preserveTokenFacing(movement,currentGame.settings.get(TOKEN_SYSTEM_ID,"preserveTokenFacing"));
  });

  hooks.on("preCreateToken", token => {
    if (!currentGame.settings.get(TOKEN_SYSTEM_ID,"autoTokenFrames")) return;
    const patch = tokenFrameUpdate(sourceOf(token),actorOf(token,currentGame),artwork);
    if (patch) token.updateSource(patch);
  });

  // The explicit scene action is the only operation that writes existing tokens.
  // Selected owned tokens for players; selection or current scene for the GM.
  let busy = false;
  async function applySceneFrames() {
    if (busy) return;
    busy = true;
    try {
      const view = getCanvas(), scene = view?.scene, user = currentGame.user;
      if (!view?.ready || !scene || !user) return;
      const selected = view.tokens?.controlled ?? [];
      if (!selected.length && !user.isGM) {
        notify.info("Select an owned token to apply a POTA frame."); return;
      }
      const documents = selected.length ? selected.map(t=>t.document) : Array.from(scene.tokens);
      const ids = documents.map(t=>t.id);
      const allAssetsReady = await artwork.prepare();
      if (getCanvas()?.scene?.id !== scene.id) {notify.warn("The active scene changed. Try again.");return;}
      if (!allAssetsReady) notify.warn("Some bundled Forge token assets could not be verified. Those tokens will be skipped; retry after the asset library is available.");
      const planned = planSceneFrames(documents,user,currentGame,artwork);
      if (!planned.length) {
        notify.info("No eligible unframed or unchanged POTA frames to update."); return;
      }
      const approved = await confirm({
        window:{title:"Apply POTA token frames"},
        content:`<p>Apply or update themed frames on ${planned.length} eligible token(s) ${selected.length ? "in your selection" : "in the current scene"}?</p><p>Custom or manually edited rings and token movement settings are preserved. Bundled token art uses a transparent subject and the verified original portrait path. Archetype color may be visible to players.</p>`,
        rejectClose:false
      });
      if (!approved) return;
      if (getCanvas()?.scene?.id !== scene.id) {
        notify.warn("The active scene changed. Select your tokens and try again."); return;
      }
      // Re-read the original selection after confirmation; don't overwrite a
      // ring changed by another client while the confirmation was open.
      const plannedIds = new Set(planned.map(p=>p._id));
      const updates = planSceneFrames(ids.filter(id=>plannedIds.has(id)).map(id=>scene.tokens.get(id)).filter(Boolean),
        currentGame.user,currentGame,artwork);
      if (!updates.length) { notify.info("No remaining eligible tokens."); return; }
      const changed = await scene.updateEmbeddedDocuments("Token", updates);
      notify.info(`POTA token frames applied: ${changed.length}.`);
    } catch (error) {
      console.error("POTA | Token frame update failed",error);
      notify.error("Could not apply POTA token frames. Check the console and token permissions.");
    } finally {
      busy = false;
    }
  }

  hooks.on("getSceneControlButtons", controls => {
    const tools = controls.tokens?.tools;
    if (!tools) return;
    tools.potaTokenFrames = {
      name:"potaTokenFrames", title:"Apply POTA token frames",
      icon:"fa-solid fa-circle-user", order:Object.keys(tools).length,
      button:true, visible:true, onChange:() => { void applySceneFrames(); }
    };
  });
}
