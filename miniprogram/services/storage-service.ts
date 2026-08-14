import type { GenderPreference, LearningState, LocalProgress } from "../types/content";
import { todayKey } from "../utils/learning";

const KEYS = {
  gender: "xxthai.gender",
  onboarding: "xxthai.onboarding",
  progress: "xxthai.progress",
  cachedContent: "xxthai.cachedContent",
} as const;

const emptyProgress = (): LocalProgress => ({
  itemStates: {},
  favorites: [],
  history: [],
  daily: { date: todayKey(), completedItemIds: [] },
  lastLessonId: "",
  lastItemId: "",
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
    progress.lastLessonId = lessonId;
    progress.lastItemId = itemId;
    this.saveProgress(progress);
  },

  getProgress(): LocalProgress {
    const stored = wx.getStorageSync<LocalProgress>(KEYS.progress);
    const progress = stored && stored.itemStates ? stored : emptyProgress();
    if (!Array.isArray(progress.favorites)) progress.favorites = [];
    if (!Array.isArray(progress.history)) progress.history = Object.keys(progress.itemStates).reverse();
    if (progress.daily.date !== todayKey()) progress.daily = { date: todayKey(), completedItemIds: [] };
    return progress;
  },

  saveProgress(progress: LocalProgress): void {
    wx.setStorageSync(KEYS.progress, progress);
  },

  markItem(itemId: string, lessonId: string, state: LearningState): LocalProgress {
    const progress = this.getProgress();
    progress.itemStates[itemId] = state;
    progress.history = [itemId, ...progress.history.filter((id) => id !== itemId)].slice(0, 100);
    progress.lastItemId = itemId;
    progress.lastLessonId = lessonId;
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

  clearUserData(): void {
    wx.removeStorageSync(KEYS.gender);
    wx.removeStorageSync(KEYS.onboarding);
    wx.removeStorageSync(KEYS.progress);
  },

  getCachedContent<T>(): T | null {
    return wx.getStorageSync<T>(KEYS.cachedContent) || null;
  },

  setCachedContent(value: unknown): void {
    wx.setStorageSync(KEYS.cachedContent, value);
  },
};
