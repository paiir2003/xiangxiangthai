import type { ContentBundle, LocalProgress } from "../types/content";
import { countCurrentStreak } from "./habit";
import { lessonProgress } from "./learning";
import { buildAchievements, type AchievementView } from "./achievement-rules";
export type { AchievementView } from "./achievement-rules";

export interface LearningSummary {
  studiedCount: number;
  favoriteCount: number;
  completedLessonCount: number;
  completedCategoryCount: number;
  totalCategoryCount: number;
  streakDays: number;
  achievements: AchievementView[];
  earnedAchievementCount: number;
}

export function buildLearningSummary(bundle: ContentBundle, progress: LocalProgress, checkInDates: string[]): LearningSummary {
  const completedLessons = bundle.lessons.filter((lesson) => {
    const value = lessonProgress(lesson.itemIds, progress.itemStates);
    return value.total > 0 && value.studied === value.total;
  });
  const completedLessonIds = new Set(completedLessons.map((lesson) => lesson.id));
  const completedCategoryCount = bundle.categories.filter((category) => {
    const lessons = bundle.lessons.filter((lesson) => lesson.categoryId === category.id);
    return lessons.length > 0 && lessons.every((lesson) => completedLessonIds.has(lesson.id));
  }).length;
  const studiedCount = Object.keys(progress.itemStates).length;
  const favoriteCount = progress.favorites.length;
  const completedLessonCount = completedLessons.length;
  const totalCategoryCount = bundle.categories.length;
  const streakDays = countCurrentStreak(checkInDates);
  const achievements = buildAchievements({ studiedCount, favoriteCount, completedLessonCount, completedCategoryCount, totalCategoryCount, streakDays });
  return {
    studiedCount,
    favoriteCount,
    completedLessonCount,
    completedCategoryCount,
    totalCategoryCount,
    streakDays,
    achievements,
    earnedAchievementCount: achievements.filter((achievement) => achievement.status === "earned").length,
  };
}
