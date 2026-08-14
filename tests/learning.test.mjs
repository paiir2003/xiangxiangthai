import assert from "node:assert/strict";
import test from "node:test";
import content from "../cloud-dist/v2026.08.006/content.json" with { type: "json" };
import { buildLessonQuiz, buildQuizSummary, hasGenderExpressionDifference, lessonProgress, searchItems, selectContinueLesson, selectVariant, todayKey } from "../miniprogram/utils/learning.ts";
import { getCoursePackageName, getLessonRoute, getPackagedAudioResource } from "../miniprogram/utils/package-routing.ts";

test("gender-specific variants and neutral fallback are selected", () => {
  const greeting = content.items.find((item) => item.id === "item_basic_001");
  const pronunciation = content.items.find((item) => item.id === "item_pron_001");
  assert.equal(selectVariant(greeting, "female").type, "女性");
  assert.equal(selectVariant(pronunciation, "female").type, "中性");
});

test("gender switch is only needed when expressions differ", () => {
  const greeting = content.items.find((item) => item.id === "item_basic_001");
  const pronunciation = content.items.find((item) => item.id === "item_pron_001");
  assert.equal(hasGenderExpressionDifference(greeting), true);
  assert.equal(hasGenderExpressionDifference(pronunciation), false);
});

test("quiz summary reports score and wrong count safely", () => {
  assert.deepEqual(buildQuizSummary(4, 5), { score: 4, total: 5, wrongCount: 1, percent: 80 });
  assert.deepEqual(buildQuizSummary(8, 5), { score: 5, total: 5, wrongCount: 0, percent: 100 });
});

test("course routes and audio paths stay inside the matching subpackage", () => {
  assert.equal(getCoursePackageName("lesson_food_01"), "dining");
  assert.equal(getCoursePackageName("lesson_stay_03"), "essentials");
  assert.equal(getLessonRoute("lesson_transport_01", "item_transport_001"), "/packages/travel/pages/lesson/index?lessonId=lesson_transport_01&itemId=item_transport_001");
  assert.equal(
    getPackagedAudioResource({ id: "a", path: "audio/item_basic_001/male-normal.mp3", available: true }, "lesson_basic_01").path,
    "packages/foundation/audio/item_basic_001/male-normal.mp3",
  );
});

test("Chinese search finds expected sample content", () => {
  assert.equal(searchItems(content, "不要辣")[0].id, "item_food_002");
  assert.equal(searchItems(content, "机场")[0].id, "item_transport_001");
  assert.equal(searchItems(content, "LINE")[0].id, "item_night_003");
});

test("lesson progress counts studied items", () => {
  assert.deepEqual(lessonProgress(["a", "b", "c"], { a: "known", c: "review" }), { studied: 2, total: 3 });
});

test("continue learning advances after the previous lesson is complete", () => {
  const lessons = [
    { id: "lesson-a", itemIds: ["a1", "a2"] },
    { id: "lesson-b", itemIds: ["b1", "b2"] },
  ];
  assert.equal(selectContinueLesson(lessons, { a1: "known" }, "lesson-a")?.id, "lesson-a");
  assert.equal(selectContinueLesson(lessons, { a1: "known", a2: "known" }, "lesson-a")?.id, "lesson-b");
});

test("today key uses local calendar date", () => {
  assert.equal(todayKey(new Date(2026, 7, 9, 8, 0, 0)), "2026-08-09");
});

test("lesson quiz includes every lesson item with four unique options", () => {
  const questions = buildLessonQuiz(content, "lesson_basic_01", "male");
  const lessonItemIds = new Set(content.lessons.find((lesson) => lesson.id === "lesson_basic_01").itemIds);
  assert.equal(questions.length, 5);
  assert.ok(questions.every((question) => question.options.length === 4));
  assert.ok(questions.every((question) => new Set(question.options.map((option) => option.itemId)).size === 4));
  assert.ok(questions.every((question) => question.options.some((option) => option.itemId === question.correctItemId)));
  assert.ok(questions.every((question) => question.options.every((option) => lessonItemIds.has(option.itemId))));
});

test("every release lesson generates a five-question quiz", () => {
  for (const { id: lessonId } of content.lessons) {
    const questions = buildLessonQuiz(content, lessonId, "female");
    assert.equal(questions.length, 5);
    assert.ok(questions.every((question) => question.options.length === 4));
  }
});
