import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {portraitOptions,portraitGalleryContent,loadPortraitThumbnails,portraitGalleryChoice} from "../scripts/portraits.mjs";

const choices=portraitOptions("Mutant");
const html=portraitGalleryContent(choices);
assert.equal((html.match(/type="radio"/g)||[]).length,choices.length);
assert.equal((html.match(/value="[^"]+" disabled/g)||[]).length,choices.length);
assert.ok(!/<img\b/.test(html),"No live images may block the initial dialog");
assert.ok(html.includes("data-portrait-src"));
assert.ok(portraitGalleryContent([{src:'test"&<',label:'<script>'}]).includes('test&quot;&amp;&lt;'));
assert.ok(!portraitGalleryContent([{src:'test',label:'<script>'}]).includes('<script>'));

const form=new FormData();
assert.equal(portraitGalleryChoice(choices,form),null);
form.set("portrait","systems/pota-d6mv/not-bundled.webp");
assert.equal(portraitGalleryChoice(choices,form),null);
form.set("portrait",choices[0].src);
assert.deepEqual(portraitGalleryChoice(choices,form),{src:choices[0].src,token:false});
form.set("token","on");
assert.deepEqual(portraitGalleryChoice(choices,form),{src:choices[0].src,token:true});

const classList=()=>({classes:[],add(x){this.classes.push(x)}});
const makeCard=p=>{
 const radio={checked:false,disabled:true};
 const thumb={dataset:{portraitSrc:p.src},classList:classList(),replaceChildren(img){this.img=img}};
 return {radio,thumb,classList:classList(),querySelector(s){return s.startsWith('input')?radio:thumb}};
};
const cards=choices.map(makeCard),choose={disabled:true};
let change;
const gallery={dataset:{},querySelectorAll(){return cards},querySelector(){return cards.find(c=>c.radio.checked&&!c.radio.disabled)?.radio},addEventListener(event,fn){assert.equal(event,"change");change=fn}};
let created=0;
const root={
 querySelector(s){return s===".pota-portrait-gallery"?gallery:choose},
 ownerDocument:{createElement(tag){assert.equal(tag,"img");created++;return {handlers:{},addEventListener(e,fn){this.handlers[e]=fn}}}}
};
loadPortraitThumbnails(root);
assert.equal(created,choices.length);
assert.ok(choose.disabled);
cards.forEach((card,i)=>{
 assert.equal(card.thumb.img.src,choices[i].src);
 assert.equal(card.thumb.img.loading,"lazy");
 assert.equal(card.thumb.img.decoding,"async");
 assert.ok(card.radio.disabled);
});
cards[0].thumb.img.handlers.load();
assert.equal(cards[0].radio.disabled,false);
cards[0].radio.checked=true;change();
assert.equal(choose.disabled,false);
cards[0].thumb.img.handlers.error();
assert.equal(cards[0].radio.disabled,true);
assert.equal(cards[0].radio.checked,false);
assert.equal(cards[0].thumb.textContent,"Portrait unavailable");
assert.equal(choose.disabled,true);
cards[1].thumb.img.handlers.load();
cards[1].radio.checked=true;change();
assert.equal(choose.disabled,false,"other thumbnails remain usable after failed requests");
loadPortraitThumbnails(root);
assert.equal(created,choices.length,"render handler must not duplicate thumbnails");

const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
const method=main.slice(main.indexOf("static async selectGallery"),main.indexOf("static async portraitGallery"));
assert.ok(!method.includes("fetch("),"gallery must never wait on network preflight");
assert.ok(method.includes("DialogV2.wait"));
assert.ok(method.includes('action:"cancel"'));
assert.ok(method.includes("rejectClose:false"));
assert.ok(method.includes("options.some(p=>p.src===result.src)"),"cancel/no selection must not update actor");
console.log("Portrait gallery: immediate dialog, lazy images, failure isolation, selection and cancellation verified");
