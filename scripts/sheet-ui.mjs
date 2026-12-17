// RC4 presentation helpers. No document updates or game mechanics.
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
const groups=[['weapon','Weapons'],['armor','Armor'],['equipment','Equipment'],['ammunition','Ammunition'],['ability','Abilities'],['psiPower','PSI Powers'],['memento','Mementos']];
export function inventoryGroups(items){
 const output=groups.map(([type,label])=>({type,label,items:items.filter(i=>i.type===type)}));
 const other=items.filter(i=>!groups.some(([type])=>type===i.type));
 if(other.length)output.push({type:'other',label:'Other Items',items:other});
 return output.filter(g=>g.items.length);
}
export function itemTypeLabel(type){return groups.find(([id])=>id===type)?.[1]??'Item';}
// Change only local sheet visibility; the selected tab is kept on the sheet instance.
export function activateSheetTab(root,id){
 const buttons=Array.from(root.querySelectorAll('[data-sheet-tab]'));
 if(!buttons.some(button=>button.dataset.sheetTab===id))return false;
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.sheetTab===id));
 for(const panel of root.querySelectorAll('[data-sheet-panel]'))panel.hidden=panel.dataset.sheetPanel!==id;
 return true;
}
