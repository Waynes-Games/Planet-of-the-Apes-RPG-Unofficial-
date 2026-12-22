// POTA Step 90/91: run only in the private disposable Forge QA world.
// Same native-operation diagnostic for stable 1.1.0 and candidate 1.2.0-dev.2.
const ID="pota-d6mv", version=game.system?.version;
const candidate=version==="1.2.0-dev.2";
const warn=s=>ui.notifications.warn("POTA Token QA: "+s);
if(!game.user?.isGM||game.system?.id!==ID||!["1.1.0","1.2.0-dev.2"].includes(version)||Number(game.release?.generation)!==14){
  warn("Requires GM, Foundry 14, and POTA 1.1.0 or 1.2.0-dev.2.");return;
}
const scene=canvas?.scene, selected=canvas?.tokens?.controlled??[], token=selected[0]?.document;
const safe=()=>canvas?.ready&&canvas.scene?.id===scene?.id&&scene?.name==="POTA Token QA"
  &&scene.tokens?.size===1&&canvas.tokens.controlled?.length===1&&canvas.tokens.controlled[0]?.document?.id===token?.id
  &&!scene.walls?.size&&!scene.regions?.size&&scene.grid?.type===CONST.GRID_TYPES.SQUARE&&!game.paused&&!game.combat?.started
  &&token?.id&&token.parent?.id===scene.id&&scene.tokens.get(token.id)?.canUserModify(game.user,"update")
  &&!scene.tokens.get(token.id)?.locked&&!scene.tokens.get(token.id)?.lockRotation&&["character","npc","beast"].includes(token.actor?.type)&&typeof token.move==="function"
  &&(!candidate||game.settings.get(ID,"preserveTokenFacing"));
if(!safe()){warn("Use the unpaused private POTA Token QA square-grid scene, one selected unlocked owned character/NPC/beast, no walls, regions or combat; candidate Preserve Facing enabled.");return;}
const current=()=>scene.tokens.get(token.id);
const xyz=o=>({x:o?.x,y:o?.y,rotation:o?.rotation});
const snapshot=()=>{const t=current();return {document:xyz(t),source:xyz(t?.toObject(true)),canvasObject:t?.object?xyz(t.object):null};};
const original=snapshot().source;
const grid=canvas.dimensions?.size, d=canvas.dimensions;
if(![grid,original.x,original.y,original.rotation,d?.sceneX,d?.sceneY,d?.sceneWidth,d?.sceneHeight].every(Number.isFinite)||grid<=0){
  warn("Could not determine safe test positions.");return;
}
const fits=p=>p.x>=d.sceneX&&p.y>=d.sceneY&&p.x+token.width*grid<=d.sceneX+d.sceneWidth&&p.y+token.height*grid<=d.sceneY+d.sceneHeight;
const horizontal=[grid,-grid].map(dx=>({x:original.x+dx,y:original.y})).find(fits);
const vertical=horizontal&&[grid,-grid].map(dy=>({x:horizontal.x,y:original.y+dy})).find(fits);
if(!horizontal||!vertical){warn("Place the token near the center of the map.");return;}
const approved=await foundry.applications.api.DialogV2.confirm({window:{title:"Private QA only: POTA movement comparison"},
 content:"<p>Confirm this is the private QA world, not your campaign. This test moves the selected disposable token twice, rotates it, and attempts to restore its original position and facing. Movement history may remain. No world settings are modified.</p>",rejectClose:false});
if(!approved)return;
if(!safe()||JSON.stringify(snapshot().source)!==JSON.stringify(original)){warn("Scene, selection or token changed; no test ran.");return;}
const report={version,foundryGeneration:game.release.generation,build:game.release.build??null,
 scope:"Programmatic movement only; physical owner controls and visual/FPS checks are separate.",checks:[],events:[]};
