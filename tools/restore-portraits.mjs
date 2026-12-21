import fs from "node:fs";
import path from "node:path";
import {execFileSync} from "node:child_process";
import {portraitOptions} from "../scripts/portraits.mjs";
const archive="artwork/RC3-portrait-gallery-preview-92.zip";
const required=portraitOptions().map(p=>p.src.replace("systems/pota-d6mv/","")).sort();
// Development kits already contain the verified bundled WebPs rather
// than the historical source archive. Verify those files when the original
// archive is absent; a missing or malformed bundled image still aborts.
if(!fs.existsSync(archive)){
 execFileSync(process.execPath,["tests/portrait-assets.mjs"],{stdio:"inherit"});
 console.log("Verified bundled portrait files (historical archive not included in this development kit).");
 process.exit(0);
}
const listed=execFileSync("unzip",["-Z1",archive],{encoding:"utf8"}).trim().split(/\r?\n/).sort();
const expected=[...required,"PORTRAIT-README.txt"].sort();
if(JSON.stringify(listed)!==JSON.stringify(expected))throw new Error("Portrait archive entries do not match the expected paths.");
for(const name of required){
 const data=execFileSync("unzip",["-p",archive,name],{maxBuffer:4*1024*1024});
 if(data.length<12||data.subarray(0,4).toString()!=="RIFF"||data.subarray(8,12).toString()!=="WEBP"||data.readUInt32LE(4)+8!==data.length)throw new Error("Invalid WebP: "+name);
 fs.mkdirSync(path.dirname(name),{recursive:true});
 if(fs.existsSync(name)&&!fs.readFileSync(name).equals(data))throw new Error("Existing portrait differs from archive: "+name);
 if(!fs.existsSync(name))fs.writeFileSync(name,data);
}
console.log("Restored "+required.length+" verified existing portrait assets.");
