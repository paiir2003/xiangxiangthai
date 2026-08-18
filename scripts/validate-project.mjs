import fs from "node:fs/promises";
import path from "node:path";
import { stripTypeScriptTypes } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const miniRoot = path.join(projectRoot, "miniprogram");
const errors = [];

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

const files = await walk(miniRoot);
for (const file of files.filter((entry) => entry.endsWith(".json"))) {
  try {
    JSON.parse(await fs.readFile(file, "utf8"));
  } catch (error) {
    errors.push(`${path.relative(projectRoot, file)} JSON 无法解析：${error.message}`);
  }
}

for (const file of files.filter((entry) => entry.endsWith(".ts"))) {
  let source;
  try {
    source = stripTypeScriptTypes(await fs.readFile(file, "utf8"), { mode: "transform" });
  } catch (error) {
    errors.push(`${path.relative(projectRoot, file)} TypeScript 无法转换：${error.message}`);
    continue;
  }
  const result = spawnSync(process.execPath, ["--input-type=module", "--check"], {
    encoding: "utf8",
    input: source,
  });
  if (result.status !== 0) errors.push(`${path.relative(projectRoot, file)} TypeScript 语法错误：${result.stderr.trim()}`);
}

const appConfig = JSON.parse(await fs.readFile(path.join(miniRoot, "app.json"), "utf8"));
const configuredPages = [
  ...appConfig.pages,
  ...(appConfig.subpackages || []).flatMap((subpackage) => subpackage.pages.map((page) => `${subpackage.root}/${page}`)),
];
for (const page of configuredPages) {
  for (const extension of [".ts", ".json", ".wxml", ".wxss"]) {
    const file = path.join(miniRoot, `${page}${extension}`);
    try {
      await fs.access(file);
    } catch {
      errors.push(`页面文件缺失：${path.relative(projectRoot, file)}`);
    }
  }
}

for (const configFile of files.filter((entry) => entry.endsWith(".json") && entry !== path.join(miniRoot, "app.json"))) {
  const config = JSON.parse(await fs.readFile(configFile, "utf8"));
  for (const componentPath of Object.values(config.usingComponents || {})) {
    const relative = String(componentPath).replace(/^\//, "");
    for (const extension of [".ts", ".json", ".wxml", ".wxss"]) {
      const file = path.join(miniRoot, `${relative}${extension}`);
      try {
        await fs.access(file);
      } catch {
        errors.push(`组件文件缺失：${path.relative(projectRoot, file)}`);
      }
    }
  }
}

for (const file of files.filter((entry) => entry.endsWith(".ts") || entry.endsWith(".wxml"))) {
  const source = await fs.readFile(file, "utf8");
  for (const [, assetPath] of source.matchAll(/["'](\/assets\/[^"']+)["']/g)) {
    try {
      await fs.access(path.join(miniRoot, assetPath.replace(/^\//, "")));
    } catch {
      errors.push(`${path.relative(projectRoot, file)} 引用了不存在的静态资源：${assetPath}`);
    }
  }
}

const manifest = JSON.parse(await fs.readFile(path.join(projectRoot, "cloud-dist", "current.json"), "utf8"));
const bundle = JSON.parse(await fs.readFile(path.join(projectRoot, "cloud-dist", manifest.contentFile), "utf8"));
const packageByLessonPrefix = {
  basic: "basic", nightlife: "nightlife", visa: "visa", money: "money", travel: "travel",
  transport: "transport", stay: "stay", numbers: "numbers", time: "time", weather: "weather",
  convenience: "convenience", shopping: "shopping", attractions: "attractions", food: "food",
  nightmarket: "nightmarket", social: "social", spa: "spa", festival: "festival",
  emergency: "emergency", health: "health",
};
if (manifest.contentVersion !== bundle.meta.contentVersion) errors.push("current.json 与内容版本不一致");
if (manifest.counts.items !== bundle.items.length) errors.push("current.json 学习卡数量不一致");
if (manifest.counts.lessons !== bundle.lessons.length) errors.push("current.json 课程数量不一致");
for (const item of bundle.items) {
  for (const variant of item.variants) {
    for (const audio of Object.values(variant.audio || {})) {
      if (!audio?.available || /^https:\/\//.test(audio.path)) continue;
      const lessonPrefix = item.lessonId.split("_")[1] || "";
      const packageName = packageByLessonPrefix[lessonPrefix];
      const packagedPath = packageName ? path.join("packages", packageName, audio.path) : audio.path;
      try {
        await fs.access(path.join(miniRoot, packagedPath.replace(/^\//, "")));
      } catch {
        errors.push(`LearningItem ${item.id} 标记音频可用，但文件不存在：${packagedPath}`);
      }
    }
  }
}

if (errors.length) {
  console.error(`项目校验失败（${errors.length} 项）：\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

console.log(`项目校验通过：${configuredPages.length} 个页面，${bundle.items.length} 条学习卡，内容版本 ${manifest.contentVersion}。`);
