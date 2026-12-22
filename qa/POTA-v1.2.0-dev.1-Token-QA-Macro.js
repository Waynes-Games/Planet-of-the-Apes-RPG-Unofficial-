// Foundry VTT v14 Script macro — disposable QA scene only.
// Local syntax/mocked checks do not certify this macro in a real Foundry world.
const expected = "1.2.0-dev.1";
const systemId = "pota-d6mv";
const warn = text => ui.notifications.warn("POTA Token QA: " + text);
if (!game.user?.isGM || game.system?.id !== systemId || game.system?.version !== expected
    || Number(game.release?.generation) !== 14) {
  warn("Requires Lawgiver access, Foundry v14, and exactly POTA " + expected + ".");
  return;
}
const scene = canvas?.scene;
const selected = canvas?.tokens?.controlled ?? [];
if (!canvas?.ready || scene?.name !== "POTA Token QA" || scene.tokens?.size !== 1
    || selected.length !== 1 || scene.walls?.size || scene.regions?.size
    || scene.grid?.type !== CONST.GRID_TYPES.SQUARE || game.paused || game.combat?.started) {
  warn("Use an unpaused disposable square-grid scene named POTA Token QA, with one selected test token, no walls, regions or active combat.");
  return;
}
const token = selected[0].document;
if (!token?.id || token.parent?.id !== scene.id || token.locked || token.lockRotation
    || !["character","npc","beast"].includes(token.actor?.type)
    || !token.canUserModify(game.user,"update") || typeof token.move !== "function"
    || !game.settings.get(systemId,"preserveTokenFacing")) {
  warn("Select an owned, unlocked character/NPC/beast test token and enable Preserve Facing.");
  return;
}
const original = {x:token.x,y:token.y,rotation:token.rotation};
const dimensions=canvas.dimensions;
const grid=dimensions?.size;
if (!Number.isFinite(grid) || grid<=0 || !Number.isFinite(original.x)
    || !Number.isFinite(original.y) || !Number.isFinite(original.rotation)
    || ![dimensions.sceneX,dimensions.sceneY,dimensions.sceneWidth,dimensions.sceneHeight].every(Number.isFinite)) {
  warn("Unable to determine safe test positions.");return;
}
const fits = point => point.x >= dimensions.sceneX && point.y >= dimensions.sceneY
  && point.x + token.width * grid <= dimensions.sceneX + dimensions.sceneWidth
  && point.y + token.height * grid <= dimensions.sceneY + dimensions.sceneHeight;
const horizontal = [grid,-grid].map(dx=>({x:original.x+dx,y:original.y})).find(fits);
const vertical = horizontal && [grid,-grid].map(dy=>({x:horizontal.x,y:horizontal.y+dy})).find(fits);
if (!horizontal || !vertical) {warn("Move the test token toward the center of the QA map.");return;}
const approved = await foundry.applications.api.DialogV2.confirm({
  window:{title:"POTA token QA — run native movement checks?"},
  content:"<p>Only use this in a private QA copy. This moves the one selected test token twice, changes its rotation, and attempts to restore its original position and rotation. It may leave movement history in this disposable scene. No settings or other token documents are changed.</p>",
  rejectClose:false
});
if (!approved) return;
if (canvas.scene?.id !== scene.id || scene.tokens?.size !== 1 || scene.tokens.get(token.id) !== token
    || canvas.tokens.controlled?.length !== 1 || canvas.tokens.controlled[0]?.document !== token
    || token.x !== original.x || token.y !== original.y || token.rotation !== original.rotation
    || scene.walls?.size || scene.regions?.size || game.paused || game.combat?.started
    || token.locked || token.lockRotation || !game.settings.get(systemId,"preserveTokenFacing")) {
  warn("QA scene, selection, token, or settings changed during confirmation; no test ran.");return;
}
const report={candidate:expected,foundryGeneration:game.release.generation,checks:[],scope:"Native programmatic movement, not physical Shift+arrow input or visual FPS."};
const record=(name,pass,detail)=>report.checks.push({name,pass:Boolean(pass),detail});
const phases=[];
const hook=Hooks.on("preMoveToken",(doc,movement)=>{
  if(doc===token)phases.push({method:movement.method,autoRotate:movement.autoRotate});
});
try {
  const before=token.toObject(true);
  const frame=before.flags?.[systemId]?.tokenFrame;
  record("Native static themed frame source",before.ring?.enabled && before.ring.effects===1 && frame
    && String(before.ring.colors?.ring).toLowerCase()===frame.ringColor
    && String(before.ring.colors?.background).toLowerCase()===frame.backgroundColor,
    "Requires an automatically framed or explicitly framed QA token. Visually inspect the ring separately.");
  const rotation=token.rotation;
  for(const [method,point] of [["keyboard",horizontal],["dragging",vertical]]){
    const phaseStart=phases.length;
    const completed=await token.move(point,{method,autoRotate:true,animate:true,showRuler:false});
    const movementHooks=phases.slice(phaseStart);
    record("Native "+method+" movement preserves facing",
      completed && token.x===point.x && token.y===point.y && token.rotation===rotation
        && movementHooks.some(m=>m.method===method && m.autoRotate===false),
      {completed,positionReached:token.x===point.x && token.y===point.y,rotationBefore:rotation,
        rotationAfter:token.rotation,hookEvents:movementHooks});
  }
  const at={x:token.x,y:token.y};
  const facing=(token.rotation+90)%360;
  await token.update({rotation:facing},{animate:false});
  record("Explicit document rotation",token.rotation===facing && token.x===at.x && token.y===at.y,
    {rotation:token.rotation,expected:facing,positionUnchanged:token.x===at.x && token.y===at.y});
  const after=token.toObject(true);
  record("Original art and ring retained",JSON.stringify(before.texture)===JSON.stringify(after.texture)
    && JSON.stringify(before.ring)===JSON.stringify(after.ring),"Movement did not change art or frame fields.");
} catch(error) {
  record("Native test execution",false,String(error?.message??error));
} finally {
  Hooks.off("preMoveToken",hook);
  if(canvas.scene?.id===scene.id && scene.tokens.get(token.id)===token) {
    try {
      await token.update(original,{animate:false,autoRotate:false});
      record("Original position and rotation restored",token.x===original.x && token.y===original.y
        && token.rotation===original.rotation,"Disposable test token only.");
    } catch(error) {
      record("Original position and rotation restored",false,String(error?.message??error));
    }
  } else record("Original position and rotation restored",false,"Scene or test token changed. Restore the disposable QA token manually.");
}
report.pass=report.checks.every(c=>c.pass);
console.log("POTA Token QA report",JSON.stringify(report,null,2));
const result=report.pass?"Programmatic checks passed. Inspect the native ring and test Shift+arrows as a player.":"One or more checks failed. See the console's POTA Token QA report.";
ui.notifications[report.pass?"info":"warn"]("POTA Token QA: "+result);
