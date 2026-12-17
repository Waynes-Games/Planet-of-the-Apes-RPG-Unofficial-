import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {portraitOptions} from "../scripts/portraits.mjs";
// Every gallery reference must resolve to a bundled WebP, and no slot may be omitted.
const dir=new URL("../assets/portraits/",import.meta.url);
const expected=portraitOptions().map(p=>p.src.split("/").at(-1)).sort();
const actual=readdirSync(dir).filter(name=>name.endsWith(".webp")).sort();
assert.deepEqual(actual,expected);
for(const name of expected){
 const file=readFileSync(new URL(name,dir));
 assert.equal(file.subarray(0,4).toString(),"RIFF",name+" invalid RIFF header");
 assert.equal(file.subarray(8,12).toString(),"WEBP",name+" invalid WebP header");
 assert.equal(file.readUInt32LE(4)+8,file.length,name+" invalid container length");
}
console.log("All "+expected.length+" bundled portrait slots verified");
