import type { GenderPreference } from "../../types/content";
import { storageService } from "../../services/storage-service";

Page({
  chooseGender(event: { currentTarget: { dataset: { gender: GenderPreference } } }) {
    storageService.completeOnboarding(event.currentTarget.dataset.gender);
    wx.switchTab({ url: "/pages/home/index" });
  },
});
