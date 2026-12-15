import { fileURLToPath } from 'node:url';
import {readFile,mkdir} from 'node:fs/promises';
import sharp from 'sharp';
const c=JSON.parse(await readFile(new URL('./config.json',import.meta.url)));
const dir=new URL('./assets/',import.meta.url); await mkdir(dir,{recursive:true});
async function download(url){const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`HTTP ${r.status}`);return Buffer.from(await r.arrayBuffer());}
try {const b=await download(`https://github.com/${encodeURIComponent(c.username)}.png?size=400`);await sharp(b).resize(400,400,{fit:'cover',position:sharp.strategy.attention}).png().toFile(fileURLToPath(new URL('avatar.png',dir))); console.log('Avatar saved.');}catch(e){console.warn('Avatar unavailable:',e.message);}
