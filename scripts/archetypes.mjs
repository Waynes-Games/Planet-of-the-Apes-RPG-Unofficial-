import {equipmentCatalog} from "./equipment-catalog.mjs";
import {ATTR,SKILLS} from "./config.mjs";
export const archetypes=[
  [
    "Ape Activist",
    "Chimpanzee",
    52,
    [
      9,
      12,
      3,
      9,
      11,
      10
    ],
    25,
    1,
    "Ape Satchel;Protest sign;Paint and brush",
    "grit charm command streetwise scholar"
  ],
  [
    "Ape Journalist",
    "Chimpanzee",
    53,
    [
      6,
      9,
      6,
      12,
      11,
      10
    ],
    50,
    1,
    "Ape Satchel;Camera;Notebook;Charcoal stylus",
    "investigate charm streetwise evaluate stealth"
  ],
  [
    "Ape Scientist",
    "Chimpanzee",
    53,
    [
      6,
      15,
      6,
      10,
      11,
      6
    ],
    100,
    1,
    "Notebook;Stylus",
    "sciences scholar technical medical investigate"
  ],
  [
    "Statesape",
    "Chimpanzee",
    54,
    [
      6,
      12,
      3,
      6,
      12,
      15
    ],
    200,
    1,
    "Badge of office;Purse;Cane",
    "command bargain charm scholar con"
  ],
  [
    "Ape Adventurer",
    "Chimpanzee",
    55,
    [
      9,
      9,
      7,
      9,
      11,
      9
    ],
    25,
    1,
    "Backpack;Waterskin;Dry rations;Knife",
    "survival reflex climbjump ride investigate"
  ],
  [
    "Ape Lawgiver",
    "Orangutan",
    56,
    [
      6,
      11,
      3,
      7,
      12,
      15
    ],
    20,
    1,
    "Lawgiver Vestments",
    "scholar charm command grit bargain"
  ],
  [
    "Ape Inspector",
    "Orangutan",
    57,
    [
      6,
      11,
      3,
      13,
      11,
      10
    ],
    150,
    1,
    "Cap;Pipe;Notebook;Stylus",
    "investigate evaluate streetwise con grit"
  ],
  [
    "Philosopher Ape",
    "Orangutan",
    58,
    [
      6,
      12,
      3,
      7,
      12,
      14
    ],
    100,
    1,
    "Journal;Ink and stylus;Ape Satchel",
    "scholar evaluate charm grit sciences"
  ],
  [
    "Serviceape",
    "Gorilla",
    59,
    [
      9,
      6,
      8,
      6,
      17,
      8
    ],
    49,
    0,
    "Basic Ape Dress;Dry rations;Waterskin",
    "lifting stamina repairdisable brawl gambling"
  ],
  [
    "Constable Ape",
    "Gorilla",
    60,
    [
      9,
      7,
      6,
      10,
      15,
      7
    ],
    25,
    2,
    "Zeat Security Crossbow;Crossbow bolts;Enforcement Cudgel;Manacles",
    "marksmanship melee intimidation investigate reflex"
  ],
  [
    "Ape Soldier",
    "Gorilla",
    61,
    [
      11,
      3,
      6,
      12,
      15,
      7
    ],
    20,
    2,
    "Rea Voom G1 Protectorate Carbine;Rifle ammunition",
    "marksmanship reflex melee grit survival"
  ],
  [
    "Veteran Ape",
    "Gorilla",
    61,
    [
      8,
      6,
      6,
      12,
      14,
      8
    ],
    25,
    2,
    "Serling Arms Model .38;Pistol ammunition;Apricot plonk",
    "marksmanship grit command reflex survival"
  ],
  [
    "Tribal Lookout",
    "Human",
    76,
    [
      12,
      7,
      3,
      12,
      10,
      10
    ],
    0,
    0,
    "Hide loincloth;Club",
    "instinct stealth survival climbjump reflex"
  ],
  [
    "Tribal Protector",
    "Human",
    77,
    [
      12,
      3,
      3,
      12,
      12,
      12
    ],
    0,
    0,
    "Hide coverings;Crude Spear",
    "melee brawl instinct stamina throwing"
  ],
  [
    "Tribal Gatherer",
    "Human",
    78,
    [
      11,
      7,
      5,
      11,
      9,
      11
    ],
    0,
    0,
    "Hide clothing;Backpack;Knife",
    "survival instinct climbjump stealth evaluate"
  ],
  [
    "Tribal Healer",
    "Human",
    78,
    [
      9,
      9,
      3,
      12,
      9,
      12
    ],
    0,
    0,
    "Hide clothing;Hide sack;Leather tongs;Bone needles;Knife",
    "medical survival charm investigate grit"
  ],
  [
    "Astro-naut Mission Commander",
    "Human",
    79,
    [
      9,
      9,
      9,
      9,
      9,
      9
    ],
    0,
    2,
    "ANSA dog tags;Astro-naut Command Pack",
    "command pilot grit marksmanship technical"
  ],
  [
    "Astro-naut Science Officer",
    "Human",
    80,
    [
      7,
      13,
      9,
      9,
      7,
      9
    ],
    0,
    2,
    "ANSA dog tags;Astro-naut Science Pack",
    "sciences technical medical investigate scholar"
  ],
  [
    "Astro-naut Security Specialist",
    "Human",
    81,
    [
      10,
      9,
      6,
      10,
      9,
      10
    ],
    0,
    2,
    "ANSA dog tags;Astro-naut Survival Pack;ANSA Custom .32 Hammerless Pistol;Pistol ammunition",
    "marksmanship reflex melee survival grit"
  ],
  [
    "Astro-naut Technical Engineer",
    "Human",
    81,
    [
      9,
      9,
      12,
      9,
      6,
      9
    ],
    0,
    2,
    "ANSA dog tags;Astro-naut Survival Pack",
    "engineer repairdisable technical pilot sciences"
  ],
  [
    "Mutant Exile",
    "Mutant",
    94,
    [
      7,
      9,
      6,
      7,
      6,
      10
    ],
    0,
    2,
    "Mutant full-body suit;Poncho;Facsimile flesh mask;Metal slag charm",
    "stealth sleightofhand survival grit investigate",
    [
      5,
      4,
      0
    ]
  ],
  [
    "Mutant Orator",
    "Mutant",
    95,
    [
      3,
      9,
      6,
      6,
      8,
      13
    ],
    0,
    3,
    "Mutant full-body suit;Ceremonial robes;Guild sash;Facsimile flesh mask",
    "charm command scholar grit bargain",
    [
      6,
      3,
      0
    ]
  ],
  [
    "Mutant Vanguard",
    "Mutant",
    96,
    [
      7,
      3,
      6,
      7,
      10,
      12
    ],
    0,
    3,
    "Mutant-padded gilet;Bodysuit;Facsimile flesh mask;Mutant Double-Spiked Mace",
    "melee grit reflex intimidation brawl",
    [
      3,
      6,
      0
    ]
  ]
];
export function characterRecords(){
 return archetypes.flatMap(([name,species,page,values,currency,armor,gear,allocation,psi])=>[false,true].map(ready=>{
 const attributes=Object.fromEntries(Object.keys(ATTR).map((k,i)=>[k,values[i]]));
 const skills=Object.fromEntries(allocation.split(" ").map((k,i)=>[k,i<2?6:3]));
 const items=gear.split(";").filter(n=>!(species==="Mutant"&&["Mutant full-body suit","Poncho","Ceremonial robes","Mutant-padded gilet","Bodysuit"].includes(n))).map(n=>{const item=equipmentCatalog.find(i=>i.name===n);return item&&item.type!=="armor"?JSON.parse(JSON.stringify(item)):{name:n,type:"equipment",system:{notes:"Review detailed statistics with Lawgiver."}};});
 if(armor)items.push({name:"Starting clothing / armor (combined)",type:"armor",system:{rating:armor,equipped:true}});
 return {name:name+(ready?" — Pregenerated":" — Template"),type:"character",system:{species,archetype:name,culture:name.startsWith('Tribal')?'tribalHuman':name.startsWith('Astro-naut')?'astronaut':species==='Mutant'?'mutant':'ape',attributes,originalAttributes:{...attributes},skills:ready?skills:{},hp:6,currency, ...(psi?{psi:{div:psi[0],man:psi[1],tra:psi[2]}}:{}),notes:"Core Rulebook p. "+page+". "+(ready?"Unofficial suggested 7D skill allocation.":"Allocate 7D in skills.")+" Equipment alternatives, mementos, faction details and special bonuses require Lawgiver review."},items};
 }));
}
