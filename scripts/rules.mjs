export const fmt = n => `${Math.floor(n/3)}D${n%3 ? "+"+n%3 : ""}`;
export function outcome(t,d) {
 if(d===null)return "Unopposed";
 return t>2*d?"Exceptional Success":t>d?"Ordinary Success":t===d?"Partial Success":t>=d-9?"Ordinary Failure":t>=d-19?"Exceptional Failure":"Catastrophic Failure";
}
export function pool(base,modifier=0,hero=false){
 let n=Math.max(0,base+modifier*3);
 if(hero)n*=2;
 return Math.max(3,n);
}
export function injury(d,r){
 return d<=r?"stunned":d<=2*r?"wounded":d<=3*r?"incapacitated":"mortal";
}
export function armorPenalty(n){return n>=11?3:n>=8?2:n>=5?1:0;}
export function defenses(a){return {surprised:Math.floor(a.per/3)*3,readied:Math.floor(a.dex/3)*3,psyche:Math.floor(a.wil/3)*3};}
