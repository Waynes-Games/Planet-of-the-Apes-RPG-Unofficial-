import {ATTR,SKILLS} from "./config.mjs";
export const budgets={soloRival:[[18,18],[18,18]],leaderRival:[[18,18],[12,12]],foe:[[12,14],[6,12]],cannonFodder:[[12,12],[4,6]],extra:[[12,12],[4,6]],friend:[[12,14],[6,12]],ally:[[16,16],[6,12]],beast:[[6,24],[2,24]]};
export const profiles={soldier:["dex","str","per"],scientist:["kno","mec"],leader:["wil","per"],scout:["per","dex"],civilian:["kno","wil"]};
const key=s=>s.toLowerCase().replace(/[^a-z]/g,"");
export function allocate(total,keys,weights={},minimum=0,rng=Math.random){
 if(!Number.isInteger(total)||total<keys.length*minimum||!keys.length)throw Error("Invalid budget");
 const out=Object.fromEntries(keys.map(k=>[k,minimum*3]));
 for(let i=keys.length*minimum;i<total;i++){
 const sum=keys.reduce((n,k)=>n+(weights[k]??1),0);
 let x=rng()*sum;
 for(const k of keys){x-=weights[k]??1;if(x<0){out[k]+=3;break;}}
 }
 return out;
}
export function generateNPC({category="foe",species="Gorilla",role="soldier",rng=Math.random}={}){
 if(!budgets[category]||!profiles[role])throw Error("Invalid NPC profile");
 const pick=([lo,hi])=>lo+Math.floor(rng()*(hi-lo+1));
 const [ab,sb]=budgets[category].map(pick), favored=profiles[role];
 const attributes=allocate(ab,Object.keys(ATTR),Object.fromEntries(Object.keys(ATTR).map(k=>[k,favored.includes(k)?3:1])),1,rng);
 const keys=Object.values(SKILLS).flat().map(key);
 const weights=Object.fromEntries(Object.entries(SKILLS).flatMap(([k,ss])=>ss.map(n=>[key(n),favored.includes(k)?3:1])));
 return {name:species+" "+role,type:category==="beast"?"beast":"npc",system:{attributes,skills:allocate(sb,keys,weights,0,rng),species,archetype:role,category,hp:0,notes:"Generated archetype; review before play."}};
}
export function quickDefeat(category,hit){return category==="cannonFodder"&&hit===true;}
