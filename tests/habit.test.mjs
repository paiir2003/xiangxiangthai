import assert from "node:assert/strict";
import test from "node:test";
import { buildWeekDays, countCurrentStreak, nextReminderTimestamp } from "../miniprogram/utils/habit.ts";

test("weekly check-in starts on Monday and marks today", () => {
  const today = new Date(2026, 7, 15, 12, 0, 0);
  const days = buildWeekDays(["2026-08-10", "2026-08-15"], today);
  assert.deepEqual(days.map((day) => day.key), ["2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13", "2026-08-14", "2026-08-15", "2026-08-16"]);
  assert.equal(days.filter((day) => day.checked).length, 2);
  assert.equal(days.find((day) => day.isToday)?.label, "六");
});

test("streak remains visible before today's check-in", () => {
  const today = new Date(2026, 7, 15, 9, 0, 0);
  assert.equal(countCurrentStreak(["2026-08-12", "2026-08-13", "2026-08-14"], today), 3);
  assert.equal(countCurrentStreak(["2026-08-13", "2026-08-14", "2026-08-15"], today), 3);
});

test("reminder time advances to tomorrow after today's time", () => {
  const result = nextReminderTimestamp("20:30", new Date(2026, 7, 15, 21, 0, 0));
  assert.equal(new Date(result * 1000).getDate(), 16);
  assert.equal(new Date(result * 1000).getHours(), 20);
  assert.equal(new Date(result * 1000).getMinutes(), 30);
});
