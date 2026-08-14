import type { AudioResource, ContentBundle, GenderPreference, ItemVariant, LearningItem, LearningState, Lesson } from "../types/content";

export interface QuizOption {
  itemId: string;
  thai: string;
  romanization: string;
}

export interface QuizQuestion {
  itemId: string;
  prompt: string;
  correctItemId: string;
  audio: AudioResource;
  options: QuizOption[];
}

export function selectVariant(item: LearningItem, gender: GenderPreference): ItemVariant {
  const wanted = gender === "male" ? "男性" : "女性";
  const variant = item.variants.find((entry) => entry.type === wanted)
    || item.variants.find((entry) => entry.type === "中性")
    || item.variants[0];
  if (!variant) throw new Error(`学习卡 ${item.id} 缺少表达变体`);
  return variant;
}

export function searchItems(bundle: ContentBundle, keyword: string): LearningItem[] {
  const normalized = keyword.trim().toLocaleLowerCase();
  if (!normalized) return [];
  return bundle.items.filter((item) => [item.chinese, item.usageNote, ...item.searchKeywords, ...item.tags]
    .join(" ")
    .toLocaleLowerCase()
    .includes(normalized));
}

export function lessonProgress(itemIds: string[], states: Record<string, LearningState>): { studied: number; total: number } {
  return { studied: itemIds.filter((id) => Boolean(states[id])).length, total: itemIds.length };
}

export function selectContinueLesson(
  lessons: Lesson[],
  states: Record<string, LearningState>,
  lastLessonId: string,
): Lesson | undefined {
  const lastLesson = lessons.find((entry) => entry.id === lastLessonId);
  if (lastLesson) {
    const current = lessonProgress(lastLesson.itemIds, states);
    if (current.studied < current.total) return lastLesson;
  }
  return lessons.find((entry) => lessonProgress(entry.itemIds, states).studied < entry.itemIds.length)
    || lastLesson
    || lessons[0];
}

export function todayKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function stableNumber(value: string): number {
  return [...value].reduce((total, character) => total + character.charCodeAt(0), 0);
}

export function buildLessonQuiz(bundle: ContentBundle, lessonId: string, gender: GenderPreference): QuizQuestion[] {
  const lesson = bundle.lessons.find((entry) => entry.id === lessonId);
  if (!lesson) return [];
  const allOptions = bundle.items.map((item) => {
    const variant = selectVariant(item, gender);
    return { itemId: item.id, thai: variant.thai, romanization: variant.romanization };
  });

  return lesson.itemIds.flatMap((itemId) => {
    const item = bundle.items.find((entry) => entry.id === itemId);
    if (!item) return [];
    const variant = selectVariant(item, gender);
    const correct = { itemId: item.id, thai: variant.thai, romanization: variant.romanization };
    const pool = allOptions.filter((option) => option.itemId !== item.id);
    const start = pool.length ? stableNumber(item.id) % pool.length : 0;
    const distractors = Array.from({ length: Math.min(3, pool.length) }, (_, index) => pool[(start + index) % pool.length]);
    const options = [...distractors];
    options.splice(stableNumber(item.id) % (options.length + 1), 0, correct);
    return [{
      itemId: item.id,
      prompt: item.chinese,
      correctItemId: item.id,
      audio: variant.audio.normal,
      options,
    }];
  });
}
