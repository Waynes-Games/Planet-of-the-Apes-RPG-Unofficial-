import assert from 'node:assert/strict';

// Exercise the real actor sheet actions against deterministic Foundry fixtures.
// No Foundry database, third-party renderer, or actual users are involved.
const SYSTEM='pota-d6mv', DSN='dice-so-nice';
const gm={id:'GM',isGM:true},player={id:'Player',isGM:false};
const users=new Map([[gm.id,gm],[player.id,player]]);users.activeGM=gm;
let sheet, mode, answer, explode, dice, messages, writes, prompts, promptContents, evaluations, warnings, notices, afterPrompt, afterEvaluate;
const hooks=new Map();
const docs=new Map();
const source={uuid:'Actor.Source',name:'Training attacker',type:'character',isOwner:true,
 system:{attributes:{dex:9,per:9,str:9,wil:9},skills:{melee:0,bargain:0,streetwise:0},hp:2,currency:100,psi:{div:9}},
 async update(data){writes.push(['actor',data]);if('system.hp' in data)this.system.hp=data['system.hp'];if('system.currency' in data)this.system.currency=data['system.currency'];}};
const target={uuid:'Scene.QA.Token.Target.Actor.NPC',name:'Training target',type:'npc',isOwner:false,
 system:{attributes:{dex:9,per:9,str:9,wil:9},injury:'healthy',hp:2,category:'foe',defeated:false},
 items:[],testUserPermission(){return false;},async update(){throw Error('Attack must not mutate the target');}};
const token={uuid:'Scene.QA.Token.Target',documentName:'Token',actor:target,name:'Target token'};
const weapon={id:'Weapon',uuid:'Actor.Source.Item.Weapon',name:'Training weapon',type:'weapon',parent:source,
 system:{attackSkill:'Melee',damage:9,damageMode:'fixed',trackAmmo:true,loaded:3},
 async update(data){writes.push(['weapon',data]);this.system.loaded=data['system.loaded'];}};
const power={id:'Power',name:'Training power',type:'psiPower',system:{psiRequired:'div',psiBaseDN:15,psiInherent:true,psiMaintainable:true,psiActive:false},async update(data){writes.push(['psi',data]);this.system.psiActive=data['system.psiActive'];}};
const vehicle={type:'vehicle',system:{damageLevel:'light',driveDamage:0,controlDamage:0,armor:0,armorDamage:0,frameDamage:0},async update(data){writes.push(['vehicle',data]);}};
source.items=[weapon,power];source.items.get=id=>source.items.find(item=>item.id===id);
source.createEmbeddedDocuments=async(type,data)=>{writes.push(['created',data]);return [{id:'Purchase'}];};
for(const d of [source,target,token,weapon])docs.set(d.uuid,d);
const settings=new Map();
globalThis.game={user:{...player,targets:new Set([{document:token}])},users,modules:new Map([[DSN,{active:true}]]),
 dice3d:{animateRoll(){throw Error('Unready third-party renderer must not animate');}},
 settings:{register(scope,key,config){settings.set(`${scope}.${key}`,config.default);},get(scope,key){return scope==='core'&&key==='messageMode'?mode:settings.get(`${scope}.${key}`);}}};
globalThis.foundry={data:{fields:{}},abstract:{TypeDataModel:class{}},applications:{api:{HandlebarsApplicationMixin:Base=>Base,DialogV2:{
 async prompt(config){prompts.push(config.window.title);promptContents.push(config.content);afterPrompt?.();return answer;},
 async confirm(config){prompts.push(config.window.title);promptContents.push(config.content);return explode;}
 }},sheets:{ActorSheetV2:class{},ItemSheetV2:class{},DocumentSheetConfig:{registerSheet(cls,id,implementation){if(cls===Actor)sheet=implementation;}}}},utils:{fromUuid:async uuid=>docs.get(uuid),deepClone:structuredClone}};
