import type { LocalProgress } from "../types/content";

export type StoredProgress = Partial<LocalProgress> & {
  history?: string[];
  lastItemId?: string;
};

export function normalizeProgress(stored: StoredProgress | null, currentDate: string): LocalProgress {
  if (!stored || !stored.itemStates) {
    return {
      itemStates: {},
      favorites: [],
      daily: { date: currentDate, completedItemIds: [] },
      lessonPositions: {},
      lastLessonId: "",
    };
  }
  const lessonPositions = { ...(stored.lessonPositions || {}) };
  if (stored.lastLessonId && stored.lastItemId && !lessonPositions[stored.lastLessonId]) {
    lessonPositions[stored.lastLessonId] = stored.lastItemId;
  }
  return {
    itemStates: stored.itemStates,
    favorites: Array.isArray(stored.favorites) ? stored.favorites : [],
    daily: stored.daily?.date === currentDate
      ? stored.daily
      : { date: currentDate, completedItemIds: [] },
    lessonPositions,
    lastLessonId: stored.lastLessonId || "",
  };
}

export function updateLessonPosition(progress: LocalProgress, lessonId: string, itemId: string): LocalProgress {
  progress.lessonPositions[lessonId] = itemId;
  progress.lastLessonId = lessonId;
  return progress;
}
