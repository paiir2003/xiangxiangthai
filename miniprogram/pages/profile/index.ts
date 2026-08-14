import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { buildLearningSummary, type AchievementView } from "../../utils/achievements";
import { nextReminderTimestamp } from "../../utils/habit";

Page({
  data: {
    streakDays: 0,
    studiedCount: 0,
    completedLessonCount: 0,
    favoriteCount: 0,
    earnedAchievementCount: 0,
    achievementCount: 0,
    achievements: [] as AchievementView[],
    reminderEnabled: false,
    reminderTime: "20:30",
  },

  onShow() {
    const summary = buildLearningSummary(contentService.getBundle(), storageService.getProgress(), storageService.getCheckInDates());
    const reminder = storageService.getReminder();
    this.setData({
      streakDays: summary.streakDays,
      studiedCount: summary.studiedCount,
      completedLessonCount: summary.completedLessonCount,
      favoriteCount: summary.favoriteCount,
      earnedAchievementCount: summary.earnedAchievementCount,
      achievementCount: summary.achievements.length,
      achievements: summary.achievements.slice(0, 3),
      reminderEnabled: reminder.enabled,
      reminderTime: reminder.time,
    });
  },

  openAchievements() {
    wx.navigateTo({ url: "/pages/achievements/index" });
  },

  openFavorites() {
    wx.navigateTo({ url: "/pages/favorites/index" });
  },

  configureReminder() {
    if (this.data.reminderEnabled) {
      wx.showModal({
        title: "提醒已加入手机日历",
        content: `当前设置为每天 ${this.data.reminderTime}。如需修改或删除，请在手机系统日历中管理“象象泰语 · 每日学习”。`,
        showCancel: false,
      });
      return;
    }
    const choices = ["20:00", "20:30", "21:00", "21:30"];
    wx.showActionSheet({
      alertText: "选择每天的学习提醒时间",
      itemList: choices.map((time) => `每天 ${time}`),
      success: ({ tapIndex }) => this.addCalendarReminder(choices[tapIndex]),
    });
  },

  addCalendarReminder(time: string) {
    if (!wx.canIUse("addPhoneRepeatCalendar")) {
      wx.showModal({ title: "当前微信版本不支持", content: "请更新微信后再设置学习提醒。", showCancel: false });
      return;
    }
    wx.addPhoneRepeatCalendar({
      title: "象象泰语 · 每日学习",
      description: "打开象象泰语，完成今天的 5 句学习。",
      startTime: nextReminderTimestamp(time),
      alarm: true,
      alarmOffset: 0,
      repeatInterval: "day",
      success: () => {
        storageService.setReminder({ enabled: true, time });
        this.setData({ reminderEnabled: true, reminderTime: time });
        wx.showToast({ title: "提醒已加入日历", icon: "success" });
      },
      fail: () => wx.showToast({ title: "未能添加提醒", icon: "none" }),
    });
  },

  backHome() {
    wx.reLaunch({ url: "/pages/home/index" });
  },
});
