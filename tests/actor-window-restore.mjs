import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ActorWindowRestoreMixin} from "../scripts/actor-window.mjs";
class FakeNativeSheet {
 constructor(width=840,height=740){
  this.rendered=true;this.hasFrame=true;this.minimized=false;
  this.transition=new Set();this.calls=[];
  this.element={
   offsetWidth:width,offsetHeight:height,
   classList:{contains:s=>this.transition.has(s)},
   ownerDocument:{defaultView:{innerWidth:1363,innerHeight:936}}
  };
 }
 async minimize(){
  this.calls.push("minimize");
  if(this.minimized)return;
  this.minimized=true;this.element.offsetWidth=200;this.element.offsetHeight=36;
 }
 async maximize(){
  this.calls.push("maximize");
  if(!this.minimized)return;
  // Reproduce the measured RC3 bug after an asynchronous native restore.
  await Promise.resolve();
  this.minimized=false;this.element.offsetWidth=840;this.element.offsetHeight=480;
 }
 setPosition(size){
  assert.equal(this.minimized,false,"Must not set dimensions while minimized");
  this.calls.push(size);Object.assign(this.element,{offsetWidth:size.width,offsetHeight:size.height});
  return size;
 }
}
const Actor=ActorWindowRestoreMixin(FakeNativeSheet);
const a=new Actor();
await a.minimize();assert.equal(a.element.offsetHeight,36);await a.minimize();await a.maximize();
assert.deepEqual(a.calls.at(-1),{width:840,height:740});
assert.equal(a.element.offsetHeight,740);
const before=a.calls.length;await a.maximize();assert.equal(a.calls.length,before+1);
const compact=new Actor(398,528);await compact.minimize();await compact.maximize();
assert.deepEqual(compact.calls.at(-1),{width:398,height:528});
compact.element.offsetWidth=555;compact.element.offsetHeight=650;
await compact.minimize();await compact.maximize();
assert.deepEqual(compact.calls.at(-1),{width:555,height:650},"Each new minimize captures the current manually resized dimensions");
const narrow=new Actor();await narrow.minimize();narrow.element.ownerDocument.defaultView.innerWidth=340;narrow.element.ownerDocument.defaultView.innerHeight=440;await narrow.maximize();
assert.deepEqual(narrow.calls.at(-1),{width:324,height:424},"Size respects changed viewport bounds");
const other=new Actor(470,510);const independent=new Actor(840,740);await other.minimize();await independent.minimize();await independent.maximize();await other.maximize();
assert.deepEqual(independent.calls.at(-1),{width:840,height:740});assert.deepEqual(other.calls.at(-1),{width:470,height:510});
const invalid=new Actor(0,0);await invalid.minimize();await invalid.maximize();assert.deepEqual(invalid.calls,["minimize","maximize"]);
const unframed=new Actor();unframed.hasFrame=false;await unframed.minimize();await unframed.maximize();assert.deepEqual(unframed.calls,["minimize","maximize"]);
const closed=new Actor();await closed.minimize();closed.rendered=false;await closed.maximize();assert.deepEqual(closed.calls,["minimize","maximize"]);
const transitioning=new Actor();transitioning.transition.add("minimizing");await transitioning.minimize();await transitioning.maximize();assert.deepEqual(transitioning.calls,["minimize","maximize"]);
const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
assert.match(main,/class PotaActorSheet extends ActorWindowRestoreMixin\(HandlebarsApplicationMixin\(ActorSheetV2\)\)/);
assert.match(main,/class PotaItemSheet extends HandlebarsApplicationMixin\(ItemSheetV2\)/);
const css=readFileSync(new URL("../styles/pota.css",import.meta.url),"utf8");
assert.match(css,/\.pota\.pota-actor-window:not\(\.minimized\):not\(\.minimizing\):not\(\.maximizing\)/);
console.log("Actor-only native minimize/maximize restore safeguards passed: full, compact, repeated, viewport-clamped, independent, invalid, unframed, closed and transition cases");
