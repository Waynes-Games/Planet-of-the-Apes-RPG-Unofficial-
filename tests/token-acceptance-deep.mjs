// Integration rehearsal for the exact v1.2.0-dev.2 module.
// No Foundry server or native canvas is loaded; documents/hooks are simulated.
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {archetypes} from "../scripts/archetypes.mjs";
import {registerTokenEnhancements, tokenFrameTheme, tokenFrameUpdate, TOKEN_SYSTEM_ID as ID} from "../scripts/token-enhancements.mjs";
const docData = (src="custom.webp") => ({
  texture:{src,scaleX:1,scaleY:1}, x:100,y:200,width:1,height:1,
  rotation:90,lockRotation:false,hidden:false,disposition:1,vision:true,flags:{unrelated:{value:4}},
  ring:{enabled:false,colors:{ring:null,background:null},subject:{texture:null,scale:1},effects:1}
});
const actor=(species,archetype,type="character")=>({type,name:"QA fixture",system:{species,archetype}});
const makeToken=(id,a,owner=true,data=docData())=>({
  id,actor:a,owner, data,
  canUserModify(user,action) { assert.equal(action,"update");return user.isGM || this.owner; },
  toObject(source) { assert.equal(source,true); return structuredClone(this.data); },
  updateSource(patch) {
    for(const [path,value] of Object.entries(patch)){
      const keys=path.split("."), last=keys.pop();
      let target=this.data;
      for(const key of keys)target=target[key]??={};
      target[last]=structuredClone(value);
    }
  }
});
const scientist=actor("Chimpanzee","Ape Scientist");
const soldier=actor("Gorilla","Ape Soldier");
const beast=actor("Unknown","Unknown","beast");
const vehicle=actor("","vehicle","vehicle");
class TokenCollection extends Map { [Symbol.iterator](){return this.values();} }
const events=new Map(), settings=new Map(), notices=[], batches=[], dialogs=[];
let failUpdate=false, modal=null, dialogCalls=0, settingsReads=0;
const currentGame={
 user:{isGM:false},actors:new Map([["fallback",scientist]]),
 settings:{register(ns,key,cfg){assert.equal(ns,ID);settings.set(key,cfg.default);},
 get(ns,key){assert.equal(ns,ID);settingsReads++;return settings.get(key);}}
};
const scene={id:"qa-scene",tokens:new TokenCollection(),
 async updateEmbeddedDocuments(kind,patches){
   assert.equal(kind,"Token");
   if(failUpdate)throw Error("Intentional simulated failure");
   batches.push(structuredClone(patches));
   for(const {_id,...patch} of patches){
     const t=this.tokens.get(_id);
     assert.ok(t.canUserModify(currentGame.user,"update"));
     t.updateSource(patch);
   }
   return patches;
 }
};
let view={scene,ready:true,tokens:{controlled:[]}};
const notify=Object.fromEntries(["info","warn","error"].map(k=>[k,m=>notices.push([k,m])]));
registerTokenEnhancements({hooks:{on:(key,fn)=>{assert.ok(!events.has(key));events.set(key,fn);}},
 currentGame,getCanvas:()=>view,notify,confirm:options=>{
   dialogCalls++;dialogs.push(options);return new Promise(resolve=>{modal=resolve;});
 }});
assert.deepEqual([...events.keys()].sort(),["getSceneControlButtons","preCreateToken","preMoveToken","ready"]);
const controls={tokens:{tools:{select:{}}}};
events.get("getSceneControlButtons")(controls);
const tool=controls.tokens.tools.potaTokenFrames;
const add=t=>(scene.tokens.set(t.id,t),t);
const reset=()=>{modal=null;notices.length=0;batches.length=0;dialogs.length=0;scene.tokens.clear();view={scene,ready:true,tokens:{controlled:[]}};currentGame.user={isGM:false};};
const select=(...tokens)=>{view.tokens.controlled=tokens.map(document=>({document}));};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const click=async()=>{tool.onChange();await settle();};
const confirm=async (answer=true)=>{assert.equal(typeof modal,"function");const f=modal;modal=null;f(answer);await settle();};
const checks=[];
function pass(label){checks.push(label);}

// Real catalog and new-token creation flow, including linked/unlinked fallback.
for (const [index,[name,species]] of archetypes.entries()){
 const a=actor(species,name), t=makeToken("archetype-"+index,a);
 const orig=structuredClone(t.data);
 events.get("preCreateToken")(t);
 assert.equal(t.data.ring.enabled,true);
 assert.equal(t.data.ring.colors.ring,tokenFrameTheme(a).ringColor);
 assert.equal(t.data.ring.effects,1);
 assert.deepEqual(t.data.texture,orig.texture);
 assert.equal(t.data.rotation,orig.rotation);
 assert.deepEqual(t.data.flags.unrelated,orig.flags.unrelated);
 assert.equal(tokenFrameUpdate(t.data,a),null);
}
const fallback=makeToken("fallback",null);
fallback.actorId="fallback";
events.get("preCreateToken")(fallback);
assert.equal(fallback.data.ring.enabled,true);
const ignored=makeToken("vehicle",vehicle);
events.get("preCreateToken")(ignored);
assert.equal(ignored.data.ring.enabled,false);
const animal=makeToken("animal",beast);
events.get("preCreateToken")(animal);
assert.equal(animal.data.ring.enabled,true);
settings.set("autoTokenFrames",false);
const none=makeToken("disabled",scientist);
events.get("preCreateToken")(none);
assert.equal(none.data.ring.enabled,false);
settings.set("autoTokenFrames",true);
pass("23 archetypes, linked/fallback actors, creature, vehicle and creation opt-out");