const record=(name,pass,detail)=>report.checks.push({name,pass:Boolean(pass),detail});
const samePos=(a,b)=>a?.x===b.x&&a?.y===b.y;
const equalFacing=(state,angle)=>state.document.rotation===angle&&state.source.rotation===angle;
const atPoint=(state,p)=>samePos(state.document,p)&&samePos(state.source,p);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const bounded=async(p,ms,label)=>{
 let timer;try{return await Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+" timeout")),ms);})]);}
 finally{clearTimeout(timer);}
};
const settle=async()=>{
 const promise=current()?.object?.movementAnimationPromise;
 if(promise)await bounded(promise,15000,"Canvas animation");
 // Let the post-movement hook / document collection settle before asserting.
 await delay(100);
 return snapshot();
};
const capture=phase=>(doc,movement)=>{
 if(doc?.id!==token.id||doc.parent?.id!==scene.id)return;
 report.events.push({phase,method:movement.method,autoRotate:movement.autoRotate,
  waypoints:Array.isArray(movement.waypoints)?movement.waypoints.map(p=>({x:p.x,y:p.y,snapped:p.snapped})):null,
  document:xyz(doc),source:xyz(doc.toObject(true))});
};
const pre=Hooks.on("preMoveToken",capture("pre")),post=Hooks.on("moveToken",capture("post"));
let pendingMove=null;
try{
 const before=current().toObject(true), ring=before.ring, stamp=before.flags?.[ID]?.tokenFrame;
 if(candidate)record("Managed static frame and transparent subject",ring?.enabled&&ring.effects===1&&stamp?.subjectTexture
  &&ring.subject?.texture===stamp.subjectTexture&&before.texture?.src===stamp.sourceTexture
  &&String(ring.colors?.ring).toLowerCase()===stamp.ringColor&&String(ring.colors?.background).toLowerCase()===stamp.backgroundColor,
  {source:before.texture?.src,subject:ring?.subject?.texture,visible:"Inspect in canvas; source fields alone do not certify rendering."});
 // Stable control deliberately requests autoRotate:false, so comparison tests
 // native translation without automatic rotation in either version. Candidate
 // requests true; its system hook must change it to false.
 for(const [method,point,animate] of [["keyboard",horizontal,false],["dragging",vertical,true]]){
  if(!safe())throw Error("QA conditions changed");
  const start=report.events.length, preState=snapshot();
  const p=current().move(point,{method,autoRotate:candidate,animate,pan:false,showRuler:false});
  pendingMove=Promise.resolve(p);
  const completed=await bounded(pendingMove,20000,"Native move");
  pendingMove=null;
  const immediate=snapshot(), settled=await settle(), events=report.events.slice(start);
  const isHook=events.some(e=>e.phase==="pre"&&e.method===method&&e.autoRotate===false);
  record(method+" translation and facing",completed===true&&atPoint(settled,point)&&equalFacing(settled,preState.source.rotation)&&isHook,
    {requested:point,animate,completed,preState,immediate,settled,events});
 }
 if(!safe())throw Error("QA conditions changed");
 const at=snapshot(), facing=(at.source.rotation+90)%360;
 await current().update({rotation:facing},{animate:false});
 const rotated=await settle();
 record("Explicit document rotation without translation",equalFacing(rotated,facing)&&atPoint(rotated,at.source),
   {before:at,expectedRotation:facing,after:rotated});
 const after=current().toObject(true);
 record("Texture and ring retained",JSON.stringify(before.texture)===JSON.stringify(after.texture)&&JSON.stringify(before.ring)===JSON.stringify(after.ring),{});
}catch(error){record("QA execution",false,String(error?.message??error));}
finally{
 Hooks.off("preMoveToken",pre);Hooks.off("moveToken",post);
 try{
   if(canvas.scene?.id!==scene.id||!current()||!current().canUserModify(game.user,"update"))throw Error("QA scene/document changed; manually restore the disposable token.");
   if(pendingMove) {
      // Don't issue a restore while an outstanding native move could overwrite it.
      await bounded(pendingMove.catch(()=>false),5000,"Outstanding movement");
   }
   await current().update(original,{animate:false,autoRotate:false,pan:false});
   const restored=await settle();
   record("Original position and facing restored",atPoint(restored,original)&&equalFacing(restored,original.rotation),restored);
 }catch(error){record("Original position and facing restored",false,String(error?.message??error));}
}
report.pass=report.checks.every(c=>c.pass);
console.log("POTA Token QA comparison",JSON.stringify(report,null,2));
ui.notifications[report.pass?"info":"warn"]("POTA Token QA: "+(report.pass?"Programmatic checks passed; visual and owner input still required.":"One or more checks failed; inspect console report."));
