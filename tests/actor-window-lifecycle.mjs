import assert from "node:assert/strict";
import {ActorWindowRestoreMixin} from "../scripts/actor-window.mjs";

// Deterministic browser observer/rAF simulation. The native double-click
// deliberately bypasses public minimize()/maximize(), unlike the RC4 mock.
function fakeFrame(width=840,height=740){
  const classes=new Set(), mutations=new Set(), resizes=new Set(), frames=new Map(), listeners=new Map();
  let seq=0;
  const view={
    innerWidth:1363,innerHeight:936,
    requestAnimationFrame(cb){const id=++seq;frames.set(id,cb);return id;},
    cancelAnimationFrame(id){frames.delete(id);},
    MutationObserver:class {constructor(cb){this.cb=cb;}observe(){mutations.add(this.cb);}disconnect(){mutations.delete(this.cb);}},
    ResizeObserver:class {constructor(cb){this.cb=cb;}observe(){resizes.add(this.cb);}disconnect(){resizes.delete(this.cb);}}
  };
  const element={
    offsetWidth:width,offsetHeight:height,isConnected:true,
    ownerDocument:{defaultView:view},
    classList:{contains:k=>classes.has(k)},
    addEventListener(type,cb){listeners.set(type,cb);},
    removeEventListener(type,cb){if(listeners.get(type)===cb)listeners.delete(type);}
  };
  return {
    element,view,classes,mutations,resizes,frames,listeners,
    resize(w,h){element.offsetWidth=w;element.offsetHeight=h;for(const cb of resizes)cb();},
    state(...names){classes.clear();names.forEach(n=>classes.add(n));for(const cb of mutations)cb();},
    frame(){const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn());},
    header(){listeners.get("dblclick")?.({target:{closest:s=>s===".window-header"?{}:null}});}
  };
}
class MockNative {
  constructor(w,h){
    this.f=fakeFrame(w,h);this.element=this.f.element;this.hasFrame=true;this.rendered=true;this.minimized=false;this.calls=[];this.overwriteOnce=false;
  }
  async _onRender(){}
  _onClose(){this.rendered=false;this.element.isConnected=false;}
  async minimize(){this.nativeCollapse();}
  async maximize(){this.nativeExpand();}
  nativeCollapse(){
    this.f.header();this.f.state("minimizing");
    this.f.resize(360,480);this.minimized=true;this.f.resize(200,36);this.f.state("minimized");
  }
  nativeExpand(){
    this.f.state("maximizing");this.f.resize(840,480);
    this.minimized=false;this.f.state();this.f.resize(840,480);
  }
  setPosition(target){
    assert.equal(this.minimized,false);
    assert.equal(this.f.classes.size,0,"Never set position during the native transition");
    this.calls.push(target);this.f.resize(target.width,target.height);
    if(this.overwriteOnce){this.overwriteOnce=false;this.f.view.requestAnimationFrame(()=>this.f.resize(360,480));}
  }
}
const Sheet=ActorWindowRestoreMixin(MockNative);
const init=async(w,h)=>{const sheet=new Sheet(w,h);await sheet._onRender();return sheet;};
const box=s=>[s.element.offsetWidth,s.element.offsetHeight];
const settle=s=>{for(let i=0;i<5;i++)s.f.frame();assert.equal(s.f.frames.size,0);};
const a=await init(840,740);
a.nativeCollapse();assert.deepEqual(box(a),[200,36]);assert.equal(a.calls.length,0);
a.nativeExpand();assert.deepEqual(box(a),[840,480]);settle(a);assert.deepEqual(box(a),[840,740]);
a.f.resize(617,520);a.nativeCollapse();a.nativeExpand();settle(a);assert.deepEqual(box(a),[617,520]);
a.f.resize(510,600);a.overwriteOnce=true;a.nativeCollapse();a.nativeExpand();settle(a);assert.deepEqual(box(a),[510,600]);assert.deepEqual(a.calls.slice(-2),[{width:510,height:600},{width:510,height:600}]);

// Header capture is after the latest manual resize even if ResizeObserver
// has not yet delivered that resize.
a.element.offsetWidth=555;a.element.offsetHeight=630;a.nativeCollapse();a.nativeExpand();settle(a);assert.deepEqual(box(a),[555,630]);
// Repeated render does not duplicate observers or listeners.
await a._onRender();assert.equal(a.f.mutations.size,1);assert.equal(a.f.resizes.size,1);assert.equal(a.f.listeners.size,1);
const b=await init(480,510);a.nativeCollapse();b.nativeCollapse();b.nativeExpand();settle(b);a.nativeExpand();settle(a);
assert.deepEqual(box(b),[480,510]);assert.deepEqual(box(a),[555,630]);
// Restore after viewport shrinks.
a.nativeCollapse();a.f.view.innerWidth=340;a.f.view.innerHeight=440;a.nativeExpand();settle(a);assert.deepEqual(box(a),[324,424]);
// No write or stale callback if closed mid-restore.
b.nativeCollapse();b.nativeExpand();let calls=b.calls.length;assert.equal(b.f.frames.size,1);b._onClose();settle(b);assert.equal(b.calls.length,calls);
assert.equal(b.f.resizes.size,0);assert.equal(b.f.mutations.size,0);assert.equal(b.f.listeners.size,0);
// Reopening with a new frame uses a new controller, not stale dimensions.
const old=b.f;b.f=fakeFrame(520,620);b.element=b.f.element;b.rendered=true;await b._onRender();b.nativeCollapse();b.nativeExpand();settle(b);assert.deepEqual(box(b),[520,620]);assert.equal(old.mutations.size,0);
// Rapid collapse during a queued restore: cancel pending frame and retain last expanded size.
const c=await init(650,690);c.nativeCollapse();c.nativeExpand();c.nativeCollapse();assert.equal(c.f.frames.size,0);c.nativeExpand();settle(c);assert.deepEqual(box(c),[650,690]);
// Public method path uses exactly the same repair.
await c.minimize();await c.maximize();settle(c);assert.deepEqual(box(c),[650,690]);
console.log("Actual-class lifecycle simulated: native internal path, compact, resize, delayed native overwrite, header capture, rerender, independent windows, viewport clamp, close/reopen, rapid transitions, public method path");
