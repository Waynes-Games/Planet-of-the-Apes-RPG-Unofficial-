import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {actorTheme} from "../scripts/sheet-ui.mjs";
import {archetypes,characterRecords} from "../scripts/archetypes.mjs";
import {buildCharacter} from "../scripts/creation.mjs";
import {generateNPC,profiles} from "../scripts/npc.mjs";
const theme=(data)=>actorTheme({type:"character",...data});
const palettes=["neutral","gorilla","chimpanzee","orangutan","human","tribal","astronaut","mutant","beast","vehicle"];
const roles=["neutral","guardian","scholar","civic","command","explorer","technical"];
for(const [name,species] of archetypes){
 const t=theme({species,archetype:name});
 assert.ok(palettes.includes(t.palette));
 assert.ok(roles.includes(t.role)&&t.role!=="neutral",name);
 assert.equal(t.archetype,name);
 assert.equal(t.inferred,false);
 const legacy=theme({species,name:name+" — Template"});
 assert.equal(legacy.archetype,name);
 assert.equal(legacy.role,t.role);
 assert.equal(legacy.inferred,true);
}
for(const record of characterRecords())assert.ok(record.system.archetype);
const built=buildCharacter({name:"Renamed character",motive:"Explore",template:"Ape Activist — Template",skills:{grit:6,charm:6,command:3,streetwise:3,scholar:3}});
assert.equal(built.system.archetype,"Ape Activist");
assert.equal(theme({...built.system,name:built.name}).role,"civic");
for(const role of Object.keys(profiles)){
 const npc=generateNPC({role,rng:()=>.5});
 assert.equal(npc.system.archetype,role);
 assert.notEqual(actorTheme({type:npc.type,...npc.system}).role,"neutral");
}
for(const [data,palette,role] of [
 [{species:"Chimpanzee",archetype:"Ape Scientist"},"chimpanzee","scholar"],
 [{species:"Gorilla",archetype:"Ape Soldier"},"gorilla","guardian"],
 [{species:"Orangutan",archetype:"Ape Lawgiver"},"orangutan","command"],
 [{species:"Human",culture:"astronaut"},"astronaut","neutral"],
 [{species:"Human",archetype:"Astro-naut Technical Engineer"},"astronaut","technical"],
 [{species:"Human",culture:"tribalHuman"},"tribal","neutral"],
 [{species:"Human",archetype:"Tribal Healer"},"tribal","scholar"],
 [{species:"Human",culture:"astronaut",archetype:"Tribal Healer"},"tribal","scholar"],
 [{species:"Human"},"human","neutral"],
 [{species:"Mutant",archetype:"Mutant Orator"},"mutant","civic"],
 [{type:"beast",species:"Gorilla",archetype:"Ape Soldier"},"beast","neutral"],
 [{type:"vehicle",species:"Gorilla",archetype:"Ape Soldier"},"vehicle","neutral"],
 [{species:"Unknown",archetype:'" onload="alert(1)'},"neutral","neutral"],
 [{species:"Gorilla",name:"Ape Scientist — Template"},"gorilla","neutral"],
 [{species:"Chimpanzee",name:"Ape Scientist"},"chimpanzee","neutral"],
 [{species:"Chimpanzee",name:"Ape Scientist — Template",archetype:"custom role"},"chimpanzee","neutral"]
]){
 const actual=theme(data);assert.equal(actual.palette,palette);assert.equal(actual.role,role);
}
const css=readFileSync(new URL("../styles/pota.css",import.meta.url),"utf8");
for(const palette of palettes.filter(x=>x!=="neutral"))assert.ok(css.includes(".pota-theme-"+palette));
for(const role of roles.filter(x=>x!=="neutral"))assert.ok(css.includes(".pota-role-"+role));
const hbs=readFileSync(new URL("../templates/actor.hbs",import.meta.url),"utf8");
assert.ok(hbs.includes("pota-theme-{{theme.palette}}"));assert.ok(hbs.includes("pota-role-{{theme.role}}"));
assert.ok(hbs.includes('name="system.archetype"'));assert.ok(hbs.includes("{{theme.archetype}}"));
const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
assert.ok(main.includes("archetype:str()"));assert.ok(main.includes("theme:actorTheme("));
// Check WCAG 2 AA contrast for primary text, controls, and header.
const lum=hex=>{const channels=hex.slice(1).match(/.{2}/g).map(n=>parseInt(n,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const start=css.indexOf("/* Actor refresh");
const actorCss=css.slice(start);
const getVars=body=>Object.fromEntries([...body.matchAll(/--pota-([\w-]+):(#(?:[0-9a-f]{6}))(?![0-9a-f])/gi)].map(m=>[m[1],m[2]]));
const neutral=getVars(actorCss.match(/\.pota \.pota-actor-sheet\s*\{([^}]+)\}/)[1]);
for(const palette of palettes){
 // Find actual rule body, accounting for shared human/tribal declaration.
 const rule=palette==="neutral"?{}:getVars(actorCss.slice(actorCss.indexOf(".pota-theme-"+palette)).split("{")[1].split("}")[0]);
 const v={...neutral,...rule};
 for(const [a,b] of [[v.ink,v.field],[v.muted,v.panel],[v["accent-dark"],v.panel],["#ffffff",v.accent],["#fff9eb",v.hero],["#fff9eb",v["hero-deep"]]])assert.ok(contrast(a,b)>=4.5,palette+" contrast "+a+" "+b);
 for(const role of roles){
  const c=role==="neutral"?neutral["role-color"]:getVars(actorCss.slice(actorCss.indexOf(".pota-role-"+role)).split("{")[1].split("}")[0])["role-color"];
  assert.ok(contrast(c,v.hero)>=4.5,palette+" "+role+" header role contrast");
 }
}
console.log("Actor theme tests: 23 archetypes, legacy fallback, renamed creation, generated NPCs, allowlist, privacy-safe class keys, contrast and sheet integration passed");
