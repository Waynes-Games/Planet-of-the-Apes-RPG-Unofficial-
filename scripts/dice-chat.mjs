import {diceThemes} from "./dice.mjs";

export const DICE_DISPLAY_FLAG="wildDiceDisplay";
const SYSTEM="pota-d6mv";
const palette=new Map(diceThemes.map(([id,label,background,foreground])=>[id,{label,background,foreground}]));
const MAX_STANDARD_DISPLAY=24;

// Only palette IDs (not results, HTML or arbitrary styles) are stored in the
// message flag. The roll remains the single source of numerical truth.
export function displayPalette(wild,standard){
 if(!palette.has(wild)||!palette.has(standard)||wild===standard)return null;
 return {version:1,wild,standard};
}
function activeFaces(term){
 if(!Array.isArray(term?.results))return null;
 const faces=term.results.filter(result=>result?.active!==false&&!result?.discarded).map(result=>result?.result);
 return faces.every(face=>Number.isInteger(face)&&face>=1&&face<=6)?faces:null;
}
function readFaces(roll){
 if(!Array.isArray(roll?.dice)||!roll.dice.length)return null;
 const [wild,...normal]=roll.dice;
 const wildFaces=activeFaces(wild);
 if(wildFaces?.length!==1)return null;
 const standard=[];
 for(const term of normal){
  const faces=activeFaces(term);
  if(!faces)return null;
  standard.push(...faces);
 }
 return {wild:wildFaces[0],standard};
}

// Foundry's own recipient check must happen before inspecting the flag or
// numeric roll. Never reveal data on a hidden/blind/non-recipient placeholder.
export function renderWildDice(message,html){
 if(message?.isContentVisible!==true||!message.isRoll||!html?.ownerDocument)return;
 if(html.querySelector(".pota-dice-display"))return;
 const flag=message.getFlag?.(SYSTEM,DICE_DISPLAY_FLAG);
 if(flag?.version!==1||!displayPalette(flag.wild,flag.standard))return;
 if(!Array.isArray(message.rolls)||message.rolls.length!==1)return;
 const faces=readFaces(message.rolls[0]);
 const content=html.querySelector(".message-content");
 if(!faces||!content)return;
 const doc=html.ownerDocument;
 const panel=doc.createElement("div");panel.className="pota-dice-display";
 panel.setAttribute("role","group");
 panel.setAttribute("aria-label","Dice results");
 function group(label,theme,values,exactWild=false){
  const info=palette.get(theme);
  const wrap=doc.createElement("div");wrap.className="pota-dice-group";
  const title=doc.createElement("span");title.className="pota-dice-label";title.textContent=label;
  wrap.append(title);
  const row=doc.createElement("div");row.className="pota-dice-faces";
  values.forEach((value,index)=>{
   const die=doc.createElement("span");
   die.className=exactWild?"pota-die pota-die-wild":"pota-die";
   die.style.setProperty("--pota-die-bg",info.background);
   die.style.setProperty("--pota-die-fg",info.foreground);
   const omega=exactWild&&value===1;
   die.textContent=omega?"Ω":String(value);
   const accessible=exactWild?(omega?"Wild Die: 1, Omega complication":`Wild Die: ${value}`):`Standard die ${index+1}: ${value}`;
   die.setAttribute("aria-label",accessible);die.setAttribute("role","img");die.title=accessible;
   row.append(die);
  });
  wrap.append(row);panel.append(wrap);
  return row;
 }
 group("Wild Die",flag.wild,[faces.wild],true);
 if(faces.standard.length){
  const row=group("Standard dice",flag.standard,faces.standard.slice(0,MAX_STANDARD_DISPLAY));
  if(faces.standard.length>MAX_STANDARD_DISPLAY){
   const more=doc.createElement("span");more.className="pota-dice-more";
   more.textContent=`+${faces.standard.length-MAX_STANDARD_DISPLAY} more in roll details`;
   row.append(more);
  }
 }
 content.prepend(panel);
 // The older flavor badge duplicates the new Wild Die face. Remove it only
 // from this successfully rendered message, leaving the stored flavor intact.
 html.querySelector(".flavor-text .pota-wild")?.remove();
}
