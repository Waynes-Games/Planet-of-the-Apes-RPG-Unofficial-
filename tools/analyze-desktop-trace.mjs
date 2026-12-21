// Offline analysis of a recorded diagnostic JSON; no Foundry, network or writes.
// Reports measured evidence, not proof of physical mouse use or painted smoothness.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const close=(a,b,t=1)=>Math.abs(a-b)<=t;
const dimension=(o,k)=>Number.isFinite(o?.[k])&&o[k]>0;
const valid=s=>s&&dimension(s,"width")&&dimension(s,"height")&&
  Number.isFinite(s.x)&&Number.isFinite(s.y)&&Array.isArray(s.viewport)&&
  s.viewport.length===2&&s.viewport.every(v=>Number.isFinite(v)&&v>0);
const size=s=>[s.width,s.height];
const equalView=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.every((v,i)=>v===b[i]);
export function analyze(report) {
  if(report?.schema!=="pota-step83-desktop-v1"||report.candidate!=="1.1.0-rc.5"||
    !Array.isArray(report.trials)||!Array.isArray(report.rows))throw Error("Unrecognized RC5 desktop report");
  const baselines=new Map(), results=[];
  for(const t of report.trials){
    const b=t.before,a=t.after, result={id:t.id,actor:b?.actor,window:b?.window,kind:t.kind,status:"INCONCLUSIVE"};
    const finish=(status,reason)=>{result.status=status;result.reason=reason;results.push(result);};
    if(t.status!=="recorded"||!valid(b)||!valid(a)||b.window!==a.window||
      !equalView(a.viewport,b.viewport)||t.visibility!=="visible"||!t.trusted||
      !Number.isFinite(t.unchangedForMs)||t.unchangedForMs<150){
      if(b?.window)baselines.delete(b.window);
      finish("INCONCLUSIVE",t.reason??"Missing trusted, visible, unchanged-viewport settled observations");continue;
    }
    result.before=size(b);result.after=size(a);
    if(t.kind==="resize"){
      baselines.delete(b.window);
      if(b.state!=="expanded"||a.state!=="expanded"||
        t.pointerType!=="mouse"||![t.from,t.to].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))){
        finish("INCONCLUSIVE","No complete primary mouse resize on an expanded sheet");continue;
      }
      const d=t.to.map((v,i)=>v-t.from[i]), change=[a.width-b.width,a.height-b.height];
      result.pointerDelta=d;result.geometryDelta=change;
      const axes=d.map(v=>Math.abs(v)>=80);
      if(!axes.some(Boolean)){finish("INCONCLUSIVE","Drag below 80 CSS px on both axes");continue;}
      const room=[b.viewport[0]-b.x-b.width-16,b.viewport[1]-b.y-b.height-16];
      const min=[Math.min(360,b.viewport[0]-16),Math.min(480,b.viewport[1]-16)];
      const feasible=axes.every((active,i)=>!active||
        (d[i]>0?room[i]>=d[i]:size(b)[i]+d[i]>=min[i]));
      if(!feasible){finish("INCONCLUSIVE","Viewport edge or actor minimum could constrain the requested drag");continue;}
      const observed=axes.every((active,i)=>!active||Math.sign(change[i])===Math.sign(d[i])&&Math.abs(change[i])>=Math.max(20,Math.abs(d[i])*.5));
      if(observed)finish("OBSERVED PASS","Requested axes changed by at least half the mouse travel");
      else finish("OBSERVED MISMATCH","Adequate mouse travel and apparent room, but requested geometry change was not observed; review trace and native handler");
    } else if(t.kind==="header"){
      if(b.state==="expanded"&&a.state==="minimized"){
        baselines.set(b.window,{size:size(b),viewport:b.viewport});
        finish("OBSERVED PASS","Collapsed to native minimized state");
      } else if(b.state==="minimized"&&a.state==="expanded"){
        const saved=baselines.get(b.window);baselines.delete(b.window);
        if(!saved||!equalView(saved.viewport,b.viewport)){finish("INCONCLUSIVE","No paired collapse at the same viewport");continue;}
        const matches=saved.size.every((v,i)=>close(size(a)[i],v));
        result.expected=saved.size;
        finish(matches?"OBSERVED PASS":"OBSERVED MISMATCH",matches?"Restored within 1 CSS px on both axes":"Restored size differs from pre-collapse size");
      } else {
        baselines.delete(b.window);
        finish("INCONCLUSIVE","Header event did not produce a recognizable settled collapse or restore");
      }
    } else finish("INCONCLUSIVE","Unknown interaction");
  }
  return {schema:report.schema,candidate:report.candidate,build:report.build,
    results,counts:Object.fromEntries(["OBSERVED PASS","OBSERVED MISMATCH","INCONCLUSIVE"].map(s=>[s,results.filter(r=>r.status===s).length])),
    visualSmoothness:"MANUAL REVIEW REQUIRED",release:"NOT DETERMINED BY THIS ANALYZER"};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2]){console.error("Usage: node analyze-desktop-trace.mjs path/to/recorded-report.json");process.exitCode=2;}
  else console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2],"utf8"))),null,2));
}
