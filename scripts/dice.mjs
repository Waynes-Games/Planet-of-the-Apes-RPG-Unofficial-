export function wildFormula(p){
 if(!Number.isInteger(p)||p<3)throw Error("Invalid pool");
 const n=Math.floor(p/3);
 return `1d6[pota-wild]${n>1?" + "+(n-1)+"d6[pota-ivory]":""} + ${p%3}`;
}
export function wildStatus(n){return n===1?"Complication":n===6?"Advantage":"Wild Die";}
export function wildLabel(n){return n===1?"Ω":String(n);}
export function explosionEligible(wild,total,dn){return wild===6&&dn>0&&total<dn;}
export function registerDiceColors(dice3d){
 for(const [name,description,background,foreground] of [["pota-wild","Omega Wild Die","#386641","#ffffff"],["pota-ivory","Ivory Standard Dice","#e9dec3","#493b29"]]){
 dice3d.addColorset({name,description,category:"Planet of the Apes",background,foreground,outline:"none",edge:background,texture:"none",material:"plastic"});
 }
}
