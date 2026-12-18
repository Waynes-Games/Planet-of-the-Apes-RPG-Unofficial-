import assert from "node:assert/strict";
import {createDiceSoNiceBridge} from "../scripts/dsn.mjs";
import {OMEGA_SYSTEM,selectedDice} from "../scripts/dice.mjs";

// Pure fixture: this tests POTA integration decisions, not the third-party renderer.
const choices=selectedDice("pota-blue","pota-gold");
class DiceSystem{constructor(id){this.id=id;}}
function fixture({active=true,enabled=true,animate,preload,load,register,defaultMode="public",persistedBlind}={}){
 const log=[],warnings=[],notices=[],messages=[],timers=new Map();
 let serial=0;
 const schedule=(fn,ms)=>{const id=++serial;timers.set(id,{fn,ms});return id;};
 const cancel=id=>timers.delete(id);
 const fire=ms=>{for(const [id,t] of [...timers])if(t.ms===ms){timers.delete(id);t.fn();}};
 const d3={addColorset:c=>{log.push(["theme",c]);return register?.(c);},addSystem:s=>log.push(["system",s]),addDicePreset:(...args)=>log.push(["preset",...args]),preloadPresets:id=>{log.push(["preload",id]);return preload?.(id);},animateRoll(...args){log.push(["animate",...args]);return animate?.(...args);}};
 let currentRenderer=d3;
 const bridge=createDiceSoNiceBridge({isActive:()=>active,getDice3d:()=>currentRenderer,loadDiceSystem:load??(async()=>({DiceSystem})),animationsEnabled:()=>enabled,warn:(...args)=>warnings.push(args),notify:msg=>notices.push(msg),schedule,cancel,readinessWait:20,animationWait:30});
 function roll(){return {dice:[{options:{},results:[{result:1}]},{results:[{result:6}]}],total:7,
  async toMessage(data,options){log.push(["post",data,options]);const mode=options?.messageMode??defaultMode;const message={id:`m${messages.length+1}`,isRoll:true,author:{id:"p"},speaker:data.speaker,whisper:mode==="public"?[]:mode==="self"?["p"]:["gm"],blind:persistedBlind??(mode==="blind"),flags:data.flags};messages.push(message);return message;}};}
 return {bridge,d3,roll,log,warnings,notices,messages,timers,fire,setRenderer:renderer=>{currentRenderer=renderer;}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
{
 const f=fixture({active:false});const r=f.roll();const data={flags:{other:{kept:true}}};
 assert.equal(await f.bridge.postRoll(r,data),f.messages[0]);
 assert.equal(f.log[0][1],data);assert.equal(f.log.length,1);
}
{
 // A texture-load failure means diceSoNiceReady never fires. Foundry still
 // creates a visible, evaluated chat message with the supported 6.1+ skip flag.
 const f=fixture();const r=f.bridge.decorate(f.roll(),choices);
 assert.equal(r.dice[0].options.appearance.system,"standard");
 assert.notEqual(r.dice[0].options.appearance.background,r.dice[1].options.appearance.background);
 const message=await f.bridge.postRoll(r,{flags:{other:{kept:true},"dice-so-nice":{other:true}}},{messageMode:"gm"});
 assert.deepEqual(message.flags,{other:{kept:true},"dice-so-nice":{other:true,skip:true},"pota-d6mv":{wildDiceDisplay:{version:1,wild:"pota-blue",standard:"pota-gold"}}});
 assert.deepEqual(message.whisper,["gm"]);assert.equal(f.log.length,1);
}
{
 const f=fixture();await f.bridge.initialize(f.d3);await f.bridge.initialize(f.d3);
 assert.equal(f.log.filter(x=>x[0]==="theme").length,8);
 assert.equal(f.log.filter(x=>x[0]==="system").length,1);
 assert.deepEqual(f.log.find(x=>x[0]==="preset")[1].labels,["Ω","2","3","4","5","6"]);
 assert.equal(f.log.find(x=>x[0]==="preload")[1],OMEGA_SYSTEM);
 for(const mode of ["public","gm","blind","self"]){
  const roll=f.bridge.decorate(f.roll(),choices),data={speaker:{actor:"fixture"}},options={messageMode:mode};
  const originalResults=roll.dice.map(d=>d.results[0].result);
  assert.equal(roll.dice[0].options.appearance.system,OMEGA_SYSTEM);
  assert.equal(roll.dice[1].options.appearance.system,"standard");
  assert.equal(roll.dice[0].options.appearance.background,"#356baf");
  assert.equal(roll.dice[1].options.appearance.background,"#c69a42");
  assert.equal(roll.dice[0].options.appearance.texture,"none");
  const m=await f.bridge.postRoll(roll,data,options);
  const post=mode==="blind"?f.log.at(-1):f.log.at(-2);
  assert.equal(post[0],"post");assert.equal(post[2],options);
  if(mode!=="blind")assert.deepEqual(f.log.at(-1),["animate",roll,m]); // actual document, no overridden mode
  else assert.equal(f.log.at(-1)[0],"post"); // strictly chat-only for blind
  assert.equal(m.flags["dice-so-nice"].skip,true);assert.equal(m.blind,mode==="blind");
  assert.deepEqual(roll.dice.map(d=>d.results[0].result),originalResults);assert.equal(roll.total,7);
 }
 const matching=f.bridge.decorate(f.roll(),{wild:"pota-blue",standard:"pota-blue"});
 assert.notEqual(matching.dice[0].options.appearance.background,matching.dice[1].options.appearance.background);
}
// Blind rolls never reach an initialized or unready optional renderer,
// even if the caller omitted the mode or the persisted flag differs.
for(const [fixtureOptions,options] of [
 [{defaultMode:"blind"},undefined],
 [{persistedBlind:true},{messageMode:"public"}],
 [{persistedBlind:false},{messageMode:"blind"}],
 [{},{messageMode:"blind"}]
]){
 const f=fixture(fixtureOptions);await f.bridge.initialize(f.d3);
 const r=f.bridge.decorate(f.roll(),choices);
 const m=await f.bridge.postRoll(r,{},options);
 assert.equal(m,f.messages[0]);assert.equal(f.messages.length,1);
 assert.equal(m.flags["dice-so-nice"].skip,true);
 assert.ok(f.log.every(x=>x[0]!=="animate"));assert.equal(f.timers.size,0);
 assert.equal(f.warnings.length,0);assert.equal(f.notices.length,0);
 await f.bridge.postRoll(f.roll(),{},{messageMode:"gm"});
 if(fixtureOptions.persistedBlind!==true)assert.equal(f.log.at(-1)[0],"animate");
}
{
 const f=fixture({defaultMode:"blind"});await f.bridge.postRoll(f.bridge.decorate(f.roll(),choices));
 assert.equal(f.messages.length,1);assert.equal(f.messages[0].blind,true);
 assert.ok(!f.log.some(x=>x[0]==="animate"));assert.equal(f.timers.size,0);
}
{
 const f=fixture({load:async()=>{throw Error("API unavailable")}});await f.bridge.initialize(f.d3);
 const roll=f.bridge.decorate(f.roll(),choices);assert.equal(roll.dice[0].options.appearance.system,"standard");
 assert.equal(f.warnings.length,1);assert.equal(roll.dice[0].results[0].result,1);
 await f.bridge.postRoll(roll);assert.equal(f.log.at(-1)[0],"animate");
}
{
 const f=fixture({preload:async()=>{throw Error("texture failure")},register:()=>{throw Error("theme failure")}});await f.bridge.initialize(f.d3);
 assert.equal(f.warnings.length,2);assert.equal(f.bridge.decorate(f.roll(),choices).dice[0].options.appearance.system,"standard");
}
for(const animate of [()=>{throw Error("sync failure")},()=>Promise.reject(Error("async failure"))]){
 const f=fixture({animate});await f.bridge.initialize(f.d3);const r=f.roll();
 assert.equal(await f.bridge.postRoll(r),f.messages[0]);await settle();
 assert.equal(f.warnings.length,1);await f.bridge.postRoll(r);
 assert.equal(f.log.filter(x=>x[0]==="animate").length,1);assert.equal(f.messages.length,2);
}
{
 // A stalled renderer must not block or re-evaluate combat.
 const f=fixture({animate:()=>new Promise(()=>{})});await f.bridge.initialize(f.d3);
 const m=await Promise.race([f.bridge.postRoll(f.roll()),new Promise((_,reject)=>setTimeout(()=>reject(Error("animation blocked chat")),100))]);
 assert.equal(m,f.messages[0]);assert.equal(f.messages.length,1);
}
{
 const f=fixture({enabled:false});await f.bridge.initialize(f.d3);await f.bridge.postRoll(f.roll());
 assert.equal(f.log.at(-1)[0],"post");assert.equal(f.messages[0].flags["dice-so-nice"].skip,true);
}
{
 const f=fixture();await f.bridge.initialize(f.d3);delete f.d3.animateRoll;await f.bridge.postRoll(f.roll());
 assert.equal(f.log.at(-1)[0],"post");assert.equal(f.messages[0].flags["dice-so-nice"].skip,true);
}
{
 const f=fixture();await f.bridge.initialize(f.d3);const r=f.roll();r.toMessage=async()=>{throw Error("chat write failed")};
 await assert.rejects(f.bridge.postRoll(r),/chat write failed/);assert.ok(!f.log.some(x=>x[0]==="animate"));
}
{
 // Chat palette and existing flags remain intact even without the optional module.
 const f=fixture({active:false});const r=f.bridge.decorate(f.roll(),choices);
 const m=await f.bridge.postRoll(r,{flags:{"pota-d6mv":{other:true}}});
 assert.deepEqual(m.flags,{"pota-d6mv":{other:true,wildDiceDisplay:{version:1,wild:"pota-blue",standard:"pota-gold"}}});
 assert.equal(f.timers.size,0);
}
{
 const f=fixture();f.bridge.watchReadiness();f.bridge.watchReadiness();
 assert.equal(f.timers.size,1);f.fire(20);
 assert.equal(f.notices.length,1);assert.match(f.notices[0],/not initialized/);
 f.bridge.watchReadiness();assert.equal(f.timers.size,0);
 await f.bridge.initialize(f.d3);
 await f.bridge.postRoll(f.roll());await settle();
 assert.equal(f.log.filter(x=>x[0]==="animate").length,1);assert.equal(f.timers.size,0);
}
{
 const f=fixture();f.bridge.watchReadiness();await f.bridge.initialize(f.d3);
 f.fire(20);assert.equal(f.notices.length,0);
}
{
 const f=fixture({enabled:false});f.bridge.watchReadiness();assert.equal(f.timers.size,0);
}
{
 // Never-resolving animations are bounded and time out without blocking chat.
 const f=fixture({animate:()=>new Promise(()=>{})});await f.bridge.initialize(f.d3);
 for(let i=0;i<7;i++)await f.bridge.postRoll(f.roll());
 assert.equal(f.messages.length,7);assert.equal(f.log.filter(x=>x[0]==="animate").length,4);
 assert.equal(f.timers.size,4);f.fire(30);assert.equal(f.notices.length,1);
 await f.bridge.postRoll(f.roll());assert.equal(f.messages.length,8);
 assert.equal(f.log.filter(x=>x[0]==="animate").length,4);assert.equal(f.timers.size,0);
}
{
 // A late completion of an old renderer must not poison its replacement.
 let reject;const f=fixture({animate:()=>new Promise((_,r)=>{reject=r;})});
 await f.bridge.initialize(f.d3);await f.bridge.postRoll(f.roll());
 let animations=0;const next={...f.d3,animateRoll(){animations++;}};
 f.setRenderer(next);await f.bridge.initialize(next);assert.equal(f.timers.size,0);reject(Error("late"));await settle();
 assert.equal(f.notices.length,0);await f.bridge.postRoll(f.roll());await settle();assert.equal(animations,1);assert.equal(f.timers.size,0);
}
console.log("Dice So Nice compatibility: readiness, contrast, preload, blind chat-only, privacy, immediate chat, opt-out, and rejection/stall fallback verified");
