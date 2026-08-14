import { contentService } from "../../services/content-service";
import { storageService } from "../../services/storage-service";
import { buildLearningSummary, type AchievementView } from "../../utils/achievements";

type AchievementFilter = "all" | "earned" | "inProgress";

Page({
  data: {
    activeFilter: "all" as AchievementFilter,
    earnedCount: 0,
    totalCount: 0,
    earnedPercent: 0,
    achievements: [] as AchievementView[],
    visibleAchievements: [] as AchievementView[],
  },

  onShow() {
    const summary = buildLearningSummary(contentService.getBundle(), storageService.getProgress(), storageService.getCheckInDates());
    this.setData({
      earnedCount: summary.earnedAchievementCount,
      totalCount: summary.achievements.length,
      earnedPercent: summary.achievements.length ? Math.round(summary.earnedAchievementCount / summary.achievements.length * 100) : 0,
      achievements: summary.achievements,
    });
    this.applyFilter(this.data.activeFilter, summary.achievements);
  },

  changeFilter(event: { currentTarget: { dataset: { filter: AchievementFilter } } }) {
    this.applyFilter(event.currentTarget.dataset.filter, this.data.achievements);
  },

  applyFilter(filter: AchievementFilter, achievements: AchievementView[]) {
    const visibleAchievements = filter === "all"
      ? achievements
      : achievements.filter((achievement) => filter === "earned" ? achievement.status === "earned" : achievement.status !== "earned");
    this.setData({ activeFilter: filter, visibleAchievements });
  },
});
