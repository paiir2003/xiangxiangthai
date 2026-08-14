import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { lessonProgress, searchItems, selectContinueLesson, selectVariant } from "../../utils/learning";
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

interface SearchResult {
  id: string;
  lessonId: string;
  chinese: string;
  thai: string;
  romanization: string;
}

Page({
  data: {
    dailyCount: 0,
    dailyPercent: 0,
    continueTitle: "开始第一课",
    continueProgress: "0 / 0",
    continueLessonId: "",
    continueItemId: "",
    categories: [] as SceneCard[],
    favoriteCount: 0,
    historyCount: 0,
    menuOpen: false,
    searchOpen: false,
    searchKeyword: "",
    searchResults: [] as SearchResult[],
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
    const lesson = selectContinueLesson(bundle.lessons, progress.itemStates, progress.lastLessonId);
    const current = lesson ? lessonProgress(lesson.itemIds, progress.itemStates) : { studied: 0, total: 0 };
    const categories = bundle.categories.map((category) => {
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
    this.setData({
      dailyCount: Math.min(progress.daily.completedItemIds.length, 5),
      dailyPercent: Math.min(progress.daily.completedItemIds.length / 5 * 100, 100),
      continueTitle: lesson?.title || "暂无课程",
      continueProgress: `${current.studied} / ${current.total}`,
      continueLessonId: lesson?.id || "",
      continueItemId: lesson?.id === progress.lastLessonId && current.studied < current.total ? progress.lastItemId : "",
      categories,
      favoriteCount: progress.favorites.length,
      historyCount: progress.history.length,
    });
  },

  continueLearning() {
    if (!this.data.continueLessonId) return;
    const itemQuery = this.data.continueItemId ? `&itemId=${this.data.continueItemId}` : "";
    wx.navigateTo({ url: `/pages/lesson/index?lessonId=${this.data.continueLessonId}${itemQuery}` });
  },

  openCategory(event: { currentTarget: { dataset: { lessonId: string } } }) {
    if (event.currentTarget.dataset.lessonId) wx.navigateTo({ url: `/pages/lesson/index?lessonId=${event.currentTarget.dataset.lessonId}` });
  },

  toggleMenu() {
    this.setData({ menuOpen: !this.data.menuOpen });
  },

  toggleSearch() {
    this.setData({ searchOpen: !this.data.searchOpen, menuOpen: false, searchKeyword: "", searchResults: [] });
  },

  onSearchInput(event: { detail: { value: string } }) {
    const searchKeyword = event.detail.value;
    const bundle = contentService.getBundle();
    const gender = storageService.getGender();
    const searchResults = searchItems(bundle, searchKeyword).slice(0, 30).map((item) => {
      const variant = selectVariant(item, gender);
      return { id: item.id, lessonId: item.lessonId, chinese: item.chinese, thai: variant.thai, romanization: variant.romanization };
    });
    this.setData({ searchKeyword, searchResults });
  },

  openSearchResult(event: { currentTarget: { dataset: { lessonId: string; itemId: string } } }) {
    wx.navigateTo({ url: `/pages/lesson/index?lessonId=${event.currentTarget.dataset.lessonId}&itemId=${event.currentTarget.dataset.itemId}` });
  },

  openFavorites() {
    this.setData({ menuOpen: false });
    wx.navigateTo({ url: "/pages/favorites/index" });
  },

  openHistory() {
    this.setData({ menuOpen: false });
    wx.navigateTo({ url: "/pages/history/index" });
  },

  openAbout() {
    this.setData({ menuOpen: false });
    wx.navigateTo({ url: "/pages/profile/index" });
  },
});
