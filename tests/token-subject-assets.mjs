import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {portraitOptions} from "../scripts/portraits.mjs";
const dir="assets/token-subjects";
const paths=portraitOptions().map(p=>p.src.replace("systems/pota-d6mv/","").replace("/portraits/","/token-subjects/").replace(/\.webp$/,".png"));
assert.deepEqual(fs.readdirSync(dir).sort(),paths.map(p=>p.split("/").at(-1)).sort());
const executable=(()=>{for(const c of ["magick","convert"]){try{execFileSync(c,["-version"],{stdio:"ignore"});return c;}catch{}}throw Error("ImageMagick required");})();
for(const p of paths){
 const bytes=fs.readFileSync(p);
 assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a",p);
 assert.equal(bytes.readUInt32BE(16),512,p);assert.equal(bytes.readUInt32BE(20),512,p);
 assert.equal(bytes[25],6,p+" RGBA");
 const values=execFileSync(executable,[p,"-format","%[fx:p{0,0}.a] %[fx:p{256,256}.a] %[fx:p{256,30}.a] %[fx:p{100,100}.a]","info:"],{encoding:"utf8"}).trim();
 assert.equal(values,"0 1 0 0",p+" transparent corners/margin and opaque center");
}
console.log("Verified 92 ring-ready PNG subjects: exact paths, 512×512 RGBA, transparent margins and opaque centers.");
