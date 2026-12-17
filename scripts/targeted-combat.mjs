import {defenses} from "./rules.mjs";
import {physicalDamage,escalate} from "./combat.mjs";
import {weaponDamage} from "./armory.mjs";
import {quickDefeat} from "./npc.mjs";

// Keep automated preview rolls bounded; existing standalone/manual rolls are unchanged.
export const MAX_AUTOMATED_PIPS=300;
const people=new Set(["character","npc","beast"]);
const injuries=new Set(["healthy","stunned","wounded","incapacitated","mortal","dead"]);
const stances=new Set(["readied","surprised"]);
const statuses=new Set(["pending","resolving","applying","applied","declined","needsReview"]);
const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const shortText=v=>typeof v==="string"&&v.trim().length>0&&v.length<=512;
const uuid=v=>shortText(v)&&/^[A-Za-z0-9._-]+$/.test(v);
const tokenUuid=v=>uuid(v)&&/^Scene\.[^.]+\.Token\.[^.]+$/.test(v);
const actorUuid=v=>uuid(v)&&/^(?:Actor\.[^.]+|Scene\.[^.]+\.Token\.[^.]+\.Actor\.[^.]+)$/.test(v);
const itemUuid=v=>uuid(v)&&/^(?:Actor\.[^.]+|Scene\.[^.]+\.Token\.[^.]+\.Actor\.[^.]+)\.Item\.[^.]+$/.test(v);

export function supportedPerson(a){return !!a&&people.has(a.type);}
export function equippedArmorPips(actor){
 const ratings=Array.from(actor.items??[]).filter(i=>i.type==="armor"&&i.system.equipped).map(i=>i.system.rating);
 if(!ratings.every(x=>int(x)))throw Error("Invalid equipped armor rating.");
 const n=ratings.reduce((a,b)=>a+b,0);
 if(!int(n))throw Error("Invalid armor total.");
 return n;
}
export function targetSnapshot(actor){
 if(!supportedPerson(actor))throw Error("Automatic damage currently supports characters, NPCs and creatures only.");
 const s=actor.system;
 const value={actorUuid:actor.uuid,injury:s.injury,hp:s.hp,category:s.category,defeated:s.defeated,strength:s.attributes.str,armor:equippedArmorPips(actor)};
 if(!actorUuid(value.actorUuid)||!injuries.has(value.injury)||!int(value.hp)||typeof value.category!=="string"||typeof value.defeated!=="boolean"||!int(value.strength)||!int(value.strength+value.armor,0,MAX_AUTOMATED_PIPS))throw Error("Target state or resistance pool is outside automated limits; use manual damage.");
 return value;
}
export function sameSnapshot(a,b){
 return !!a&&!!b&&["actorUuid","injury","hp","category","defeated","strength","armor"].every(k=>a[k]===b[k]);
}
export function defenseDN(actor,stance){
 if(!supportedPerson(actor)||!stances.has(stance))throw Error("Invalid target defense.");
 const dn=defenses(actor.system.attributes)[stance];
 if(!int(dn))throw Error("Invalid target defense.");
 return dn;
}
export function attackResult(total,dn){
 if(!int(total)||!int(dn,1))throw Error("Invalid targeted attack totals.");
 return total<dn?"miss":total===dn?"partial":total>2*dn?"exceptional":"hit";
}
export function damagePool(attacker,weapon){
 if(!supportedPerson(attacker)||weapon?.type!=="weapon")throw Error("Invalid attacker or weapon.");
 const s=weapon.system, strength=attacker.system.attributes.str;
 if(!int(strength)||!int(s.damage)||!["fixed","strength"].includes(s.damageMode))throw Error("Invalid weapon damage data.");
 const p=weaponDamage(strength,s.damage,s.damageMode);
 if(!int(p,0,MAX_AUTOMATED_PIPS))throw Error("Damage pool outside automated limits; use manual damage.");
 return p;
}
export function plainFormula(pips){
 if(!int(pips,0,MAX_AUTOMATED_PIPS))throw Error("Invalid automatic dice pool.");
 const dice=Math.floor(pips/3);
 return dice?`${dice}d6 + ${pips%3}`:String(pips%3);
}
export function selectedTarget(tokens,attacker){
 const list=Array.from(tokens??[]);
 if(list.length!==1)throw Error("Target exactly one token on the canvas.");
 const token=list[0].document??list[0],actor=token.actor;
 if(!tokenUuid(token.uuid)||!actorUuid(actor?.uuid)||!supportedPerson(actor))throw Error("Select a character, NPC or creature token. Vehicle targets use manual scale and damage.");
 if(actor.uuid===attacker.uuid)throw Error("Select a different actor. Linked tokens share their actor's data.");
 if(actor.system?.defeated||actor.system?.injury==="dead")throw Error("The selected target is already defeated or dead.");
 return {token,actor,ref:{uuid:token.uuid,actorUuid:actor.uuid,name:token.name||actor.name}};
}
export function matchesTarget(token,ref){
 return !!token&&token.documentName==="Token"&&token.uuid===ref.uuid&&supportedPerson(token.actor)&&token.actor.uuid===ref.actorUuid;
}