globalThis.CONFIG={Actor:{},Item:{}};globalThis.Actor=class{};globalThis.Item=class{};
globalThis.Hooks={once(name,callback){hooks.set(name,callback);},on(){}};
globalThis.ui={notifications:{warn:m=>warnings.push(m),info:m=>notices.push(m)}};
function applyMode(data,requested){return {...data,messageMode:requested,whisper:requested==='public'?[]:requested==='self'?[game.user.id]:[gm.id],blind:requested==='blind'};}
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor.uuid}),applyMode,async create(data){const msg={...data,id:`message${messages.length+1}`};messages.push(msg);return msg;}};
globalThis.Roll=class{
 constructor(formula){this.formula=formula;this.next=dice.shift();assert.ok(this.next,`Unexpected roll: ${formula}`);const [wild,...standard]=this.next.faces;this.dice=[[wild],...(standard.length?[standard]:[])].map(faces=>({options:{},results:faces.map(result=>({result}))}));this.total=this.next.total;assert.equal(this.total,this.next.faces.reduce((sum,face)=>sum+face,0));}
 async evaluate(){evaluations++;afterEvaluate?.();return this;}
 async toMessage(data,options){return ChatMessage.create({...applyMode(data,options?.messageMode??mode),isRoll:true,formula:this.formula,total:this.total,faces:this.dice.flatMap(d=>d.results.map(r=>r.result)),appearance:this.dice.map(d=>d.options.appearance)});}
};
await import('../scripts/main.mjs');hooks.get('init')();assert.ok(sheet);
const reset=(requested='public',user=player)=>{game.user={...user,targets:new Set([{document:token}])};mode=requested;answer={dn:15,mod:0,hero:false,actions:1,stance:'readied'};explode=true;dice=[];messages=[];writes=[];prompts=[];promptContents=[];evaluations=0;warnings=[];notices=[];afterPrompt=null;afterEvaluate=null;source.system.hp=2;source.system.currency=100;power.system.psiActive=false;weapon.system.loaded=3;};
const rolls=()=>messages.filter(m=>m.isRoll);
const checkMode=requested=>{
 assert.ok(messages.length);
 for(const m of messages){assert.equal(m.messageMode,requested);assert.equal(m.blind,requested==='blind');assert.deepEqual(m.whisper,requested==='public'?[]:requested==='self'?[game.user.id]:[gm.id]);if(m.isRoll)assert.equal(m.flags[DSN].skip,true);}
};
for(const [requested,user] of [['public',player],['gm',player],['self',player],['blind',gm]]){
 reset(requested,user);dice=[{faces:[6,1,1],total:8},{faces:[6],total:6},{faces:[3],total:3}];
 await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});
 assert.deepEqual(rolls().map(m=>m.total),[8,6,3]);assert.equal(evaluations,3);assert.equal(messages.length,4);
 assert.match(messages.at(-1).content,/Final exploded total: 17 · Ordinary Success/);
 assert.equal(source.system.hp,3);assert.deepEqual(writes,[['actor',{'system.hp':3}]]);
 assert.equal(rolls()[0].appearance[0].system,'standard');assert.notEqual(rolls()[0].appearance[0].background,rolls()[0].appearance[1].background);
 assert.ok(rolls().slice(1).every(m=>m.appearance[0].background===rolls()[0].appearance[0].background));
 assert.ok(prompts.includes('Wild Die Advantage'));checkMode(requested);
}
// All ordinary blind player outcomes have exactly one roll and identical
// result-independent UI/side effects, including the failed natural six that
// previously exposed eligibility through a follow-up prompt and HP bonus.
let blindDialog;
for(const [faces,dn] of [[[6,1,1],15],[[6,6,6],15],[[1,2,3],15],[[2,2,2],15],[[5,6,6],15],[[6,1,1],0]]){
 reset('blind');answer.dn=dn;dice=[{faces,total:faces.reduce((a,b)=>a+b,0)}];
 await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});
 assert.equal(evaluations,1);assert.equal(messages.length,1);assert.equal(rolls().length,1);
 assert.equal(source.system.hp,2);assert.deepEqual(writes,[]);assert.deepEqual(prompts,['Melee']);
 assert.deepEqual(warnings,[]);assert.deepEqual(notices,[]);
 assert.match(messages[0].flavor,/Lawgiver adjudicates Wild Die effects manually/);
 assert.match(messages[0].flavor,new RegExp('DN '+dn+' ·'));
 assert.match(promptContents[0],/No automatic explosion choice or Hero Point award/);
 if(blindDialog===undefined)blindDialog=promptContents[0];
 assert.equal(promptContents[0],blindDialog);checkMode('blind');
}
// A blind ordinary attack spends only resources explicitly selected before
// rolling. Both eligible and ordinary failure have exactly the same writes.
for(const faces of [[6,1,1,1,1,1],[2,2,2,2,2,2]]){
 reset('blind');answer.dn=30;answer.hero=true;
 dice=[{faces,total:faces.reduce((a,b)=>a+b,0)}];
 await sheet.attack.call({document:source},null,{dataset:{id:'Weapon'}});
 assert.equal(evaluations,1);assert.equal(messages.length,1);checkMode('blind');
 assert.deepEqual(prompts,['Training weapon attack']);assert.equal(weapon.system.loaded,2);
 assert.equal(source.system.hp,1);assert.deepEqual(writes,[['weapon',{'system.loaded':2}],['actor',{'system.hp':1}]]);
}
// The roll mode is captured when opening the dialog. Late core UI changes
// cannot convert a blind check (including the eligibility branch) to public.
reset('blind');afterPrompt=()=>{mode='public';};dice=[{faces:[6,1,1],total:8}];
await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});
assert.equal(evaluations,1);assert.equal(messages.length,1);assert.deepEqual(prompts,['Melee']);assert.deepEqual(writes,[]);checkMode('blind');
reset('blind');answer=null;await sheet.roll.call({document:source},null,{dataset:{pool:'9',label:'Melee'}});
assert.equal(evaluations,0);assert.equal(messages.length,0);assert.deepEqual(writes,[]);
// Ordinary resistance/damage dice with no outcome-dependent writes remain
// available in blind mode and are explicitly sent with that mode.
reset('blind');dice=[{faces:[3,3,3],total:9}];afterEvaluate=()=>{mode='public';};await sheet.resist.call({document:source});
assert.equal(evaluations,1);assert.equal(messages.length,1);assert.deepEqual(writes,[]);checkMode('blind');
// Blind targeted attacks are intentionally a disclosed GM-whisper exception.
reset('blind');dice=[{faces:[6,1,1],total:8},{faces:[6],total:6},{faces:[3],total:3}];
await sheet.targetAttack.call({document:source},null,{dataset:{id:'Weapon'}});
assert.match(promptContents[0],/GM whisper, visible to you and the Lawgiver/);
assert.equal(messages.length,5);assert.equal(weapon.system.loaded,2);assert.equal(source.system.hp,3);checkMode('gm');
// Operations with result-dependent state changes must stop before any
// evaluation, prompt, state mutation or result message for either role.
for(const user of [player,gm]){
 for(const [action,actor,args] of [['runMarketplace',source,[]],['activatePsi',source,[null,{dataset:{id:'Power'}}]],['vehicleHit',vehicle,[]]]){
  reset('blind',user);await sheet[action].call({document:actor},...args);
  assert.equal(evaluations,0,action);assert.deepEqual(prompts,[],action);
  assert.deepEqual(messages,[],action);assert.deepEqual(writes,[],action);
  assert.equal(warnings.length,1,action);assert.match(warnings[0],/changes observable game state/);
 }
}
// The non-blind marketplace and vehicle mechanisms remain functional.
// The captured mode is applied even when the core setting changes after prompt.
reset('gm');answer={index:0,qty:1,market:0,illegal:false};source.system.skills.bargain=0;
dice=[{faces:[6,6,6],total:18}];afterPrompt=()=>{mode='blind';};
await sheet.runMarketplace.call({document:source});
assert.equal(evaluations,1);assert.equal(messages.length,1);checkMode('gm');
assert.ok(writes.some(([kind])=>kind==='created'));assert.ok(source.system.currency<100);
reset('self');dice=[{faces:[1],total:1}];await sheet.vehicleHit.call({document:vehicle});
assert.equal(evaluations,1);assert.deepEqual(writes,[['vehicle',{'system.driveDamage':3}]]);checkMode('self');
// PSI success and backlash summaries preserve exactly the chosen roll mode,
// including multiple messages; only visible-mode success activates a power.
reset('self');answer={dn:8,mind:'mutant',applyMind:false,rage:false,mod:0};
dice=[{faces:[4,4,3],total:11}];afterPrompt=()=>{mode='public';};
await sheet.activatePsi.call({document:source},null,{dataset:{id:'Power'}});
assert.equal(evaluations,1);assert.equal(messages.length,2);checkMode('self');
assert.deepEqual(writes,[['psi',{'system.psiActive':true}]]);
reset('gm');answer={dn:20,mind:'mutant',applyMind:false,rage:false,mod:0};
dice=[{faces:[1,2,2],total:5},{faces:[4,4,3],total:11}];
await sheet.activatePsi.call({document:source},null,{dataset:{id:'Power'}});
assert.equal(evaluations,2);assert.equal(messages.length,5);checkMode('gm');
assert.match(messages[1].content,/Stunned/);assert.match(messages[3].content,/Backlash injury/);assert.match(messages[4].content,/failed/);assert.deepEqual(writes,[]);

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
console.log('Actor-sheet roll flow: blind-player result-independent UI/resource tests, GM blind choice, non-blind modes, mode capture, automated-outcome guards, PSI privacy, targeted whispers, ammo/HP and decline/cancel passed');
