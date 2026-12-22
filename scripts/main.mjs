import {registerTokenEnhancements} from "./token-enhancements.mjs";
import {ActorWindowRestoreMixin} from "./actor-window.mjs";
import {createRequest,damagePool,defenseDN,matchesTarget,selectedTarget,MAX_AUTOMATED_PIPS} from "./targeted-combat.mjs";
import {postTargetedRequest,renderTargetedRequest,reviewCombatQueue} from "./targeted-combat-ui.mjs";
import {sheetTabs,actorTheme,inventoryGroups,itemTypeLabel,activateActorSheetTab,activateSheetTab} from "./sheet-ui.mjs";
import {purchase,multipliers,purchasedUnits} from "./economy.mjs";
import {portraitOptions,portraitGalleryContent,loadPortraitThumbnails,portraitGalleryChoice} from "./portraits.mjs";
import {buildCharacter,skillKeys} from "./creation.mjs";
import {installWorldPacks} from "./compendiums.mjs";
import {characterRecords} from "./archetypes.mjs";
import {equipmentCatalog} from "./equipment-catalog.mjs";
import {items as starterItems,characters as starterCharacters,missingRecords} from "./library.mjs";
import {wildFormula,wildStatus,wildLabel,explosionEligible,diceThemes,selectedDice} from "./dice.mjs";
import {diceSoNice,postRoll} from "./dsn.mjs";
import {renderWildDice} from "./dice-chat.mjs";
import {budgets,profiles,generateNPC,quickDefeat} from "./npc.mjs";
import {vehicleDefenses,resistance,maneuverPool,pursuitPool,repairDN,hitLocations,componentPenalty,repairDifficulty} from "./vehicles.mjs";
import {scalePools} from "./combat.mjs";
import {PSI,psiDN,requiredSkills,canActivate,combined,recovery,speechLevels,speechUpgrade,psiUpgrade,targetMind,backlash,resistancePool} from "./psi.mjs";
import {skillCost,attributeCost,canImprove,spend,abilityCost,planAbilityPurchase} from "./advancement.mjs";
import {armorModifier,weaponDamage,consumeAmmo,reload} from "./armory.mjs";
import {actionPenalty,physicalDamage,escalate,mentalDamage,vehicleDamage} from "./combat.mjs";
import {ATTR,SKILLS} from "./config.mjs";
import {fmt,outcome,pool,armorPenalty,defenses} from "./rules.mjs";
const ID="pota-d6mv";
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f=foundry.data.fields;
const num=(initial=0)=>new f.NumberField({initial,min:0,integer:true,nullable:false});
const str=(initial="")=>new f.StringField({initial});
const key=s=>s.toLowerCase().replace(/[^a-z]/g,"");
class Person extends foundry.abstract.TypeDataModel {
 static defineSchema(){return {
 attributes:new f.SchemaField(Object.fromEntries(Object.keys(ATTR).map(k=>[k,num(9)]))),
 skills:new f.SchemaField(Object.fromEntries(Object.values(SKILLS).flat().map(s=>[key(s),num()]))),
 psi:new f.SchemaField({div:num(),man:num(),tra:num()}),
 hp:num(6),xp:num(),culture:str(),speechLevel:num(),originalAttributes:new f.SchemaField(Object.fromEntries(Object.keys(ATTR).map(k=>[k,num(0)]))),history:new f.ArrayField(new f.StringField()),species:str(),archetype:str(),motive:str(),quirk:str(),notes:str(),category:str("foe"),defeated:new f.BooleanField({initial:false}),
 injury:str("healthy"),trauma:str("none"),currency:new f.NumberField({initial:0,min:0,integer:false,step:.01,nullable:false})
 };}
}
class Vehicle extends foundry.abstract.TypeDataModel {
 static defineSchema(){return {frame:num(12),armor:num(),maneuver:num(6),speed:num(6),scale:str("vehicle"),damageLevel:str("none"),driveDamage:num(),controlDamage:num(),armorDamage:num(),frameDamage:num(),weaponDisabled:new f.BooleanField({initial:false}),crewNotes:str(),cargo:str(),supply:str(),crew:num(),passengers:num(),notes:str()};}
}
class Gear extends foundry.abstract.TypeDataModel {
 static defineSchema(){return {quantity:num(1),equipped:new f.BooleanField({initial:false}),rating:num(),damage:num(),attackSkill:str("Melee"),damageMode:str("fixed"),price:new f.NumberField({initial:0,min:0,integer:false,step:.01,nullable:false}),availabilityDN:num(),unitsPerPurchase:num(1),purchasable:new f.BooleanField({initial:false}),capacity:num(),loaded:num(),reserve:num(),trackAmmo:new f.BooleanField({initial:false}),reloadActions:num(1),rangeNotes:str(),properties:str(),psiRequired:str("div"),psiBaseDN:num(10),psiInherent:new f.BooleanField({initial:true}),psiMaintainable:new f.BooleanField({initial:false}),psiActive:new f.BooleanField({initial:false}),notes:str()};}
}
const {HandlebarsApplicationMixin}=foundry.applications.api;
const {ActorSheetV2,ItemSheetV2}=foundry.applications.sheets;
function playerDice(){return selectedDice(game.settings.get(ID,"wildDiceColor"),game.settings.get(ID,"standardDiceColor"));}
function decorateWild(roll){return diceSoNice.decorate(roll,playerDice());}
function playerWildFormula(p){const c=playerDice();return wildFormula(p,c.wild,c.standard);}
function equippedArmor(actor){return actor.items.filter(i=>i.type==="armor"&&i.system.equipped).reduce((n,i)=>n+i.system.rating,0);}
const targetedInFlight=new Set();
function currentRollMode(){return {messageMode:game.settings.get("core","messageMode")};}
// These workflows reveal their outcome through inventory, item, or component
// changes and/or result-specific dialogs. Refuse before any roll in blind
// mode (even for a GM); the Lawgiver can make a separate secret check and
// choose when to apply the observable consequence.
function allowAutomatedOutcome(mode,action){
 if(mode.messageMode!=="blind")return true;
 ui.notifications.warn(action+" changes observable game state. For a blind check, ask the Lawgiver to adjudicate it manually, or choose a non-blind roll mode before using automation.");
 return false;
}
async function rollActor(actor,base,label,onRoll=null,{targeted=null}={}){
 const defaultDN=targeted?Math.max(1,targeted.readied??15):15;
 const mode=targeted?{messageMode:"gm"}:currentRollMode();
 const blindPlayer=mode.messageMode==="blind"&&game.user.isGM!==true;
 // This notice is identical for every blind player check, before the dice
 // are evaluated. Neither the prompt nor a bonus HP write may reveal a six.
 const blindNotice=blindPlayer?'<p>Blind roll: only the Lawgiver sees the result and adjudicates Wild Die effects. No automatic explosion choice or Hero Point award will be made.</p>':"";
 const targetControls=targeted?'<p>Target: <strong>'+escapeHTML(targeted.name)+'</strong>. This targeted attack uses a GM whisper, visible to you and the Lawgiver, regardless of the selected ordinary roll mode. The review is Lawgiver-only.</p><label>Target stance <select name="stance"><option value="readied">Readied</option><option value="surprised">Surprised</option></select></label><p>'+ (targeted.readied==null?"Enter the difficulty assigned by the Lawgiver.":"The baseline defense is suggested; adjust the DN for range and other circumstances.")+'</p>':"";
 const answer=await foundry.applications.api.DialogV2.prompt({
 window:{title:label},
 content:`${targetControls}${blindNotice}<label>Difficulty ${targeted?"(minimum 1)":"(0 = unopposed)"} <input name="dn" type="number" min="${targeted?1:0}" value="${defaultDN}"></label><label>Dice modifier <input name="mod" type="number" value="0"></label><label>Basic actions this round <input name="actions" type="number" min="1" value="1"></label><label><input name="hero" type="checkbox" ${actor.type==="vehicle"?"disabled":""}> Spend 1 Hero Point</label>`,
 ...(targeted?{render:(event,dialog)=>{
 const root=dialog.element,stance=root.querySelector('[name="stance"]'),dn=root.querySelector('[name="dn"]');
 stance?.addEventListener("change",()=>{if(targeted[stance.value]!=null&&dn)dn.value=String(Math.max(1,targeted[stance.value]));});
 }}:{}),
 ok:{label:"Roll",callback:(event,button)=>({dn:Number(button.form.elements.dn.value),mod:Number(button.form.elements.mod.value),hero:button.form.elements.hero.checked,actions:Number(button.form.elements.actions.value),stance:button.form.elements.stance?.value})},
 rejectClose:false
 });
 if(!answer)return;
 if(![answer.dn,answer.mod,answer.actions,base].every(Number.isInteger)||answer.actions<1||answer.dn<(targeted?1:0))return ui.notifications.warn("Invalid roll values.");
 if(targeted&&(![answer.dn,answer.mod,answer.actions,base].every(Number.isSafeInteger)||!["readied","surprised"].includes(answer.stance)))return ui.notifications.warn("Invalid targeted attack values.");
 if(answer.hero && !(actor.system.hp>0))return ui.notifications.warn("Insufficient Hero Points.");
 const p=pool(base,answer.mod+actionPenalty(answer.actions)/3,answer.hero);
 if(targeted&&(!Number.isSafeInteger(p)||p>MAX_AUTOMATED_PIPS))return ui.notifications.warn("Targeted attack pool exceeds the automated limit; use manual attack.");
 const roll=decorateWild(await new Roll(playerWildFormula(p)).evaluate());
 const wild=roll.dice[0].results[0].result;
 if(onRoll)await onRoll();
 if(answer.hero)await actor.update({"system.hp":actor.system.hp-1});
 const esc=s=>escapeHTML(String(s));
 await postRoll(roll,{speaker:ChatMessage.getSpeaker({actor}),flavor:`<div class="pota-chat"><b>${esc(label)} — ${fmt(p)}</b><div class="pota-wild">${wild===1?"Ω":wild}</div>${wild===1?"Complication":wild===6?"Advantage":"Wild Die"} · ${outcome(roll.total,answer.dn||null)}${blindPlayer?"; DN "+answer.dn+" · Lawgiver adjudicates Wild Die effects manually.":""}</div>`},mode);
 let finalTotal=roll.total;
 if(!blindPlayer&&actor.type!=="vehicle"&&explosionEligible(wild,roll.total,answer.dn)){
 const yes=await foundry.applications.api.DialogV2.confirm({window:{title:"Wild Die Advantage"},content:"Explode the Wild Die and gain 1 Hero Point? Additional sixes continue the chain."});
 if(yes){
 let total=roll.total,last=6;
 while(last===6){
 const extra=decorateWild(await new Roll("1d6["+playerDice().wild+"]").evaluate());
 last=extra.total;total+=last;
 await postRoll(extra,{speaker:ChatMessage.getSpeaker({actor}),flavor:"Wild Die explosion · running total "+total},mode);
 }
 if(actor.type!=="vehicle")await actor.update({"system.hp":actor.system.hp+1});
 finalTotal=total;
 const data={speaker:ChatMessage.getSpeaker({actor}),content:`Final exploded total: ${total} · ${outcome(total,answer.dn)}`};
 await ChatMessage.create(ChatMessage.applyMode(data,mode.messageMode));
 }
 }
 return {total:finalTotal,dn:answer.dn,stance:answer.stance,pool:p,wild};
}
class PotaActorSheet extends ActorWindowRestoreMixin(HandlebarsApplicationMixin(ActorSheetV2)){
 static DEFAULT_OPTIONS={classes:["pota","sheet","actor","pota-actor-window"],window:{resizable:true},position:{width:840,height:740},form:{submitOnChange:true,closeOnSubmit:false},actions:{switchTab:PotaActorSheet.switchTab,marketplace:PotaActorSheet.marketplace,psiResistance:PotaActorSheet.psiResistance,advancePsi:PotaActorSheet.advancePsi,advanceSpeech:PotaActorSheet.advanceSpeech,maintainPsi:PotaActorSheet.maintainPsi,purchaseAbility:PotaActorSheet.purchaseAbility,addMemento:PotaActorSheet.addMemento,portraitGallery:PotaActorSheet.portraitGallery,createCharacter:PotaActorSheet.createCharacter,installCompendiums:PotaActorSheet.installCompendiums,importArchetypes:PotaActorSheet.importArchetypes,choosePortrait:PotaActorSheet.choosePortrait,chooseToken:PotaActorSheet.chooseToken,copyPortrait:PotaActorSheet.copyPortrait,configureToken:PotaActorSheet.configureToken,browseEquipment:PotaActorSheet.browseEquipment,roll:PotaActorSheet.roll,addItem:PotaActorSheet.addItem,editItem:PotaActorSheet.editItem,deleteItem:PotaActorSheet.deleteItem,resolveDamage:PotaActorSheet.resolveDamage,resolveMental:PotaActorSheet.resolveMental,attack:PotaActorSheet.attack,targetAttack:PotaActorSheet.targetAttack,reviewTargetedAttacks:PotaActorSheet.reviewTargetedAttacks,weaponDamage:PotaActorSheet.weaponDamage,reload:PotaActorSheet.reload,resist:PotaActorSheet.resist,advance:PotaActorSheet.advance,baseline:PotaActorSheet.baseline,reward:PotaActorSheet.reward,fleshWound:PotaActorSheet.fleshWound,activatePsi:PotaActorSheet.activatePsi,endPsi:PotaActorSheet.endPsi,learnPsi:PotaActorSheet.learnPsi,recoverMental:PotaActorSheet.recoverMental,vehicleRoll:PotaActorSheet.vehicleRoll,vehicleHit:PotaActorSheet.vehicleHit,vehicleRepair:PotaActorSheet.vehicleRepair,vehicleScale:PotaActorSheet.vehicleScale,generateEncounter:PotaActorSheet.generateEncounter,quickDefeat:PotaActorSheet.quickDefeat,addNatural:PotaActorSheet.addNatural,importLibrary:PotaActorSheet.importLibrary}};
 static PARTS={form:{template:"systems/pota-d6mv/templates/actor.hbs"}};
 async _prepareContext(options){
 const c=await super._prepareContext(options),a=this.document,s=a.system;
 const vehicle=a.type==="vehicle";
 const armor=a.items.filter(i=>i.type==="armor"&&i.system.equipped).reduce((n,i)=>n+i.system.rating,0);
 const items=a.items.map(i=>({id:i.id,name:i.name,img:i.img,type:i.type,quantity:i.system.quantity,equipped:i.system.equipped,psiPower:!vehicle&&i.type==="psiPower",psiActive:i.system.psiActive,weapon:!vehicle&&i.type==="weapon",trackAmmo:i.system.trackAmmo,loaded:i.system.loaded,capacity:i.system.capacity,reserve:i.system.reserve}));
 return {...c,...sheetTabs({vehicle,gm:game.user.isGM,selected:this._potaTab}),gm:game.user.isGM,theme:actorTheme({type:a.type,species:s.species,archetype:s.archetype,culture:s.culture,name:a.name}),actor:a,system:s,vehicle,vehicleDefense:vehicle?vehicleDefenses(Math.max(0,s.frame-s.frameDamage),Math.max(0,s.maneuver-s.controlDamage),s.scale):{},items,inventoryGroups:inventoryGroups(items),armor:fmt(armor),armorOver:!vehicle&&armor>s.attributes.str,armorPenalty:armorPenalty(armor),defenses:vehicle?{}:defenses(s.attributes),groups:vehicle?[]:Object.entries(ATTR).map(([k,label])=>({k,label,value:s.attributes[k],rollPool:s.attributes[k]+armorModifier(k,"",armor),code:fmt(s.attributes[k]),skills:SKILLS[k].map(n=>({name:n,key:key(n),value:s.skills[key(n)],sum:s.attributes[k]+s.skills[key(n)]+armorModifier(k,key(n),armor),code:fmt(s.attributes[k]+s.skills[key(n)])}))}))};
 }
 static switchTab(event,target){
 const root=target.closest(".pota-sheet");
 if(root&&activateActorSheetTab(root,target.dataset.sheetTab))this._potaTab=target.dataset.sheetTab;
 }
 static async createCharacter(){
 if(!Actor.canUserCreate(game.user))return ui.notifications.warn("Actor creation permission required.");
 const templates=characterRecords().filter(r=>r.name.endsWith(" — Template"));
 const options=templates.map(r=>'<option value="'+escapeHTML(r.name)+'">'+escapeHTML(r.name)+'</option>').join("");
 const first=await foundry.applications.api.DialogV2.prompt({window:{title:"Character creation — 1 of 2"},content:'<label>Name <input name="name" required></label><label>Archetype <select name="template">'+options+'<option value="">Custom (Lawgiver approval)</option></select></label><label>Motive <input name="motive" required></label><label>Quirk (optional) <input name="quirk"></label><label>Background <textarea name="background"></textarea></label>',ok:{callback:(e,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false});
 if(!first)return;
 const attrs=first.template?"":Object.entries(ATTR).map(([k,v])=>'<label>'+v+' (pips) <input type="number" name="attr_'+k+'" min="3" max="15" value="9"></label>').join("")+'<label>Species <input name="species" value="Human"></label>';
 const skills=Object.entries(SKILLS).map(([k,names])=>'<fieldset><legend>'+ATTR[k]+'</legend>'+names.map(n=>'<label>'+n+' <input type="number" name="skill_'+key(n)+'" min="0" max="2" value="0"></label>').join("")+'</fieldset>').join("");
 const second=await foundry.applications.api.DialogV2.prompt({window:{title:"Character creation — 2 of 2"},position:{width:650},content:'<p>Allocate 7 whole skill dice, maximum 2 per skill. Custom attributes total 54 pips.</p>'+attrs+skills,ok:{callback:(e,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false});
 if(!second)return;
 try{
 const currency=first.template?0:(await new Roll("1d6").evaluate()).total*100;
 const record=buildCharacter({...first,species:second.species,attributes:Object.fromEntries(Object.keys(ATTR).map(k=>[k,Number(second["attr_"+k])])),skills:Object.fromEntries(skillKeys.map(k=>[k,Number(second["skill_"+k])*3])),currency});
 const artwork=await PotaActorSheet.selectGallery(record.system.species,first.template?.replace(/ — Template$/,"")||"");
 if(artwork){record.img=artwork.src;if(artwork.token)record.prototypeToken={texture:{src:artwork.src}};}
 const actor=await Actor.create(record);actor?.sheet.render({force:true});
 }catch(e){ui.notifications.error(e.message);}
 }
 static async selectGallery(species="",archetype=""){
 const preferred=portraitOptions(species,archetype);
 const options=preferred.length?preferred:portraitOptions(species);
 if(!options.length){ui.notifications.info("No bundled portraits available for this selection. Custom artwork remains available.");return null;}
 // The package build verifies every catalog entry. Open first, then let the browser load
 // visible thumbnails; no HEAD requests or image downloads can delay the dialog itself.
 const result=await foundry.applications.api.DialogV2.wait({
 window:{title:"Character portrait gallery"},position:{width:700},content:portraitGalleryContent(options),
 buttons:[
 {action:"choose",label:"Choose portrait",default:true,disabled:true,callback:(e,b)=>portraitGalleryChoice(options,new FormData(b.form))},
 {action:"cancel",label:"Cancel",callback:()=>null}
 ],
 render:(event,dialog)=>loadPortraitThumbnails(dialog.element),
 rejectClose:false
 });
 return result&&options.some(p=>p.src===result.src)?result:null;
 }
 static async portraitGallery(){
 const actor=this.document;if(!actor.isOwner||actor.type==="vehicle")return;
 const result=await PotaActorSheet.selectGallery(actor.system.species);
 if(result)await actor.update({img:result.src,...(result.token?{"prototypeToken.texture.src":result.src}:{})});
 }
 static async choosePortrait(){return PotaActorSheet.pickArtwork(this.document,false);}
 static async chooseToken(){return PotaActorSheet.pickArtwork(this.document,true);}
 static async pickArtwork(actor,token){
 if(!actor.isOwner)return;
 const Picker=foundry.applications.apps.FilePicker.implementation;
 const current=token?actor.prototypeToken.texture.src:actor.img;
 const picker=new Picker({type:"image",current,callback:async path=>{
 if(path)await actor.update(token?{"prototypeToken.texture.src":path}:{img:path});
 }});
 return picker.browse();
 }
 static async copyPortrait(){
 const actor=this.document;if(!actor.isOwner)return;
 await actor.update({"prototypeToken.texture.src":actor.img});
 }
 static async configureToken(){
 const actor=this.document;if(!actor.isOwner)return;
 const sheet=actor.prototypeToken.sheet;
 if(sheet)return sheet.render({force:true});
 ui.notifications.warn("Use the Actor directory's prototype token configuration.");
 }
 static marketLocks=new Set();
 static async marketplace(){
 const id=this.document.uuid;if(PotaActorSheet.marketLocks.has(id))return;
 PotaActorSheet.marketLocks.add(id);try{await PotaActorSheet.runMarketplace.call(this);}finally{PotaActorSheet.marketLocks.delete(id);}
 }
 static async runMarketplace(){
 const a=this.document;if(!a.isOwner||a.type==="vehicle")return;
 const mode=currentRollMode();if(!allowAutomatedOutcome(mode,"Marketplace acquisition"))return;
 const entries=equipmentCatalog.filter(i=>i.system.purchasable&&i.system.availabilityDN>0);
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Marketplace"},modal:true,content:'<label>Goods<select name="entry">'+entries.map((i,n)=>'<option value="'+n+'">'+escapeHTML(i.name)+' — '+i.system.price+' Ģ (DN'+i.system.availabilityDN+')</option>').join("")+'</select></label><label>Quantity<input name="qty" type="number" min="1" max="999" value="1"></label><label>Market<select name="market"><option value="0">Listed price</option>'+Object.entries(multipliers).map(([dn,x])=>'<option value="'+dn+'">DN'+dn+' ×'+x+'</option>').join("")+'</select></label><label>Illegal acquisition<input type="checkbox" name="illegal"></label>',ok:{callback:(e,b)=>({index:Number(b.form.elements.entry.value),qty:Number(b.form.elements.qty.value),market:Number(b.form.elements.market.value),illegal:b.form.elements.illegal.checked})},rejectClose:false});
 if(!v)return;const item=entries[v.index];if(!item)return;
 try{const dn=v.market||item.system.availabilityDN,mult=v.market?multipliers[v.market]:1;
 const plan=purchase(a.system.currency,item.system.price,v.qty,mult);
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm acquisition"},content:"Confirm market conditions with your Lawgiver before proceeding. Attempt to buy "+escapeHTML(item.name)+" for "+plan.cost+" gridgens?"}))return;
 const s=a.system,base=v.illegal?s.attributes.per+s.skills.streetwise:s.attributes.wil+s.skills.bargain;
 const roll=decorateWild(await new Roll(playerWildFormula(Math.max(3,base))).evaluate());await postRoll(roll,{speaker:ChatMessage.getSpeaker({actor:a}),flavor:"Availability DN"+dn},mode);
 if(roll.total<=dn){ui.notifications.warn("Availability not confirmed; Lawgiver adjudicates ties or Wild Die effects.");return;}
 const next=purchase(a.system.currency,item.system.price,v.qty,mult);
 const record=foundry.utils.deepClone(item);record.system.quantity=purchasedUnits(v.qty,item.system.unitsPerPurchase??1);
 const [created]=await a.createEmbeddedDocuments("Item",[record]);
 try{await a.update({"system.currency":next.balance});}catch(e){if(created)await a.deleteEmbeddedDocuments("Item",[created.id]);throw e;}
 ui.notifications.info("Purchased "+item.name+" for "+next.cost+" gridgens.");
 }catch(e){ui.notifications.warn(e.message);}
 }
 static async browseEquipment(){
 const actor=this.document;
 if(!actor.isOwner)return;
 const options=equipmentCatalog.map((item,i)=>'<option value="'+i+'">'+escapeHTML(item.name)+' ('+item.type+')</option>').join("");
 const selection=await foundry.applications.api.DialogV2.prompt({
 window:{title:"Equipment Catalog"},
 content:'<label>Search <input type="search" name="search" placeholder="Filter equipment"></label><label>Equipment <select name="entry" size="9">'+options+'</select></label><label>Quantity <input type="number" name="quantity" min="1" max="999" value="1"></label>',
 render:(event,dialog)=>{const root=dialog.element;const search=root.querySelector('[name="search"]'),select=root.querySelector('[name="entry"]');search?.addEventListener("input",()=>{for(const option of select.options)option.hidden=!option.textContent.toLowerCase().includes(search.value.toLowerCase());select.selectedIndex=Array.from(select.options).findIndex(o=>!o.hidden);});},
 ok:{label:"Add to inventory",callback:(event,button)=>({index:Number(button.form.elements.entry.value),quantity:Number(button.form.elements.quantity.value),selected:button.form.elements.entry.selectedIndex>=0})},rejectClose:false});
 if(!selection?.selected||!Number.isInteger(selection.quantity)||selection.quantity<1||selection.quantity>999||!equipmentCatalog[selection.index])return;
 const item=foundry.utils.deepClone(equipmentCatalog[selection.index]);item.system.quantity=selection.quantity;
 await actor.createEmbeddedDocuments("Item",[item]);
 }
 static async roll(event,target){await rollActor(this.document,Number(target.dataset.pool),target.dataset.label);}
 static async attack(event,target){
 const a=this.document,i=a.items.get(target.dataset.id);
 if(!i||i.type!=="weapon"||a.type==="vehicle")return;
 const k=Object.keys(SKILLS).find(k=>SKILLS[k].some(n=>key(n)===key(i.system.attackSkill)));
 if(!k)return ui.notifications.warn("Unknown attack skill.");
 if(i.system.trackAmmo&&i.system.loaded<1)return ui.notifications.warn("Reload required.");
 await rollActor(a,a.system.attributes[k]+a.system.skills[key(i.system.attackSkill)]+armorModifier(k,key(i.system.attackSkill),equippedArmor(a)),i.name+" attack",async()=>{if(i.system.trackAmmo)await i.update({"system.loaded":consumeAmmo(i.system.loaded,1,true)});});
 }
 static async targetAttack(event,target){
 const a=this.document,i=a.items.get(target.dataset.id);
 if(!a.isOwner||!i||i.type!=="weapon"||a.type==="vehicle")return ui.notifications.warn("You must own the attacking character and weapon.");
 if(targetedInFlight.has(a.uuid))return;
 targetedInFlight.add(a.uuid);
 try{
 const k=Object.keys(SKILLS).find(k=>SKILLS[k].some(n=>key(n)===key(i.system.attackSkill)));
 if(!k)throw Error("Unknown attack skill.");
 if(i.system.trackAmmo&&i.system.loaded<1)throw Error("Reload required.");
 const selected=selectedTarget(game.user.targets,a),pips=damagePool(a,i);
 const source={actorUuid:a.uuid,weaponUuid:i.uuid,name:a.name,weaponName:i.name};
 const visibleDefense=game.user.isGM||selected.actor.testUserPermission(game.user,"OBSERVER");
 const targeted={name:selected.ref.name,readied:visibleDefense?defenseDN(selected.actor,"readied"):null,surprised:visibleDefense?defenseDN(selected.actor,"surprised"):null};
 const result=await rollActor(a,a.system.attributes[k]+a.system.skills[key(i.system.attackSkill)]+armorModifier(k,key(i.system.attackSkill),equippedArmor(a)),i.name+" · targeted attack",async()=>{
 const token=await foundry.utils.fromUuid(selected.ref.uuid);
 if(!matchesTarget(token,selected.ref)||token.actor.system.defeated||token.actor.system.injury==="dead")throw Error("The target changed before the attack. Select it again.");
 if(!a.isOwner||a.items.get(i.id)?.uuid!==source.weaponUuid||damagePool(a,i)!==pips)throw Error("The attacker or weapon changed. Open a new attack.");
 if(i.system.trackAmmo)await i.update({"system.loaded":consumeAmmo(i.system.loaded,1,true)});
 },{targeted});
 if(!result)return;
 const request=createRequest({source,target:selected.ref,roll:result,pips});
 await postTargetedRequest(a,request);
 }catch(error){console.error("POTA targeted attack",error);ui.notifications.warn(error.message??String(error));}
 finally{targetedInFlight.delete(a.uuid);}
 }
 static async reviewTargetedAttacks(){await reviewCombatQueue();}
 static async weaponDamage(event,target){
 const a=this.document,i=a.items.get(target.dataset.id);
 if(!i||a.type==="vehicle")return;
 const p=weaponDamage(a.system.attributes.str,i.system.damage,i.system.damageMode);
 await PotaActorSheet.plainRoll(a,p,i.name+" damage");
 }
 static async plainRoll(a,p,label){
 const mode=currentRollMode();
 const dice=Math.floor(p/3),r=await new Roll(dice?`${dice}d6 + ${p%3}`:String(p%3)).evaluate();
 await postRoll(r,{speaker:ChatMessage.getSpeaker({actor:a}),flavor:escapeHTML(label)+" — "+fmt(p)},mode);
 }
 static async resist(){
 const a=this.document;if(a.type==="vehicle")return;
 await PotaActorSheet.plainRoll(a,a.system.attributes.str+equippedArmor(a),"Physical resistance");
 }
 static async reload(event,target){
 const i=this.document.items.get(target.dataset.id);
 if(!i||!i.system.trackAmmo)return;
 const r=reload(i.system.loaded,i.system.capacity,i.system.reserve);
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Reload weapon"},content:`Reload to ${r.loaded} rounds? Manual action cost: ${i.system.reloadActions} Basic Actions.`}))await i.update({"system.loaded":r.loaded,"system.reserve":r.reserve});
 }
 static async installCompendiums(){
 if(!game.user.isGM)return;
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Install PotA compendiums"},content:"Create five native world compendiums and add missing records? Existing matching records will not be overwritten."}))return;
 try{
 const results=await installWorldPacks();
 ui.notifications.info("PotA compendiums ready: "+results.reduce((n,r)=>n+r.added,0)+" records added. Open Compendium Packs.");
 }catch(error){console.error("PotA compendium installation",error);ui.notifications.error("Compendium installation incomplete. Check console; rerun to add missing records.");}
 }
 static async importArchetypes(){
 if(!game.user.isGM)return;
 const records=characterRecords().filter(r=>!game.actors.some(a=>a.name===r.name&&a.type===r.type));
 if(!records.length)return ui.notifications.info("Character library already imported.");
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Import Core Rulebook archetypes"},content:"Create "+records.length+" missing character templates and pregenerated actors? Existing actors will not be changed."}))return;
 await Actor.createDocuments(records);
 ui.notifications.info("Character library imported into Actors.");
 }
 static async importLibrary(){
 if(!game.user.isGM)return;
 const items=missingRecords(starterItems,Array.from(game.items)),actors=missingRecords(starterCharacters,Array.from(game.actors));
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Import original starter library"},content:`Create ${items.length} world Items and ${actors.length} world Actors? Existing matching names and types are skipped.`}))return;
 if(items.length)await Item.createDocuments(items);
 if(actors.length)await Actor.createDocuments(actors);
 ui.notifications.info("Starter library import finished.");
 }
 static async generateEncounter(){
 if(!game.user.isGM)return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Generate NPC encounter"},content:`<label>Category<select name="category">${Object.keys(budgets).map(k=>`<option>${k}</option>`).join("")}</select></label><label>Species<select name="species">${["Gorilla","Chimpanzee","Orangutan","Human","Mutant","Beast"].map(k=>`<option>${k}</option>`).join("")}</select></label><label>Role<select name="role">${Object.keys(profiles).map(k=>`<option>${k}</option>`).join("")}</select></label><label>Number of actors (1–20)<input name="count" type="number" min="1" max="20" value="1"></label>`,ok:{callback:(e,b)=>{const f=b.form.elements;return {category:f.category.value,species:f.species.value,role:f.role.value,count:Number(f.count.value)};}},rejectClose:false});
 if(!v||!Number.isInteger(v.count)||v.count<1||v.count>20)return;
 const records=Array.from({length:v.count},(_,i)=>{const n=generateNPC(v);n.name+=" "+(i+1);return n;});
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Create encounter actors"},content:`Create ${v.count} independent Actor records in the world directory?`}))await Actor.createDocuments(records);
 }
 static async quickDefeat(){
 const a=this.document;if(!game.user.isGM||!quickDefeat(a.system.category,true))return ui.notifications.warn("Quick defeat is for Cannon Fodder only.");
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm successful hit"},content:"Mark this Cannon Fodder defeated? Lawgiver determines the narrative outcome."}))await a.update({"system.defeated":true});
 }
 static async addNatural(){
 const a=this.document;if(a.type==="vehicle")return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Natural attack"},content:'<select name="kind"><option value="claws">Claws / horns</option><option value="teeth">Teeth</option><option value="blunt">Hooves / squeeze / blunt</option></select>',ok:{callback:(e,b)=>b.form.elements.kind.value},rejectClose:false});
 if(!v)return;
 await a.createEmbeddedDocuments("Item",[{name:v,type:"weapon",system:{damageMode:"strength",damage:v==="teeth"?3:v==="claws"?2:1,attackSkill:"Brawl",equipped:true}}]);
 }
 static async vehicleRoll(event,target){
 const a=this.document;if(a.type!=="vehicle")return;
 const s=a.system,mode=target.dataset.mode;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Vehicle "+mode},content:'<label>Driver combined skill (pips)<input name="driver" type="number" min="0" value="9"></label><label>Driver skill bonus only (pips; evasive resistance)<input name="skill" type="number" min="0" value="0"></label><label>Crew bonus dice<input name="assist" type="number" min="0" value="0"></label><label><input type="checkbox" name="auto">Automated driver</label><label><input type="checkbox" name="evasive">Evasive resistance</label>',ok:{callback:(e,b)=>{const f=b.form.elements;return {driver:Number(f.driver.value),skill:Number(f.skill.value),assist:Number(f.assist.value),auto:f.auto.checked,evasive:f.evasive.checked};}},rejectClose:false});
 if(!v||![v.driver,v.skill,v.assist].every(n=>Number.isInteger(n)&&n>=0))return;
 const frame=Math.max(0,s.frame-s.frameDamage),armor=Math.max(0,s.armor-s.armorDamage),mvr=Math.max(0,s.maneuver-s.controlDamage),spd=Math.max(0,s.speed-s.driveDamage);
 const p=mode==="resistance"?resistance(frame,armor,v.skill,v.evasive):mode==="pursuit"?pursuitPool(v.auto?0:v.driver,spd,v.assist):maneuverPool(v.driver,mvr,v.auto,v.assist);
 if(mode==="resistance")await PotaActorSheet.plainRoll(a,p,"Vehicle resistance");
 else await rollActor(a,p,"Vehicle "+mode);
 }
 static async vehicleScale(){
 const a=this.document;if(a.type!=="vehicle")return;
 const s=a.system;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Scale-adjusted resistance"},content:'<label>Attacker scale<select name="scale"><option>character</option><option>vehicle</option><option>grand</option></select></label><label>Weapon damage (pips)<input name="damage" type="number" min="0" value="9"></label>',ok:{callback:(e,b)=>({scale:b.form.elements.scale.value,damage:Number(b.form.elements.damage.value)})},rejectClose:false});
 if(!v||!Number.isInteger(v.damage)||v.damage<0)return;
 const p=scalePools(v.scale,s.scale,v.damage,Math.max(0,s.frame-s.frameDamage),Math.max(0,s.armor-s.armorDamage));
 await PotaActorSheet.plainRoll(a,p.resistance,"Scale-adjusted resistance; attacker damage pool "+fmt(p.damage));
 }
 static async vehicleHit(){
 const a=this.document;if(a.type!=="vehicle")return;
 const mode=currentRollMode();if(!allowAutomatedOutcome(mode,"Vehicle hit location"))return;
 const s=a.system,penalty=componentPenalty(s.damageLevel);
 if(!penalty)return ui.notifications.warn("Select a light, heavy or severe damage result first.");
 const r=await new Roll("1d6").evaluate(),loc=hitLocations[r.total-1];
 await postRoll(r,{speaker:ChatMessage.getSpeaker({actor:a}),flavor:"Vehicle hit location: "+loc},mode);
 const update={};
 if(loc==="drive")update["system.driveDamage"]=s.driveDamage+penalty;
 if(loc==="controls")update["system.controlDamage"]=s.controlDamage+penalty;
 if(loc==="weapon")update["system.weaponDisabled"]=true;
 if(loc==="armorFrame"){
 const absorbed=Math.min(Math.max(0,s.armor-s.armorDamage),penalty);
 update["system.armorDamage"]=s.armorDamage+absorbed;
 update["system.frameDamage"]=s.frameDamage+penalty-absorbed;
 }
 if(!Object.keys(update).length)return ui.notifications.info("Lawgiver resolves "+loc+" effects manually.");
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Apply component damage?"},content:"Apply "+loc+" damage? Apply only once per incoming hit."}))await a.update(update);
 }
 static async vehicleRepair(){
 const a=this.document;if(a.type!=="vehicle")return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Confirm component repair"},content:'<label>Component<select name="part"><option value="driveDamage">Drive</option><option value="controlDamage">Controls</option><option value="armorDamage">Armor</option><option value="frameDamage">Frame</option><option value="weaponDisabled">Weapon</option></select></label><label>Damage severity<select name="level"><option>light</option><option>heavy</option><option>severe</option></select></label><label>Failed attempts<input name="failed" type="number" min="0" value="0"></label>',ok:{callback:(e,b)=>{const f=b.form.elements;return {part:f.part.value,level:f.level.value,failed:Number(f.failed.value)};}},rejectClose:false});
 if(!v||!Number.isInteger(v.failed)||v.failed<0)return;
 const dn=repairDifficulty(repairDN[v.level],v.failed);
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Repair confirmation"},content:`Confirm successful repair at DN ${dn}; time and skill roll adjudicated by Lawgiver.`}))await a.update({["system."+v.part]:v.part==="weaponDisabled"?false:Math.max(0,a.system[v.part]-componentPenalty(v.level))});
 }
 static async activatePsi(event,target){
 const a=this.document,i=a.items.get(target.dataset.id);
 if(!i||i.type!=="psiPower"||a.type==="vehicle")return;
 const mode=currentRollMode();if(!allowAutomatedOutcome(mode,"PSI activation"))return;
 let required;
 try{required=requiredSkills(i.system.psiRequired);}catch(e){return ui.notifications.warn(e.message);}
 if(!canActivate(a.system.psi,required))return ui.notifications.warn("Requires at least 1D in each PSI Skill.");
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Activate PSI Power"},content:`<label>Base DN <input name="dn" type="number" min="0" value="${i.system.psiBaseDN}"></label><label>Target mind <select name="mind"><option value="mutant">Mutant</option><option value="astronaut">Astro-naut</option><option value="tribalHuman">Tribal human</option><option value="ape">Ape</option></select></label><label><input name="applyMind" type="checkbox"> Apply target mind modifiers</label><label><input name="rage" type="checkbox"> Deliberate rage</label><label>Additional dice modifier <input name="mod" type="number" value="0"></label>`,ok:{callback:(e,b)=>{const f=b.form.elements;return {dn:Number(f.dn.value),mind:f.mind.value,applyMind:f.applyMind.checked,rage:f.rage.checked,mod:Number(f.mod.value)};}},rejectClose:false});
 if(!v||!Number.isInteger(v.dn)||v.dn<0||!Number.isInteger(v.mod))return;
 const totals=[],checks=[];
 for(const k of required){
 const base=required.length>1?await foundry.applications.api.DialogV2.prompt({window:{title:k.toUpperCase()+" base DN"},content:'<input name="dn" type="number" min="0" value="'+v.dn+'">'+'<p>Confirm the power-specific difficulty.</p>',ok:{callback:(e,b)=>Number(b.form.elements.dn.value)},rejectClose:false}):v.dn;
 if(base==null||!Number.isInteger(base)||base<0)return;
 const dn=psiDN(base,v.mind,v.rage,i.system.psiInherent,v.applyMind);
 const p=pool(a.system.psi[k],v.mod),n=Math.floor(p/3);
 const r=decorateWild(await new Roll(playerWildFormula(p)).evaluate());
 const wild=r.dice[0].results[0].result;totals.push(r.total);checks.push({total:r.total,dn,wild});
 await postRoll(r,{speaker:ChatMessage.getSpeaker({actor:a}),flavor:`${escapeHTML(i.name)} — ${k.toUpperCase()} · DN ${dn} · ${outcome(r.total,dn)} <span class="pota-wild">${wild===1?"Ω":wild}</span>${wild===1?" Complication / possible backlash (LG)":wild===6?" Advantage":""}`},mode);
 }
 const success=checks.every(c=>c.total>=c.dn);
 for(const check of checks){
 const effect=backlash(check.total,check.dn,check.wild);
 if(effect.stunned)await ChatMessage.create(ChatMessage.applyMode({speaker:ChatMessage.getSpeaker({actor:a}),content:"PSI backlash: Stunned until next round. Lawgiver applies condition."},mode.messageMode));
 if(effect.damage){const resist=decorateWild(await new Roll(playerWildFormula(a.system.attributes.str)).evaluate());await postRoll(resist,{speaker:ChatMessage.getSpeaker({actor:a}),flavor:"PSI backlash: "+effect.damage+" damage, armor bypassed; STR resistance"},mode);await ChatMessage.create(ChatMessage.applyMode({speaker:ChatMessage.getSpeaker({actor:a}),content:"Backlash injury: "+physicalDamage(effect.damage,resist.total)+". Lawgiver confirms injury."},mode.messageMode));}
 }
 await ChatMessage.create(ChatMessage.applyMode({speaker:ChatMessage.getSpeaker({actor:a}),content:success?"All required PSI rolls met the DN. Resolve effects with the Lawgiver.":"PSI activation failed."},mode.messageMode));
 if(success&&i.system.psiMaintainable)await i.update({"system.psiActive":true});
 }
 static async psiResistance(){
 const a=this.document;if(!a.isOwner||a.type==="vehicle")return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Resist PSI power"},content:'<label>Resistance <select name="skill"><option value="grit">WIL (Grit)</option><option value="investigate">PER (Investigate)</option><option value="tra">TRA (if power permits)</option></select></label>',ok:{callback:(e,b)=>b.form.elements.skill.value},rejectClose:false});
 if(!v)return;
 const s=a.system,base=v==="grit"?s.attributes.wil+s.skills.grit:v==="investigate"?s.attributes.per+s.skills.investigate:s.psi.tra;
 await rollActor(a,v==="tra"?base:resistancePool(base,s.psi.tra,s.psi.man),"PSI resistance");
 }
 static async endPsi(event,target){
 const i=this.document.items.get(target.dataset.id);if(i?.type==="psiPower")await i.update({"system.psiActive":false});
 }
 static async advancePsi(){
 const a=this.document;if(!game.user.isGM||a.type==="vehicle")return;
 const k=await foundry.applications.api.DialogV2.prompt({window:{title:"Improve PSI by one pip"},content:'<select name="skill"><option value="div">Divine</option><option value="man">Manipulate</option><option value="tra">Transmogrify</option></select>',ok:{callback:(e,b)=>b.form.elements.skill.value},rejectClose:false});
 if(!PSI.includes(k))return;
 try{const old=a.system.psi[k],p=psiUpgrade(old,a.system.xp);if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm PSI advancement"},content:"Spend "+p.cost+" XP?"}))return;if(a.system.psi[k]!==old)throw Error("Skill changed; retry");const next=psiUpgrade(old,a.system.xp);await a.update({["system.psi."+k]:next.value,"system.xp":next.xp,"system.history":[...a.system.history,"PSI "+k+": +1 pip ("+next.cost+" XP)"]});}catch(e){ui.notifications.warn(e.message);}
 }
 static async advanceSpeech(){
 const a=this.document;if(!game.user.isGM||a.type==="vehicle")return;
 if(a.system.culture!=="tribalHuman")return ui.notifications.warn("Set culture to tribalHuman for eligible characters.");
 try{const old=a.system.speechLevel,p=speechUpgrade(old,a.system.xp);if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Speech advancement"},content:"Spend "+p.cost+" XP to learn "+speechLevels[p.level]+"? Confirm exposure to spoken language."}))return;if(a.system.speechLevel!==old)throw Error("Speech changed; retry");const next=speechUpgrade(old,a.system.xp);await a.update({"system.speechLevel":next.level,"system.xp":next.xp,"system.history":[...a.system.history,"Speech: "+speechLevels[next.level]+" ("+next.cost+" XP)"]});}catch(e){ui.notifications.warn(e.message);}
 }
 static async maintainPsi(event,target){
 const a=this.document,i=a.items.get(target.dataset.id);if(!a.isOwner||!i?.system.psiActive||i.type!=="psiPower")return;
 await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:a}),content:escapeHTML(i.name)+": maintained; consumes one Basic Action this round. Lawgiver tracks action expenditure."});
 }
 static async learnPsi(){
 const a=this.document;if(a.type==="vehicle"||!game.user.isGM)return;
 const k=await foundry.applications.api.DialogV2.prompt({window:{title:"Learn PSI Skill — 6 XP"},content:'<select name="skill"><option value="div">Divine</option><option value="man">Manipulate</option><option value="tra">Transmogrify</option></select>',ok:{callback:(e,b)=>b.form.elements.skill.value},rejectClose:false});
 if(!PSI.includes(k)||a.system.psi[k]!==0||a.system.xp<6)return ui.notifications.warn("Requires an untrained PSI Skill and 6 XP.");
 await a.update({["system.psi."+k]:3,"system.xp":a.system.xp-6,"system.history":[...a.system.history,`Learned ${k.toUpperCase()} (6 XP)`]});
 }
 static async recoverMental(){
 const a=this.document;if(a.type==="vehicle")return;
 const level=a.system.trauma;
 if(level==="none")return;
 const r=recovery[level];
 if(!r&&level!=="stunned")return ui.notifications.warn("Unknown trauma level.");
 const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Mental recovery"},content:r?`Confirm successful recovery at DN ${r.dn} after ${r.time} (roll and duration adjudicated manually).`:"Confirm end-of-round recovery from Stunned."});
 if(ok&&a.system.trauma===level)await a.update({"system.trauma":"none"});
 }
 static async baseline(){
 const a=this.document;if(a.type==="vehicle"||!game.user.isGM)return;
 if(Object.values(a.system.originalAttributes).some(v=>v>0))return ui.notifications.warn("Baseline already recorded.");
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Record creation Attributes"},content:"Record current Attributes as the permanent advancement baseline?"}))await a.update({"system.originalAttributes":Object.fromEntries(Object.keys(ATTR).map(k=>[k,a.system.attributes[k]]))});
 }
 static async advance(){
 const a=this.document;if(a.type==="vehicle"||!game.user.isGM)return;
 const choices=Object.entries(ATTR).map(([k,n])=>`<option value="a:${k}">${n}</option>`).concat(Object.entries(SKILLS).flatMap(([k,ss])=>ss.map(n=>`<option value="s:${k}:${key(n)}">${n}</option>`)));
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Advance one pip"},content:`<select name="choice">${choices.join("")}</select>`,ok:{callback:(e,b)=>b.form.elements.choice.value},rejectClose:false});
 if(!v)return;
 const [kind,k,sk]=v.split(":");const attr=a.system.attributes[k];
 let cost,path,current;
 if(kind==="a"){
 const original=a.system.originalAttributes[k];
 if(!original||!canImprove(attr,original))return ui.notifications.warn("Baseline missing or Attribute cap reached.");
 cost=attributeCost(attr);path="system.attributes."+k;current=attr;
 }else{
 current=a.system.skills[sk];cost=skillCost(attr,current,game.settings.get(ID,"advancementMode"));path="system.skills."+sk;
 }
 if(a.system.xp<cost)return ui.notifications.warn("Insufficient XP.");
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm advancement"},content:`Spend ${cost} XP for +1 pip?`}))return;
 if(foundry.utils.getProperty(a,path)!==current||a.system.xp<cost)return ui.notifications.warn("Record changed; retry.");
 await a.update({[path]:current+1,"system.xp":spend(a.system.xp,cost),"system.history":[...a.system.history,`${path}: ${fmt(current)} to ${fmt(current+1)} (${cost} XP)`]});
 }
 static async purchaseAbility(){
 const a=this.document;if(!game.user.isGM||a.type==="vehicle")return;
 const names=()=>a.items.filter(i=>i.type==="ability").map(i=>i.name);
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Purchase Remarkable Ability"},content:'<p>Next ability: '+abilityCost(names().length)+' XP. Lawgiver verifies prerequisites and effects.</p><label>Name<input name="name" required></label><label>Notes<textarea name="notes"></textarea></label>',ok:{callback:(e,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false});
 if(!v)return;
 try{const plan=planAbilityPurchase(names(),v.name,a.system.xp);
 if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm purchase"},content:"Spend "+plan.cost+" XP for "+escapeHTML(plan.name)+"?"}))return;
 const current=planAbilityPurchase(names(),v.name,a.system.xp);if(current.cost!==plan.cost)throw Error("Ability count changed; retry.");
 const [item]=await a.createEmbeddedDocuments("Item",[{name:current.name,type:"ability",system:{notes:v.notes}}]);
 try{await a.update({"system.xp":current.xp,"system.history":[...a.system.history,"Purchased "+current.name+" ("+current.cost+" XP)"]});}catch(e){if(item)await a.deleteEmbeddedDocuments("Item",[item.id]);throw e;}
 }catch(e){ui.notifications.error(e.message);}
 }
 static async addMemento(){
 const a=this.document;if(!a.isOwner||a.type==="vehicle")return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Personal memento"},content:'<label>Name<input name="name" required></label><label>Significance<textarea name="notes"></textarea></label>',ok:{callback:(e,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false});
 if(!v?.name?.trim())return;
 await a.createEmbeddedDocuments("Item",[{name:v.name.trim(),type:"memento",system:{notes:v.notes}}]);
 }
 static async reward(){
 const a=this.document;if(a.type==="vehicle"||!game.user.isGM)return;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Lawgiver rewards"},content:'<label>XP <input name="xp" type="number" min="0" value="0"></label><label>HP <input name="hp" type="number" min="0" value="0"></label>',ok:{callback:(e,b)=>({xp:Number(b.form.elements.xp.value),hp:Number(b.form.elements.hp.value)})},rejectClose:false});
 if(!v||![v.xp,v.hp].every(n=>Number.isInteger(n)&&n>=0))return;
 await a.update({"system.xp":a.system.xp+v.xp,"system.hp":a.system.hp+v.hp,"system.history":[...a.system.history,`Reward: ${v.xp} XP, ${v.hp} HP`]});
 }
 static async fleshWound(){
 const a=this.document;if(a.type==="vehicle"||a.system.hp<1)return;
 ui.notifications.info("Use this option in the incoming damage confirmation, before applying injury.");
 }
 static async resolveDamage(){
 const actor=this.document;
 const vehicle=actor.type==="vehicle";
 const v=await foundry.applications.api.DialogV2.prompt({
 window:{title:"Resolve incoming damage"},
 content:'<label>Damage total <input name="damage" type="number" min="0" value="10"></label><label>Resistance total <input name="resist" type="number" min="1" value="10"></label>',
 ok:{callback:(e,b)=>({damage:Number(b.form.elements.damage.value),resist:Number(b.form.elements.resist.value)})},rejectClose:false});
 if(!v||!Number.isFinite(v.damage)||!Number.isFinite(v.resist)||v.damage<0||v.resist<1)return;
 const incoming=vehicle?vehicleDamage(v.damage,v.resist):physicalDamage(v.damage,v.resist);
 let adjusted=incoming,usedHP=false;
 if(!vehicle&&actor.system.hp>0&&["wounded","incapacitated","mortal"].includes(incoming)){
 usedHP=await foundry.applications.api.DialogV2.confirm({window:{title:"Just a Flesh Wound"},content:"Spend 1 Hero Point to reduce incoming injury to Stunned?"});
 if(usedHP)adjusted="stunned";
 }
 const level=vehicle?incoming:escalate(actor.system.injury,adjusted);
 const field=vehicle?"system.damageLevel":"system.injury";
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Apply damage?"},content:`<p>Incoming: ${incoming}. Result: ${level}.</p>`})){
 if(usedHP&&actor.system.hp<1)return ui.notifications.warn("Insufficient Hero Points.");
 await actor.update({[field]:level,...(usedHP?{"system.hp":actor.system.hp-1}:{})});
 await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`Damage ${v.damage} vs resistance ${v.resist}: ${level}`});
 }
 }
 static async resolveMental(){
 const actor=this.document;
 if(actor.type==="vehicle")return;
 const psyche=defenses(actor.system.attributes).psyche;
 const v=await foundry.applications.api.DialogV2.prompt({window:{title:"Mental trauma"},content:'<label>Attack total <input name="attack" type="number" min="0" value="20"></label><label>Grit roll total <input name="grit" type="number" min="0" value="10"></label>',ok:{callback:(e,b)=>({attack:Number(b.form.elements.attack.value),grit:Number(b.form.elements.grit.value)})},rejectClose:false});
 if(!v||psyche<=0)return;
 const result=mentalDamage(v.attack,v.grit,psyche);
 if(result.level==="none"){ui.notifications.info("No mental trauma.");return;}
 if(await foundry.applications.api.DialogV2.confirm({window:{title:"Apply trauma?"},content:`<p>Attack difference ${result.difference}: ${result.level}</p>`}))await actor.update({"system.trauma":result.level});
 }
 static async addItem(){const type=await foundry.applications.api.DialogV2.prompt({window:{title:"Create item"},content:'<select name="type">'+["weapon","armor","equipment","ammunition","ability","psiPower","memento"].map(t=>`<option>${t}</option>`).join("")+'</select>',ok:{callback:(e,b)=>b.form.elements.type.value},rejectClose:false});if(type)await this.document.createEmbeddedDocuments("Item",[{name:"New "+type,type}]);}
 static editItem(event,target){this.document.items.get(target.dataset.id)?.sheet.render(true);}
 static async deleteItem(event,target){if(await foundry.applications.api.DialogV2.confirm({window:{title:"Delete item?"},content:"Remove this item?"}))await this.document.deleteEmbeddedDocuments("Item",[target.dataset.id]);}
}
class PotaItemSheet extends HandlebarsApplicationMixin(ItemSheetV2){
 static DEFAULT_OPTIONS={classes:["pota","sheet","item"],position:{width:560,height:600},form:{submitOnChange:true,closeOnSubmit:false},actions:{switchTab:PotaItemSheet.switchTab}};
 static PARTS={form:{template:"systems/pota-d6mv/templates/item.hbs"}};
 async _prepareContext(options){return {...await super._prepareContext(options),...sheetTabs({item:true,selected:this._potaTab}),itemType:itemTypeLabel(this.document.type),item:this.document,system:this.document.system};}
 static switchTab(event,target){
 const root=target.closest(".pota-sheet");
 if(root&&activateSheetTab(root,target.dataset.sheetTab))this._potaTab=target.dataset.sheetTab;
 }
}
Hooks.once("init",()=>{
 registerTokenEnhancements();
 const choices=Object.fromEntries(diceThemes.map(([id,label])=>[id,label]));
 for(const [key,name,defaultValue] of [["wildDiceColor","Planet of the Apes: Wild Die color","pota-wild"],["standardDiceColor","Planet of the Apes: Standard dice color","pota-ivory"]]){
 game.settings.register(ID,key,{name,hint:"Personal Dice So Nice color preset. Matching colors automatically use a contrasting Wild Die.",scope:"client",config:true,type:String,choices,default:defaultValue});
 }
 game.settings.register(ID,"dsnAnimations",{name:"Dice So Nice: animate my system rolls",hint:"Animate your system rolls for permitted viewers when supported. Chat results are posted immediately even if 3D dice fail.",scope:"client",config:true,type:Boolean,default:true});
 game.settings.register(ID,"advancementMode",{name:"Skill advancement cost",scope:"world",config:true,type:String,choices:{standard:"Combined Attribute + Skill",rapid:"Rapid improvement",skillOnly:"Skill only"},default:"standard"});

 CONFIG.Actor.dataModels={character:Person,npc:Person,beast:Person,vehicle:Vehicle};
 CONFIG.Item.dataModels=Object.fromEntries(["weapon","armor","equipment","ammunition","ability","psiPower","memento"].map(t=>[t,Gear]));
 const sheets=foundry.applications.apps?.DocumentSheetConfig ?? foundry.applications.sheets?.DocumentSheetConfig;
 if(sheets?.registerSheet){
 sheets.registerSheet(Actor,ID,PotaActorSheet,{makeDefault:true});
 sheets.registerSheet(Item,ID,PotaItemSheet,{makeDefault:true});
 }else{
 foundry.documents.collections.Actors.registerSheet(ID,PotaActorSheet,{makeDefault:true});
 foundry.documents.collections.Items.registerSheet(ID,PotaItemSheet,{makeDefault:true});
 }
});

Hooks.once("diceSoNiceReady",dice3d=>{void diceSoNice.initialize(dice3d);});
Hooks.once("ready",()=>diceSoNice.watchReadiness());

Hooks.on("updateActor",async(actor,changes)=>{const injury=foundry.utils.getProperty(changes,"system.injury");if(!game.users.activeGM?.isSelf||!injury||injury==="healthy"||actor.type==="vehicle")return;const updates=actor.items.filter(i=>i.type==="psiPower"&&i.system.psiActive).map(i=>({_id:i.id,"system.psiActive":false}));if(updates.length)await actor.updateEmbeddedDocuments("Item",updates);});

Hooks.on("renderChatMessageHTML",renderTargetedRequest);
Hooks.on("renderChatMessageHTML",renderWildDice);

