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

// Core Rulebook p.157: black powder and old-world weapons. Unpriced items are not free purchases.
const old=(name,damage,capacity,price=null,range="3–10 / 11–30 / 31–120 m")=>({name,type:"weapon",system:{damageMode:"fixed",damage,capacity,price:price??0,rangeNotes:range,attackSkill:"Marksmanship",notes:"Old-world; Lawgiver approval required. "+(price===null?"No listed purchase price.":"Listed price may depend on availability.")}});
equipmentCatalog.push(
ranged("Black Powder Pistol",8,1,1,"3–6 / 7–11 / 12–16 m"),
ranged("Black Powder Revolver",8,2,6,"3–6 / 7–11 / 12–16 m"),
ranged("Long Rifle",11,5,1,"3–30 / 31–100 / 101–300 m"),
ranged("Musket",9,4,1,"3–10 / 11–30 / 31–100 m"),
old("ANSA Custom .32 Hammerless Pistol",13,7),old("9mm Semi-automatic Pistol",11,8),old(".45 Semi-automatic Pistol",17,8),old("Army Six Shooter",16,6),old("P38 Pistol",12,9,100),old("Top-break Revolver",18,6),old("Snubnose Revolver",14,6),old("Old-World Revolver",15,6,120),old("M1 Carbine",16,15,null,"3–30 / 31–100 / 101–300 m"),old("M1 Semi-automatic Rifle",17,8,null,"3–30 / 31–100 / 101–300 m"));
