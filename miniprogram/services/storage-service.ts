import type { GenderPreference, LearningState, LocalProgress } from "../types/content";
import { todayKey } from "../utils/learning";
import { normalizeProgress, updateLessonPosition, type StoredProgress } from "../utils/progress";

const KEYS = {
  gender: "xxthai.gender",
  onboarding: "xxthai.onboarding",
  progress: "xxthai.progress",
  cachedContent: "xxthai.cachedContent",
  checkInDates: "xxthai.checkInDates",
} as const;

const emptyProgress = (): LocalProgress => ({
  itemStates: {},
  favorites: [],
  daily: { date: todayKey(), completedItemIds: [] },
  lessonPositions: {},
  lastLessonId: "",
});

export const storageService = {
  isOnboardingComplete(): boolean {
    return wx.getStorageSync<boolean>(KEYS.onboarding) === true;
  },

  completeOnboarding(gender: GenderPreference): void {
    wx.setStorageSync(KEYS.gender, gender);
    wx.setStorageSync(KEYS.onboarding, true);
  },

  getGender(): GenderPreference {
    return wx.getStorageSync<GenderPreference>(KEYS.gender) || "male";
  },

  setGender(gender: GenderPreference): void {
    wx.setStorageSync(KEYS.gender, gender);
  },

  setLastPosition(lessonId: string, itemId: string): void {
    const progress = this.getProgress();
    this.saveProgress(updateLessonPosition(progress, lessonId, itemId));
  },

  getLessonPosition(lessonId: string): string {
    return this.getProgress().lessonPositions[lessonId] || "";
  },

  getProgress(): LocalProgress {
    const stored = wx.getStorageSync<StoredProgress>(KEYS.progress);
    return stored ? normalizeProgress(stored, todayKey()) : emptyProgress();
  },

  saveProgress(progress: LocalProgress): void {
    wx.setStorageSync(KEYS.progress, progress);
  },

  markItem(itemId: string, lessonId: string, state: LearningState): LocalProgress {
    const progress = this.getProgress();
    progress.itemStates[itemId] = state;
    updateLessonPosition(progress, lessonId, itemId);
    if (!progress.daily.completedItemIds.includes(itemId)) progress.daily.completedItemIds.push(itemId);
    this.saveProgress(progress);
    return progress;
  },

  toggleFavorite(itemId: string): LocalProgress {
    const progress = this.getProgress();
    progress.favorites = progress.favorites.includes(itemId)
      ? progress.favorites.filter((id) => id !== itemId)
      : [...progress.favorites, itemId];
    this.saveProgress(progress);
    return progress;
  },

  getCheckInDates(): string[] {
    const value = wx.getStorageSync<string[]>(KEYS.checkInDates);
    return Array.isArray(value) ? [...new Set(value.filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item)))].sort() : [];
  },

  addCheckIn(date: string): string[] {
    const dates = [...new Set([...this.getCheckInDates(), date])].sort();
    wx.setStorageSync(KEYS.checkInDates, dates);
    return dates;
  },

  clearUserData(): void {
    wx.removeStorageSync(KEYS.gender);
    wx.removeStorageSync(KEYS.onboarding);
    wx.removeStorageSync(KEYS.progress);
    wx.removeStorageSync(KEYS.checkInDates);
  },

  getCachedContent<T>(): T | null {
    return wx.getStorageSync<T>(KEYS.cachedContent) || null;
  },

  setCachedContent(value: unknown): void {
    wx.setStorageSync(KEYS.cachedContent, value);
  },
};
