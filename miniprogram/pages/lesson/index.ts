import { audioService } from "../../services/audio-service";
import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import type { BreakdownPart, GenderPreference, ItemVariant, LearningItem } from "../../types/content";
import { selectVariant } from "../../utils/learning";

Page({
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
    favorite: false,
    nextButtonText: "下一句",
  },

  onLoad(query: { lessonId?: string; itemId?: string }) {
    const bundle = contentService.getBundle();
    const lesson = bundle.lessons.find((entry) => entry.id === query.lessonId) || bundle.lessons[0];
    if (!lesson) {
      wx.showToast({ title: "暂无课程", icon: "none" });
      return;
    }
    const initialIndex = query.itemId ? Math.max(lesson.itemIds.indexOf(query.itemId), 0) : 0;
    this.setData({ lessonId: lesson.id, lessonTitle: lesson.title, itemIds: lesson.itemIds, total: lesson.itemIds.length, gender: storageService.getGender() });
    this.showItem(initialIndex);
  },

  onUnload() {
    audioService.destroy();
  },

  showItem(index: number) {
    const bundle = contentService.getBundle();
    const itemId = this.data.itemIds[index];
    const item = bundle.items.find((entry) => entry.id === itemId);
    if (!item) return;
    const progress = storageService.getProgress();
    const variant = selectVariant(item, storageService.getGender());
    this.setData({
      currentIndex: index,
      currentNumber: index + 1,
      percent: this.data.total ? (index + 1) / this.data.total * 100 : 0,
      item,
      variant,
      breakdown: item.breakdown.filter((part) => variant.thai.includes(part.thai)),
      favorite: progress.favorites.includes(item.id),
      nextButtonText: index + 1 >= this.data.itemIds.length ? "开始测试" : "下一句",
    });
  },

  onPlay() {
    if (!this.data.variant) return;
    audioService.play(this.data.variant.audio.normal);
  },

  onFavorite() {
    if (!this.data.item) return;
    const progress = storageService.toggleFavorite(this.data.item.id);
    this.setData({ favorite: progress.favorites.includes(this.data.item.id) });
  },

  chooseGender(event: { currentTarget: { dataset: { gender: GenderPreference } } }) {
    const gender = event.currentTarget.dataset.gender;
    storageService.setGender(gender);
    this.setData({ gender });
    this.showItem(this.data.currentIndex);
  },

  nextItem() {
    if (this.data.item) storageService.markItem(this.data.item.id, this.data.lessonId, "known");
    if (this.data.currentIndex + 1 >= this.data.itemIds.length) {
      wx.navigateTo({ url: `/pages/quiz/index?lessonId=${this.data.lessonId}` });
      return;
    }
    this.showItem(this.data.currentIndex + 1);
  },
});
