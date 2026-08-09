import { contentService } from "../../services/content-service";
import { searchItems } from "../../utils/learning";

Page({
  data: {
    categories: [] as Array<{ id: string; title: string; description: string; lessons: Array<{ id: string; title: string; summary: string }> }>,
    searchKeyword: "",
    searchResults: [] as Array<{ id: string; lessonId: string; chinese: string; thai: string }>,
  },

  onShow() {
    const bundle = contentService.getBundle();
    this.setData({
      categories: bundle.categories.map((category) => ({
        ...category,
        lessons: bundle.lessons.filter((lesson) => lesson.categoryId === category.id),
      })),
    });
  },

  onSearchInput(event: { detail: { value: string } }) {
    const keyword = event.detail.value;
    const bundle = contentService.getBundle();
    const results = searchItems(bundle, keyword).map((item) => ({
      id: item.id,
      lessonId: item.lessonId,
      chinese: item.chinese,
      thai: item.variants[0]?.thai || "",
    }));
    this.setData({ searchKeyword: keyword, searchResults: results });
  },

  openLesson(event: { currentTarget: { dataset: { id: string } } }) {
    wx.navigateTo({ url: `/pages/lesson/index?lessonId=${event.currentTarget.dataset.id}` });
  },
});
