import {armorPenalty} from "./rules.mjs";
const affected=new Set(["brawl","climbjump","drive","gunner","marksmanship","pilot","repairdisable","swimming","throwing"]);
export function armorModifier(attribute,skill,rating){return attribute==="dex"||affected.has(skill)?0-3*armorPenalty(rating):0;}
export function weaponDamage(strength,damage,mode){return Math.max(0,damage+(mode==="strength"?strength:0));}
export function consumeAmmo(loaded,shots,tracked){if(!tracked)return loaded;if(!Number.isInteger(shots)||shots<1||loaded<shots)throw Error("Insufficient ammunition");return loaded-shots;}
export function reload(loaded,capacity,reserve){const n=Math.max(0,Math.min(capacity-loaded,reserve));return {loaded:loaded+n,reserve:reserve-n};}
