import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const config = JSON.parse(await fs.readFile(path.join(root, "scripts", "azure-speech.local.json"), "utf8"));
const src = JSON.parse(await fs.readFile(path.join(root, "content", "source", "content-source.json"), "utf8"));

const VOICES = { "男性": "th-TH-NiwatNeural", "女性": "th-TH-PremwadeeNeural" };
const RATES = { normal: "-20%", slow: "-50%" };
const OUTPUT_FORMAT = "audio-16khz-32kbitrate-mono-mp3";
function escapeXml(v){return String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");}
function toSsml(t,v,r){return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="th-TH"><voice name="${v}"><prosody rate="${r}">${escapeXml(t)}</prosody></voice></speak>`;}

const N = Number(process.argv[2] || 12);
const items = src.items.filter(i=>i.id.startsWith("item_stay_")).slice(0, N);
console.log(`并发测试: ${N} 个请求同时发出（无间隔），观察是否触发 400/429`);

async function one(itemId, type, speed){
  const v = src.variants.find(x=>x.itemId===itemId && x.type===type);
  const ssml = toSsml(v.thai, VOICES[type], RATES[speed]);
  const t0=Date.now();
  const res = await fetch(`https://${config.region}.tts.speech.microsoft.com/cognitiveservices/v1`,{
    method:"POST",
    headers:{ "Ocp-Apim-Subscription-Key":config.subscriptionKey, "Content-Type":"application/ssml+xml", "X-Microsoft-OutputFormat":OUTPUT_FORMAT },
    body:ssml,
  });
  const body = res.ok ? "" : (await res.text()).slice(0,120);
  return { itemId, type, speed, status:res.status, ms:Date.now()-t0, body };
}

const tasks=[];
for(const it of items){
  tasks.push(one(it.id,"男性","normal"));
  tasks.push(one(it.id,"女性","normal"));
}
const results = await Promise.all(tasks);
const byStatus={};
for(const r of results){ byStatus[r.status]=(byStatus[r.status]||0)+1; console.log(`${r.status} ${r.itemId} ${r.type}-${r.speed} (${r.ms}ms) ${r.body?"BODY:"+r.body:""}`); }
console.log("汇总:", JSON.stringify(byStatus));
