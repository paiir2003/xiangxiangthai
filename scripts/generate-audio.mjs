import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..");

const CONFIG_PATH = path.join(projectRoot, "scripts", "azure-speech.local.json");
const SOURCE_PATH = path.join(projectRoot, "content", "source", "content-source.json");

const VOICES = {
  "男性": "th-TH-NiwatNeural",
  "女性": "th-TH-PremwadeeNeural",
  "中性": "th-TH-NiwatNeural",
};

// 中性表达只有男声一个中性音轨，落盘文件名用 neutral-* 但配音取 NiwatNeural
const FOLDERS = {
  "男性": "male",
  "女性": "female",
  "中性": "neutral",
};

const PACKAGE_BY_ITEM_PREFIX = {
  basic: "basic", nightlife: "nightlife", visa: "visa", money: "money", travel: "travel",
  transport: "transport", stay: "stay", numbers: "numbers", time: "time", weather: "weather",
  convenience: "convenience", shopping: "shopping", attractions: "attractions", food: "food",
  nightmarket: "nightmarket", social: "social", spa: "spa", festival: "festival",
  emergency: "emergency", health: "health",
};

const RATES = { normal: "-20%", slow: "-50%" };
const SPEEDS = ["normal", "slow"];
const OUTPUT_FORMAT = "audio-16khz-32kbitrate-mono-mp3";

// F0 免费层限制每秒 20 事务；并发 2 + 间隔保护，温和避免触发网关限流
const MAX_CONCURRENCY = Number(process.env.TTS_CONCURRENCY) || 2;
const REQUEST_INTERVAL_MS = Number(process.env.TTS_INTERVAL_MS) || 400;
// 单次请求重试次数（覆盖瞬时 400/429 网关抖动）；backoff 见下方
const MAX_RETRIES = 6;
// 单次请求最终失败后，整体冷却，避免持续敲打处于异常状态的网关
const FAIL_COOLDOWN_MS = Number(process.env.TTS_COOLDOWN_MS) || 15000;

const FORCE = process.argv.includes("--force");
let LIMIT = Infinity;
let ONLY_ITEMS = null;
let ONLY_GENDER = null;
for (let i = 0; i < process.argv.length; i += 1) {
  const arg = process.argv[i];
  if (arg === "--limit") {
    LIMIT = Number(process.argv[i + 1]) || Infinity;
  } else if (arg.startsWith("--limit=")) {
    LIMIT = Number(arg.split("=")[1]) || Infinity;
  } else if (arg.startsWith("--items=")) {
    ONLY_ITEMS = new Set(arg.slice("--items=".length).split(",").filter(Boolean));
  } else if (arg.startsWith("--gender=")) {
    ONLY_GENDER = arg.slice("--gender=".length) === "male" ? "男性"
      : arg.slice("--gender=".length) === "female" ? "女性"
        : null;
  }
}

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

