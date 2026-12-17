import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const manifest=JSON.parse(readFileSync(new URL("../system.json",import.meta.url),"utf8"));
const english=manifest.languages.find(l=>l.lang==="en");
assert.ok(english,"English localization must be registered");
const translations=JSON.parse(readFileSync(new URL("../"+english.path,import.meta.url),"utf8"));
for(const [kind,types] of Object.entries(manifest.documentTypes)){
 assert.deepEqual(Object.keys(translations.TYPES[kind]).sort(),Object.keys(types).sort());
 for(const type of Object.keys(types)){
  const label=translations.TYPES[kind][type];
  assert.equal(typeof label,"string");
  assert.ok(label.trim()&&!label.startsWith("TYPES."));
 }
}
assert.equal(translations.TYPES.Actor.character,"Character");
assert.equal(translations.TYPES.Item.psiPower,"PSI Power");
console.log("All actor and item type localization keys verified");
