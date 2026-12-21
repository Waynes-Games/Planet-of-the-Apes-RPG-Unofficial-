/*
 * Step 84: deterministically simulate expanded geometry without native
 * collapse signals. No Foundry core, native pointer input or paint is tested.
 * Run from repo root: node tests/actor-window-passive-resize.mjs
 */
import assert from "node:assert/strict";
import { ActorWindowSizeTracker } from "../scripts/actor-window.mjs";

const frames = new Map(), mutations = new Set(), resizes = new Set();
let serial = 0;
const view = {
  innerWidth: 1363, innerHeight: 936,
  requestAnimationFrame(cb) { frames.set(++serial, cb); return serial; },
  cancelAnimationFrame(id) { frames.delete(id); },
  MutationObserver: class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.el = el; el.mo.add(this.cb); }
    disconnect() { this.el.mo.delete(this.cb); mutations.delete(this.cb); }
  },
  ResizeObserver: class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.el = el; el.ro.add(this.cb); }
    disconnect() { this.el.ro.delete(this.cb); resizes.delete(this.cb); }
  }
};
function settle() {
  for (let n=0; mutations.size || resizes.size || frames.size; n++) {
    assert.ok(n < 20, "observer/frame loop");
    for (const queue of [mutations, resizes]) {
      const callbacks = [...queue]; queue.clear(); callbacks.forEach(cb => cb());
    }
    const callbacks = [...frames.values()]; frames.clear();
    callbacks.forEach(cb => cb());
  }
}
function fixture(width, height) {
  const classes = new Set(), listeners = new Map();
  const element = {
    offsetWidth: width, offsetHeight: height, isConnected: true,
    ownerDocument: {defaultView: view}, mo: new Set(), ro: new Set(),
    classList: {contains: key => classes.has(key)},
    addEventListener: (type, cb) => listeners.set(type, cb),
    removeEventListener: (type, cb) => {
      if (listeners.get(type) === cb) listeners.delete(type);
    }
  };
  function resize(w,h) {
    element.offsetWidth = w; element.offsetHeight = h;
    element.ro.forEach(cb => resizes.add(cb));
  }
  function state(...names) {
    classes.clear(); names.forEach(key => classes.add(key));
    element.mo.forEach(cb => mutations.add(cb));
  }
  const sheet = {
    element, rendered: true, hasFrame: true, minimized: false, writes: [],
    setPosition(target) {
      assert.equal(classes.size, 0, "no writes during transitions");
      assert.equal(this.minimized, false);
      this.writes.push({...target});
      resize(target.width, target.height);
    }
  };
  const tracker = new ActorWindowSizeTracker(sheet, element);
  return {
    sheet, tracker, element, listeners, resize, state,
    box: () => [element.offsetWidth, element.offsetHeight],
    collapse() {
      listeners.get("dblclick")?.({target:{closest: selector => selector === ".window-header" ? {} : null}});
      state("minimizing"); resize(200,36); settle();
      sheet.minimized = true; state("minimized"); settle();
    },
    expand() {
      state("maximizing"); resize(360,480); settle();
      sheet.minimized = false; state(); settle();
    },
    close() { element.isConnected = false; tracker.dispose(); settle(); }
  };
}
const a = fixture(840,740), b = fixture(700,620);
let observations = 0;
function passive(f, geometry) {
  const writes = f.sheet.writes.length;
  f.resize(...geometry); settle();
  assert.deepEqual(f.box(), geometry);
  assert.equal(f.sheet.writes.length, writes, "expanded observer must not write position");
  assert.equal(frames.size, 0, "expanded observer must not queue restore");
  observations++;
}
// Simulate the observed supplemental sequence, not the unrecorded native
// pointer/transition internals: inward, unchanged outward, delayed shrink.
passive(a,[640,580]);
passive(a,[640,580]);
passive(a,[360,480]);
assert.equal(a.sheet.writes.length,0);
assert.deepEqual(b.box(),[700,620]);
a.collapse(); a.expand();
assert.deepEqual(a.box(),[360,480], "restore actual pre-collapse baseline");
assert.equal(a.sheet.writes.length,0);
// Width-only, height-only, both axes, rapid and interleaved observations.
for (let i=0;i<50;i++) {
  passive(a,[600+i,540]);
  passive(b,[700,620+i]);
  passive(a,[600+i,700]);
  passive(b,[850,620+i]);
}
const lastA = a.box(), lastB = b.box();
assert.equal(a.sheet.writes.length,0);
assert.equal(b.sheet.writes.length,0);
a.collapse(); b.collapse(); b.expand(); a.expand();
assert.deepEqual(a.box(),lastA);
assert.deepEqual(b.box(),lastB);
assert.equal(a.sheet.writes.length,1);
assert.equal(b.sheet.writes.length,1);
// Post-restore expanded mode becomes passive again; disconnection cleanup.
passive(a,[900,780]); passive(b,[760,600]);
a.collapse(); view.innerWidth=700; view.innerHeight=600; a.expand();
assert.deepEqual(a.box(),[684,584]);
view.innerWidth=1363; view.innerHeight=936;
passive(a,[790,690]);
a.close(); b.close();
assert.equal(a.element.mo.size+a.element.ro.size+a.listeners.size,0);
assert.equal(b.element.mo.size+b.element.ro.size+b.listeners.size,0);
assert.equal(frames.size,0);
console.log(`Passive expanded mode: ${observations} simulated observations; zero controller writes during ordinary expanded observations; delayed minimum baseline, independent restore, viewport clamp and cleanup passed. No native pointer input tested.`);
