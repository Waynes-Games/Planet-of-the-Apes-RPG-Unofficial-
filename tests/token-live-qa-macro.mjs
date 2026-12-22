import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {registerTokenEnhancements,tokenFrameUpdate,TOKEN_SYSTEM_ID as ID} from "../scripts/token-enhancements.mjs";
const macro=readFileSync(new URL("../qa/POTA-v1.2.0-dev.2-Token-QA-Macro.js",import.meta.url),"utf8");
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const run=new AsyncFunction("game","canvas","ui","Hooks","foundry","CONST","console",macro);
async function setup({sceneName="POTA Token QA",approved=true,failMove=false,locked=false,version="1.2.0-dev.2",wrongPosition=false}={}){
 const handlers=new Map(),settings=new Map(),calls=[],logs=[],notices=[];
 let nextId=0;
 const Hooks={on(name,cb){const id=++nextId;const list=handlers.get(name)??new Map();list.set(id,cb);handlers.set(name,list);return id;},off(name,id){handlers.get(name)?.delete(id);}};
 const fire=(name,...args)=>{for(const cb of handlers.get(name)?.values()??[])cb(...args);};
 const actor={type:"character",system:{species:"Chimpanzee",archetype:"Ape Scientist"}};
 const data={texture:{src:"systems/pota-d6mv/assets/portraits/03-1.webp"},ring:{enabled:false,colors:{ring:null,background:null},subject:{texture:null,scale:1},effects:1}};
 const apply=patch=>{for(const [path,value] of Object.entries(patch)){const keys=path.split("."),last=keys.pop();let obj=data;for(const k of keys)obj=obj[k]??={};obj[last]=structuredClone(value);}};
 if(version==="1.2.0-dev.2")apply(tokenFrameUpdate(data,actor));
 const token={id:"qa-token",actor,width:1,height:1,x:200,y:200,rotation:0,locked,lockRotation:false,
  canUserModify:()=>true,toObject:()=>structuredClone({...data,x:token.x,y:token.y,rotation:token.rotation}),
  async move(point,opts){calls.push(["move",opts.method]);if(failMove)throw Error("simulated native failure");
   const op={method:opts.method,autoRotate:opts.autoRotate};fire("preMoveToken",token,op);
   if(op.autoRotate)token.rotation=90;if(!wrongPosition)Object.assign(token,point);fire("moveToken",token,op);return true;},
  async update(patch){calls.push(["update",Object.keys(patch).sort()]);Object.assign(token,patch);}
 };
 const scene={id:"scene",name:sceneName,grid:{type:1},tokens:new Map([[token.id,token]]),walls:new Map(),regions:new Map()};token.parent=scene;
 const canvas={ready:true,scene,dimensions:{size:100,sceneX:0,sceneY:0,sceneWidth:1000,sceneHeight:1000},tokens:{controlled:[{document:token}]}};
 const game={system:{id:ID,version},release:{generation:14},user:{isGM:true},
  settings:{register(ns,k,cfg){settings.set(k,cfg.default);},get(ns,k){return settings.get(k);}}};
 const ui={notifications:Object.fromEntries(["info","warn","error"].map(k=>[k,m=>notices.push([k,m])]))};
 const foundry={applications:{api:{DialogV2:{confirm:async()=>approved}}}};
 if(version==="1.2.0-dev.2")registerTokenEnhancements({hooks:Hooks,currentGame:game,getCanvas:()=>canvas,notify:ui.notifications,confirm:async()=>true});
 await run(game,canvas,ui,Hooks,foundry,{GRID_TYPES:{SQUARE:1}},{log:(...a)=>logs.push(a)});
 assert.equal(handlers.get("preMoveToken")?.size??0,version==="1.2.0-dev.2"?1:0,"Recorder hook must be removed");
 return {token,calls,logs,notices};
}
const good=await setup();
assert.deepEqual(good.calls.map(c=>c[0]),["move","move","update","update"]);
assert.deepEqual([good.token.x,good.token.y,good.token.rotation],[200,200,0]);
assert.equal(JSON.parse(good.logs[0][1]).pass,true);
for(const opts of [{sceneName:"Production"},{approved:false},{locked:true}]){
 const res=await setup(opts);assert.deepEqual(res.calls,[]);assert.deepEqual(res.logs,[]);
}
const stable=await setup({version:"1.1.0"});
assert.equal(JSON.parse(stable.logs[0][1]).pass,true);
const wrong=await setup({wrongPosition:true});
assert.equal(JSON.parse(wrong.logs[0][1]).pass,false);
const bad=await setup({failMove:true});
assert.equal(JSON.parse(bad.logs[0][1]).pass,false);
assert.equal(JSON.parse(bad.logs[0][1]).checks.at(-1).pass,true);
assert.deepEqual([bad.token.x,bad.token.y,bad.token.rotation],[200,200,0]);
console.log("Live-QA macro: asynchronous syntax, QA-only guards, cancel, mock movement and explicit rotation, failure restore and hook disposal passed; not a live Foundry execution.");
