import assert from "node:assert/strict";
import test from "node:test";
import content from "../content/generated/v2026.08.002/content.json" with { type: "json" };
import { lessonProgress, searchItems, selectVariant, todayKey } from "../miniprogram/utils/learning.ts";

test("gender-specific variants and neutral fallback are selected", () => {
  const greeting = content.items.find((item) => item.id === "item_basic_001");
  const pronunciation = content.items.find((item) => item.id === "item_pron_001");
  assert.equal(selectVariant(greeting, "female").type, "女性");
  assert.equal(selectVariant(pronunciation, "female").type, "中性");
});

test("Chinese search finds expected sample content", () => {
  assert.equal(searchItems(content, "不要辣")[0].id, "item_food_002");
  assert.equal(searchItems(content, "机场")[0].id, "item_transport_001");
  assert.equal(searchItems(content, "LINE")[0].id, "item_night_003");
});

test("lesson progress counts studied items", () => {
  assert.deepEqual(lessonProgress(["a", "b", "c"], { a: "known", c: "review" }), { studied: 2, total: 3 });
});

test("today key uses local calendar date", () => {
  assert.equal(todayKey(new Date(2026, 7, 9, 8, 0, 0)), "2026-08-09");
});
