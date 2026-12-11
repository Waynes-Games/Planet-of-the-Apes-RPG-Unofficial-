import assert from "node:assert/strict";
import {budgets,allocate,generateNPC,quickDefeat} from "../scripts/npc.mjs";
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
assert.equal(sum(allocate(18,["a","b"],{},1,()=>0.4)),54);
assert.throws(()=>allocate(1,["a","b"],{},1));
for(const category of Object.keys(budgets)){
 const n=generateNPC({category,rng:()=>0.5});
 const [a,s]=budgets[category];
 assert.ok(sum(n.system.attributes)>=a[0]*3&&sum(n.system.attributes)<=a[1]*3);
 assert.ok(sum(n.system.skills)>=s[0]*3&&sum(n.system.skills)<=s[1]*3);
}
assert.equal(generateNPC({category:"beast"}).type,"beast");
assert.equal(quickDefeat("cannonFodder",true),true);
assert.equal(quickDefeat("foe",true),false);
assert.equal(quickDefeat("cannonFodder",false),false);
console.log("22 NPC assertions passed");
