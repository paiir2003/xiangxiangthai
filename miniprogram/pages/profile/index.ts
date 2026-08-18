import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { buildLearningSummary, type AchievementView } from "../../utils/achievements";

Page({
  data: {
    streakDays: 0,
    studiedCount: 0,
    completedLessonCount: 0,
    favoriteCount: 0,
    earnedAchievementCount: 0,
    achievementCount: 0,
    achievements: [] as AchievementView[],
  },

  onShareAppMessage() {
    return {
      title: "一起用象象泰语学实用泰语",
      path: "/pages/home/index",
    };
  },

  onShareTimeline() {
    return {
      title: "一起用象象泰语学实用泰语",
    };
  },

  onShow() {
    const summary = buildLearningSummary(contentService.getBundle(), storageService.getProgress(), storageService.getCheckInDates());
    this.setData({
      streakDays: summary.streakDays,
      studiedCount: summary.studiedCount,
      completedLessonCount: summary.completedLessonCount,
      favoriteCount: summary.favoriteCount,
      earnedAchievementCount: summary.earnedAchievementCount,
      achievementCount: summary.achievements.length,
      achievements: summary.achievements.slice(0, 3),
    });
  },

  openAchievements() {
    wx.navigateTo({ url: "/pages/achievements/index" });
  },

  openFavorites() {
    wx.navigateTo({ url: "/pages/favorites/index" });
  },

});
