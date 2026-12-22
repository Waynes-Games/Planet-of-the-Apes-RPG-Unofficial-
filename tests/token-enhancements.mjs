import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {archetypes} from "../scripts/archetypes.mjs";
import {TOKEN_SYSTEM_ID as ID, tokenFrameTheme, tokenFrameUpdate, preserveTokenFacing,
  planSceneFrames, registerTokenEnhancements} from "../scripts/token-enhancements.mjs";

const actor = (species,archetype,type="character")=>({type,name:"Renamed actor",system:{species,archetype}});
const scientist = actor("Chimpanzee","Ape Scientist");
const soldier = actor("Gorilla","Ape Soldier");
const lawgiver = actor("Orangutan","Ape Lawgiver");
const technical = actor("Human","Astro-naut Technical Engineer");
const defaults = ()=>({texture:{src:"custom.webp"},rotation:90,lockRotation:false,
  ring:{enabled:false,colors:{ring:null,background:null},subject:{texture:null,scale:1},effects:1}});
const dataFromPatch = patch => {
  const data=defaults();
  data.ring.enabled=patch["ring.enabled"];
  data.ring.colors={ring:patch["ring.colors.ring"],background:patch["ring.colors.background"]};
  data.ring.effects=patch["ring.effects"];
  data.flags={[ID]:{tokenFrame:patch[`flags.${ID}.tokenFrame`]}};
  return data;
};
const fresh = tokenFrameUpdate(defaults(),scientist);
assert.ok(fresh);
for (const [name,species] of archetypes) {
  const t=tokenFrameTheme(actor(species,name));
  assert.match(t.ringColor,/^#[a-f0-9]{6}$/);
  assert.match(t.backgroundColor,/^#[a-f0-9]{6}$/);
  assert.notEqual(t.role,"neutral",name);
}
assert.ok(new Set([scientist,soldier,lawgiver,technical].map(a=>tokenFrameTheme(a).ringColor)).size===4);
assert.notEqual(tokenFrameTheme(scientist).ringColor,tokenFrameTheme(actor("Chimpanzee","Ape Activist")).ringColor);
assert.equal(tokenFrameTheme(actor("Human","unknown")).role,"neutral");
assert.equal(tokenFrameTheme(actor("Human","unknown","vehicle")),null);
assert.equal(tokenFrameTheme(actor("Wolf","unknown","beast")).palette,"beast");
assert.equal(tokenFrameTheme(null),null);
assert.deepEqual(Object.keys(fresh).sort(),[
  "ring.enabled","ring.colors.ring","ring.colors.background","ring.effects",`flags.${ID}.tokenFrame`
].sort());
assert.equal(fresh["ring.effects"],1);
assert.equal(tokenFrameUpdate(null,scientist),null);
assert.equal(tokenFrameUpdate(defaults(),null),null);
assert.equal(tokenFrameUpdate(defaults(),actor("","unknown","vehicle")),null);

for (const edit of [
  d=>d.ring.enabled=true,d=>d.ring.colors.ring="#abcdef",d=>d.ring.colors.background="#aaaaff",
  d=>d.ring.subject.texture="custom-subject.webp",d=>d.ring.subject.scale=1.4,d=>d.ring.effects=7
]) {
  const data=defaults(); edit(data);
  assert.equal(tokenFrameUpdate(data,scientist),null,"Existing custom ring preserved");
}
assert.equal(tokenFrameUpdate(dataFromPatch(fresh),scientist),null,"Idempotent");
assert.ok(tokenFrameUpdate(dataFromPatch(fresh),soldier),"Refresh unchanged system-owned frame");
for (const edit of [
  d=>d.ring.enabled=false,d=>d.ring.colors.ring="#abcdef",d=>d.ring.colors.background="#aaaaff",
  d=>d.ring.subject.texture="custom-subject.webp",d=>d.ring.subject.scale=1.4,d=>d.ring.effects=3
]) {
  const data=dataFromPatch(fresh); edit(data);
  assert.equal(tokenFrameUpdate(data,soldier),null,"Manually modified POTA ring preserved");
}
const movement = {autoRotate:true, showRuler:true, method:"dragging",destination:{x:25,y:70}};
const unchanged={...movement};
preserveTokenFacing(movement,false);
assert.deepEqual(movement,unchanged);
preserveTokenFacing(movement,true);
assert.deepEqual(movement,{...unchanged,autoRotate:false});
preserveTokenFacing(null);

// Native-hook simulation. No actual Foundry client is loaded.
const handlers={}; const settings=new Map(); const updates=[]; const notices=[];
const game={
  settings:{register(_id,key,def){settings.set(key,def.default);},get(_id,key){return settings.get(key);}},
  user:{isGM:false}, actors:new Map([["fallback",lawgiver]])
};
const docs = [
  {id:"owned", actor:scientist, canUserModify:()=>true, toObject:defaults},
  {id:"other", actor:soldier, canUserModify:()=>false, toObject:defaults},
  {id:"fallback", actorId:"fallback", canUserModify:()=>true, toObject:defaults},
  {id:"custom", actor:soldier, canUserModify:()=>true, toObject:()=>({...defaults(),ring:{enabled:true}})}
];
class TokenCollection extends Map { [Symbol.iterator]() { return this.values(); } }
const scene={id:"scene",tokens:new TokenCollection(docs.map(t=>[t.id,t])),
  async updateEmbeddedDocuments(name,patches){assert.equal(name,"Token");updates.push(patches);return patches;}};
let view={ready:true,scene,tokens:{controlled:docs.map(document=>({document}))}};
let confirmed=true, confirmations=0;
const notify={info:m=>notices.push(m),warn:m=>notices.push(m),error:m=>notices.push(m)};
registerTokenEnhancements({hooks:{on:(n,f)=>handlers[n]=f},currentGame:game,
  getCanvas:()=>view,notify,confirm:async()=>{confirmations++;return confirmed;}});
assert.equal(settings.get("preserveTokenFacing"),true);
assert.equal(settings.get("autoTokenFrames"),true);
assert.deepEqual(planSceneFrames(docs,game.user,game).map(p=>p._id),["owned","fallback"]);
const pending={...docs[0],updateSource:p=>updates.push(p)};
handlers.preCreateToken(pending);
assert.deepEqual(updates.pop(),fresh);
settings.set("autoTokenFrames",false);
handlers.preCreateToken(pending);
assert.equal(updates.length,0);
const moved={autoRotate:true,method:"keyboard",destination:{x:3,y:4},showRuler:true};
handlers.preMoveToken(null,moved);
assert.equal(moved.autoRotate,false);
settings.set("preserveTokenFacing",false);
moved.autoRotate=true;
handlers.preMoveToken(null,moved);
assert.equal(moved.autoRotate,true);
assert.equal(moved.showRuler,true);

const controls={tokens:{tools:{select:{}}}};
handlers.getSceneControlButtons(controls);
assert.ok(controls.tokens.tools.potaTokenFrames.button);
handlers.getSceneControlButtons({}); // other clients/control layouts
const click=async()=>{
  controls.tokens.tools.potaTokenFrames.onChange();
  await new Promise(resolve=>setImmediate(resolve));
};
await click();
assert.equal(confirmations,1);
assert.deepEqual(updates.pop().map(p=>p._id),["owned","fallback"]);
confirmed=false;
await click();
assert.equal(updates.length,0);
view.tokens.controlled=[];
await click(); // player without selection may not alter the entire scene
assert.equal(confirmations,2);
game.user.isGM=true; confirmed=true;
scene.tokens=new TokenCollection(docs.map(t=>[t.id,{...t,canUserModify:()=>true}]));
view.tokens.controlled=[];
await click();
assert.deepEqual(updates.pop().map(p=>p._id),["owned","other","fallback"]);
const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
assert.ok(main.includes("registerTokenEnhancements();"));
console.log("Token enhancements: archetypes, role/species colors, neutral and vehicle handling, no texture or rotation writes, custom and edited rings, idempotence, permissions, creation, movement opt-out, cancel and batched scene tool passed.");
