import assert from "node:assert/strict";
import {portraitOptions} from "../scripts/portraits.mjs";
import {createTokenArtworkResolver,localTokenArtwork} from "../scripts/token-artwork.mjs";
import {TOKEN_SYSTEM_ID as ID,tokenFrameUpdate} from "../scripts/token-enhancements.mjs";
const catalog=portraitOptions().map(p=>p.src);
const subject=s=>s.replace("/portraits/","/token-subjects/").replace(/\.webp$/,".png");
const root="https://assets.forge-vtt.com/test-account/";
const scientist={type:"character",system:{species:"Chimpanzee",archetype:"Ape Scientist"}};
const data=src=>({texture:{src,scaleX:1.1},rotation:45,x:20,y:30,ring:{enabled:false,colors:{ring:null,background:null},subject:{texture:null,scale:1},effects:1}});
const apply=(d,patch)=>{for(const [path,value] of Object.entries(patch)){const k=path.split("."),last=k.pop();let t=d;for(const part of k)t=t[part]??={};t[last]=structuredClone(value);}return d;};
for(const p of catalog) {
  const d=data(p),patch=tokenFrameUpdate(d,scientist,localTokenArtwork);
  assert.equal(patch["ring.subject.texture"],subject(p));
  assert.ok(!("texture.src" in patch));
  apply(d,patch);
  assert.equal(d.texture.src,p);assert.equal(d.texture.scaleX,1.1);
  assert.equal(d.rotation,45);assert.equal(tokenFrameUpdate(d,scientist),null);
}
const sample=catalog[8];
const lists=directory=>({files:catalog.map(s=>directory.endsWith("/portraits")?root+s:root+subject(s))});
let calls=0;
const forge=createTokenArtworkResolver({isForge:()=>true,browse:async d=>{calls++;return lists(d);}});
assert.equal(forge.resolve(sample).kind,"unavailable");
assert.equal(tokenFrameUpdate(data(sample),scientist,forge),null);
assert.deepEqual(await Promise.all([forge.prepare(),forge.prepare(),forge.prepare()]),[true,true,true]);
assert.equal(calls,2);
assert.equal(await forge.prepare(),true);assert.equal(calls,2);
for(const p of catalog) {
  assert.deepEqual(forge.resolve(p),{kind:"bundled",source:root+p,subject:root+subject(p)});
  assert.equal(forge.resolve(root+p).kind,"bundled");
}
assert.equal(forge.resolve("https://assets.forge-vtt.com/other-account/"+sample).kind,"unavailable");
assert.equal(forge.resolve("https://example.com/"+sample).kind,"custom");
const framed=apply(data(sample),tokenFrameUpdate(data(sample),scientist,forge));
assert.equal(framed.texture.src,root+sample);
assert.equal(framed.ring.subject.texture,root+subject(sample));
assert.equal(framed.flags[ID].tokenFrame.originalTexture,sample);
assert.equal(tokenFrameUpdate(framed,scientist,forge),null);
for(const edit of [
 d=>d.ring.subject.texture="personal.png",d=>d.ring.subject.scale=1.2,d=>d.texture.src="personal.png",
 d=>d.ring.enabled=false,d=>d.ring.colors.ring="#123456"
]) {const d=structuredClone(framed);edit(d);assert.equal(tokenFrameUpdate(d,scientist,forge),null);}
const legacy=data(sample);
const oldPatch=tokenFrameUpdate(data("custom.png"),scientist);
apply(legacy,oldPatch); // unchanged dev.1 frame; no managed subject yet
assert.equal(tokenFrameUpdate(legacy,scientist,forge)["ring.subject.texture"],root+subject(sample));

let partial=true;
const retry=createTokenArtworkResolver({isForge:()=>true,browse:async d=>{
 const list=lists(d);
 if(partial&&d.endsWith("token-subjects"))list.files=list.files.filter(s=>!s.endsWith(subject(sample)));
 return list;
}});
assert.equal(await retry.prepare(),false);assert.equal(retry.resolve(sample).kind,"unavailable");
partial=false;assert.equal(await retry.prepare(),true);assert.equal(retry.resolve(sample).kind,"bundled");
const hostile=createTokenArtworkResolver({isForge:()=>true,browse:async d=>({files:lists(d).files.map(x=>x.replace("assets.forge-vtt.com","assets.forge-vtt.com.example.org"))})});
assert.equal(await hostile.prepare(),false);assert.equal(hostile.resolve(sample).kind,"unavailable");
const duplicate=createTokenArtworkResolver({isForge:()=>true,browse:async d=>{
 const list=lists(d);return {files:[...list.files,list.files[8].replace("test-account","another-account")]};
}});
assert.equal(await duplicate.prepare(),false);assert.equal(duplicate.resolve(sample).kind,"unavailable");
const timeout=createTokenArtworkResolver({isForge:()=>true,browse:()=>new Promise(()=>{}),deadlineMs:5});
assert.equal(await timeout.prepare(),false);assert.equal(timeout.resolve(sample).kind,"unavailable");
console.log("Artwork resolver: 92 local and Forge pairs, coalesced listing, safe migration, custom art preservation, partial retry, duplicate/host rejection, and timeout passed.");
