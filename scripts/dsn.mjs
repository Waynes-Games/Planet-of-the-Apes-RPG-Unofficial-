import {applyOmegaAppearance,registerDiceColors,registerOmega,OMEGA_SYSTEM} from "./dice.mjs";

// Keep the Foundry chat document authoritative. DSN >=6.4.4 can animate an
// already-posted Roll using the document's exact visibility; a missing or
// failed renderer must never delay the rules workflow or create a second roll.
const MODULE="dice-so-nice", SYSTEM="pota-d6mv";
export function createDiceSoNiceBridge({isActive,getDice3d,loadDiceSystem,animationsEnabled=()=>true,warn=console.warn}={}){
 let ready=null, omega=false, animationFailed=false;
 const report=(message,error)=>{try{warn(`POTA Dice So Nice: ${message}`,error);}catch{}};
 async function initialize(dice3d){
  if(!isActive()||!dice3d||ready===dice3d)return;
  ready=dice3d;omega=false;animationFailed=false;
  try{registerDiceColors(dice3d);}catch(error){report("Theme registration failed; using inline colors.",error);}
  try{
   const {DiceSystem}=await loadDiceSystem();
   await registerOmega(dice3d,DiceSystem);
   // A failed or unfinished preload leaves the normal numeric d6 available.
   if(typeof dice3d.preloadPresets==="function")await dice3d.preloadPresets(OMEGA_SYSTEM);
   if(ready===dice3d)omega=true;
  }catch(error){report("Omega preset unavailable; numeric Wild Die and chat Ω remain usable.",error);}
 }
 function decorate(roll,colors){
  return applyOmegaAppearance(roll,colors,Boolean(isActive()&&omega&&ready===getDice3d()));
 }
 async function postRoll(roll,data={},options){
  if(!isActive())return roll.toMessage(data,options);
  // DSN's supported creation-time skip flag prevents its normal chat hide hook.
  // Preserve existing flags and the caller's Foundry messageMode unchanged.
  const flags={...data.flags,[MODULE]:{...data.flags?.[MODULE],skip:true}};
  const message=await roll.toMessage({...data,flags},options);
  // A genuine document, not a fabricated visibility payload, is required. Never
  // retry toMessage or re-evaluate a Roll on an animation error.
  let dice3d;
  const failed=error=>{
   if((!dice3d||ready===dice3d)&&!animationFailed){animationFailed=true;report("Animation failed; subsequent rolls use chat only until reload.",error);}
  };
  try{
   dice3d=getDice3d();
   if(!message?.id||!message.isRoll||animationFailed||!ready||dice3d!==ready||typeof dice3d.animateRoll!=="function"||!animationsEnabled())return message;
   // No messageMode override: the DSN 6.4.4+ API honors message.author,
   // speaker, whisper and blind from the persisted chat document. In particular
   // a private/blind roll must never be promoted to public animation.
   void Promise.resolve(dice3d.animateRoll(roll,message)).catch(failed);
  }catch(error){failed(error);}
  return message;
 }
 return {initialize,decorate,postRoll};
}

// Dependencies are resolved lazily so tests and clients without DSN can import
// this module without loading optional modules or referencing globals at startup.
export const diceSoNice=createDiceSoNiceBridge({
 isActive:()=>Boolean(game.modules?.get(MODULE)?.active),
 getDice3d:()=>game.dice3d,
 loadDiceSystem:()=>import(foundry.utils.getRoute("modules/dice-so-nice/api.js")),
 animationsEnabled:()=>game.settings.get(SYSTEM,"dsnAnimations")!==false,
});
export const postRoll=(roll,data,options)=>diceSoNice.postRoll(roll,data,options);
