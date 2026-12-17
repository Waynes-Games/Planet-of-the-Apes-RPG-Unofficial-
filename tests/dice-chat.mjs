import assert from "node:assert/strict";
import {renderWildDice,DICE_DISPLAY_FLAG,displayPalette} from "../scripts/dice-chat.mjs";
const flag=displayPalette("pota-blue","pota-gold");
function element(tag="div"){
 const styles=new Map(),attrs=new Map();
 return {tag,className:"",children:[],styles,attrs,textContent:"",
  style:{setProperty:(key,value)=>styles.set(key,value)},
  setAttribute:(key,value)=>attrs.set(key,value),
  append(child){this.children.push(child);},
  prepend(child){this.children.unshift(child);},
  remove(){this.removed=true;},
  find(cls){if(this.className.split(" ").includes(cls))return this;for(const child of this.children){const match=child.find(cls);if(match)return match;}return null;},
 };
}
function makeHtml(){
 const root=element(),content=element(),badge=element("span");
 root.append(content);content.className="message-content";
 root.ownerDocument={createElement:element};
 root.querySelector=selector=>selector===".flavor-text .pota-wild"?badge:root.find(selector.slice(1));
 return {root,content,badge};
}
const term=(...results)=>({results:results.map(result=>typeof result==="number"?{result,active:true}:result)});
const makeMessage=(terms,visible=true,palette=flag)=>({
 isContentVisible:visible,isRoll:true,rolls:[{dice:terms}],
 getFlag(scope,key){assert.equal(scope,"pota-d6mv");assert.equal(key,DICE_DISPLAY_FLAG);return palette;}
});
assert.equal(displayPalette("pota-blue","pota-blue"),null);
assert.equal(displayPalette("evil-css","pota-gold"),null);
{
 const h=makeHtml(),message=makeMessage([term(1),term(1,4,6,{result:2,discarded:true},{result:3,active:false})]);
 const original=structuredClone(message.rolls);
 renderWildDice(message,h.root);renderWildDice(message,h.root);
 assert.equal(h.content.children.length,1);assert.equal(h.badge.removed,true);
 const display=h.content.children[0];
 assert.equal(display.attrs.get("aria-label"),"Dice results");
 const [wild,standard]=display.children;
 const w=wild.children[1].children[0],normal=standard.children[1].children;
 assert.equal(w.textContent,"Ω");assert.match(w.attrs.get("aria-label"),/1, Omega complication/);
 assert.deepEqual(normal.map(n=>n.textContent),["1","4","6"]);
 assert.equal(w.styles.get("--pota-die-bg"),"#356baf");
 assert.equal(normal[0].styles.get("--pota-die-bg"),"#c69a42");
 assert.deepEqual(message.rolls,original);
}
{
 const h=makeHtml(),message={isContentVisible:false,getFlag(){throw Error("private flag access");},get rolls(){throw Error("private roll access");}};
 renderWildDice(message,h.root);assert.equal(h.content.children.length,0);assert.equal(h.badge.removed,undefined);
}
for(const bad of [
 makeMessage([term(1)],undefined,null),
 makeMessage([term(1)],true,{version:1,wild:"unknown",standard:"pota-gold"}),
 makeMessage([term(1)],true,{version:1,wild:"pota-blue",standard:"pota-blue"}),
 makeMessage([term(1,6)]),
 makeMessage([term(7)]),
 makeMessage([term(1),term(0)]),
 {...makeMessage([term(1)]),isRoll:false},
 {...makeMessage([term(1)]),isContentVisible:undefined},
 {...makeMessage([term(1)]),rolls:[]}
]){
 const h=makeHtml();renderWildDice(bad,h.root);assert.equal(h.content.children.length,0);assert.equal(h.badge.removed,undefined);
}
{
 const h=makeHtml();renderWildDice(makeMessage([term(6)]),h.root);
 const panel=h.content.children[0];assert.equal(panel.children.length,1);assert.equal(panel.children[0].children[1].children[0].textContent,"6");
}
{
 const h=makeHtml();renderWildDice(makeMessage([term(2),term(...Array(30).fill(6))]),h.root);
 const normal=h.content.children[0].children[1].children[1].children;
 assert.equal(normal.length,25);assert.equal(normal.at(-1).textContent,"+6 more in roll details");
}
console.log("Asset-free chat dice: contrasting palettes, numeric Omega, single rendering, recipient guard, invalid flag rejection and bounded result display verified");
