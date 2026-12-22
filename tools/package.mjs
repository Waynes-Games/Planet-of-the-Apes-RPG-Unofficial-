import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const [repo,tag]=process.argv.slice(2);
if(!/^[\w.-]+\/[\w.-]+$/.test(repo??'') || !/^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(tag??'')) throw Error('Usage: node tools/package.mjs OWNER/REPO vVERSION');
const m=JSON.parse(fs.readFileSync('system.json','utf8'));
if(tag!==`v${m.version}`) throw Error('Tag must match system.json version');
execFileSync(process.execPath,['tools/restore-portraits.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['tools/build-token-subjects.mjs'],{stdio:'inherit'});
const base=`https://github.com/${repo}/releases/download/${tag}`;
Object.assign(m,{url:`https://github.com/${repo}`,manifest:`${base}/system.json`,download:`${base}/pota-d6mv.zip`});
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/stage',{recursive:true});
for(const p of ['scripts','styles','templates','lang','docs','README.md'])fs.cpSync(p,path.join('dist/stage',p),{recursive:true});
if(fs.existsSync('assets'))fs.cpSync('assets',path.join('dist/stage','assets'),{recursive:true});
for(const p of [...m.esmodules,...m.styles,...(m.languages??[]).map(l=>l.path)])if(!fs.existsSync(path.join('dist/stage',p)))throw Error(`Missing ${p}`);
fs.writeFileSync('dist/system.json',JSON.stringify(m,null,2)+'\n');fs.copyFileSync('dist/system.json','dist/stage/system.json');
execFileSync('zip',['-qr','../pota-d6mv.zip','.'],{cwd:'dist/stage'});execFileSync('unzip',['-tq','dist/pota-d6mv.zip']);
fs.rmSync('dist/stage',{recursive:true});

