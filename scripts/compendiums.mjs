import {psiCatalog} from "./psi-catalog.mjs";
import {characterRecords} from "./archetypes.mjs";
import {equipmentCatalog} from "./equipment-catalog.mjs";
export function packDefinitions(){
 const actors=characterRecords();
 return [
 {name:"pota-psi",label:"PotA — PSI Powers",type:"Item",records:psiCatalog},
 {name:"pota-archetypes",label:"PotA — Character Archetypes",type:"Actor",records:actors.filter(a=>a.name.endsWith("Template"))},
 {name:"pota-pregenerated",label:"PotA — Pregenerated Characters",type:"Actor",records:actors.filter(a=>a.name.endsWith("Pregenerated"))},
 {name:"pota-weapons",label:"PotA — Weapons",type:"Item",records:equipmentCatalog.filter(i=>i.type==="weapon")},
 {name:"pota-armor",label:"PotA — Armor & Clothing",type:"Item",records:equipmentCatalog.filter(i=>i.type==="armor")},
 {name:"pota-equipment",label:"PotA — Equipment & Supplies",type:"Item",records:equipmentCatalog.filter(i=>!["weapon","armor"].includes(i.type))}
 ];
}
export function missingPackRecords(records,index){
 const keys=new Set(Array.from(index,i=>i.type+"|"+i.name));
 return records.filter(r=>!keys.has(r.type+"|"+r.name));
}
export async function installWorldPacks(){
 if(!game.user.isGM)throw Error("Only a GM can install compendiums.");
 const Collection=foundry.documents.collections.CompendiumCollection;
 const results=[];
 for(const {name,label,type,records} of packDefinitions()){
 const id="world."+name;
 let pack=game.packs.get(id);
 if(!pack)pack=await Collection.createCompendium({name,label,type,package:"world"});
 if(pack.documentName!==type)throw Error("Unexpected document type for "+id);
 const index=await pack.getIndex({fields:["name","type"]});
 const missing=missingPackRecords(records,index);
 if(missing.length){
 const locked=pack.locked;
 try{
 if(locked)await pack.configure({locked:false});
 const DocumentClass=type==="Actor"?Actor:Item;
 await DocumentClass.createDocuments(foundry.utils.deepClone(missing),{pack:pack.collection});
 }finally{if(locked)await pack.configure({locked:true});}
 }
 results.push({label,added:missing.length});
 }
 return results;
}
