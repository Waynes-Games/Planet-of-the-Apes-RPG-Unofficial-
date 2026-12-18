import {applyOmegaAppearance,registerDiceColors,registerOmega,OMEGA_SYSTEM,selectedDice} from "./dice.mjs";
import {DICE_DISPLAY_FLAG,displayPalette} from "./dice-chat.mjs";

// Keep the Foundry chat document authoritative. DSN >=6.4.4 can animate an
// already-posted Roll using the document's exact visibility; a missing or
// failed renderer must never delay the rules workflow or create a second roll.
const MODULE="dice-so-nice", SYSTEM="pota-d6mv";
const READY_WAIT=20000, ANIMATION_WAIT=30000, MAX_PENDING=4;
export function createDiceSoNiceBridge({
 isActive,getDice3d,loadDiceSystem,animationsEnabled=()=>true,warn=console.warn,notify=()=>{},
 schedule=(fn,ms)=>{const timer=setTimeout(fn,ms);timer?.unref?.();return timer;},cancel=handle=>clearTimeout(handle),
 readinessWait=READY_WAIT,animationWait=ANIMATION_WAIT,maxPending=MAX_PENDING
}={}){
 let ready=null,omega=false,animationFailed=false,readyTimer=null,readinessReported=false,unsupportedReported=false;
 const decorated=new WeakMap(),pending=new Set();
 const report=(message,error)=>{try{warn(`POTA Dice So Nice: ${message}`,error);}catch{}};
 const alert=message=>{report(message);try{notify(`POTA: ${message}`);}catch{}};
 const enabled=()=>Boolean(isActive()&&animationsEnabled());
 function watchReadiness(){
  if(!enabled()||ready||readyTimer!==null||readinessReported)return;
  readyTimer=schedule(()=>{
   readyTimer=null;
   if(enabled()&&!ready&&!readinessReported){
    readinessReported=true;
    alert("Dice So Nice has not initialized. Colored chat dice remain available; 3D can resume if the optional renderer becomes ready.");
   }
  },readinessWait);
 }
 async function initialize(dice3d){
  if(!isActive()||!dice3d||ready===dice3d)return;
  if(readyTimer!==null){cancel(readyTimer);readyTimer=null;}
  // Discard timers for a replaced renderer. Late completions must not poison
  // the new renderer's state or retry the original roll.
  for(const attempt of pending)cancel(attempt.timer);
  pending.clear();
  ready=dice3d;omega=false;animationFailed=false;unsupportedReported=false;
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
  const chosen=selectedDice(colors?.wild,colors?.standard);
  const display=displayPalette(chosen.wild,chosen.standard);
  if(roll?.dice?.length)decorated.set(roll,display);
  return applyOmegaAppearance(roll,chosen,Boolean(isActive()&&omega&&ready===getDice3d()));
 }
 function animate(roll,message,dice3d){
  // A bounded queue limits memory/use of a slow renderer. Never block chat
  // or modify the renderer's own timers, state, or third-party asset loading.
  if(pending.size>=maxPending)return;
  const attempt={timer:null};
  pending.add(attempt);
  const finish=error=>{
   if(!pending.delete(attempt))return;
   if(attempt.timer!==null)cancel(attempt.timer);
   if(error&&ready===dice3d&&!animationFailed){
    animationFailed=true;
    alert("3D animation failed or timed out; later system rolls use chat only until reload.");
   }
  };
  attempt.timer=schedule(()=>finish(new Error("Dice So Nice animation completion timeout")),animationWait);
  try{
   // No messageMode override: the documented API honors the actual
   // message.author, speaker, whisper recipients and blind setting.
   void Promise.resolve(dice3d.animateRoll(roll,message)).then(()=>finish(),error=>finish(error??new Error("Animation rejected")));
  }catch(error){finish(error??new Error("Animation failed"));}
 }
 async function postRoll(roll,data={},options){
  const active=isActive(),display=decorated.get(roll);
  if(!active&&!display)return roll.toMessage(data,options);
  // Use the documented creation-time skip flag to prevent chat hiding. The
  // optional display flag contains only palette IDs, never numeric results.
  const flags={...data.flags};
  if(active)flags[MODULE]={...data.flags?.[MODULE],skip:true};
  if(display)flags[SYSTEM]={...data.flags?.[SYSTEM],[DICE_DISPLAY_FLAG]:display};
  const message=await roll.toMessage({...data,flags},options);
  if(!active)return message;
  // Deliberately use chat-only for all blind system rolls. Foundry controls
  // recipient visibility; never send a blind result through the optional
  // third-party animation path. Check both the actual persisted message and
  // the requested mode, including calls that use the core default mode.
  if(options?.messageMode==="blind"||message?.blind===true)return message;
  // A persisted Roll message is required. Never retry toMessage or reevaluate.
  try{
   if(!message?.id||!message.isRoll||animationFailed||!enabled())return message;
   const dice3d=getDice3d();
   if(!ready||dice3d!==ready){watchReadiness();return message;}
   if(typeof dice3d.animateRoll!=="function"){
    if(!unsupportedReported){unsupportedReported=true;alert("The optional 3D animation API is unavailable; colored chat dice remain available.");}
    return message;
   }
   animate(roll,message,dice3d);
  }catch(error){
   if(!animationFailed){animationFailed=true;alert("Optional 3D animation is unavailable; later system rolls use chat only until reload.");}
  }
  return message;
 }
 return {initialize,decorate,postRoll,watchReadiness};
}

// All dependencies are resolved lazily, including notifications and optional
// imports, so the module is usable in Node tests and without Dice So Nice.
export const diceSoNice=createDiceSoNiceBridge({
 isActive:()=>Boolean(game.modules?.get(MODULE)?.active),
 getDice3d:()=>game.dice3d,
 loadDiceSystem:()=>import(foundry.utils.getRoute("modules/dice-so-nice/api.js")),
 animationsEnabled:()=>game.settings.get(SYSTEM,"dsnAnimations")!==false,
 notify:message=>ui.notifications?.warn(message)
});
export const postRoll=(roll,data,options)=>diceSoNice.postRoll(roll,data,options);
