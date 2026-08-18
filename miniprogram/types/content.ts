export type GenderPreference = "male" | "female";
export type VariantType = "中性" | "男性" | "女性";
export type LearningState = "known" | "review";

export interface AudioResource {
  id: string;
  path: string;
  available: boolean;
}

export interface ItemVariant {
  id: string;
  type: VariantType;
  thai: string;
  romanization: string;
  politenessNote: string;
  audio: {
    normal: AudioResource;
    slow: AudioResource;
  };
  reviewStatus: string;
}

export interface BreakdownPart {
  order: number;
  thai: string;
  romanization: string;
  chinese: string;
  note: string;
  reviewStatus: string;
}

export interface LearningItem {
  id: string;
  lessonId: string;
  order: number;
  chinese: string;
  usageNote: string;
  pronunciationMeta: string;
  commonMistake: string;
  searchKeywords: string[];
  tags: string[];
  difficulty: string;
  reviewStatus: string;
  sourceNote: string;
  variants: ItemVariant[];
  breakdown: BreakdownPart[];
}

export interface Category {
  id: string;
  title: string;
  description: string;
  order: number;
  status: string;
  cover: string;
}

export interface Lesson {
  id: string;
  categoryId: string;
  title: string;
  summary: string;
  order: number;
  estimatedMinutes: number;
  itemIds: string[];
  dialogueIds: string[];
  status: string;
  unlock?: { type: "free" | "streak"; days?: number };
}

export interface Dialogue {
  id: string;
  lessonId: string;
  title: string;
  context: string;
  order: number;
  reviewStatus: string;
  turns: Array<{ order: number; role: string; itemId: string; variantType: string; note: string }>;
}

export interface ContentBundle {
  meta: {
    schemaVersion: number;
    contentVersion: string;
    channel: string;
    containsUnreviewedContent: boolean;
  };
  categories: Category[];
  lessons: Lesson[];
  items: LearningItem[];
  dialogues: Dialogue[];
}

export interface ContentManifest {
  schemaVersion: number;
  contentVersion: string;
  minimumAppVersion: string;
  channel: string;
  containsUnreviewedContent: boolean;
  contentFile: string;
  contentBytes: number;
  counts: { categories: number; lessons: number; items: number; dialogues: number };
}

export interface LocalProgress {
  itemStates: Record<string, LearningState>;
  favorites: string[];
  daily: { date: string; completedItemIds: string[] };
  lessonPositions: Record<string, string>;
  lastLessonId: string;
}
