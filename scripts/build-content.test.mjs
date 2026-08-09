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
  assert.equal(bundle.items.length, 13);
  assert.equal(bundle.categories.length, 8);
  assert.ok(bundle.items.every((item) => item.variants.length >= 1));
  assert.equal(bundle.meta.containsUnreviewedContent, true);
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
