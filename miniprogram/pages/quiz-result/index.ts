import { contentService } from "../../services/content-service";
import { buildQuizSummary } from "../../utils/learning";
import { getLessonRoute } from "../../utils/package-routing";

Page({
  data: {
    lessonId: "",
    lessonTitle: "课程",
    score: 0,
    total: 0,
    wrongCount: 0,
    percent: 0,
  },

  onShareAppMessage() {
    return {
      title: `我刚完成「${this.data.lessonTitle}」测试，来一起学泰语吧`,
      path: "/pages/home/index",
    };
  },

  onShareTimeline() {
    return {
      title: `我刚完成「${this.data.lessonTitle}」测试，来一起学泰语吧`,
    };
  },

  onLoad(query: { lessonId?: string; score?: string; total?: string }) {
    const lessonId = query.lessonId || "";
    const lesson = contentService.getBundle().lessons.find((entry) => entry.id === lessonId);
    const summary = buildQuizSummary(Number(query.score), Number(query.total));
    this.setData({
      lessonId,
      lessonTitle: lesson?.title || "课程",
      ...summary,
    });
  },

  practiceAgain() {
    if (!this.data.lessonId) return;
    wx.redirectTo({ url: getLessonRoute(this.data.lessonId, "", true) });
  },

  returnHome() {
    wx.reLaunch({ url: "/pages/home/index" });
  },
});
