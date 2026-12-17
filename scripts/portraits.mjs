import {archetypes} from "./archetypes.mjs";
export const portraitGroups=archetypes.map(([name,species],index)=>({name,species,portraits:[1,2,3,4].map(variant=>({label:name+" "+variant,src:"systems/pota-d6mv/assets/portraits/"+String(index+1).padStart(2,"0")+"-"+variant+".webp"}))}));
export function portraitOptions(species="",archetype=""){return portraitGroups.filter(g=>(!species||g.species.toLowerCase()===species.toLowerCase())&&(!archetype||g.name===archetype)).flatMap(g=>g.portraits);}

// Use the verified, bundled catalog directly. Do not preflight the files over HTTP:
// Forge can serve images through a CDN, where HEAD requests may stall or be rejected.
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function portraitGalleryContent(options){
 return '<p>Select a bundled portrait. Thumbnails load as you browse.</p><div class="pota-portrait-gallery">'+options.map(p=>
  '<label class="pota-portrait-choice"><input type="radio" name="portrait" value="'+escapeHTML(p.src)+'" disabled><span class="pota-portrait-thumb" data-portrait-src="'+escapeHTML(p.src)+'" aria-hidden="true">Loading…</span><span>'+escapeHTML(p.label)+'</span></label>'
 ).join("")+'</div><label><input type="checkbox" name="token" checked> Also use as prototype token</label>';
}

// Called after the Foundry dialog is rendered. Inserting the images at this point
// avoids waiting for all of them before the modal is visible. Missing or failed
// thumbnails are never selectable, and cancelling is always possible.
export function loadPortraitThumbnails(root){
 if(!root)return;
 const gallery=root.querySelector(".pota-portrait-gallery");
 const choose=root.querySelector('button[data-action="choose"]');
 if(!gallery||gallery.dataset.potaLoaded)return;
 gallery.dataset.potaLoaded="true";
 const refresh=()=>{if(choose)choose.disabled=!gallery.querySelector('input[name="portrait"]:checked:not(:disabled)');};
 gallery.addEventListener("change",refresh);
 for(const card of gallery.querySelectorAll(".pota-portrait-choice")){
  const radio=card.querySelector('input[name="portrait"]'),thumb=card.querySelector("[data-portrait-src]");
  if(!radio||!thumb)continue;
  const img=root.ownerDocument.createElement("img");
  img.alt="";img.loading="lazy";img.decoding="async";
  img.addEventListener("load",()=>{radio.disabled=false;thumb.classList.add("is-loaded");refresh();},{once:true});
  img.addEventListener("error",()=>{radio.checked=false;radio.disabled=true;card.classList.add("is-unavailable");thumb.textContent="Portrait unavailable";refresh();},{once:true});
  thumb.replaceChildren(img);
  img.src=thumb.dataset.portraitSrc;
 }
 refresh();
}

export function portraitGalleryChoice(options,form){
 const src=form.get("portrait");
 return typeof src==="string"&&options.some(p=>p.src===src)?{src,token:form.has("token")}:null;
}
