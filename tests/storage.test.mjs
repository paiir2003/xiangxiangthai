import assert from "node:assert/strict";
import test from "node:test";
import { normalizeProgress, updateLessonPosition } from "../miniprogram/utils/progress.ts";

test("legacy recent position migrates to a per-lesson checkpoint", () => {
  const progress = normalizeProgress({
    itemStates: { a1: "known" },
    favorites: [],
    history: ["a1"],
    daily: { date: "2026-08-15", completedItemIds: ["a1"] },
    lastLessonId: "lesson-a",
    lastItemId: "a1",
  }, "2026-08-15");

  assert.deepEqual(progress.lessonPositions, { "lesson-a": "a1" });
  assert.equal("history" in progress, false);
  assert.equal("lastItemId" in progress, false);
});

test("each lesson keeps an independent resume position", () => {
  const progress = normalizeProgress(null, "2026-08-15");
  updateLessonPosition(progress, "lesson-a", "a2");
  updateLessonPosition(progress, "lesson-b", "b3");

  assert.equal(progress.lessonPositions["lesson-a"], "a2");
  assert.equal(progress.lessonPositions["lesson-b"], "b3");
  assert.equal(progress.lastLessonId, "lesson-b");
});