function resolveTarget(itemId, audioPath, speed) {
  const prefix = itemId.split("_")[1] || "";
  const packageName = PACKAGE_BY_ITEM_PREFIX[prefix];
  if (!packageName) throw new Error(`无法确定音频分包（itemId=${itemId}）`);
  const rel = audioPath.replace(/-normal\.mp3$/, `-${speed}.mp3`);
  return path.join(projectRoot, "miniprogram", "packages", packageName, rel);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class Semaphore {
  constructor(max) {
    this.max = max;
    this.current = 0;
    this.queue = [];
  }
  acquire() {
    return new Promise((resolve) => {
      if (this.current < this.max) {
        this.current += 1;
        resolve();
      } else {
        this.queue.push(resolve);
      }
    });
  }
  release() {
    this.current -= 1;
    if (this.queue.length > 0) {
      this.current += 1;
      this.queue.shift()();
    }
  }
}

const sem = new Semaphore(MAX_CONCURRENCY);

async function fileExists(target) {
  try {
    const stat = await fs.stat(target);
    // 至少 1KB 且以 MP3 帧头/ID3 开头，过滤被中断写出的残缺文件
    if (!stat.isFile() || stat.size < 1024) return false;
    const fd = await fs.open(target, "r");
    try {
      const head = Buffer.alloc(2);
      await fd.read(head, 0, 2, 0);
      const ok = head[0] === 0xff || (head[0] === 0x49 && head[1] === 0x44);
      return ok;
    } finally {
      await fd.close();
    }
  } catch {
    return false;
  }
}

async function synthesize({ thai, voice, speed, target, label }) {
  await sem.acquire();
  try {
    if (!FORCE && (await fileExists(target))) {
      return { status: "skipped", label };
    }
    const ssml = toSsml(thai, voice, RATES[speed]);
    let lastError;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        const res = await fetch(
          `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
          {
            method: "POST",
            headers: {
              "Ocp-Apim-Subscription-Key": subscriptionKey,
              "Content-Type": "application/ssml+xml",
              "X-Microsoft-OutputFormat": OUTPUT_FORMAT,
            },
            body: ssml,
          },
        );
        if (!res.ok) {
          const detail = await res.text().catch(() => "");
          throw new Error(`HTTP ${res.status} ${detail.slice(0, 200)}`);
        }
        const buf = Buffer.from(await res.arrayBuffer());
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, buf);
        return { status: "written", label, bytes: buf.length };
      } catch (err) {
        lastError = err;
        // 指数退避 + 抖动，给网关恢复时间；400/429 多为瞬时限流
        if (attempt < MAX_RETRIES) {
          const jitter = Math.floor(Math.random() * 500);
          await sleep(2 ** attempt * 1000 + jitter);
        }
      }
    }
    return { status: "failed", label, error: lastError?.message || String(lastError) };
  } finally {
    sem.release();
    await sleep(REQUEST_INTERVAL_MS);
  }
}

let config;
try {
  config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
} catch {
  console.error(`未找到本地配置 ${path.relative(projectRoot, CONFIG_PATH)}，请先写入订阅密钥与区域（该文件已被 .gitignore 忽略）。`);
  process.exit(1);
}
const { subscriptionKey, region } = config;
if (!subscriptionKey || !region) {
  console.error("配置缺少 subscriptionKey 或 region。");
  process.exit(1);
}

const source = JSON.parse(await fs.readFile(SOURCE_PATH, "utf8"));
const variantByAudioId = new Map(source.variants.map((variant) => [variant.audioNormalId, variant]));

const tasks = [];
for (const audio of source.audio) {
  if (ONLY_ITEMS && !ONLY_ITEMS.has(audio.itemId)) continue;
  if (ONLY_GENDER && audio.variantType !== ONLY_GENDER) continue;
  const variant = variantByAudioId.get(audio.id);
  if (!variant) throw new Error(`音频 ${audio.id} 没有对应的表达变体`);
  const voice = VOICES[audio.variantType];
  const folder = FOLDERS[audio.variantType];
  if (!voice || !folder) throw new Error(`不支持的音频类型：${audio.variantType}`);
  for (const speed of SPEEDS) {
    tasks.push({
      thai: variant.thai,
      voice,
      speed,
      target: resolveTarget(audio.itemId, audio.path, speed),
      label: `${audio.itemId} ${folder}-${speed}`,
    });
  }
}

const limited = tasks.slice(0, Number.isFinite(LIMIT) ? LIMIT * SPEEDS.length : tasks.length);
console.log(`待合成 ${limited.length} 个音频（共 ${tasks.length} 个，区域 ${region}）${FORCE ? "，强制覆盖" : "，跳过已存在"}`);

const summary = { written: 0, skipped: 0, failed: 0 };
for (const task of limited) {
  const result = await synthesize(task);
  if (result.status === "written") {
    summary.written += 1;
    console.log(`✓ ${result.label} (${(result.bytes / 1024).toFixed(1)} KB)`);
  } else if (result.status === "skipped") {
    summary.skipped += 1;
  } else {
    summary.failed += 1;
    console.error(`✗ ${result.label}: ${result.error}`);
    // 网关异常时整体冷却，避免连续瞬时失败耗尽重试预算
    console.error(`  冷却 ${FAIL_COOLDOWN_MS / 1000}s 后继续…`);
    await sleep(FAIL_COOLDOWN_MS);
  }
}

console.log(`\n完成：生成 ${summary.written}，跳过 ${summary.skipped}，失败 ${summary.failed}`);
if (summary.failed > 0) process.exitCode = 1;
