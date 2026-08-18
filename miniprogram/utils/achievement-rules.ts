export type AchievementStatus = "earned" | "inProgress" | "locked";

export interface AchievementView {
  id: string;
  title: string;
  description: string;
  iconPath: string;
  current: number;
  target: number;
  progressPercent: number;
  status: AchievementStatus;
  statusText: string;
}

export interface AchievementCounts {
  studiedCount: number;
  favoriteCount: number;
  completedLessonCount: number;
  completedCategoryCount: number;
  totalCategoryCount: number;
  streakDays: number;
}

interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  iconPath: string;
  current: number;
  target: number;
}

function toAchievement(definition: AchievementDefinition): AchievementView {
  const current = Math.max(0, definition.current);
  const target = Math.max(1, definition.target);
  const earned = current >= target;
  const status: AchievementStatus = earned ? "earned" : current > 0 ? "inProgress" : "locked";
  return {
    ...definition,
    current,
    target,
    progressPercent: Math.min(100, Math.round(current / target * 100)),
    status,
    statusText: earned ? "已获得" : status === "inProgress" ? `${current} / ${target}` : "待解锁",
  };
}

export function buildAchievements(counts: AchievementCounts): AchievementView[] {
  const explorationTarget = Math.min(3, Math.max(1, counts.totalCategoryCount));
  const definitions: AchievementDefinition[] = [
    { id: "first-study", title: "初次见面", description: "完成第 1 句学习", iconPath: "/assets/achievements/first-study.png", current: counts.studiedCount, target: 1 },
    { id: "streak-7", title: "坚持一周", description: "连续打卡 7 天", iconPath: "/assets/achievements/streak-7.png", current: counts.streakDays, target: 7 },
    { id: "first-course", title: "课程起步", description: "完成第 1 课", iconPath: "/assets/achievements/first-course.png", current: counts.completedLessonCount, target: 1 },
    { id: "streak-14", title: "学习成习惯", description: "连续打卡 14 天", iconPath: "/assets/achievements/streak-14.png", current: counts.streakDays, target: 14 },
    { id: "favorites-10", title: "口袋收藏家", description: "收藏 10 句表达", iconPath: "/assets/achievements/favorites-10.png", current: counts.favoriteCount, target: 10 },
    { id: "study-100", title: "百句达人", description: "累计学习 100 句", iconPath: "/assets/achievements/study-100.png", current: counts.studiedCount, target: 100 },
    { id: "explore-scenes", title: "场景探索者", description: `完成 ${explorationTarget} 个生活场景`, iconPath: "/assets/achievements/explore-scenes.png", current: counts.completedCategoryCount, target: explorationTarget },
    { id: "streak-30", title: "月度坚持", description: "连续打卡 30 天", iconPath: "/assets/achievements/streak-30.png", current: counts.streakDays, target: 30 },
    { id: "thai-traveler", title: "泰语生活家", description: "完成全部生活场景", iconPath: "/assets/achievements/thai-traveler.png", current: counts.completedCategoryCount, target: Math.max(1, counts.totalCategoryCount) },
  ];
  return definitions.map(toAchievement);
}
