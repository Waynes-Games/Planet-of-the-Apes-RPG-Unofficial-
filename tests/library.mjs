import assert from "node:assert/strict";
import {items,characters,missingRecords} from "../scripts/library.mjs";
import {SKILLS} from "../scripts/config.mjs";
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
for(const a of characters){
 assert.equal(sum(a.system.attributes),54);
 assert.equal(sum(a.system.skills),21);
 assert.ok(Object.values(a.system.skills).every(n=>n<=6));
 assert.ok(Object.keys(a.system.skills).every(k=>Object.values(SKILLS).flat().map(s=>s.toLowerCase().replace(/[^a-z]/g,"")).includes(k)));
}
assert.equal(missingRecords(items,items).length,0);
assert.equal(missingRecords(items,[]).length,11);
console.log("14 library assertions passed");
