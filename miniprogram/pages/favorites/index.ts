import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { selectVariant } from "../../utils/learning";
import { getLessonRoute } from "../../utils/package-routing";
import { CATEGORY_COVERS } from "../../utils/scenes";

interface FavoriteCard {
  id: string;
  lessonId: string;
  categoryTitle: string;
  lessonTitle: string;
  cover: string;
  chinese: string;
  thai: string;
  romanization: string;
}

Page({
  data: {
    items: [] as FavoriteCard[],
  },

  onShow() {
    const bundle = contentService.getBundle();
    const progress = storageService.getProgress();
    const gender = storageService.getGender();
    const items = progress.favorites.slice().reverse().flatMap((itemId) => {
      const item = bundle.items.find((entry) => entry.id === itemId);
      if (!item) return [];
      const lesson = bundle.lessons.find((entry) => entry.id === item.lessonId);
      const category = bundle.categories.find((entry) => entry.id === lesson?.categoryId);
      const variant = selectVariant(item, gender);
      return [{
        id: item.id,
        lessonId: item.lessonId,
        categoryTitle: category?.title || "生活场景",
        lessonTitle: lesson?.title || "实用表达",
        cover: CATEGORY_COVERS[category?.id || ""] || "/assets/brand/avatar.jpg",
        chinese: item.chinese,
        thai: variant.thai,
        romanization: variant.romanization,
      }];
    });
    this.setData({ items });
  },

  openItem(event: { currentTarget: { dataset: { lessonId: string; itemId: string } } }) {
    const { lessonId, itemId } = event.currentTarget.dataset;
    wx.navigateTo({ url: getLessonRoute(lessonId, itemId) });
  },
});
