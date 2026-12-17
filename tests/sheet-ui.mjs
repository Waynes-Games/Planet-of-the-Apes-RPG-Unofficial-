import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sheetTabs,actorAccent,inventoryGroups,itemTypeLabel,activateSheetTab} from "../scripts/sheet-ui.mjs";
const ids=t=>t.tabs.map(x=>x.id);
assert.deepEqual(ids(sheetTabs()),["overview","skills","inventory","psi","advancement","notes"]);
assert.deepEqual(ids(sheetTabs({vehicle:true,gm:true})),["overview","damage","inventory","notes","management"]);
assert.deepEqual(ids(sheetTabs({item:true,gm:true})),["details","combat","psi","notes"]);
assert.equal(sheetTabs({gm:false,selected:"management"}).activeTabs.overview,true);
assert.equal(sheetTabs({vehicle:true,selected:"psi"}).activeTabs.overview,true);
assert.equal(sheetTabs({selected:"inventory"}).activeTabs.inventory,true);
assert.equal(sheetTabs({selected:"inventory"}).tabs.filter(t=>t.active).length,1);
for(const [type,species,accent] of [["character","CHIMPANZEE","chimpanzee"],["npc","Gorilla","gorilla"],["npc","Orangutan","orangutan"],["character","Tribal Human","human"],["character","Mutant","mutant"],["beast","","beast"],["vehicle","Human","vehicle"],["character","Unknown","neutral"]]) assert.equal(actorAccent(type,species),accent);
const items=[{type:"armor",id:"a"},{type:"weapon",id:"w"},{type:"weapon",id:"w2"},{type:"memento",id:"m"},{type:"newType",id:"x"}];
assert.deepEqual(inventoryGroups(items).map(g=>g.type),["weapon","armor","memento","other"]);
assert.deepEqual(inventoryGroups(items).flatMap(g=>g.items.map(i=>i.id)).sort(),items.map(i=>i.id).sort());
assert.deepEqual(inventoryGroups([]),[]);
assert.equal(itemTypeLabel("psiPower"),"PSI Powers");
const button=id=>({dataset:{sheetTab:id},setAttribute(name,value){this[name]=value;}});
const buttons=["overview","inventory"].map(button);
const panels=["overview","inventory"].map(id=>({dataset:{sheetPanel:id},hidden:false}));
const root={querySelectorAll(selector){return selector==="[data-sheet-tab]"?buttons:panels;}};
assert.equal(activateSheetTab(root,"inventory"),true);
assert.deepEqual(buttons.map(b=>b["aria-pressed"]),["false","true"]);
assert.deepEqual(panels.map(p=>p.hidden),[true,false]);
assert.equal(activateSheetTab(root,"overview"),true);
assert.deepEqual(panels.map(p=>p.hidden),[false,true]);
assert.equal(activateSheetTab(root,"invalid"),false);
assert.deepEqual(panels.map(p=>p.hidden),[false,true]);
// Snapshot of RC3 control names: required form fields and action identifiers remain present.
const rc3={
  "actor": {
    "names": [
      "name",
      "system.armor",
      "system.armorDamage",
      "system.attributes.{{k}}",
      "system.cargo",
      "system.category",
      "system.controlDamage",
      "system.crew",
      "system.crewNotes",
      "system.culture",
      "system.currency",
      "system.defeated",
      "system.driveDamage",
      "system.frame",
      "system.frameDamage",
      "system.hp",
      "system.injury",
      "system.maneuver",
      "system.motive",
      "system.notes",
      "system.passengers",
      "system.psi.div",
      "system.psi.man",
      "system.psi.tra",
      "system.quirk",
      "system.scale",
      "system.skills.{{key}}",
      "system.species",
      "system.speed",
      "system.supply",
      "system.trauma",
      "system.weaponDisabled",
      "system.xp"
    ],
    "actions": [
      "activatePsi",
      "addItem",
      "addMemento",
      "addNatural",
      "advance",
      "advancePsi",
      "advanceSpeech",
      "attack",
      "baseline",
      "browseEquipment",
      "choosePortrait",
      "chooseToken",
      "configureToken",
      "copyPortrait",
      "createCharacter",
      "deleteItem",
      "editItem",
      "endPsi",
      "generateEncounter",
      "importArchetypes",
      "importLibrary",
      "installCompendiums",
      "learnPsi",
      "maintainPsi",
      "marketplace",
      "portraitGallery",
      "psiResistance",
      "purchaseAbility",
      "quickDefeat",
      "recoverMental",
      "reload",
      "resist",
      "resolveDamage",
      "resolveMental",
      "reward",
      "roll",
      "vehicleHit",
      "vehicleRepair",
      "vehicleRoll",
      "vehicleScale",
      "weaponDamage"
    ]
  },
  "item": {
    "names": [
      "name",
      "system.attackSkill",
      "system.capacity",
      "system.damage",
      "system.damageMode",
      "system.equipped",
      "system.loaded",
      "system.notes",
      "system.price",
      "system.properties",
      "system.psiBaseDN",
      "system.psiInherent",
      "system.psiMaintainable",
      "system.psiRequired",
      "system.quantity",
      "system.rangeNotes",
      "system.rating",
      "system.reloadActions",
      "system.reserve",
      "system.trackAmmo"
    ],
    "actions": []
  }
};
const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
for(const [type,old] of Object.entries(rc3)){
 const template=readFileSync(new URL("../templates/"+type+".hbs",import.meta.url),"utf8");
 const names=new Set([...template.matchAll(/(?<![\w-])name="([^"]+)"/g)].map(m=>m[1]));
 const actions=new Set([...template.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]));
 for(const field of old.names)assert.ok(names.has(field),type+" lost field "+field);
 for(const action of old.actions)assert.ok(actions.has(action),type+" lost action "+action);
 assert.ok(actions.has("switchTab"));
 assert.ok(main.includes("switchTab:Pota"+(type==="actor"?"Actor":"Item")+"Sheet.switchTab"));
 for(const id of ids(sheetTabs(type==="item"?{item:true}:{vehicle:false,gm:true})))assert.ok(template.includes('data-sheet-panel="'+id+'"'),"Missing panel: "+id);
}
console.log("RC4 tab state, species accents, inventory grouping and RC3 control preservation verified");
