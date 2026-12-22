import {execFileSync} from "node:child_process";
import fs from "node:fs";
import {portraitOptions} from "../scripts/portraits.mjs";

// Derive transparent, centered ring subjects from the existing verified art.
// Foundry's ring rendering leaves roughly the outer third for the border.
const executable = (() => {
  for (const cmd of ["magick","convert"]) {
    try { execFileSync(cmd,["-version"],{stdio:"ignore"}); return cmd; } catch {}
  }
  throw Error("ImageMagick (magick or convert) is required to build token subjects.");
})();
const dir = "assets/token-subjects";
fs.mkdirSync(dir,{recursive:true});
for (const {src} of portraitOptions()) {
  const input=src.replace("systems/pota-d6mv/","");
  const output=input.replace("/portraits/","/token-subjects/").replace(/\.webp$/,".png");
  execFileSync(executable,[input,"-auto-orient","-resize","342x342^","-gravity","center",
    "-extent","342x342","-background","none","-extent","512x512",
    "(", "-size","512x512","xc:black","-fill","white","-draw","circle 255.5,255.5 255.5,85.5",")",
    "-alpha","off","-compose","CopyOpacity","-composite","-strip","PNG32:"+output]);
}
console.log("Built "+portraitOptions().length+" transparent 512px token subjects.");
