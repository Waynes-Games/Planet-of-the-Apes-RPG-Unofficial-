export function wildFormula(p,wild='pota-wild',standard='pota-ivory'){
 if(!Number.isInteger(p)||p<3)throw Error("Invalid pool");
 const n=Math.floor(p/3);
 return `1d6[${wild}]${n>1?" + "+(n-1)+"d6["+standard+"]":""} + ${p%3}`;
}
export function wildStatus(n){return n===1?"Complication":n===6?"Advantage":"Wild Die";}
export function wildLabel(n){return n===1?"Ω":String(n);}
export function explosionEligible(wild,total,dn){return wild===6&&dn>0&&total<dn;}
export const diceThemes=[
["pota-ivory","Ivory","#e9dec3","#493b29"],["pota-wild","Green","#386641","#ffffff"],["pota-black","Gorilla Black","#292929","#ffffff"],["pota-orange","Orangutan Orange","#bc682e","#ffffff"],["pota-purple","Mutant Purple","#71479b","#ffffff"],["pota-blue","Astro-naut Blue","#356baf","#ffffff"],["pota-crimson","Crimson","#a52c36","#ffffff"],["pota-gold","Gold","#c69a42","#30271e"]];
export function registerDiceColors(dice3d){
 for(const [name,description,background,foreground] of diceThemes){
 dice3d.addColorset({name,description,category:"Planet of the Apes",background,foreground,outline:"none",edge:background,texture:"none",material:"plastic"});
 }
}
export function selectedDice(wild,standard){
 const valid=v=>diceThemes.some(t=>t[0]===v);
 const s=valid(standard)?standard:"pota-ivory";
 let w=valid(wild)?wild:"pota-wild";
 if(w===s)w=s==="pota-wild"?"pota-ivory":"pota-wild";
 return {wild:w,standard:s};
}

export const OMEGA_SYSTEM="pota-omega";
export const omegaLabels=["Ω","2","3","4","5","6"];
export async function registerOmega(dice3d,DiceSystem){
 dice3d.addSystem(new DiceSystem(OMEGA_SYSTEM,"Planet of the Apes — Omega","default","Planet of the Apes"));
 dice3d.addDicePreset({type:"d6",labels:[...omegaLabels],system:OMEGA_SYSTEM,font:"Arial"},"d6");
}
export function applyOmegaAppearance(roll,colors,enabled=true){
 const [wild,...normal]=roll.dice;
 if(!wild)return roll;
 wild.options.appearance={...wild.options.appearance,colorset:colors.wild,...(enabled?{system:OMEGA_SYSTEM}:{})};
 for(const die of normal)die.options.appearance={...die.options.appearance,colorset:colors.standard,system:"standard"};
 return roll;
}
