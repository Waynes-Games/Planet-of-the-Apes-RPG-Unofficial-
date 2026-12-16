export const PSI=["div","man","tra"];
export function psiDN(base,mind="mutant",rage=false,inherent=true,applyMind=true){
 const modifiers={mutant:0,astronaut:0,tribalHuman:10,ape:15};
 return base+(applyMind?(modifiers[mind]??0)+(rage?5:0):0)+(inherent?0:10);
}
export function requiredSkills(value){
 const keys=[...new Set(value.toLowerCase().split(/[ ,+]+/).filter(Boolean))];
 if(!keys.length||keys.some(k=>!PSI.includes(k)))throw Error("Invalid PSI skills");
 return keys;
}
export function canActivate(skills,required){return required.length>0&&required.every(k=>PSI.includes(k)&&skills[k]>=3);}
export function combined(results,dn){return results.length>0&&results.every(r=>r>=dn);}
export const recovery={shaken:{dn:10,time:"2D minutes"},traumatized:{dn:15,time:"1D hours"},severe:{dn:20,time:"1D days"}};

export const speechLevels=["Mute","Babble","Sound Mimicry","Full Ability of Speech"];
export function speechUpgrade(level,xp){const cost=[10,15,20][level];if(!cost||xp<cost)throw Error("Speech complete or insufficient XP");return {level:level+1,cost,xp:xp-cost};}
export function psiUpgrade(value,xp){if(!Number.isInteger(value)||value<3)throw Error("Learn the PSI skill first");const cost=Math.floor(value/3);if(xp<cost)throw Error("Insufficient XP");return {value:value+1,cost,xp:xp-cost};}
export function targetMind(kind,speech){return kind==="tribalHuman"&&speech===3?"astronaut":kind;}

export function backlash(total,dn,wild){return {stunned:wild===1,damage:total<=dn-20?30:total<=dn-10?15:0};}
export function resistancePool(base,tra,man){return base+(man>=3?tra:0);}
