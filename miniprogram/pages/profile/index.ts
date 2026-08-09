import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import type { GenderPreference } from "../../types/content";

Page({
  data: {
    gender: "male" as GenderPreference,
    favoriteCount: 0,
    reviewCount: 0,
    studiedCount: 0,
    contentVersion: "",
  },

  onShow() {
    const progress = storageService.getProgress();
    this.setData({
      gender: storageService.getGender(),
      favoriteCount: progress.favorites.length,
      reviewCount: Object.values(progress.itemStates).filter((state) => state === "review").length,
      studiedCount: Object.keys(progress.itemStates).length,
      contentVersion: contentService.getBundle().meta.contentVersion,
    });
  },

  chooseGender(event: { currentTarget: { dataset: { gender: GenderPreference } } }) {
    storageService.setGender(event.currentTarget.dataset.gender);
    this.setData({ gender: event.currentTarget.dataset.gender });
  },

  clearData() {
    storageService.clearUserData();
    wx.redirectTo({ url: "/pages/onboarding/index" });
  },
});
