import {ATTR,SKILLS} from "./config.mjs";
import {characterRecords} from "./archetypes.mjs";
export const skillKeys=Object.values(SKILLS).flat().map(s=>s.toLowerCase().replace(/[^a-z]/g,""));
export function buildCharacter({name,template,attributes,skills,motive="",quirk="",background="",currency=0,species="Human"}){
 if(!name?.trim()||!motive.trim())throw Error("Name and motive are required.");
 if(Object.keys(skills).some(k=>!skillKeys.includes(k))||skillKeys.some(k=>!Number.isInteger(skills[k]??0)||(skills[k]??0)<0||(skills[k]??0)>6||(skills[k]??0)%3)||Object.values(skills).reduce((a,b)=>a+b,0)!==21)throw Error("Allocate exactly 7D in whole dice, at most 2D per skill.");
 const record=template?characterRecords().find(r=>r.name===template&&r.name.endsWith(" — Template")):null;
 if(template&&!record)throw Error("Unknown archetype.");
 if(!record&&(Object.keys(ATTR).some(k=>!Number.isInteger(attributes[k])||attributes[k]<3||attributes[k]>15)||Object.keys(ATTR).reduce((n,k)=>n+attributes[k],0)!==54))throw Error("Custom attributes require 18D, each between 1D and 5D.");
 if(!record&&(!Number.isInteger(currency)||currency<100||currency>600||currency%100))throw Error("Roll 1D × 100 starting gridgens.");
 const base=record??{type:"character",system:{species,attributes,originalAttributes:{...attributes},currency,hp:6},items:[]};
 return {...base,name:name.trim(),system:{...base.system,skills:Object.fromEntries(skillKeys.map(k=>[k,skills[k]??0])),motive,quirk,notes:[base.system.notes,background].filter(Boolean).join("\n")}};
}
