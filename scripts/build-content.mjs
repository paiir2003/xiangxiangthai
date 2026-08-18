import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function splitIds(value) {
  if (!value) return [];
  return String(value).split("|").map((part) => part.trim()).filter(Boolean);
}

function requireText(value, label, errors) {
  if (value === null || value === undefined || String(value).trim() === "") errors.push(`${label} 不能为空`);
}

function indexUnique(rows, label, errors) {
  const index = new Map();
  for (const row of rows) {
    requireText(row.id, `${label}.id`, errors);
    if (!row.id) continue;
    if (index.has(row.id)) errors.push(`${label} ID 重复：${row.id}`);
    index.set(row.id, row);
  }
  return index;
}

export function validateSource(source) {
  const errors = [];
  const requiredCollections = ["categories", "lessons", "items", "variants", "breakdown", "dialogues", "dialogueTurns", "audio"];
  for (const key of requiredCollections) {
    if (!Array.isArray(source[key])) errors.push(`缺少数组：${key}`);
  }
  if (errors.length) throw new Error(errors.join("\n"));

  const categories = indexUnique(source.categories, "Category", errors);
  const lessons = indexUnique(source.lessons, "Lesson", errors);
  const items = indexUnique(source.items, "LearningItem", errors);
  const variants = indexUnique(source.variants, "Variant", errors);
  const dialogues = indexUnique(source.dialogues, "Dialogue", errors);
  const audio = indexUnique(source.audio, "Audio", errors);

  for (const category of source.categories) {
    requireText(category.title, `Category ${category.id}.title`, errors);
    requireText(category.status, `Category ${category.id}.status`, errors);
  }

  for (const lesson of source.lessons) {
    if (!categories.has(lesson.categoryId)) errors.push(`Lesson ${lesson.id} 引用了不存在的 Category：${lesson.categoryId}`);
    requireText(lesson.title, `Lesson ${lesson.id}.title`, errors);
    const itemIds = splitIds(lesson.itemIds);
    if (!itemIds.length) errors.push(`Lesson ${lesson.id} 没有学习卡`);
    for (const itemId of itemIds) if (!items.has(itemId)) errors.push(`Lesson ${lesson.id} 引用了不存在的 LearningItem：${itemId}`);
    for (const dialogueId of splitIds(lesson.dialogueIds)) if (!dialogues.has(dialogueId)) errors.push(`Lesson ${lesson.id} 引用了不存在的 Dialogue：${dialogueId}`);
  }

  for (const item of source.items) {
    if (!lessons.has(item.lessonId)) errors.push(`LearningItem ${item.id} 引用了不存在的 Lesson：${item.lessonId}`);
    requireText(item.chinese, `LearningItem ${item.id}.chinese`, errors);
    requireText(item.pronunciationMeta, `LearningItem ${item.id}.pronunciationMeta`, errors);
    requireText(item.reviewStatus, `LearningItem ${item.id}.reviewStatus`, errors);
    const itemVariants = source.variants.filter((variant) => variant.itemId === item.id);
    if (!itemVariants.length) errors.push(`LearningItem ${item.id} 没有表达变体`);
    const itemBreakdown = source.breakdown.filter((part) => part.itemId === item.id);
    if (!itemBreakdown.length) errors.push(`LearningItem ${item.id} 没有词语拆解`);
  }

  for (const variant of source.variants) {
    if (!items.has(variant.itemId)) errors.push(`Variant ${variant.id} 引用了不存在的 LearningItem：${variant.itemId}`);
    requireText(variant.thai, `Variant ${variant.id}.thai`, errors);
    requireText(variant.romanization, `Variant ${variant.id}.romanization（带声调罗马音）`, errors);
    if (!audio.has(variant.audioNormalId)) errors.push(`Variant ${variant.id} 普通音频不存在：${variant.audioNormalId}`);
  }

  for (const asset of source.audio) {
    if (!items.has(asset.itemId)) errors.push(`Audio ${asset.id} 引用了不存在的 LearningItem：${asset.itemId}`);
    requireText(asset.path, `Audio ${asset.id}.path`, errors);
  }

  for (const part of source.breakdown) {
    if (!items.has(part.itemId)) errors.push(`Breakdown 引用了不存在的 LearningItem：${part.itemId}`);
    requireText(part.thai, `Breakdown ${part.itemId}.thai`, errors);
    requireText(part.romanization, `Breakdown ${part.itemId}.romanization`, errors);
    requireText(part.chinese, `Breakdown ${part.itemId}.chinese`, errors);
    requireText(part.note, `Breakdown ${part.itemId}.note`, errors);
  }

  for (const dialogue of source.dialogues) {
    if (!lessons.has(dialogue.lessonId)) errors.push(`Dialogue ${dialogue.id} 引用了不存在的 Lesson：${dialogue.lessonId}`);
    const turns = source.dialogueTurns.filter((turn) => turn.dialogueId === dialogue.id);
    if (turns.length < 2 || turns.length > 4) errors.push(`Dialogue ${dialogue.id} 必须包含 2～4 轮，当前为 ${turns.length}`);
    for (const turn of turns) if (!items.has(turn.itemId)) errors.push(`Dialogue ${dialogue.id} 引用了不存在的 LearningItem：${turn.itemId}`);
  }

  if (errors.length) throw new Error(`内容校验失败（${errors.length} 项）：\n- ${errors.join("\n- ")}`);
  return { categories, lessons, items, variants, dialogues, audio };
}

