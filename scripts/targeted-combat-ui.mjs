import {postRoll} from "./dsn.mjs";
import {fmt} from "./rules.mjs";
import {MAX_AUTOMATED_PIPS,attackResult,damagePool,damagePlan,defenseDN,defeatPlan,matchesTarget,plainFormula,reviewedHit,sameRequest,sameSnapshot,targetSnapshot,validRequest,commitResolution} from "./targeted-combat.mjs";

const ID="pota-d6mv", FLAG="targetedCombat", active=new Set();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dialogs=()=>foundry.applications.api.DialogV2;
const lawgiver=()=>game.user.isGM&&game.users.activeGM?.id===game.user.id;
const currentMessage=id=>game.messages.get(id);
const readFlag=id=>currentMessage(id)?.getFlag(ID,FLAG);
const mark=(id,request)=>{
 if(!lawgiver())throw Error("Only the active Lawgiver may resolve damage.");
 const msg=currentMessage(id);
 if(!msg)throw Error("The combat request was deleted.");
 return msg.setFlag(ID,FLAG,request);
};
const mode="gm";
const gmData=data=>ChatMessage.applyMode(data,mode);
const stateLabels={pending:"Awaiting Lawgiver review",resolving:"Resolution in progress — do not reroll",applying:"Applying once — check the actor before manual recovery",applied:"Resolved",declined:"Closed without applying damage",needsReview:"Interrupted — manual Lawgiver review required"};

async function targetActor(ref){
 const token=await foundry.utils.fromUuid(ref.uuid);
 if(!matchesTarget(token,ref))throw Error("The original target token was removed or its actor changed.");
 if(!token.actor.isOwner)throw Error("The Lawgiver cannot update this target.");
 return token.actor; // TokenDocument.actor is the synthetic actor for unlinked tokens.
}
async function sourceStillMatches(request,message){
 const source=await foundry.utils.fromUuid(request.source.actorUuid);
 const weapon=await foundry.utils.fromUuid(request.source.weaponUuid);
 if(!source||!weapon||weapon.parent?.uuid!==source.uuid||damagePool(source,weapon)!==request.damagePips)throw Error("The acting character or weapon changed; resolve manually.");
 // The request is a proposal, never delegated write access. Check the sender still owns its source.
 const author=typeof message.author==="string"?game.users.get(message.author):message.author;
 if(!author||!source.testUserPermission(author,"OWNER"))throw Error("The request author does not own this attacker.");
 return source;
}
const warning=error=>ui.notifications.warn(error?.message??String(error));
const alreadyApplied=(actor,id)=>actor.getFlag(ID,"appliedTargetedCombat")?.[id]===true;

export async function postTargetedRequest(attacker,request){
 if(!validRequest(request)||request.status!=="pending")throw Error("Invalid targeted attack request.");
 const content='<div class="pota-targeted-card"><b>Targeted attack</b><p>'+esc(request.source.name)+' → '+esc(request.target.name)+'</p><p>'+esc(request.source.weaponName)+' · '+request.attack.total+' vs DN '+request.attack.dn+' · '+esc(request.attack.result)+'</p><p>Damage is never applied without Lawgiver confirmation.</p></div>';
 const r=request.attack.result==="miss"?{...request,status:"declined"}:request;
 return ChatMessage.create(gmData({speaker:ChatMessage.getSpeaker({actor:attacker}),content,flags:{[ID]:{[FLAG]:r}}}));
}

