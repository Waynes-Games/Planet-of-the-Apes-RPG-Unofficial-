/*
 * Deterministic simulation of the RC5 actor-window observer lifecycle.
 * Usage: node actor-window-acceptance.mjs /path/to/pota-d6mv
 * Does not import or execute Foundry; native user input and paint behavior
 * must still be tested in a real Foundry world.
 */
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";

const root=resolve(process.argv[2]??".");
const manifest=JSON.parse(readFileSync(resolve(root,"system.json"),"utf8"));
assert.equal(manifest.id,"pota-d6mv");
// These are geometry regressions, not a certification of a versioned archive.
// Identity of a live-tested package is established separately with its hash.
// Keep the regression runnable on both RC5 and subsequent release builds.
assert.match(manifest.version,/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/,"Expected a valid system version");
const {ActorWindowSizeTracker}=await import(pathToFileURL(resolve(root,"scripts/actor-window.mjs")));
const {sheetTabs}=await import(pathToFileURL(resolve(root,"scripts/sheet-ui.mjs")));

let mutations=new Set(), resizes=new Set(), frames=new Map(), seq=0;
const view={
  innerWidth:1363,innerHeight:936,
  requestAnimationFrame(cb){frames.set(++seq,cb);return seq;},
  cancelAnimationFrame(id){frames.delete(id);},
  MutationObserver:class{constructor(cb){this.cb=cb;}observe(e){this.e=e;e.mo.add(this.cb);}disconnect(){this.e.mo.delete(this.cb);mutations.delete(this.cb);}},
  ResizeObserver:class{constructor(cb){this.cb=cb;}observe(e){this.e=e;e.ro.add(this.cb);}disconnect(){this.e.ro.delete(this.cb);resizes.delete(this.cb);}}
};
function flush(){
  // Deliver class mutations before size notifications, both asynchronous
  // relative to the native task. A restore may queue more size changes.
  for(let n=0;mutations.size||resizes.size;n++){
    assert.ok(n<20,"Observer loop");
    const ms=[...mutations];mutations.clear();ms.forEach(cb=>cb());
    const rs=[...resizes];resizes.clear();rs.forEach(cb=>cb());
  }
}
function tick(){
  flush();
  const callbacks=[...frames.values()];frames.clear();
  callbacks.forEach(cb=>cb());
  flush();
}
function settle(){
  let n=0;
  do {tick();assert.ok(++n<=10,"Restore failed to settle");} while(frames.size||mutations.size||resizes.size);
  return n;
}
function frame(w,h){
  const classes=new Set(), listeners=new Map();
  const element={
    offsetWidth:w,offsetHeight:h,isConnected:true,ownerDocument:{defaultView:view},
    classList:{contains:k=>classes.has(k)},mo:new Set(),ro:new Set(),
    addEventListener:(t,c)=>listeners.set(t,c),removeEventListener:(t,c)=>{if(listeners.get(t)===c)listeners.delete(t);}
  };
  const resize=(width,height)=>{
    element.offsetWidth=width;element.offsetHeight=height;
    element.ro.forEach(cb=>resizes.add(cb));
  };
  const state=(...names)=>{
    classes.clear();names.forEach(n=>classes.add(n));
    element.mo.forEach(cb=>mutations.add(cb));
  };
  const sheet={element,hasFrame:true,rendered:true,minimized:false,writes:[],late:false,
    setPosition(target){
      assert.ok(!this.minimized&&!classes.size,"Must not write during transition");
      this.writes.push({...target});resize(target.width,target.height);
      if(this.late){this.late=false;view.requestAnimationFrame(()=>resize(360,480));}
    }
  };
  const tracker=new ActorWindowSizeTracker(sheet,element);
  const header=()=>listeners.get("dblclick")?.({target:{closest:s=>s===".window-header"?{}:null}});
  const collapse=()=>{header();state("minimizing");resize(200,36);flush();sheet.minimized=true;state("minimized");flush();};
  const expand=(wrong=[360,480])=>{state("maximizing");resize(...wrong);flush();sheet.minimized=false;state();flush();};
  const close=()=>{tracker.dispose();sheet.rendered=false;element.isConnected=false;};
  return {sheet,element,resize,collapse,expand,close,box:()=>[element.offsetWidth,element.offsetHeight],tracker,listeners};
}
let cycles=0, maxFrames=0;
const a=frame(840,740),b=frame(840,740);
a.collapse();a.expand([840,480]);maxFrames=Math.max(maxFrames,settle());
assert.deepEqual(a.box(),[840,740]);
a.resize(603,616);flush();
a.collapse();a.expand();assert.deepEqual(a.box(),[360,480],"Known intermediate frame remains possible");
maxFrames=Math.max(maxFrames,settle());assert.deepEqual(a.box(),[603,616]);
// Larger geometry models a manual outward resize: no drag implementation is
// exercised here. Both increasing and decreasing expanded-size observations
// must remain independent, including repeated late native overwrites.
for(let i=0;i<100;i++){
  const aw=i%2? [950,780]:[603,616],bw=i%2?[750,690]:[475,500];
  a.resize(...aw);b.resize(...bw);flush();
  a.collapse();b.collapse();
  if(i%4===0)a.sheet.late=true;
  if(i%5===0)b.sheet.late=true;
  if(i%2){a.expand();b.expand();}else{b.expand();a.expand();}
  maxFrames=Math.max(maxFrames,settle());
  assert.deepEqual(a.box(),aw,`Scientist cycle ${i}`);
  assert.deepEqual(b.box(),bw,`Vehicle cycle ${i}`);
  cycles+=2;
}
// Narrow/short viewport shrink while minimized.
a.resize(840,740);flush();a.collapse();view.innerWidth=320;view.innerHeight=420;
a.expand();settle();assert.deepEqual(a.box(),[304,404]);view.innerWidth=1363;view.innerHeight=936;
// Closing during a restore must cancel all controller-owned work.
b.collapse();b.expand();const before=b.sheet.writes.length;b.close();settle();
assert.equal(b.sheet.writes.length,before);assert.equal(b.element.mo.size,0);assert.equal(b.element.ro.size,0);assert.equal(b.listeners.size,0);
a.close();settle();assert.equal(frames.size,0);
// Context-level check; not an authenticated player acceptance test.
for(const vehicle of [false,true]){
  assert.ok(!sheetTabs({vehicle,gm:false,selected:"management"}).tabs.some(t=>t.id==="management"));
  assert.ok(sheetTabs({vehicle,gm:false,selected:"management"}).activeTabs.overview);
  assert.ok(sheetTabs({vehicle,gm:true}).tabs.some(t=>t.id==="management"));
}
const template=readFileSync(resolve(root,"templates/actor.hbs"),"utf8");
assert.match(template,/\{\{#if gm\}\}<section[^>]*data-sheet-panel="management"/);
assert.match(template,/data-action="roll"[^>]*data-label="\{\{name\}\}"/);
console.log(JSON.stringify({system:manifest.version,simulatedIndependentRestoreCycles:cycles,maxSimulatedFramesToSettle:maxFrames,exactStep81Fixtures:"PASS",increasingAndDecreasingGeometry:"PASS (simulated, not a pointer test)",lateNativeOverwrite:"PASS (simulated)",viewportClamp:"PASS (simulated)",closeCleanup:"PASS",playerTabContext:"PASS (not a live player session)",transientCompactGeometry:"Reproduced by simulation; final restore passed"},null,2));
