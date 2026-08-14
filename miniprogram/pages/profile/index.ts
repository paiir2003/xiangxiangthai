import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";

Page({
  data: {
    favoriteCount: 0,
    studiedCount: 0,
    contentVersion: "",
    contentCount: 0,
    containsUnreviewedContent: false,
  },

  onShow() {
    const progress = storageService.getProgress();
    const bundle = contentService.getBundle();
    this.setData({
      favoriteCount: progress.favorites.length,
      studiedCount: Object.keys(progress.itemStates).length,
      contentVersion: bundle.meta.contentVersion,
      contentCount: bundle.items.length,
      containsUnreviewedContent: bundle.meta.containsUnreviewedContent,
    });
  },

  clearData() {
    wx.showModal({
      title: "清除学习数据？",
      content: "学习记录、收藏和表达身份选择都会被清除，课程内容不会删除。",
      confirmText: "确认清除",
      confirmColor: "#a34237",
      success: (result) => {
        if (!result.confirm) return;
        storageService.clearUserData();
        wx.redirectTo({ url: "/pages/onboarding/index" });
      },
    });
  },
});
