import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { lessonProgress, selectContinueLesson } from "../../utils/learning";
import { buildWeekDays, countCurrentStreak, localDateKey, type WeekDayStatus } from "../../utils/habit";
import { getLessonRoute, isCategoryPackaged } from "../../utils/package-routing";
import { CATEGORY_COVERS } from "../../utils/scenes";

interface SceneCard {
  id: string;
  title: string;
  description: string;
  cover: string;
  lessonId: string;
  lessonCount: number;
  studiedLessonCount: number;
}

const HOME_SCENE_PREVIEW_COUNT = 5;

Page({
  data: {
    dailyCount: 0,
    dailyPercent: 0,
    continueTitle: "开始第一课",
    continueProgress: "0 / 0",
    continueLessonId: "",
    continueItemId: "",
    categories: [] as SceneCard[],
    displayedCategories: [] as SceneCard[],
    hiddenSceneCount: 0,
    hasMoreScenes: false,
    weekDays: [] as WeekDayStatus[],
    weekCheckInCount: 0,
    streakDays: 0,
    checkedInToday: false,
    updateNotice: "",
  },

  onShareAppMessage() {
    return {
      title: "象象泰语：每天学 5 句实用泰语",
      path: "/pages/home/index",
    };
  },

  onShareTimeline() {
    return {
      title: "象象泰语：每天学 5 句实用泰语",
    };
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
    const packagedLessons = bundle.lessons.filter((entry) => isCategoryPackaged(entry.categoryId));
    const lesson = selectContinueLesson(packagedLessons, progress.itemStates, progress.lastLessonId);
    const current = lesson ? lessonProgress(lesson.itemIds, progress.itemStates) : { studied: 0, total: 0 };
    const categories = bundle.categories
      .filter((category) => isCategoryPackaged(category.id))
      .map((category) => {
        const lessons = bundle.lessons.filter((entry) => entry.categoryId === category.id);
        const nextLesson = lessons.find((entry) => lessonProgress(entry.itemIds, progress.itemStates).studied < entry.itemIds.length) || lessons[0];
        const studiedLessonCount = lessons.filter((entry) => {
          const value = lessonProgress(entry.itemIds, progress.itemStates);
          return value.total > 0 && value.studied === value.total;
        }).length;
        return {
          id: category.id,
          title: category.title,
          description: category.description,
          cover: CATEGORY_COVERS[category.id] || "/assets/brand/avatar.jpg",
          lessonId: nextLesson?.id || "",
          lessonCount: lessons.length,
          studiedLessonCount,
        };
      });
    const checkInDates = storageService.getCheckInDates();
    const weekDays = buildWeekDays(checkInDates);
    this.setData({
      dailyCount: Math.min(progress.daily.completedItemIds.length, 5),
      dailyPercent: Math.min(progress.daily.completedItemIds.length / 5 * 100, 100),
      continueTitle: lesson?.title || "暂无课程",
      continueProgress: `${current.studied} / ${current.total}`,
      continueLessonId: lesson?.id || "",
      continueItemId: lesson ? progress.lessonPositions[lesson.id] || "" : "",
      categories,
      displayedCategories: categories.slice(0, HOME_SCENE_PREVIEW_COUNT),
      hiddenSceneCount: Math.max(0, categories.length - HOME_SCENE_PREVIEW_COUNT),
      hasMoreScenes: categories.length > HOME_SCENE_PREVIEW_COUNT,
      weekDays,
      weekCheckInCount: weekDays.filter((day) => day.checked).length,
      streakDays: countCurrentStreak(checkInDates),
      checkedInToday: checkInDates.includes(localDateKey()),
    });
  },

  continueLearning() {
    if (!this.data.continueLessonId) return;
    wx.navigateTo({ url: getLessonRoute(this.data.continueLessonId, this.data.continueItemId) });
  },

  openCategory(event: { currentTarget: { dataset: { categoryId: string } } }) {
    const categoryId = event.currentTarget.dataset.categoryId;
    if (categoryId) wx.navigateTo({ url: `/pages/learn/index?categoryId=${encodeURIComponent(categoryId)}` });
  },

  checkInToday() {
    if (this.data.checkedInToday) {
      wx.showToast({ title: "今天已经打卡", icon: "success" });
      return;
    }
    if (this.data.dailyCount < 5) {
      wx.showModal({
        title: "完成今日 5 句后打卡",
        content: `今天已学习 ${this.data.dailyCount} 句，还差 ${5 - this.data.dailyCount} 句。`,
        confirmText: "继续学习",
        success: (result) => { if (result.confirm) this.continueLearning(); },
      });
      return;
    }
    storageService.addCheckIn(localDateKey());
    this.refresh();
    wx.showToast({ title: "打卡成功", icon: "success" });
  },

  openProfile() {
    wx.navigateTo({ url: "/pages/profile/index" });
  },

  openSceneList() {
    wx.navigateTo({ url: "/pages/scene-list/index" });
  },
});
