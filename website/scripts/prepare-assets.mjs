import {mkdir,readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const origin="https://raw.githubusercontent.com/THE-SHRIKS/SAAR/78289c56e08ae6b6a6c0ab20d18f38b08d9569c6/SAAR-Website/web/public/assets/video/";
const checks={"hero.mp4":"fd7efac5e62eb10618cf1edb9133613112c5061d41249939a416961b9b37f512","hero-poster.webp":"520c941b11fcabbbf0338eed98859f459b1880a5cc5eac192831a795c1c086a5"};
const hash=b=>createHash("sha256").update(b).digest("hex");
await mkdir("public/assets/video",{recursive:true});
for(const [name,expected] of Object.entries(checks)){
 const path="public/assets/video/"+name;
 let cached;try{cached=await readFile(path)}catch{}
 if(cached&&hash(cached)===expected)continue;
 const res=await fetch(origin+name,{signal:AbortSignal.timeout(120000)});
 if(!res.ok)throw Error("Could not fetch approved SAAR film asset: "+res.status);
 const bytes=Buffer.from(await res.arrayBuffer());
 if(hash(bytes)!==expected)throw Error("SAAR asset checksum mismatch: "+name);
 await writeFile(path,bytes);
}