export function createRequest({source,target,roll,stance=roll.stance,pips}){
 const result=attackResult(roll.total,roll.dn);
 const request={version:1,status:"pending",source,target,attack:{total:roll.total,dn:roll.dn,stance,result},damagePips:pips};
 if(!validRequest(request))throw Error("Invalid targeted combat request.");
 return request;
}
export function validRequest(r){
 if(!r||r.version!==1||!statuses.has(r.status)||!actorUuid(r.source?.actorUuid)||!itemUuid(r.source?.weaponUuid)||!r.source.weaponUuid.startsWith(r.source.actorUuid+".Item.")||!shortText(r.source?.name)||!shortText(r.source?.weaponName)||!tokenUuid(r.target?.uuid)||!actorUuid(r.target?.actorUuid)||!shortText(r.target?.name)||r.source.actorUuid===r.target.actorUuid||!int(r.damagePips,0,MAX_AUTOMATED_PIPS)||!stances.has(r.attack?.stance)||!int(r.attack?.dn,1)||!int(r.attack?.total))return false;
 return r.attack.result===attackResult(r.attack.total,r.attack.dn);
}
// Compare only validated immutable fields; unrelated flag keys cannot affect the update.
export function sameRequest(a,b){
 return validRequest(a)&&validRequest(b)&&a.version===b.version&&a.status===b.status&&a.damagePips===b.damagePips&&["actorUuid","weaponUuid","name","weaponName"].every(k=>a.source[k]===b.source[k])&&["uuid","actorUuid","name"].every(k=>a.target[k]===b.target[k])&&["total","dn","stance","result"].every(k=>a.attack[k]===b.attack[k]);
}
export function reviewedHit(total,dn,allowPartial=false){
 const result=attackResult(total,dn);
 return {result,hit:result==="hit"||result==="exceptional"||(result==="partial"&&allowPartial===true)};
}
export function damagePlan(before,damage,resistance,{fleshWound=false}={}){
 if(!before||!injuries.has(before.injury)||before.injury==="dead"||before.defeated)throw Error("Target is no longer eligible.");
 if(!int(damage)||!int(resistance,1))throw Error("Manual resolution required for zero or invalid resistance.");
 const incoming=physicalDamage(damage,resistance);
 const canSpend=before.hp>0&&["wounded","incapacitated","mortal"].includes(incoming);
 if(fleshWound&&!canSpend)throw Error("Flesh Wound is not available.");
 const level=escalate(before.injury,fleshWound?"stunned":incoming);
 const update={"system.injury":level,...(fleshWound?{"system.hp":before.hp-1}:{})};
 return {incoming,level,canSpend,usedHP:fleshWound,update};
}
export function defeatPlan(before,hit){
 if(!before||before.defeated||before.injury==="dead"||!quickDefeat(before.category,hit))throw Error("Quick defeat is only available for confirmed Cannon Fodder hits.");
 return {level:"defeated",update:{"system.defeated":true}};
}

// The same request can be applied only once. Persist the reservation before actor writes.
// Any interrupted/failed write stays non-pending and requires manual review, never an automatic repeat.
export async function commitResolution({request,before,update,readRequest,readSnapshot,authorized,mark,apply}){
 if(!authorized()||request.status!=="resolving"||!sameRequest(readRequest(),request)||!sameSnapshot(await readSnapshot(),before))throw Error("Combat request or target changed. No automatic update applied.");
 const applying={...request,status:"applying"};
 await mark(applying);
 try{
  if(!authorized()||!sameRequest(readRequest(),applying)||!sameSnapshot(await readSnapshot(),before))throw Error("Combat request or target changed after reservation.");
  await apply(update);
 }catch(error){
  try{await mark({...applying,status:"needsReview"});}catch{}
  throw error;
 }
 await mark({...applying,status:"applied"});
}