// Exact movement operation contract: a proxy rejects writes to every other field.
let writes=0;
const preMove=events.get("preMoveToken");
const count=100000;
const start=performance.now();
for(let i=0;i<count;i++){
 const original={autoRotate:true,showRuler:true,method:i%3===0?"keyboard":i%3===1?"dragging":"path",
   destination:{x:i,y:i+1},origin:{x:0,y:0},rotation:90,waypoints:[{x:0,y:0},{x:i,y:i+1}]};
 const move=new Proxy(original,{set(target,key,value){
   assert.equal(key,"autoRotate");
   writes++;return Reflect.set(target,key,value);
 }});
 preMove(null,move);
 assert.equal(move.autoRotate,false);
 assert.equal(move.rotation,90);
 assert.equal(move.showRuler,true);
 assert.equal(move.destination.x,i);
}
const elapsed=performance.now()-start;
assert.equal(writes,count);
assert.equal(batches.length,0);
settings.set("preserveTokenFacing",false);
const optedOut=new Proxy({autoRotate:true},{set(){throw Error("Must not write on opt-out");}});
preMove(null,optedOut);
assert.equal(optedOut.autoRotate,true);
settings.set("preserveTokenFacing",true);
pass("100,000 simulated movement callbacks; only autoRotate writes, no token batches; opt-out untouched");

// Cancellation and intentional scene-change isolation.
reset();
const a=add(makeToken("a",scientist));select(a);await click();await confirm(false);
assert.equal(a.data.ring.enabled,false);assert.equal(batches.length,0);
await click();view={scene:{id:"other"},ready:true,tokens:{controlled:[]}};await confirm(true);
assert.equal(batches.length,0);assert.match(notices.at(-1)[1],/scene changed/i);
pass("Cancel and navigation to another scene before confirmation");

// Changes between planning and confirmation: delete, revoke, customize, original
// selection snapshot, no late additions, preserve unrelated fields.
reset();
const okay=add(makeToken("okay",scientist)), revoked=add(makeToken("revoked",soldier)),
 removed=add(makeToken("removed",scientist)), customized=add(makeToken("custom",soldier)),
 late=add(makeToken("late",scientist)), unmanaged=add(makeToken("unmanaged",scientist,false));
select(okay,revoked,removed,customized,unmanaged);
await click();
await click(); // busy guard must not open another dialog
assert.equal(dialogs.length,1);
revoked.owner=false;scene.tokens.delete(removed.id);
customized.data.ring.enabled=true;customized.data.ring.colors.ring="#abcdef";
select(late);
await confirm(true);
assert.deepEqual(batches[0].map(p=>p._id),["okay"]);
assert.equal(okay.data.ring.enabled,true);
assert.equal(late.data.ring.enabled,false);
assert.equal(revoked.data.ring.enabled,false);
assert.equal(customized.data.ring.colors.ring,"#abcdef");
const before=structuredClone(okay.data);
select(okay);await click();await settle();
assert.equal(batches.length,1);
assert.deepEqual(okay.data,before);
okay.actor=soldier;
await click();await confirm(true);
assert.equal(okay.data.ring.colors.ring,tokenFrameTheme(soldier).ringColor);
okay.data.ring.enabled=false;okay.actor=scientist;
await click();await settle();
assert.equal(okay.data.ring.enabled,false);
assert.equal(batches.length,2);
pass("Duplicate-click guard, selection snapshot, delete/revoke/customize races and idempotent refresh");

// Large, mixed scene; no selection as player means zero writes; GM only.
reset();
for(let i=0;i<200;i++){
 const t=add(makeToken("token-"+i,i%4===0?vehicle:i%4===1?beast:scientist,i%2===0));
 if(i%4===2){ t.data.ring.enabled=true;t.data.ring.colors.ring="#abcdef"; }
}
await click();await settle();assert.equal(dialogs.length,0);assert.equal(batches.length,0);
currentGame.user.isGM=true;
await click();await confirm(true);
assert.equal(batches.length,1);assert.equal(batches[0].length,100);
assert.ok(batches[0].every(p=>Object.keys(p).every(k=>k==="_id"||k.startsWith("ring.")||k===`flags.${ID}.tokenFrame`)));
pass("200-token mixed scene, 100 eligible, one document batch; player empty selection denied");

// Failed update unlocks the tool to allow a retry.
reset();const retry=add(makeToken("retry",scientist));select(retry);
failUpdate=true;
const originalError=console.error;let failures=0;
console.error=()=>{failures++;};
try{await click();await confirm(true);}finally{console.error=originalError;failUpdate=false;}
assert.equal(failures,1);assert.equal(retry.data.ring.enabled,false);
assert.equal(notices.at(-1)[0],"error");
await click();await confirm(true);assert.equal(retry.data.ring.enabled,true);
pass("Database failure handled and subsequent retry succeeds");

const output={test:"exact-package simulated integration",checks,moveOperations:count,measuredMilliseconds:Math.round(elapsed*100)/100,settingsReads,dialogCalls,status:"passed",
 disclaimer:"Local JavaScript execution only; not Foundry canvas, animations, FPS, network or multiplayer performance."};
console.log(JSON.stringify(output,null,2));
