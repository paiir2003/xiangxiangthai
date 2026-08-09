import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { lessonProgress } from "../../utils/learning";

Page({
  data: {
    dailyCount: 0,
    dailyPercent: 0,
    continueTitle: "开始第一课",
    continueProgress: "0 / 0",
    continueLessonId: "",
    categories: [] as Array<{ id: string; title: string; description: string }>,
    updateNotice: "",
  },

  onShow() {
    if (!storageService.isOnboardingComplete()) {
      wx.redirectTo({ url: "/pages/onboarding/index" });
      return;
    }
    this.refresh();
    contentService.syncRemote()
      .then((result) => {
        if (result.updated) {
          this.setData({ updateNotice: "课程内容已更新" });
          this.refresh();
        }
      })
      .catch(() => this.setData({ updateNotice: "正在使用本地课程" }));
  },

  refresh() {
    const bundle = contentService.getBundle();
    const progress = storageService.getProgress();
    const lesson = bundle.lessons.find((entry) => entry.id === progress.lastLessonId) || bundle.lessons[0];
    const current = lesson ? lessonProgress(lesson.itemIds, progress.itemStates) : { studied: 0, total: 0 };
    this.setData({
      dailyCount: Math.min(progress.daily.completedItemIds.length, 5),
      dailyPercent: Math.min(progress.daily.completedItemIds.length / 5 * 100, 100),
      continueTitle: lesson?.title || "暂无课程",
      continueProgress: `${current.studied} / ${current.total}`,
      continueLessonId: lesson?.id || "",
      categories: bundle.categories.filter((entry) => entry.id !== "cat_pronunciation").slice(0, 4),
    });
  },

  continueLearning() {
    if (this.data.continueLessonId) wx.navigateTo({ url: `/pages/lesson/index?lessonId=${this.data.continueLessonId}` });
  },

  openCategory() {
    wx.switchTab({ url: "/pages/learn/index" });
  },
});
