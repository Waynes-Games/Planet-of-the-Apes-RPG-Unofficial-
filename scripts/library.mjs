// Original illustrative starter records, not official stat blocks.
export const items=[
 {name:"Patrol staff",type:"weapon",system:{damageMode:"strength",damage:2,attackSkill:"Melee"}},
 {name:"Field knife",type:"weapon",system:{damageMode:"strength",damage:1,attackSkill:"Melee"}},
 {name:"Scout jacket",type:"armor",system:{rating:3}},
 ...["Field satchel","Water flask","Travel blanket","Repair kit","Medical kit","Journal"].map(name=>({name,type:"equipment"})),
 {name:"Mind sensing — example",type:"psiPower",system:{psiRequired:"div",psiBaseDN:10,psiMaintainable:true,notes:"Illustrative configuration; Lawgiver assigns actual difficulty and effects."}},
 {name:"Illusion — example",type:"psiPower",system:{psiRequired:"div tra",psiBaseDN:15,psiMaintainable:true,notes:"Illustrative configuration only."}}
];
export const characters=[
 {name:"Gorilla patrol scout",type:"character",system:{species:"Gorilla",attributes:{dex:12,kno:6,mec:6,per:12,str:12,wil:6},skills:{melee:6,ride:3,instinct:3,marksmanship:6,stamina:3}}},
 {name:"Chimpanzee field scholar",type:"character",system:{species:"Chimpanzee",attributes:{dex:9,kno:12,mec:9,per:9,str:6,wil:9},skills:{medical:6,scholar:6,sciences:3,investigate:3,charm:3}}},
 {name:"Orangutan envoy",type:"character",system:{species:"Orangutan",attributes:{dex:6,kno:12,mec:6,per:9,str:6,wil:15},skills:{scholar:3,bargain:6,charm:6,command:3,con:3}}}
].map(a=>({...a,system:{...a.system,originalAttributes:{...a.system.attributes},hp:6,notes:"Original example template; review with Lawgiver."}}));
export function missingRecords(records,existing){return records.filter(r=>!existing.some(e=>e.name===r.name&&e.type===r.type));}
