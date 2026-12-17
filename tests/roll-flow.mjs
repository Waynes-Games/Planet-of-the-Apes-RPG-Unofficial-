import assert from 'node:assert/strict';

// Exercise the real actor sheet actions against deterministic Foundry fixtures.
// No Foundry database, third-party renderer, or actual users are involved.
const SYSTEM='pota-d6mv', DSN='dice-so-nice';
const gm={id:'GM',isGM:true},player={id:'Player',isGM:false};
const users=new Map([[gm.id,gm],[player.id,player]]);users.activeGM=gm;
let sheet, mode, answer, explode, dice, messages, writes, prompts, evaluations, warnings;
const hooks=new Map();
const docs=new Map();
const source={uuid:'Actor.Source',name:'Training attacker',type:'character',isOwner:true,
 system:{attributes:{dex:9,per:9,str:9,wil:9},skills:{melee:0},hp:2},
 async update(data){writes.push(['actor',data]);if('system.hp' in data)this.system.hp=data['system.hp'];}};
const target={uuid:'Scene.QA.Token.Target.Actor.NPC',name:'Training target',type:'npc',isOwner:false,
 system:{attributes:{dex:9,per:9,str:9,wil:9},injury:'healthy',hp:2,category:'foe',defeated:false},
 items:[],testUserPermission(){return false;},async update(){throw Error('Attack must not mutate the target');}};
const token={uuid:'Scene.QA.Token.Target',documentName:'Token',actor:target,name:'Target token'};
const weapon={id:'Weapon',uuid:'Actor.Source.Item.Weapon',name:'Training weapon',type:'weapon',parent:source,
 system:{attackSkill:'Melee',damage:9,damageMode:'fixed',trackAmmo:true,loaded:3},
 async update(data){writes.push(['weapon',data]);this.system.loaded=data['system.loaded'];}};
source.items=[weapon];source.items.get=id=>source.items.find(item=>item.id===id);
for(const d of [source,target,token,weapon])docs.set(d.uuid,d);
const settings=new Map();
globalThis.game={user:{...player,targets:new Set([{document:token}])},users,modules:new Map([[DSN,{active:true}]]),
 dice3d:{animateRoll(){throw Error('Unready third-party renderer must not animate');}},
 settings:{register(scope,key,config){settings.set(`${scope}.${key}`,config.default);},get(scope,key){return scope==='core'&&key==='messageMode'?mode:settings.get(`${scope}.${key}`);}}};
globalThis.foundry={data:{fields:{}},abstract:{TypeDataModel:class{}},applications:{api:{HandlebarsApplicationMixin:Base=>Base,DialogV2:{
 async prompt(config){prompts.push(config.window.title);return answer;},
 async confirm(config){prompts.push(config.window.title);return explode;}
 }},sheets:{ActorSheetV2:class{},ItemSheetV2:class{},DocumentSheetConfig:{registerSheet(cls,id,implementation){if(cls===Actor)sheet=implementation;}}}},utils:{fromUuid:async uuid=>docs.get(uuid)}};
