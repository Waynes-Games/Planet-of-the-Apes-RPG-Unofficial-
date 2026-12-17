import assert from "node:assert/strict";
import {createRequest} from "../scripts/targeted-combat.mjs";
import {postTargetedRequest,resolveTargetedRequest,renderTargetedRequest} from "../scripts/targeted-combat-ui.mjs";
const ID="pota-d6mv",FLAG="targetedCombat";
const gm={id:"GM",isGM:true},player={id:"Player",isGM:false};
const users=new Map([[gm.id,gm],[player.id,player]]);users.activeGM=gm;
class Collection extends Map{[Symbol.iterator](){return this.values();}}
const messages=new Collection(), docs=new Map();
let notices=[],confirmations=[],answers=[],rolls=[],created=[],writes=[],errors=[];
const actor=(uuid,type,name)=>({
 uuid,type,name,items:[],isOwner:true,ledger:{},
 system:{hp:2,injury:"healthy",category:"foe",defeated:false,attributes:{str:9,per:9,dex:9,wil:9}},
 testUserPermission:(author,p)=>p==="OWNER"&&(author?.id===player.id||author?.id===gm.id),
 getFlag(scope,key){assert.equal(scope,ID);assert.equal(key,"appliedTargetedCombat");return this.ledger},
 async update(u){
  writes.push({uuid:this.uuid,fields:u});
  for(const [key,value] of Object.entries(u)){
   if(key.startsWith("system."))this.system[key.slice(7)]=value;
   else if(key.startsWith("flags."+ID+".appliedTargetedCombat."))this.ledger[key.split(".").at(-1)]=value;
   else throw Error("Unexpected update");
  }
 }
});
const source=actor("Actor.Source","character","Attacker");
const baseTarget=actor("Actor.BaseTarget","npc","Base Actor");
const target=actor("Scene.SceneA.Token.TokenB.Actor.ActorB","npc","Synthetic Target");
target.items=[{type:"armor",system:{equipped:true,rating:3}}];
const weapon={uuid:"Actor.Source.Item.Weapon",name:"Practice weapon",type:"weapon",parent:source,system:{damage:9,damageMode:"fixed"}};
const token={documentName:"Token",uuid:"Scene.SceneA.Token.TokenB",name:"Target token",actor:target,baseActor:baseTarget};
for(const doc of [source,target,weapon,token,baseTarget])docs.set(doc.uuid,doc);

