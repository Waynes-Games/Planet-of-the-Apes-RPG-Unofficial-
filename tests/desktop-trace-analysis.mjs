import assert from "node:assert/strict";
import { analyze } from "../tools/analyze-desktop-trace.mjs";
// Synthetic data only; no private world identifiers, actual user traces or credentials.
const box=(w,h,state="expanded",window=1,viewport=[1440,1000])=>({actor:"Fixture",window,x:80,y:50,width:w,height:h,state,viewport});
const trial=(id,kind,before,after,extra={})=>({id,kind,before,after,status:"recorded",visibility:"visible",trusted:true,unchangedForMs:300,...extra});
const resize=(id,before,after,delta,extra={})=>trial(id,"resize",before,after,{pointerType:"mouse",from:[500,500],to:[500+delta[0],500+delta[1]],...extra});
const report={schema:"pota-step83-desktop-v1",candidate:"1.1.0-rc.5",build:"371",rows:[],trials:[
 resize(1,box(840,740),box(640,580),[-200,-160]),
 resize(2,box(640,580),box(640,580),[160,120]),
 resize(3,box(640,580),box(800,700),[160,120]),
 resize(4,box(800,700),box(800,700),[1000,1000]),
 resize(5,box(800,700),box(800,700),[100,100],{status:"incomplete",reason:"native pointercancel"}),
 trial(6,"header",box(640,580),box(200,36,"minimized")),
 trial(7,"header",box(700,600,"expanded",2),box(200,36,"minimized",2)),
 trial(8,"header",box(200,36,"minimized"),box(640,580)),
 trial(9,"header",box(200,36,"minimized",2),box(360,480,"expanded",2)),
 resize(10,box(640,580),box(800,700),[160,120],{trusted:false}),
 trial(11,"header",box(640,580),box(200,36,"minimized",1,[800,600]))
]};
const verdict=analyze(report);
assert.deepEqual(verdict.results.map(r=>r.status),[
 "OBSERVED PASS","OBSERVED MISMATCH","OBSERVED PASS","INCONCLUSIVE","INCONCLUSIVE",
 "OBSERVED PASS","OBSERVED PASS","OBSERVED PASS","OBSERVED MISMATCH","INCONCLUSIVE","INCONCLUSIVE"
]);
assert.equal(verdict.visualSmoothness,"MANUAL REVIEW REQUIRED");
assert.equal(verdict.release,"NOT DETERMINED BY THIS ANALYZER");
assert.throws(()=>analyze({schema:"not-a-qa-report"}),/Unrecognized/);
console.log("Desktop trace analyzer: 11 synthetic interactions, independent windows, mismatch, incomplete and constrained input classifications passed.");
