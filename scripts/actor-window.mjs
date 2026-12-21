// Preserve actor window geometry across the real Foundry frame lifecycle.
// Native header events and the native resize handle remain authoritative.
// No document writes, global hooks, core monkey-patches or custom drag handler.
const COLLAPSED = ["minimizing", "minimized", "maximizing"];
const hasTransition = element => COLLAPSED.some(name => element.classList.contains(name));

function expandedSize(element) {
  const width=element?.offsetWidth, height=element?.offsetHeight;
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return null;
  return {width,height};
}
function fitSize(size,element) {
  const view=element.ownerDocument?.defaultView;
  const bound=(value,span)=>Number.isFinite(span)&&span>16?Math.min(value,span-16):value;
  return {width:bound(size.width,view?.innerWidth),height:bound(size.height,view?.innerHeight)};
}
const sameSize=(a,b)=>a&&b&&Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1;

// A frame-local controller. Native double-click can use an internal path
// rather than the public method overrides; the DOM class lifecycle is the
// second, independent signal. ResizeObserver remembers the last expanded
// size, *not* the 200x36 header or an intermediate transition geometry.
export class ActorWindowSizeTracker {
  #sheet; #element; #size=null; #pending=false; #frame=null;
  #mutation=null; #resize=null; #disposed=false; #retry=0; #goodFrames=0;
  #headerEvent=event=>{
    if(event.target?.closest?.(".window-header"))this.capture();
  };
  constructor(sheet,element) {
    this.#sheet=sheet;
    this.#element=element;
    this.capture();
    const view=element.ownerDocument?.defaultView;
    if(view?.MutationObserver) {
      this.#mutation=new view.MutationObserver(()=>this.sync());
      this.#mutation.observe(element,{attributes:true,attributeFilter:["class"]});
    }
    if(view?.ResizeObserver) {
      this.#resize=new view.ResizeObserver(()=>this.sync());
      this.#resize.observe(element);
    }
    // Passive observation only. Capture before native header double-click
    // listeners can change the inline dimensions or transition classes.
    element.addEventListener?.("dblclick",this.#headerEvent,{capture:true,passive:true});
  }
  get element(){return this.#element;}
  #live() {
    return !this.#disposed&&this.#sheet.hasFrame&&this.#sheet.rendered&&
      this.#sheet.element===this.#element&&this.#element.isConnected!==false;
  }
  #collapsed() {
    return this.#sheet.minimized||hasTransition(this.#element);
  }
  capture() {
    if(!this.#live()||this.#pending||this.#collapsed())return;
    this.#size=expandedSize(this.#element)??this.#size;
  }
  #cancelFrame() {
    if(!this.#frame)return;
    this.#frame.view.cancelAnimationFrame?.(this.#frame.id);
    this.#frame=null;
  }
  #schedule() {
    if(this.#frame||!this.#live()||!this.#pending)return;
    const view=this.#element.ownerDocument?.defaultView;
    if(!view?.requestAnimationFrame){
      this.#restore();
      return;
    }
    // Wait for the browser frame following class removal; let Foundry
    // finish its own transition and repositioning before issuing ours.
    const id=view.requestAnimationFrame(()=>{
      this.#frame=null;
      this.#restore();
    });
    this.#frame={id,view};
  }
  sync() {
    if(!this.#live())return;
    if(this.#collapsed()){
      this.#cancelFrame();
      this.#pending=Boolean(this.#size);
      this.#retry=0;
      this.#goodFrames=0;
      return;
    }
    if(this.#pending)this.#schedule();
    else this.capture();
  }
  #restore() {
    if(!this.#live()||!this.#pending)return;
    if(this.#collapsed())return; // a new transition will notify us again
    const target=fitSize(this.#size,this.#element);
    const frameAvailable=Boolean(this.#element.ownerDocument?.defaultView?.requestAnimationFrame);
    if(!sameSize(expandedSize(this.#element),target)) {
      this.#goodFrames=0;
      if(this.#retry<2) {
        ++this.#retry;
        this.#sheet.setPosition(target);
        // The native transition may still finalize geometry after our
        // initial request. A later frame verifies the actual rendered box.
        if(frameAvailable){
          this.#schedule();
          return;
        }
      }
    } else if(frameAvailable && ++this.#goodFrames<2) {
      // Require two consecutive good frames so an intervening native layout
      // pass cannot overwrite the result after an early success check.
      this.#schedule();
      return;
    }
    if(!sameSize(expandedSize(this.#element),target)) {
      console.warn("POTA actor window: native restore did not accept the saved size",target);
    }
    this.#pending=false;
    this.#retry=0;
    this.#goodFrames=0;
    this.capture();
  }
  dispose() {
    this.#disposed=true;
    this.#cancelFrame();
    this.#mutation?.disconnect();
    this.#resize?.disconnect();
    this.#element.removeEventListener?.("dblclick",this.#headerEvent,true);
  }
}

export const ActorWindowRestoreMixin=Base=>class extends Base {
  #potaWindowTracker=null;
  #ensurePotaWindowTracker(allowRendering=false) {
    const element=(this.rendered||allowRendering)&&this.hasFrame?this.element:null;
    if(this.#potaWindowTracker?.element!==element){
      this.#potaWindowTracker?.dispose();
      this.#potaWindowTracker=element?new ActorWindowSizeTracker(this,element):null;
    }
    return this.#potaWindowTracker;
  }
  async _onRender(context,options) {
    await super._onRender(context,options);
    this.#ensurePotaWindowTracker(true)?.sync();
  }
  async minimize() {
    const tracker=this.#ensurePotaWindowTracker();
    tracker?.capture();
    const result=await super.minimize();
    tracker?.sync();
    return result;
  }
  async maximize() {
    // Public and native-internal paths both use the same tracker.
    const tracker=this.#ensurePotaWindowTracker();
    tracker?.sync();
    const result=await super.maximize();
    tracker?.sync();
    return result;
  }
  _onClose(options) {
    this.#potaWindowTracker?.dispose();
    this.#potaWindowTracker=null;
    super._onClose(options);
  }
};
