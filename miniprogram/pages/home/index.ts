import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { lessonProgress, selectContinueLesson } from "../../utils/learning";
import { buildWeekDays, countCurrentStreak, localDateKey, nextReminderTimestamp, type WeekDayStatus } from "../../utils/habit";
import { getLessonRoute } from "../../utils/package-routing";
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
    menuOpen: false,
    weekDays: [] as WeekDayStatus[],
    weekCheckInCount: 0,
    streakDays: 0,
    checkedInToday: false,
    reminderEnabled: false,
    reminderTime: "20:30",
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
    const checkInDates = storageService.getCheckInDates();
    const weekDays = buildWeekDays(checkInDates);
    const reminder = storageService.getReminder();
    this.setData({
      dailyCount: Math.min(progress.daily.completedItemIds.length, 5),
      dailyPercent: Math.min(progress.daily.completedItemIds.length / 5 * 100, 100),
      continueTitle: lesson?.title || "暂无课程",
      continueProgress: `${current.studied} / ${current.total}`,
      continueLessonId: lesson?.id || "",
      continueItemId: lesson ? progress.lessonPositions[lesson.id] || "" : "",
      categories,
      favoriteCount: progress.favorites.length,
      weekDays,
      weekCheckInCount: weekDays.filter((day) => day.checked).length,
      streakDays: countCurrentStreak(checkInDates),
      checkedInToday: checkInDates.includes(localDateKey()),
      reminderEnabled: reminder.enabled,
      reminderTime: reminder.time,
    });
  },

  continueLearning() {
    if (!this.data.continueLessonId) return;
    wx.navigateTo({ url: getLessonRoute(this.data.continueLessonId, this.data.continueItemId) });
  },

  openCategory(event: { currentTarget: { dataset: { lessonId: string } } }) {
    if (event.currentTarget.dataset.lessonId) wx.navigateTo({ url: getLessonRoute(event.currentTarget.dataset.lessonId) });
  },

  toggleMenu() {
    this.setData({ menuOpen: !this.data.menuOpen });
  },

  closeMenu() {
    this.setData({ menuOpen: false });
  },

  stopMenuTap() {},

  checkInToday() {
    if (this.data.checkedInToday) {
      wx.showToast({ title: "今天已经打卡", icon: "success" });
      return;
    }
    if (this.data.dailyCount < 5) {
      wx.showModal({
        title: "完成今日 5 句后打卡",
        content: `今天已学习 ${this.data.dailyCount} 句，还差 ${5 - this.data.dailyCount} 句。`,
        confirmText: "继续学习",
        success: (result) => { if (result.confirm) this.continueLearning(); },
      });
      return;
    }
    storageService.addCheckIn(localDateKey());
    this.refresh();
    wx.showToast({ title: "打卡成功", icon: "success" });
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

  openFavorites() {
    this.setData({ menuOpen: false });
    wx.navigateTo({ url: "/pages/favorites/index" });
  },

  openAbout() {
    this.setData({ menuOpen: false });
    wx.navigateTo({ url: "/pages/profile/index" });
  },
});
