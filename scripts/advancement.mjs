export function skillCost(a,s,mode="standard"){
 if(mode==="rapid")return Math.floor(s/3)+1;
 if(mode==="skillOnly")return Math.floor(s/3);
 if(mode==="standard")return Math.floor((a+s)/3);
 throw Error("Unknown advancement mode");
}
export function attributeCost(a){return Math.floor(a/3)*6;}
export function canImprove(a,original){return a<original+3;}
export function spend(balance,cost){if(!Number.isInteger(cost)||cost<0||balance<cost)throw Error("Invalid cost or insufficient XP");return balance-cost;}
export function abilityCost(count){return Math.max(1,count)*10;}

export function planAbilityPurchase(names,name,xp){const clean=name.trim();if(!clean)throw Error("Ability name required");if(names.some(n=>n.trim().toLowerCase()===clean.toLowerCase()))throw Error("Ability already owned");const cost=abilityCost(names.length);return {name:clean,cost,xp:spend(xp,cost)};}