globalThis.CONFIG={Actor:{},Item:{}};globalThis.Actor=class{};globalThis.Item=class{};
globalThis.Hooks={once(name,callback){hooks.set(name,callback);},on(){}};
globalThis.ui={notifications:{warn:m=>warnings.push(m)}};
function applyMode(data,requested){return {...data,messageMode:requested,whisper:requested==='public'?[]:requested==='self'?[player.id]:[gm.id],blind:requested==='blind'};}
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor.uuid}),applyMode,async create(data){const msg={...data,id:`message${messages.length+1}`};messages.push(msg);return msg;}};
globalThis.Roll=class{
 constructor(formula){this.formula=formula;this.next=dice.shift();assert.ok(this.next,`Unexpected roll: ${formula}`);const [wild,...standard]=this.next.faces;this.dice=[[wild],...(standard.length?[standard]:[])].map(faces=>({options:{},results:faces.map(result=>({result}))}));this.total=this.next.total;assert.equal(this.total,this.next.faces.reduce((sum,face)=>sum+face,0));}
 async evaluate(){evaluations++;return this;}
 async toMessage(data,options){return ChatMessage.create({...applyMode(data,options.messageMode),isRoll:true,formula:this.formula,total:this.total,faces:this.dice.flatMap(d=>d.results.map(r=>r.result)),appearance:this.dice.map(d=>d.options.appearance)});}
};
await import('../scripts/main.mjs');hooks.get('init')();assert.ok(sheet);
const reset=(requested='public')=>{mode=requested;answer={dn:15,mod:0,hero:false,actions:1,stance:'readied'};explode=true;dice=[];messages=[];writes=[];prompts=[];evaluations=0;warnings=[];source.system.hp=2;weapon.system.loaded=3;};
const rolls=()=>messages.filter(m=>m.isRoll);
const checkMode=requested=>{
 assert.ok(messages.length);
 for(const m of messages){assert.equal(m.messageMode,requested);assert.equal(m.blind,requested==='blind');assert.deepEqual(m.whisper,requested==='public'?[]:requested==='self'?[player.id]:[gm.id]);if(m.isRoll)assert.equal(m.flags[DSN].skip,true);}
};
for(const requested of ['public','gm','blind','self']){
 reset(requested);dice=[{faces:[6,1,1],total:8},{faces:[6],total:6},{faces:[3],total:3}];
 await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});
 assert.deepEqual(rolls().map(m=>m.total),[8,6,3]);assert.equal(evaluations,3);assert.equal(messages.length,4);
 assert.match(messages.at(-1).content,/Final exploded total: 17 · Ordinary Success/);
 assert.equal(source.system.hp,3);assert.deepEqual(writes,[['actor',{'system.hp':3}]]);
 assert.equal(rolls()[0].appearance[0].system,'standard');assert.notEqual(rolls()[0].appearance[0].background,rolls()[0].appearance[1].background);
 assert.ok(rolls().slice(1).every(m=>m.appearance[0].background===rolls()[0].appearance[0].background));
 assert.ok(prompts.includes('Wild Die Advantage'));checkMode(requested);
}
// A player initiates a targeted attack while core mode is public. All messages,
// including explosion summary and proposal, must use GM mode. Ammo once, HP once.
reset();dice=[{faces:[6,1,1],total:8},{faces:[6],total:6},{faces:[3],total:3}];
await sheet.targetAttack.call({document:source},null,{dataset:{id:'Weapon'}});
assert.deepEqual(rolls().map(m=>m.total),[8,6,3]);assert.equal(evaluations,3);assert.equal(messages.length,5);checkMode('gm');
assert.equal(weapon.system.loaded,2);assert.equal(source.system.hp,3);assert.deepEqual(writes,[['weapon',{'system.loaded':2}],['actor',{'system.hp':3}]]);
const request=messages.at(-1).flags[SYSTEM].targetedCombat;assert.equal(request.status,'pending');assert.equal(request.attack.total,17);assert.equal(request.attack.result,'hit');assert.equal(request.target.uuid,token.uuid);assert.equal(target.system.injury,'healthy');
// Declining an eligible explosion never awards HP and still consumes the original shot once.
reset();explode=false;dice=[{faces:[6,1,1],total:8}];await sheet.targetAttack.call({document:source},null,{dataset:{id:'Weapon'}});
assert.equal(weapon.system.loaded,2);assert.equal(source.system.hp,2);assert.equal(messages.length,2);assert.equal(messages.at(-1).flags[SYSTEM].targetedCombat.status,'declined');checkMode('gm');
// Six on a successful attack is Advantage but offers no explosion. Natural one is
// a numeric 1 in totals and appears as Omega in chat, without changing damage.
reset('public');answer.dn=7;dice=[{faces:[6,1,1],total:8}];await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});assert.equal(prompts.length,1);assert.equal(source.system.hp,2);assert.match(messages[0].flavor,/Advantage/);
reset('self');dice=[{faces:[1,4,4],total:9}];await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});assert.equal(messages[0].total,9);assert.match(messages[0].flavor,/Ω.*Complication/);checkMode('self');
// An aborted dialog has no roll, ammo, HP, or proposed attack side effects.
reset();answer=null;await sheet.targetAttack.call({document:source},null,{dataset:{id:'Weapon'}});assert.equal(messages.length,0);assert.equal(evaluations,0);assert.equal(writes.length,0);
assert.equal(warnings.length,0);
console.log('Actor-sheet roll flow: four modes, natural-six chain, targeted miss-to-hit, GM request, one ammo/HP change, decline/cancel, Omega and renderer-not-ready verified');
