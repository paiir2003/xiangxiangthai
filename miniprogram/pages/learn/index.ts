import { contentService } from "../../services/content-service";
import { searchItems } from "../../utils/learning";
import { getLessonRoute } from "../../utils/package-routing";
import { maxConsecutiveStreak } from "../../utils/habit";
import { storageService } from "../../services/storage-service";
import type { Lesson } from "../../types/content";

interface LessonView {
  id: string;
  title: string;
  summary: string;
  locked: boolean;
  unlockDays: number;
  unlockText: string;
}

interface CategoryView {
  id: string;
  title: string;
  description: string;
  lessons: LessonView[];
}

Page({
  data: {
    categories: [] as CategoryView[],
    searchKeyword: "",
    searchResults: [] as Array<{ id: string; lessonId: string; chinese: string; thai: string; locked: boolean; unlockText: string }>,
    filterCategoryId: "",
    singleCategory: false,
    showSearch: true,
  },

  onShareAppMessage() {
    return {
      title: "象象泰语：每天学 5 句实用泰语",
      path: "/pages/learn/index",
    };
  },

  onShareTimeline() {
    return {
      title: "象象泰语：每天学 5 句实用泰语",
    };
  },

  onLoad(options: { categoryId?: string }) {
    this.setData({ filterCategoryId: options.categoryId || "" });
  },

  onShow() {
    const bundle = contentService.getBundle();
    const maxStreak = maxConsecutiveStreak(storageService.getCheckInDates());
    const toView = (lesson: Lesson): LessonView => {
      const unlock = lesson.unlock || { type: "free" as const };
      const locked = unlock.type === "streak" && maxStreak < (unlock.days || 0);
      return {
        id: lesson.id,
        title: lesson.title,
        summary: lesson.summary,
        locked,
        unlockDays: unlock.type === "streak" ? unlock.days || 0 : 0,
        unlockText: unlock.type === "free" ? "" : `连续打卡 ${unlock.days} 天解锁`,
      };
    };
    let categories: CategoryView[] = bundle.categories.map((category) => ({
      ...category,
      lessons: bundle.lessons.filter((lesson) => lesson.categoryId === category.id).map(toView),
    }));
    const filterId = this.data.filterCategoryId;
    if (filterId) {
      categories = categories.filter((category) => category.id === filterId);
      if (categories.length) wx.setNavigationBarTitle({ title: categories[0].title });
    }
    this.setData({
      categories,
      singleCategory: !!filterId && categories.length === 1,
      showSearch: !filterId,
      searchKeyword: "",
      searchResults: [],
    });
  },

  onSearchInput(event: { detail: { value: string } }) {
    const keyword = event.detail.value;
    const bundle = contentService.getBundle();
    const maxStreak = maxConsecutiveStreak(storageService.getCheckInDates());
    const lessonById = new Map(bundle.lessons.map((lesson) => [lesson.id, lesson]));
    const results = searchItems(bundle, keyword).map((item) => {
      const lesson = lessonById.get(item.lessonId);
      const unlock = lesson?.unlock || { type: "free" as const };
      const locked = unlock.type === "streak" && maxStreak < (unlock.days || 0);
      return {
        id: item.id,
        lessonId: item.lessonId,
        chinese: item.chinese,
        thai: item.variants[0]?.thai || "",
        locked,
        unlockText: unlock.type === "free" ? "" : `连续打卡 ${unlock.days} 天解锁`,
      };
    });
    this.setData({ searchKeyword: keyword, searchResults: results });
  },

  openLesson(event: { currentTarget: { dataset: { id: string; locked: boolean; unlockText: string } } }) {
    const { id, locked, unlockText } = event.currentTarget.dataset;
    if (locked) {
      wx.showToast({ title: unlockText || "尚未解锁", icon: "none" });
      return;
    }
    wx.navigateTo({ url: getLessonRoute(id) });
  },
});
