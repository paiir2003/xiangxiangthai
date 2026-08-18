import { audioService } from "../services/audio-service";
import { contentService } from "../services/content-service";
import { storageService } from "../services/storage-service";
import type { QuizOption, QuizQuestion } from "../utils/learning";
import { buildLessonQuiz } from "../utils/learning";
import { getPackagedAudioResource } from "../utils/package-routing";

export function createQuizPage(): Record<string, unknown> & ThisType<any> {
  return {
    data: {
      lessonId: "",
      lessonTitle: "",
      questions: [] as QuizQuestion[],
      currentIndex: 0,
      currentNumber: 0,
      total: 0,
      percent: 0,
      prompt: "",
      audio: null as QuizQuestion["audio"] | null,
      options: [] as QuizOption[],
      selectedId: "",
      correctId: "",
      confirmed: false,
      score: 0,
      audioState: "idle" as "idle" | "loading" | "playing",
      confirmText: "确认",
    },

    onShareAppMessage() {
      return {
        title: this.data.lessonTitle ? `挑战「${this.data.lessonTitle}」泰语测试` : "来挑战泰语测试",
        path: "/pages/home/index",
      };
    },

    onShareTimeline() {
      return {
        title: this.data.lessonTitle ? `挑战「${this.data.lessonTitle}」泰语测试` : "来挑战泰语测试",
      };
    },

    onLoad(query: { lessonId?: string }) {
      const bundle = contentService.getBundle();
      const lesson = bundle.lessons.find((entry) => entry.id === query.lessonId);
      if (!lesson) {
        wx.showToast({ title: "暂无测试", icon: "none" });
        return;
      }
      const questions = buildLessonQuiz(bundle, lesson.id, storageService.getGender());
      this.setData({ lessonId: lesson.id, lessonTitle: lesson.title, questions, total: questions.length });
      this.showQuestion(0);
    },

    onUnload() {
      audioService.destroy();
    },

    showQuestion(index: number) {
      audioService.stop();
      const question = this.data.questions[index];
      if (!question) return;
      this.setData({
        currentIndex: index,
        currentNumber: index + 1,
        percent: this.data.total ? (index + 1) / this.data.total * 100 : 0,
        prompt: question.prompt,
        audio: question.audio,
        options: question.options,
        selectedId: "",
        correctId: question.correctItemId,
        confirmed: false,
        audioState: "idle",
        confirmText: "确认",
      });
    },

    playPrompt() {
      if (!this.data.audio) return;
      if (this.data.audioState === "playing") {
        audioService.stop();
        return;
      }
      const resource = getPackagedAudioResource(this.data.audio, this.data.lessonId);
      audioService.play(resource, {
        onLoading: () => this.setData({ audioState: "loading" }),
        onPlaying: () => this.setData({ audioState: "playing" }),
        onIdle: () => this.setData({ audioState: "idle" }),
        onError: () => this.setData({ audioState: "idle" }),
      });
    },

    selectOption(event: { currentTarget: { dataset: { id: string } } }) {
      if (this.data.confirmed) return;
      this.setData({ selectedId: event.currentTarget.dataset.id });
    },

    confirmAnswer() {
      if (!this.data.selectedId) return;
      if (!this.data.confirmed) {
        const isCorrect = this.data.selectedId === this.data.correctId;
        this.setData({
          confirmed: true,
          score: this.data.score + (isCorrect ? 1 : 0),
          confirmText: this.data.currentIndex + 1 >= this.data.total ? "完成测试" : "下一题",
        });
        return;
      }
      if (this.data.currentIndex + 1 < this.data.total) {
        this.showQuestion(this.data.currentIndex + 1);
        return;
      }
      this.finishQuiz();
    },

    finishQuiz() {
      const lesson = contentService.getBundle().lessons.find((entry) => entry.id === this.data.lessonId);
      for (const itemId of lesson?.itemIds || []) storageService.markItem(itemId, this.data.lessonId, "known");
      wx.redirectTo({
        url: `/pages/quiz-result/index?lessonId=${this.data.lessonId}&score=${this.data.score}&total=${this.data.total}`,
      });
    },
  };
}
