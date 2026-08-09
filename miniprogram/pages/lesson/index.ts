import { audioService } from "../../services/audio-service";
import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import type { ItemVariant, LearningItem, LearningState } from "../../types/content";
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
    favorite: false,
    learningState: "" as LearningState | "",
  },

  onLoad(query: { lessonId?: string }) {
    const bundle = contentService.getBundle();
    const lesson = bundle.lessons.find((entry) => entry.id === query.lessonId) || bundle.lessons[0];
    if (!lesson) {
      wx.showToast({ title: "暂无课程", icon: "none" });
      return;
    }
    this.setData({ lessonId: lesson.id, lessonTitle: lesson.title, itemIds: lesson.itemIds, total: lesson.itemIds.length });
    this.showItem(0);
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
    this.setData({
      currentIndex: index,
      currentNumber: index + 1,
      percent: this.data.total ? (index + 1) / this.data.total * 100 : 0,
      item,
      variant: selectVariant(item, storageService.getGender()),
      favorite: progress.favorites.includes(item.id),
      learningState: progress.itemStates[item.id] || "",
    });
  },

  onPlay(event: { detail: { speed: "normal" | "slow" } }) {
    if (!this.data.variant) return;
    audioService.play(this.data.variant.audio[event.detail.speed]);
  },

  onFavorite() {
    if (!this.data.item) return;
    const progress = storageService.toggleFavorite(this.data.item.id);
    this.setData({ favorite: progress.favorites.includes(this.data.item.id) });
  },

  onMark(event: { detail: { state: LearningState } }) {
    if (!this.data.item) return;
    storageService.markItem(this.data.item.id, this.data.lessonId, event.detail.state);
    this.setData({ learningState: event.detail.state });
  },

  nextItem() {
    if (this.data.currentIndex + 1 >= this.data.itemIds.length) {
      wx.showToast({ title: "本课已完成", icon: "success" });
      return;
    }
    this.showItem(this.data.currentIndex + 1);
  },
});
