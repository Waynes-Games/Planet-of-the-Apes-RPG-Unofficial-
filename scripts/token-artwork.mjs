import {portraitOptions} from "./portraits.mjs";
const BASE="systems/pota-d6mv/assets";
const entries=portraitOptions().map(({src})=>({
  source:src, subject:src.replace("/portraits/","/token-subjects/").replace(/\.webp$/,".png")
}));
const bySource=new Map(entries.map(e=>[e.source,e]));
const dirs=[BASE+"/portraits", BASE+"/token-subjects"];
const fileName=path=>path.split("/").at(-1);

// Accept only the exact documented Forge CDN host and returned full URL.
// Don't infer an account identifier, guess a URL, or rewrite arbitrary artwork.
function forgePath(url) {
  try {
    const u=new URL(url);
    if(u.protocol!=="https:"||u.hostname!=="assets.forge-vtt.com"||u.username||u.password||u.port||u.hash) return null;
    return decodeURIComponent(u.pathname);
  } catch { return null; }
}
function listedFileMap(result, directory) {
  const map=new Map(), duplicates=new Set();
  for (const url of result?.files??[]) {
    const path=forgePath(url);
    if(!path) continue;
    const name=fileName(path);
    if(!path.endsWith("/"+directory+"/"+name)) continue;
    if(map.has(name)&&map.get(name)!==url) duplicates.add(name);
    else map.set(name,url);
  }
  for(const name of duplicates) map.delete(name);
  return map;
}
function withDeadline(promise,ms) {
  let timer;
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Forge asset listing timed out")),ms);})])
    .finally(()=>clearTimeout(timer));
}

// One shared listing for each directory, not one network request per token.
// Local paths work without network access. Forge lookup is warmed at ready,
// coalesced if concurrent, and retried only by the explicit scene action.
export function createTokenArtworkResolver({isForge=()=>Boolean(globalThis.ForgeVTT?.usingTheForge),
  browse=(directory,source="forgevtt")=>globalThis.foundry?.applications?.apps?.FilePicker?.implementation?.browse(source,directory),
  deadlineMs=8000}={}) {
  let maps=null, pending=null;
  async function prepare() {
    if(!isForge()||maps?.length===2 && entries.every(e=>maps[0].has(fileName(e.source))&&maps[1].has(fileName(e.subject)))) return true;
    if(pending) return pending;
    pending=(async()=>{
      try {
        const results=await withDeadline(Promise.all(dirs.map(async(d,i)=>{
          const expected=entries.map(e=>fileName(i===0?e.source:e.subject));
          let primary;
          try {primary=listedFileMap(await browse(d,"forgevtt"),d);}
          catch{primary=new Map();}
          if(expected.every(name=>primary.has(name))) return primary;
          // Forge also documents the data source as a fallback. Accept only
          // the same validated CDN results; conflicting URLs are discarded.
          try {
            const secondary=listedFileMap(await browse(d,"data"),d);
            for(const [name,url] of secondary) {
              if(!primary.has(name)) primary.set(name,url);
              else if(primary.get(name)!==url) primary.delete(name);
            }
          } catch {}
          return primary;
        })),deadlineMs);
        maps=results;
        return entries.every(e=>maps[0].has(fileName(e.source))&&maps[1].has(fileName(e.subject)));
      } catch { return false; }
      finally { pending=null; }
    })();
    return pending;
  }
  function resolve(source) {
    let entry=bySource.get(source);
    if(!entry&&typeof source==="string"&&isForge()) {
      const path=forgePath(source);
      if(path) entry=entries.find(e=>path.endsWith("/"+e.source));
    }
    if(!entry) return {kind:"custom"};
    if(!isForge()) return {kind:"bundled",source:entry.source,subject:entry.subject};
    const canonical=maps?.[0]?.get(fileName(entry.source));
    const subject=maps?.[1]?.get(fileName(entry.subject));
    if(!canonical||!subject||source!==entry.source&&source!==canonical) return {kind:"unavailable"};
    return {kind:"bundled",source:canonical,subject};
  }
  return {prepare,resolve};
}
export const localTokenArtwork=createTokenArtworkResolver({isForge:()=>false});
