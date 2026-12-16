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

// Core Rulebook pp.169–174. Fractional prices retained in notes until currency schema supports fractions.
const supply=(name,price,dn,notes="",rating=null)=>({name,type:rating===null?"equipment":"armor",system:{price:price??0,availabilityDN:dn??0,purchasable:price!==null,...(rating===null?{}:{rating}),notes:"Core Rulebook pp.169–174. "+(price===null?"Priceless; LG approval.":"Price "+price+" gridgens; availability DN"+dn+". ")+notes}});
const supplies=[
["Ape Army Rucksack",10,15,"Capacity 15 kg; rear armor +1 (manual)"],
["Photographic supplies (12)",2,15],["Bandage",.25,5,"Medical +2; single use"],["Basic Tool Kit",.75,5,"Repair/Disable without tool penalty"],["Bed Roll",3,5],["Blanket",1,5],["Carpet Bag",5,5,"Capacity 15 kg"],["Crowbar",5,5,"STR prying +1D"],["Superior Medical Kit",25,15,"Medical +2D for slow treatment; 12 uses"],["Hunting Horn",.15,5,"Fear check DN15 when applicable"],["Lockpicking Tools",20,25],["Manacles",5,10,"Escape DN25"],["Master Key",30,25,"Unauthorized copy 500 gridgens"],["Shovel or Spade",5,5,"Table p.172; prose p.171 lists 2"],["Two-Ape Tent",2,5,"Table p.172; prose p.170 lists 5; Stamina +2 against environment"],["Astro-naut Command Pack",null,null],["Pocket Geiger Counter",null,null,"Evaluate +1D for radiation detection"],["Astro-naut Hand Radio",null,null],["TX-9 Transponder",null,null],["Astro-naut Advanced Spacesuit",null,null,"Environmental protection; six hours air",3],["Basic Ape Wear",1,5,"No armor",0],["Ape Shadbelly Coat",10,10],["Ape New Suit",15,10,"",1],["Heavy Clothing",5,10,"",1],["Mutant Ceremonial Robe",null,null,"Radiation protection +1D",2],["Mutant UV Cloak",null,null,"Solar protection",1],["Cold Weather Clothing",10,10,"Price 10–30; cold protection +3D",2],["Sun Cream",5,10,"Solar protection +2D"],["Ammo Bandoleer",1,5],["Basket",.5,5],["Candle",.1,5],["Clay Tablet with Stylus",1,5],["Cloveleaf Durbens (12)",6,5],["Fresh Fruit",.02,5],["Hemp Rope (16 m)",1,5],["Ink Pot",1,5],["Pistol Holster",1,5],["Crossbow Bolt Quiver",1,5],["Lamp Oil",.5,5],["Matches (20)",.5,5],["Lantern",1,5],["Parchment (5)",1,10],["Saddle and Tack",5,5],["Saddle Bags",1,5],["Sewing Kit",.5,5]];
equipmentCatalog.push(...supplies.map(x=>supply(...x)));
for(const [name,price,dn,notes] of [["Ape Satchel",5,5,"Capacity 10 kg"],["Backpack",3,5,"Capacity 10 kg"],["Waterskin",1,5,"One day water"],["Dry rations",.5,5,"One day"],["Medical kit",10,10,"Medical +1D for slow treatment; six uses"],["Camera",10,15,"Ape model"],["Common Ape Dress",3,5,""]]){
 const item=equipmentCatalog.find(i=>i.name===name);Object.assign(item.system,{price:price,availabilityDN:dn,purchasable:true,notes:"Core Rulebook pp.169–173. Price "+price+" gridgens; availability DN"+dn+". "+notes});
}

equipmentCatalog.push(melee("Bronze Knuckles",2,.5),melee("Weighted Gloves",2,5),melee("Club/Sap",3,1),melee("Crude Spear",4,1),{name:"Catch Pole",type:"equipment",system:{price:4,availabilityDN:10,purchasable:true,notes:"Grapple only; Lifting +3D; p.156"}},...["Helmet","Ape Military Armored Collar","Mutant Gilet","Leather Waistcoat","Ape Military Battle Vestments"].map((name,i)=>({name,type:"armor",system:{rating:[1,1,2,2,3][i],notes:"Core Rulebook p.154; price requires Lawgiver approval. Battle vestments include helmet and collar."}})));
for(const [name,dn] of [["Knife",5],["Bronze Knuckles",5],["Weighted Gloves",10],["Club/Sap",5],["Crude Spear",5],["Bayonet",5],["Beater Pole",5],["Enforcement Cudgel",10],["Sword",10],["Mutant Double-Spiked Mace",25]]){const item=equipmentCatalog.find(i=>i.name===name);Object.assign(item.system,{availabilityDN:dn,purchasable:true});}

// Core Rulebook pp.157–159; game statistics only.
equipmentCatalog.push(old("Old-World Hunting Bolt-Action Rifle",12,5,100,"3–30 / 31–100 / 101–300 m"),old("Old-World Pump-Action Shotgun",24,5,150,"3–6 / 7–14 / 15–30 m"),old("M2 Heavy Machine Gun",30,50,null,"3–75 / 76–200 / 201–500 m"));
for(const [name,damage,price,range,skill] of [["Crude Stick Bow",1,1,"3–10 / 11–30 / 31–100 m","Marksmanship"],["Sling or Slingshot",0,.05,"3–4 / 5–6 / 7–8 m","Marksmanship"],["Javelin",0,.25,"3–5 / 6–7 / 8–10 m","Throwing"],["Throwing Knife",1,1,"2 / 3–4 / 5–6 m","Throwing"],["Improvised Thrown Weapon",0,0,"2 / 3–4 / 5–6 m","Throwing"]])equipmentCatalog.push({name,type:"weapon",system:{damageMode:"strength",damage,price,rangeNotes:range,attackSkill:skill,notes:"Core Rulebook p.157; availability requires LG confirmation."}});
for(const [name,price,dn,units] of [["Small Arms ammunition (10)",1,10,10],["Rifle ammunition (10)",2,10,10],["Machine Gun ammunition (50)",25,20,50],["Sniper ammunition (5)",25,20,5],["Shot (10)",25,25,10],["Slug (10)",25,25,10],["Black Powder ammunition",.05,5,1],["Arrows or bolts (20)",.05,5,20],["Extra box magazine",1,10,1],["Extra drum magazine",10,20,1]])equipmentCatalog.push({name,type:name.startsWith("Extra")?"equipment":"ammunition",system:{price,availabilityDN:dn,purchasable:true,unitsPerPurchase:units,quantity:units,notes:"Core Rulebook pp.158–159. Price per package; inventory quantity counts individual units."}});

// Fictional tabletop reference entries, Core Rulebook pp.166–167. Effects adjudicated by Lawgiver.
for(const [name,damage,notes] of [["Modern-Ape Fragmentation Grenade",15,"Area; exceptional failure misfire"],["Old-World Concussion Grenade",15,"Area; bypass ARM"],["Old-World Fragmentation Grenade",15,"Area"],["Old-World Gas Grenade",24,"Area; bypass ARM"],["Old-World Incendiary Grenade",30,"Area; continuous damage"],["Dynamite",18,"Vehicle scale; area"],["Smoke Grenade",0,"Obscuring; no direct damage"]])equipmentCatalog.push({name,type:"weapon",system:{damageMode:"fixed",damage,attackSkill:"Throwing",properties:notes,notes:"Core Rulebook pp.166–167. Lawgiver resolves special effects and acquisition; not automated."}});
