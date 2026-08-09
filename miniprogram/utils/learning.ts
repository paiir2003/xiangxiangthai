import type { ContentBundle, GenderPreference, ItemVariant, LearningItem, LearningState } from "../types/content";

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

export function todayKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
