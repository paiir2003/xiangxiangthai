import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const config = JSON.parse(await fs.readFile(path.join(root, "scripts", "azure-speech.local.json"), "utf8"));
const src = JSON.parse(await fs.readFile(path.join(root, "content", "source", "content-source.json"), "utf8"));

const VOICES = { "男性": "th-TH-NiwatNeural", "女性": "th-TH-PremwadeeNeural", "中性": "th-TH-NiwatNeural" };
const RATES = { normal: "-20%", slow: "-50%" };
const OUTPUT_FORMAT = "audio-16khz-32kbitrate-mono-mp3";

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
function toSsml(text, voice, rate) {
  return [
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="th-TH">',
    `  <voice name="${voice}"><prosody rate="${rate}">${escapeXml(text)}</prosody></voice>`,
    "</speak>",
    "",
  ].join("\n");
}

const id = process.argv[2] || "item_stay_02_02";
const speed = process.argv[3] || "normal";
const v = src.variants.find((x) => x.itemId === id && x.type === "男性") ||
  src.variants.find((x) => x.itemId === id);
const thai = v?.thai;
console.log("ITEM:", id, "SPEED:", speed, "THAI:", JSON.stringify(thai));

const ssml = toSsml(thai, VOICES["男性"], RATES[speed]);
console.log("--- SSML ---\n" + ssml + "\n------------");

const res = await fetch(`https://${config.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
  method: "POST",
  headers: {
    "Ocp-Apim-Subscription-Key": config.subscriptionKey,
    "Content-Type": "application/ssml+xml",
    "X-Microsoft-OutputFormat": OUTPUT_FORMAT,
  },
  body: ssml,
});
console.log("STATUS:", res.status, res.statusText);
console.log("HEADERS:", JSON.stringify(Object.fromEntries(res.headers.entries()), null, 2));
const body = await res.text();
console.log("BODY:", body.slice(0, 500));
