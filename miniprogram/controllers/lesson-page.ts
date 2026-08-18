import { audioService } from "../services/audio-service";
import { contentService } from "../services/content-service";
import { storageService } from "../services/storage-service";
import type { BreakdownPart, GenderPreference, ItemVariant, LearningItem } from "../types/content";
import { hasGenderExpressionDifference, selectVariant, transformBreakdown } from "../utils/learning";
import { getLessonRoute, getPackagedAudioResource, getQuizRoute } from "../utils/package-routing";

export function createLessonPage(): Record<string, unknown> & ThisType<any> {
  return {
    data: {
      lessonId: "",
      lessonTitle: "",
      itemIds: [] as string[],
      currentIndex: 0,
      currentNumber: 0,
      total: 0,
      percent: 0,
      item: null as LearningItem | null,
      variant: null as ItemVariant | null,
      breakdown: [] as BreakdownPart[],
      gender: "male" as GenderPreference,
      showGenderSwitch: false,
      favorite: false,
      audioState: "idle" as "idle" | "loading" | "playing",
      audioSpeed: "" as "" | "normal" | "slow",
      nextButtonText: "下一句",
    },

    onShareAppMessage() {
      const itemId = this.data.item?.id || "";
      return {
        title: this.data.lessonTitle ? `一起学习「${this.data.lessonTitle}」` : "一起学实用泰语",
        path: this.data.lessonId ? getLessonRoute(this.data.lessonId, itemId) : "/pages/home/index",
      };
    },

    onShareTimeline() {
      return {
        title: this.data.lessonTitle ? `一起学习「${this.data.lessonTitle}」` : "一起学实用泰语",
      };
    },

    onLoad(query: { lessonId?: string; itemId?: string; restart?: string }) {
      const bundle = contentService.getBundle();
      const lesson = bundle.lessons.find((entry) => entry.id === query.lessonId);
      if (!lesson) {
        wx.showToast({ title: "暂无课程", icon: "none" });
        return;
      }
      const savedItemId = storageService.getLessonPosition(lesson.id);
      const initialItemId = query.restart === "1" ? "" : (query.itemId || savedItemId);
      const initialIndex = initialItemId ? Math.max(lesson.itemIds.indexOf(initialItemId), 0) : 0;
      this.setData({ lessonId: lesson.id, lessonTitle: lesson.title, itemIds: lesson.itemIds, total: lesson.itemIds.length, gender: storageService.getGender() });
      this.showItem(initialIndex);
    },

    onUnload() {
      audioService.destroy();
    },

    showItem(index: number) {
      audioService.stop();
      const bundle = contentService.getBundle();
      const itemId = this.data.itemIds[index];
      const item = bundle.items.find((entry) => entry.id === itemId);
      if (!item) return;
      const progress = storageService.getProgress();
      const variant = selectVariant(item, storageService.getGender());
      storageService.setLastPosition(this.data.lessonId, item.id);
      this.setData({
        currentIndex: index,
        currentNumber: index + 1,
        percent: this.data.total ? (index + 1) / this.data.total * 100 : 0,
        item,
        variant,
        breakdown: transformBreakdown(item.breakdown, storageService.getGender()).filter((part) => variant.thai.includes(part.thai)),
        showGenderSwitch: hasGenderExpressionDifference(item),
        favorite: progress.favorites.includes(item.id),
        audioState: "idle",
        audioSpeed: "",
        nextButtonText: index + 1 >= this.data.itemIds.length ? "开始测试" : "下一句",
      });
    },

    onPlay(event: { detail: { speed: "normal" | "slow" } }) {
      if (!this.data.variant) return;
      const speed = event.detail.speed;
      if (this.data.audioState === "playing" && this.data.audioSpeed === speed) {
        audioService.stop();
        return;
      }
      const resource = getPackagedAudioResource(this.data.variant.audio[speed], this.data.lessonId);
      audioService.play(resource, {
        onLoading: () => this.setData({ audioState: "loading", audioSpeed: speed }),
        onPlaying: () => this.setData({ audioState: "playing" }),
        onIdle: () => this.setData({ audioState: "idle", audioSpeed: "" }),
        onError: () => this.setData({ audioState: "idle", audioSpeed: "" }),
      });
    },

    onFavorite() {
      if (!this.data.item) return;
      const progress = storageService.toggleFavorite(this.data.item.id);
      this.setData({ favorite: progress.favorites.includes(this.data.item.id) });
    },

    chooseGender(event: { currentTarget: { dataset: { gender: GenderPreference } } }) {
      audioService.stop();
      const gender = event.currentTarget.dataset.gender;
      storageService.setGender(gender);
      this.setData({ gender });
      this.showItem(this.data.currentIndex);
    },

    previousItem() {
      if (this.data.currentIndex <= 0) return;
      this.showItem(this.data.currentIndex - 1);
    },

    nextItem() {
      if (this.data.item) storageService.markItem(this.data.item.id, this.data.lessonId, "known");
      if (this.data.currentIndex + 1 >= this.data.itemIds.length) {
        wx.navigateTo({ url: getQuizRoute(this.data.lessonId) });
        return;
      }
      this.showItem(this.data.currentIndex + 1);
    },
  };
}