globalThis.game={user:gm,users,messages};
globalThis.ui={notifications:{warn:m=>notices.push(m),info:m=>notices.push(m)}};
globalThis.foundry={utils:{fromUuid:async uuid=>docs.get(uuid)},applications:{api:{DialogV2:{
 async wait(config){assert.ok(config.rejectClose===false);confirmations.push(config.window.title);const x=answers.shift();return typeof x==="function"?x(config):x??null},
 async confirm(config){confirmations.push(config.window.title);const x=answers.shift();return typeof x==="function"?x(config):x??false}
}}}};
globalThis.Roll=class{
 constructor(formula){this.formula=formula;this.total=rolls.shift();assert.notEqual(this.total,undefined)}
 async evaluate(){return this}
 async toMessage(data,opts){assert.equal(opts.messageMode,"gm");created.push({data,formula:this.formula,total:this.total})}
};
function message(id,request,author=player){
 const m={id,author,isContentVisible:true,flag:structuredClone(request),getFlag(scope,key){assert.equal(scope,ID);assert.equal(key,FLAG);return this.flag},async setFlag(scope,key,r){assert.equal(scope,ID);assert.equal(key,FLAG);this.flag=structuredClone(r)}};
 messages.set(id,m);return m;
}
globalThis.ChatMessage={
 getSpeaker:({actor})=>({actor:actor.uuid}),
 applyMode(data,mode){assert.equal(mode,"gm");return {...data,whisper:[gm.id],blind:false}},
 async create(data){created.push(data);return data}
};
const req=(total=12,dn=9)=>createRequest({source:{actorUuid:source.uuid,weaponUuid:weapon.uuid,name:source.name,weaponName:weapon.name},target:{uuid:token.uuid,actorUuid:target.uuid,name:token.name},roll:{total,dn,stance:"readied"},pips:9});
const approve={dn:9,partial:false,defeat:false};
const reset=()=>{
 target.system.injury="healthy";target.system.hp=2;target.system.category="foe";target.system.defeated=false;target.ledger={};writes=[];created=[];answers=[];rolls=[];notices=[];confirmations=[];game.user=gm;token.actor=target;
};
const oldError=console.error;console.error=(...args)=>errors.push(args);
try{
 // Only a private review message, with no target document mutation.
 await postTargetedRequest(source,req());assert.deepEqual(created[0].whisper,[gm.id]);assert.equal(created[0].flags[ID][FLAG].status,"pending");
 await postTargetedRequest(source,req(8));assert.equal(created[1].flags[ID][FLAG].status,"declined");assert.equal(writes.length,0);
 reset();const m1=message("msg1",req());
 game.user=player;await resolveTargetedRequest(m1.id);assert.equal(writes.length,0);assert.equal(m1.flag.status,"pending");
 game.user=gm;answers=[approve,{apply:true,flesh:false}];rolls=[20,10];
 await resolveTargetedRequest(m1.id);
 assert.equal(target.system.injury,"wounded");assert.equal(baseTarget.system.injury,"healthy");assert.equal(target.ledger.msg1,true);assert.equal(m1.flag.status,"applied");assert.equal(writes.length,1);
 assert.equal(created[0].formula,"3d6 + 0");assert.equal(created[1].formula,"4d6 + 0");
 await resolveTargetedRequest(m1.id);assert.equal(writes.length,1);
 // Even if an author resets the chat flag, the exact target's receipt prevents duplicate damage.
 m1.flag=req();await resolveTargetedRequest(m1.id);assert.equal(m1.flag.status,"applied");assert.equal(writes.length,1);

 reset();const m2=message("msg2",req(9));answers=[approve];await resolveTargetedRequest(m2.id);assert.equal(m2.flag.status,"declined");assert.equal(writes.length,0);assert.equal(created.length,0);
 reset();const m3=message("msg3",req(9));answers=[{...approve,partial:true},{apply:true,flesh:true}];rolls=[20,10];await resolveTargetedRequest(m3.id);assert.equal(m3.flag.status,"applied");assert.equal(target.system.injury,"stunned");assert.equal(target.system.hp,1);
 reset();const m4=message("msg4",req());answers=[null];await resolveTargetedRequest(m4.id);assert.equal(m4.flag.status,"pending");assert.equal(writes.length,0);
 reset();const m5=message("msg5",req());answers=[approve,null];rolls=[20,10];await resolveTargetedRequest(m5.id);assert.equal(m5.flag.status,"declined");assert.equal(writes.length,0);await resolveTargetedRequest(m5.id);assert.equal(created.length,2);
 reset();const m6=message("msg6",req());target.system.category="cannonFodder";answers=[{...approve,defeat:true},true];await resolveTargetedRequest(m6.id);assert.equal(m6.flag.status,"applied");assert.equal(target.system.defeated,true);assert.equal(target.system.injury,"healthy");assert.equal(created.length,0);
 reset();const m7=message("msg7",req());token.actor=baseTarget;await resolveTargetedRequest(m7.id);assert.equal(m7.flag.status,"pending");assert.equal(writes.length,0);
 reset();const m8=message("msg8",req());answers=[approve,()=>{target.system.hp=1;return {apply:true,flesh:false}}];rolls=[20,10];await resolveTargetedRequest(m8.id);assert.equal(m8.flag.status,"needsReview");assert.equal(writes.length,0);
 reset();const m9=message("msg9",req());answers=[()=>{game.user=player;return approve}];await resolveTargetedRequest(m9.id);assert.equal(m9.flag.status,"pending");assert.equal(writes.length,0);
 reset();const m10=message("msg10",req());answers=[approve,{apply:true,flesh:false}];rolls=[20,10];const update=target.update;target.update=async()=>{throw Error("write failed")};await resolveTargetedRequest(m10.id);target.update=update;assert.equal(m10.flag.status,"needsReview");
 reset();const m11=message("msg11",req());answers=[approve,{apply:true,flesh:false}];rolls=[20,10];const results=await Promise.all([resolveTargetedRequest(m11.id),resolveTargetedRequest(m11.id)]);assert.equal(writes.length,1);assert.equal(m11.flag.status,"applied");
 // DSN active but never ready: damage and resistance each retain GM mode,
 // persist with the skip flag, and continue to the once-only injury commit.
 reset();game.modules=new Map([["dice-so-nice",{active:true}]]);
 game.dice3d={animateRoll(){throw Error("must not animate before ready")}};
 const m13=message("msg13",req());answers=[approve,{apply:true,flesh:false}];rolls=[20,10];
 await resolveTargetedRequest(m13.id);assert.equal(m13.flag.status,"applied");assert.equal(writes.length,1);
 assert.equal(created.length,2);assert.ok(created.every(m=>m.data.flags["dice-so-nice"].skip===true));
 delete game.modules;delete game.dice3d;
 // The render hook creates GM-only controls; no arbitrary HTML provided by chat flags is executed.
 function element(){return {children:[],append(child){this.children.push(child)},addEventListener(event,fn){this.handler=fn},querySelector(){return null}}}
 function root(){const r=element();r.ownerDocument={createElement:()=>element()};return r}
 const m12=message("msg12",req());
 game.user=gm;const gmHTML=root();renderTargetedRequest(m12,gmHTML);assert.equal(gmHTML.children[0].children[1].textContent,"Review & resolve damage (LG)");
 game.user=player;const playerHTML=root();renderTargetedRequest(m12,playerHTML);assert.equal(playerHTML.children[0].children.length,1);
 console.log("Targeted combat UI: private request, active GM permission, exact synthetic token, apply receipt, partial/cancel/defeat/concurrency/failure flows verified");
}finally{console.error=oldError;}
