import {archetypes} from "./archetypes.mjs";
export const portraitGroups=archetypes.map(([name,species],index)=>({name,species,portraits:[1,2,3,4].map(variant=>({label:name+" "+variant,src:"systems/pota-d6mv/assets/portraits/"+String(index+1).padStart(2,"0")+"-"+variant+".webp"}))}));
export function portraitOptions(species=""){return portraitGroups.filter(g=>!species||g.species===species).flatMap(g=>g.portraits);}
