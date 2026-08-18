import type { AudioResource, BreakdownPart, ContentBundle, GenderPreference, ItemVariant, LearningItem, LearningState, Lesson } from "../types/content";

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

export interface QuizSummary {
  score: number;
  total: number;
  wrongCount: number;
  percent: number;
}

export function selectVariant(item: LearningItem, gender: GenderPreference): ItemVariant {
  const wanted = gender === "male" ? "男性" : "女性";
  const variant = item.variants.find((entry) => entry.type === wanted)
    || item.variants.find((entry) => entry.type === "中性")
    || item.variants[0];
  if (!variant) throw new Error(`学习卡 ${item.id} 缺少表达变体`);
  return variant;
}

export function hasGenderExpressionDifference(item: LearningItem): boolean {
  const male = item.variants.find((entry) => entry.type === "男性");
  const female = item.variants.find((entry) => entry.type === "女性");
  if (!male || !female) return false;
  return male.thai.trim() !== female.thai.trim()
    || male.romanization.trim() !== female.romanization.trim()
    || male.audio.normal.id !== female.audio.normal.id
    || male.audio.slow.id !== female.audio.slow.id;
}

const GENDER_TRANSFORM: Record<GenderPreference, Record<string, string>> = {
  male: {
    ค่ะ: "ครับ",
    คะ: "ครับ",
    ฉัน: "ผม",
    kâ: "kráp",
    "khá": "kráp",
    chǎn: "pǒm",
  },
  female: {
    ครับ: "ค่ะ",
    ผม: "ฉัน",
    kráp: "kâ",
    pǒm: "chǎn",
  },
};

function transformToken(value: string, map: Record<string, string>): string {
  let result = value;
  for (const [from, to] of Object.entries(map)) {
    result = result.split(from).join(to);
  }
  return result;
}

function transformGenderNote(text: string, gender: GenderPreference): string {
  if (gender === "male") {
    return text.replace(/女性/g, "男性");
  }
  return text.replace(/男性/g, "女性");
}

export function transformBreakdown(parts: BreakdownPart[], gender: GenderPreference): BreakdownPart[] {
  const map = GENDER_TRANSFORM[gender];
  return parts.map((part) => ({
    ...part,
    thai: transformGenderNote(transformToken(part.thai, map), gender),
    romanization: transformGenderNote(transformToken(part.romanization, map), gender),
    chinese: transformGenderNote(part.chinese, gender),
    note: transformGenderNote(part.note, gender),
  }));
}

export function buildQuizSummary(score: number, total: number): QuizSummary {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(total) ? total : 0));
  const safeScore = Math.min(safeTotal, Math.max(0, Math.floor(Number.isFinite(score) ? score : 0)));
  return {
    score: safeScore,
    total: safeTotal,
    wrongCount: safeTotal - safeScore,
    percent: safeTotal ? Math.round(safeScore / safeTotal * 100) : 0,
  };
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
  const itemById = new Map(bundle.items.map((item) => [item.id, item]));
  const toOption = (item: LearningItem): QuizOption => {
    const variant = selectVariant(item, gender);
    return { itemId: item.id, thai: variant.thai, romanization: variant.romanization };
  };

  return lesson.itemIds.flatMap((itemId) => {
    const item = itemById.get(itemId);
    if (!item) return [];
    const variant = selectVariant(item, gender);
    const correct = { itemId: item.id, thai: variant.thai, romanization: variant.romanization };
    const compareBySimilarity = (left: QuizOption, right: QuizOption): number => {
      const leftDistance = Math.abs(left.thai.length - correct.thai.length);
      const rightDistance = Math.abs(right.thai.length - correct.thai.length);
      return leftDistance - rightDistance
        || stableNumber(`${item.id}:${left.itemId}`) - stableNumber(`${item.id}:${right.itemId}`);
    };
    const lessonDistractors = lesson.itemIds
      .filter((candidateId) => candidateId !== item.id)
      .flatMap((candidateId) => {
        const candidate = itemById.get(candidateId);
        return candidate ? [toOption(candidate)] : [];
      })
      .sort(compareBySimilarity);
    const fallbackDistractors = bundle.items
      .filter((candidate) => candidate.id !== item.id && !lesson.itemIds.includes(candidate.id))
      .map(toOption)
      .sort(compareBySimilarity);
    const distractors = [...lessonDistractors, ...fallbackDistractors].slice(0, 3);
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
