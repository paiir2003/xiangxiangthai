import assert from "node:assert/strict";
import test from "node:test";
import { buildAchievements } from "../miniprogram/utils/achievement-rules.ts";

test("achievement rules derive earned and in-progress states", () => {
  const achievements = buildAchievements({ studiedCount: 5, favoriteCount: 2, completedLessonCount: 1, completedCategoryCount: 0, totalCategoryCount: 8, streakDays: 1 });
  assert.equal(achievements.length, 9);
  assert.equal(achievements.find((item) => item.id === "first-study")?.status, "earned");
  assert.equal(achievements.find((item) => item.id === "favorites-10")?.status, "inProgress");
  assert.equal(achievements.find((item) => item.id === "thai-traveler")?.status, "locked");
});

test("unstarted achievements stay locked and progress is capped", () => {
  const achievements = buildAchievements({ studiedCount: 0, favoriteCount: 0, completedLessonCount: 0, completedCategoryCount: 0, totalCategoryCount: 8, streakDays: 0 });
  assert.ok(achievements.every((item) => item.progressPercent >= 0 && item.progressPercent <= 100));
  assert.ok(achievements.every((item) => item.status === "locked"));
});
