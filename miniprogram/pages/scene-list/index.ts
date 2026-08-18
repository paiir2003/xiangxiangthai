import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { lessonProgress } from "../../utils/learning";
import { CATEGORY_COVERS } from "../../utils/scenes";
import { isCategoryPackaged } from "../../utils/package-routing";

interface SceneCard {
  id: string;
  title: string;
  description: string;
  cover: string;
  lessonId: string;
  lessonCount: number;
  studiedLessonCount: number;
}

Page({
  data: {
    categories: [] as SceneCard[],
  },

  onShareAppMessage() {
    return {
      title: "象象泰语：按生活场景学习实用泰语",
      path: "/pages/scene-list/index",
    };
  },

  onShareTimeline() {
    return {
      title: "象象泰语：按生活场景学习实用泰语",
    };
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const bundle = contentService.getBundle();
    const progress = storageService.getProgress();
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
    this.setData({ categories });
  },

  openCategory(event: { currentTarget: { dataset: { categoryId: string } } }) {
    const categoryId = event.currentTarget.dataset.categoryId;
    if (categoryId) wx.navigateTo({ url: `/pages/learn/index?categoryId=${encodeURIComponent(categoryId)}` });
  },
});
