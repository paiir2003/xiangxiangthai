import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildBundle, validateSource } from "./build-content.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = JSON.parse(await fs.readFile(path.join(projectRoot, "content", "source", "content-source.json"), "utf8"));

test("sample content validates and builds", () => {
  validateSource(source);
  const bundle = buildBundle(source, "test-version");
  assert.equal(bundle.items.length, 105);
  assert.equal(bundle.categories.length, 8);
  assert.equal(bundle.lessons.length, 21);
  assert.ok(bundle.lessons.every((lesson) => lesson.itemIds.length === 5));
  assert.equal(bundle.items.reduce((count, item) => count + item.variants.length, 0), 200);
  assert.ok(bundle.items.every((item) => item.variants.every((variant) => variant.audio.slow.path.endsWith("-slow.mp3"))));
  assert.ok(bundle.items.every((item) => item.variants.length >= 1));
  assert.ok(bundle.items.every((item) => item.breakdown.length >= 1));
  assert.ok(bundle.items.every((item) => item.variants.every((variant) => !("chinesePronunciation" in variant))));
  assert.equal(bundle.meta.containsUnreviewedContent, false);
});

test("duplicate item IDs are rejected", () => {
  const invalid = structuredClone(source);
  invalid.items.push(structuredClone(invalid.items[0]));
  assert.throws(() => validateSource(invalid), /ID 重复/);
});

test("missing audio references are rejected", () => {
  const invalid = structuredClone(source);
  invalid.variants[0].audioNormalId = "missing_audio";
  assert.throws(() => validateSource(invalid), /普通音频不存在/);
});

test("missing word breakdown is rejected", () => {
  const invalid = structuredClone(source);
  invalid.breakdown = invalid.breakdown.filter((part) => part.itemId !== invalid.items[0].id);
  assert.throws(() => validateSource(invalid), /没有词语拆解/);
});
