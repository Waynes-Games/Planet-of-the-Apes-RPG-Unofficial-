// Original starter selection; weapon statistics from Core Rulebook p.156–157.
const melee=(name,damage,price)=>({name,type:"weapon",system:{damageMode:"strength",damage,price,attackSkill:"Melee"}});
const ranged=(name,damage,price,capacity,rangeNotes)=>({name,type:"weapon",system:{damageMode:"fixed",damage,price,capacity,rangeNotes,attackSkill:"Marksmanship"}});
export const equipmentCatalog=[
melee("Knife",1,1),melee("Bayonet",3,2),melee("Beater Pole",4,3),melee("Enforcement Cudgel",5,3),melee("Sword",5,5),melee("Mutant Double-Spiked Mace",6,100),
ranged("Zeat Security Crossbow",12,12,1,"3–10 / 11–30 / 31–50 m"),
ranged("Rea Voom Tuck-a-way",11,10,2,"3–4 / 5–8 / 9–12 m"),
ranged("Serling Arms Model .38",14,12,6,"3–10 / 11–30 / 31–120 m"),
ranged("Rea Voom A-50",15,35,30,"3–25 / 26–60 / 61–250 m"),
ranged("Rea Voom 88 Manhunter",15,14,15,"3–30 / 31–100 / 101–300 m"),
ranged("Rea Voom G1 Protectorate Carbine",18,20,15,"3–30 / 31–100 / 101–300 m"),
...["Common Ape Dress","Security Jerkin","Astro-naut Flight Suit","Mutant full-body suit"].map((name,i)=>({name,type:"armor",system:{rating:[1,2,2,1][i]}})),
...["Crossbow bolts","Pistol ammunition","Rifle ammunition"].map(name=>({name,type:"ammunition",system:{quantity:1}})),
...["Ape Satchel","Waterskin","Backpack","Dry rations","Medical kit","Repair kit","Notebook","Camera","Astro-naut Survival Pack","Astro-naut Science Pack"].map(name=>({name,type:"equipment",system:{quantity:1,notes:"Review availability and price with Lawgiver."}}))
];