export function buildBundle(source, contentVersion) {
  validateSource(source);
  const audioById = new Map(source.audio.map((asset) => [asset.id, asset]));
  const variantsByItem = new Map();
  for (const variant of source.variants) {
    const normal = audioById.get(variant.audioNormalId);
    const entry = {
      id: variant.id,
      type: variant.type,
      thai: variant.thai,
      romanization: variant.romanization,
      politenessNote: variant.politenessNote || "",
      audio: {
        normal: { id: normal.id, path: normal.path, available: normal.reviewStatus === "已通过" },
        slow: {
          id: normal.id.replace(/_normal$/, "_slow"),
          path: normal.path.replace(/-normal\.mp3$/, "-slow.mp3"),
          available: normal.reviewStatus === "已通过",
        },
      },
      reviewStatus: variant.reviewStatus,
    };
    if (!variantsByItem.has(variant.itemId)) variantsByItem.set(variant.itemId, []);
    variantsByItem.get(variant.itemId).push(entry);
  }

  const breakdownByItem = new Map();
  for (const part of source.breakdown) {
    if (!breakdownByItem.has(part.itemId)) breakdownByItem.set(part.itemId, []);
    breakdownByItem.get(part.itemId).push({
      order: Number(part.order), thai: part.thai, romanization: part.romanization,
      chinese: part.chinese, note: part.note || "", reviewStatus: part.reviewStatus,
    });
  }

  const turnsByDialogue = new Map();
  for (const turn of source.dialogueTurns) {
    if (!turnsByDialogue.has(turn.dialogueId)) turnsByDialogue.set(turn.dialogueId, []);
    turnsByDialogue.get(turn.dialogueId).push({
      order: Number(turn.order), role: turn.role, itemId: turn.itemId,
      variantType: turn.variantType || "按用户设置", note: turn.note || "",
    });
  }

  const bundle = {
    meta: {
      schemaVersion: 1,
      contentVersion,
      channel: "internal",
      containsUnreviewedContent: source.items.some((item) => item.reviewStatus !== "已审核"),
    },
    categories: source.categories.map((row) => ({
      id: row.id, title: row.title, description: row.description, order: Number(row.order), status: row.status, cover: row.cover || "",
    })),
    lessons: source.lessons.map((row) => ({
      id: row.id, categoryId: row.categoryId, title: row.title, summary: row.summary,
      order: Number(row.order), estimatedMinutes: Number(row.estimatedMinutes),
      itemIds: splitIds(row.itemIds), dialogueIds: splitIds(row.dialogueIds), status: row.status,
      unlock: row.unlock || { type: "free" },
    })),
    items: source.items.map((row) => ({
      id: row.id, lessonId: row.lessonId, order: Number(row.order), chinese: row.chinese,
      usageNote: row.usageNote, pronunciationMeta: row.pronunciationMeta,
      commonMistake: row.commonMistake || "", searchKeywords: splitIds(row.searchKeywords),
      tags: splitIds(row.tags), difficulty: row.difficulty, reviewStatus: row.reviewStatus,
      sourceNote: row.sourceNote || "", variants: variantsByItem.get(row.id) || [],
      breakdown: (breakdownByItem.get(row.id) || []).sort((a, b) => a.order - b.order),
    })),
    dialogues: source.dialogues.map((row) => ({
      id: row.id, lessonId: row.lessonId, title: row.title, context: row.context || "",
      order: Number(row.order), reviewStatus: row.reviewStatus,
      turns: (turnsByDialogue.get(row.id) || []).sort((a, b) => a.order - b.order),
    })),
  };
  return bundle;
}

async function writeJson(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function buildContent({ contentVersion = process.env.CONTENT_VERSION || "v2026.08.006" } = {}) {
  const sourcePath = path.join(projectRoot, "content", "source", "content-source.json");
  const source = JSON.parse(await fs.readFile(sourcePath, "utf8"));
  const bundle = buildBundle(source, contentVersion);
  const serialized = `${JSON.stringify(bundle, null, 2)}\n`;
  const counts = {
    categories: bundle.categories.length,
    lessons: bundle.lessons.length,
    items: bundle.items.length,
    dialogues: bundle.dialogues.length,
  };
  const versionManifest = {
    schemaVersion: 1,
    contentVersion,
    minimumAppVersion: "0.1.0",
    channel: "internal",
    containsUnreviewedContent: bundle.meta.containsUnreviewedContent,
    contentFile: "content.json",
    contentBytes: Buffer.byteLength(serialized),
    counts,
  };
  const currentManifest = { ...versionManifest, contentFile: `${contentVersion}/content.json` };

  await writeJson(path.join(projectRoot, "content", "generated", contentVersion, "content.json"), bundle);
  await writeJson(path.join(projectRoot, "cloud-dist", contentVersion, "content.json"), bundle);
  await writeJson(path.join(projectRoot, "cloud-dist", contentVersion, "manifest.json"), versionManifest);
  await writeJson(path.join(projectRoot, "cloud-dist", "current.json"), currentManifest);

  const fallbackDir = path.join(projectRoot, "miniprogram", "data", "fallback");
  await fs.mkdir(fallbackDir, { recursive: true });
  await fs.writeFile(path.join(fallbackDir, "content.ts"), `// Generated from the content workbook. Do not edit.\nconst content = ${JSON.stringify(bundle, null, 2)} as const;\nexport default content;\n`, "utf8");
  await fs.writeFile(path.join(fallbackDir, "manifest.ts"), `// Generated from the content workbook. Do not edit.\nexport default ${JSON.stringify(currentManifest, null, 2)} as const;\n`, "utf8");

  return { contentVersion, counts, containsUnreviewedContent: bundle.meta.containsUnreviewedContent };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const result = await buildContent();
    console.log(`内容构建完成：${result.contentVersion}，${result.counts.items} 条学习卡。`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