function captureReview(request,before,actualDN){
 return dialogs().wait({
 window:{title:"Lawgiver — review targeted attack"},position:{width:480},
 content:'<p><strong>'+esc(request.source.name)+' → '+esc(request.target.name)+'</strong></p><p>Weapon: '+esc(request.source.weaponName)+' · Attack total: '+request.attack.total+'</p><p>Submitted DN: '+request.attack.dn+' · '+esc(request.attack.stance)+' baseline now: '+actualDN+'. Confirm the final DN, including situational adjustments.</p>'+
 '<label>Confirmed difficulty <input type="number" name="dn" min="1" step="1" value="'+request.attack.dn+'"></label><label><input type="checkbox" name="partial"> Accept a partial success as a hit</label>'+
 (before.category==="cannonFodder"?'<label><input type="checkbox" name="defeat"> Mark confirmed Cannon Fodder hit as defeated (skip injury roll)</label>':'')+
 '<p>Damage and resistance use the existing system rules. Exceptional hit effects remain manual.</p>',
 buttons:[{action:"review",label:"Confirm attack outcome",default:true,callback:(e,b)=>{const f=b.form.elements;return {dn:f.dn.valueAsNumber,partial:f.partial.checked,defeat:!!f.defeat?.checked};}},{action:"cancel",label:"Cancel",callback:()=>null}],
 rejectClose:false
 });
}
function captureInjury(request,before,damage,resistance){
 const normal=damagePlan(before,damage,resistance);
 const reduced=normal.canSpend?damagePlan(before,damage,resistance,{fleshWound:true}):null;
 return dialogs().wait({
 window:{title:"Lawgiver — apply targeted injury?"},position:{width:480},
 content:'<p><strong>'+esc(request.target.name)+'</strong></p><p>Weapon damage '+damage+' vs resistance '+resistance+'.</p><p>Incoming injury: <b>'+normal.incoming+'</b><br>Current injury: '+esc(before.injury)+'<br>Result: <b>'+normal.level+'</b></p>'+
 (reduced?'<label><input type="checkbox" name="flesh"> Spend 1 Hero Point (Just a Flesh Wound); resulting injury: '+reduced.level+'</label>':'')+
 '<p>Apply once, or close without changing the target. Closing after dice have rolled ends this automated request.</p>',
 buttons:[{action:"apply",label:"Apply injury",default:true,callback:(e,b)=>({apply:true,flesh:!!b.form.elements.flesh?.checked})},{action:"cancel",label:"Do not apply",callback:()=>null}],rejectClose:false
 });
}
function maybeDefeat(request,before){
 return dialogs().confirm({window:{title:"Lawgiver — confirm defeat?"},content:'<p>Mark '+esc(request.target.name)+' as defeated? This does not mean the target is dead.</p><p>Current injury: '+esc(before.injury)+'</p>'});
}

export async function resolveTargetedRequest(id){
 if(!lawgiver())return ui.notifications.warn("Only the active Lawgiver can resolve a targeted attack.");
 if(active.has(id))return;
 const message=currentMessage(id),initial=message?.getFlag(ID,FLAG);
 if(!message?.isContentVisible||!validRequest(initial)||initial.status!=="pending")return ui.notifications.warn("This request is not pending.");
 active.add(id);
 try{
  const actor=await targetActor(initial.target);
  if(!/^[A-Za-z0-9_-]+$/.test(id))throw Error("Invalid combat message ID.");
  if(alreadyApplied(actor,id)){
   await mark(id,{...initial,status:"applied"});
   return ui.notifications.info("This combat request has already been applied.");
  }
  const attacker=await sourceStillMatches(initial,message);
  const before=targetSnapshot(actor);
  if(before.defeated||before.injury==="dead")throw Error("The target is already defeated or dead.");
  const actualDN=defenseDN(actor,initial.attack.stance);
  const review=await captureReview(initial,before,actualDN);
  if(!review||typeof review!=="object")return;
  const hit=reviewedHit(initial.attack.total,review.dn,review.partial);
  if(!lawgiver()||!sameRequest(readFlag(id),initial)||!sameSnapshot(targetSnapshot(await targetActor(initial.target)),before))throw Error("The request or target changed. Reopen it and review again.");
  if(!hit.hit){
   await mark(id,{...initial,status:"declined",reviewDN:review.dn,reviewResult:hit.result});
   return ui.notifications.info("No confirmed hit; no damage applied.");
  }
  let request={...initial,status:"resolving",reviewDN:review.dn,reviewResult:hit.result};
  // Reserve before random damage dice. Cancelling after this point cannot reroll the request.
  await mark(id,request);
  if(!sameRequest(readFlag(id),request)||!lawgiver()||!sameSnapshot(targetSnapshot(await targetActor(request.target)),before))throw Error("Target or request changed after reserving the hit.");
  let plan;
  if(review.defeat===true&&before.category==="cannonFodder"){
   const confirmed=await maybeDefeat(request,before);
   if(!confirmed){await mark(id,{...request,status:"declined"});return;}
   plan=defeatPlan(before,true);
   request={...request,resolution:{method:"quickDefeat",level:plan.level}};
  }else{
   const resistPips=before.strength+before.armor;
   if(resistPips>MAX_AUTOMATED_PIPS||resistPips<1)throw Error("Target resistance is outside automated limits; resolve manually.");
   const damage=await new Roll(plainFormula(request.damagePips)).evaluate();
   const resist=await new Roll(plainFormula(resistPips)).evaluate();
   // Save both totals before posting so a lost message cannot cause them to reroll.
   request={...request,resolution:{method:"injury",damage:damage.total,resistance:resist.total}};
   await mark(id,request);
   await postRoll(damage,{speaker:ChatMessage.getSpeaker({actor:attacker}),flavor:"Targeted weapon damage — "+fmt(request.damagePips)},{messageMode:mode});
   await postRoll(resist,{speaker:ChatMessage.getSpeaker({actor}),flavor:"Physical resistance — "+fmt(resistPips)},{messageMode:mode});
   const selection=await captureInjury(request,before,damage.total,resist.total);
   if(!selection?.apply){await mark(id,{...request,status:"declined"});return;}
   plan=damagePlan(before,damage.total,resist.total,{fleshWound:selection.flesh});
   request={...request,resolution:{...request.resolution,level:plan.level,usedHP:plan.usedHP}};
  }
  await commitResolution({
   request,before,update:plan.update,
   authorized:lawgiver,readRequest:()=>readFlag(id),
   readSnapshot:async()=>targetSnapshot(await targetActor(request.target)),
   mark:r=>mark(id,r),
   apply:async update=>{
    const live=await targetActor(request.target);
    if(alreadyApplied(live,id)||!sameSnapshot(targetSnapshot(live),before))throw Error("The target changed or this hit has already been applied.");
    // Store the receipt with the injury/HP update. Retrying even if the chat flag is reset
    // cannot apply the same request to this exact actor a second time.
    await live.update({...update,["flags."+ID+".appliedTargetedCombat."+id]:true});
   }
  });
  ui.notifications.info("Targeted combat: "+request.target.name+" — "+plan.level+".");
 }catch(error){
  const flag=readFlag(id);
  if(lawgiver()&&validRequest(flag)&&["resolving","applying"].includes(flag.status)){
   try{await mark(id,{...flag,status:"needsReview"});}catch{}
  }
  console.error("POTA targeted combat",error);
  warning(error);
 }finally{active.delete(id);}
}

