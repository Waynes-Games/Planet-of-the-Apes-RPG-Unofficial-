// Presentation helpers. No document updates or game mechanics.
import {archetypes} from "./archetypes.mjs";
const actorTabs=[['overview','Overview'],['skills','Attributes & Skills'],['inventory','Inventory'],['psi','PSI'],['advancement','Advancement'],['notes','Notes']];
const vehicleTabs=[['overview','Overview'],['damage','Damage & Repair'],['inventory','Inventory'],['notes','Crew & Cargo']];
const itemTabs=[['details','Details'],['combat','Combat & Ammunition'],['psi','PSI Configuration'],['notes','Notes']];
export function sheetTabs({vehicle=false,gm=false,item=false,selected}={}){
 const entries=item?itemTabs:[...(vehicle?vehicleTabs:actorTabs),...(gm?[['management','Lawgiver']]:[])];
 const active=entries.some(([id])=>id===selected)?selected:entries[0][0];
 const tabs=entries.map(([id,label])=>({id,label,active:id===active}));
 return {tabs,activeTabs:Object.fromEntries(tabs.map(t=>[t.id,t.active]))};
}
export function actorAccent(type,species){
 if(type==='vehicle')return 'vehicle';
 const s=String(species??'').toLowerCase();
 for(const [match,color] of [['gorilla','gorilla'],['chimp','chimpanzee'],['orangutan','orangutan'],['mutant','mutant'],['human','human']])if(s.includes(match))return color;
 return type==='beast'?'beast':'neutral';
}
// Stable, allowlisted styling keys. Archetype text is never used as a CSS class.
const roleGroups = {
 guardian:["Serviceape","Constable Ape","Ape Soldier","Veteran Ape","Tribal Protector","Astro-naut Security Specialist","Mutant Vanguard","soldier","guardian"],
 scholar:["Ape Scientist","Philosopher Ape","Tribal Healer","Astro-naut Science Officer","scientist","scholar","healer"],
 civic:["Ape Activist","Ape Journalist","Statesape","Ape Inspector","Mutant Orator","civilian","civic"],
 command:["Ape Lawgiver","Astro-naut Mission Commander","leader","commander","command"],
 explorer:["Ape Adventurer","Tribal Lookout","Tribal Gatherer","Mutant Exile","scout","explorer"],
 technical:["Astro-naut Technical Engineer","engineer","technical"]
};
const normalize=value=>String(value??"").trim().toLowerCase().replace(/\s+/g," ");
const roles=new Map(Object.entries(roleGroups).flatMap(([role,names])=>names.map(name=>[normalize(name),role])));
const knownArchetypes=new Map(archetypes.map(([name,species])=>[normalize(name),{name,species}]));
export function actorTheme({type,species,archetype,culture,name}={}){
 if(type==="vehicle")return {palette:"vehicle",role:"neutral",archetype:"",speciesLabel:"",inferred:false};
 if(type==="beast")return {palette:"beast",beast:true,role:"neutral",archetype:"",speciesLabel:String(species??"").trim(),inferred:false};
 let label=String(archetype??"").trim();
 let inferred=false;
 // Old library records kept their original title, but not their archetype field.
 // Only infer exact, species-matched library names with the known suffix.
 // Renamed and custom actors remain species-themed until the user chooses a role.
 if(!label && / — (Template|Pregenerated)$/.test(String(name??""))){
   const match=knownArchetypes.get(normalize(String(name).replace(/ — (Template|Pregenerated)$/,"")));
   if(match && actorAccent(type,species)===actorAccent("character",match.species)){
     label=match.name;
     inferred=true;
   }
 }
 let palette=actorAccent(type,species);
 if(palette==="human"){
   const setting=normalize(culture).replace(/[^a-z]/g,"");
   const profession=normalize(label);
   if(profession.startsWith("astro-naut "))palette="astronaut";
   else if(profession.startsWith("tribal "))palette="tribal";
   else if(setting==="astronaut")palette="astronaut";
   else if(setting==="tribalhuman")palette="tribal";
 }
 return {palette,role:roles.get(normalize(label))??"neutral",archetype:label,speciesLabel:String(species??"").trim(),inferred};
}
const groups=[['weapon','Weapons'],['armor','Armor'],['equipment','Equipment'],['ammunition','Ammunition'],['ability','Abilities'],['psiPower','PSI Powers'],['memento','Mementos']];
export function inventoryGroups(items){
 const output=groups.map(([type,label])=>({type,label,items:items.filter(i=>i.type===type)}));
 const other=items.filter(i=>!groups.some(([type])=>type===i.type));
 if(other.length)output.push({type:'other',label:'Other Items',items:other});
 return output.filter(g=>g.items.length);
}
export function itemTypeLabel(type){return groups.find(([id])=>id===type)?.[1]??'Item';}
// Actor-only tab helper: start a newly selected panel at its beginning.
// Keep the current scroll when the active tab is selected again. Item sheets
// retain their pre-existing behavior and no actor data is changed.
export function activateActorSheetTab(root,id){
 const before=Array.from(root.querySelectorAll('[data-sheet-panel]')).find(panel=>!panel.hidden)?.dataset.sheetPanel;
 if(!activateSheetTab(root,id))return false;
 if(before!==id){
   const content=root.querySelector('.pota-sheet-content');
   if(content)content.scrollTop=0;
 }
 return true;
}
// Change only local sheet visibility; the selected tab is kept on the sheet instance.
export function activateSheetTab(root,id){
 const buttons=Array.from(root.querySelectorAll('[data-sheet-tab]'));
 if(!buttons.some(button=>button.dataset.sheetTab===id))return false;
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.sheetTab===id));
 for(const panel of root.querySelectorAll('[data-sheet-panel]'))panel.hidden=panel.dataset.sheetPanel!==id;
 return true;
}