export function renderTargetedRequest(message,html){
 const r=message.getFlag(ID,FLAG);
 if(!message.isContentVisible||!validRequest(r)||html.querySelector(".pota-targeted-state"))return;
 const wrap=html.ownerDocument.createElement("div");
 wrap.className="pota-targeted-state";
 const state=html.ownerDocument.createElement("p");
 state.textContent=stateLabels[r.status]+(r.status==="applied"&&typeof r.resolution?.level==="string"?" · "+r.resolution.level:"");
 wrap.append(state);
 if(r.status==="pending"&&lawgiver()){
  const button=html.ownerDocument.createElement("button");
  button.type="button";button.textContent="Review & resolve damage (LG)";
  button.disabled=active.has(message.id);
  button.addEventListener("click",event=>{event.preventDefault();void resolveTargetedRequest(message.id);});
  wrap.append(button);
 }
 (html.querySelector(".message-content")??html).append(wrap);
}

export async function reviewCombatQueue(){
 if(!lawgiver())return ui.notifications.warn("Only the active Lawgiver may review the combat queue.");
 const pending=Array.from(game.messages).filter(m=>m.isContentVisible&&validRequest(m.getFlag(ID,FLAG))&&m.getFlag(ID,FLAG).status==="pending");
 if(!pending.length)return ui.notifications.info("No targeted attacks awaiting review.");
 const options=pending.map(m=>{
  const r=m.getFlag(ID,FLAG);
  return '<option value="'+esc(m.id)+'">'+esc(r.source.name)+' → '+esc(r.target.name)+' · '+r.attack.total+' vs '+r.attack.dn+'</option>';
 }).join("");
 const result=await dialogs().wait({window:{title:"Lawgiver — pending attacks"},content:'<label>Targeted combat request<select name="request">'+options+'</select></label>',buttons:[{action:"review",label:"Review",default:true,callback:(e,b)=>b.form.elements.request.value},{action:"cancel",label:"Close",callback:()=>null}],rejectClose:false});
 if(typeof result==="string"&&pending.some(m=>m.id===result))await resolveTargetedRequest(result);
}
