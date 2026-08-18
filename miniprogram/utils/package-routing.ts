import type { AudioResource } from "../types/content";

const PACKAGE_BY_LESSON_PREFIX: Record<string, string> = {
  basic: "basic", nightlife: "nightlife", visa: "visa", money: "money", travel: "travel",
  transport: "transport", stay: "stay", numbers: "numbers", time: "time", weather: "weather",
  convenience: "convenience", shopping: "shopping", attractions: "attractions", food: "food",
  nightmarket: "nightmarket", social: "social", spa: "spa", festival: "festival",
  emergency: "emergency", health: "health",
};

// 本次上传打包的场景（其余 8 个场景内容保留在 content.json，第二批加回对应分包即可，无需改内容）。
// 注意：这里存的是 content.json 中 category.id 的完整值（如 cat_basic），不是 lessonId 前缀。
export const PACKAGED_CATEGORY_IDS: readonly string[] = [
  "cat_basic", "cat_visa", "cat_travel", "cat_transport", "cat_stay", "cat_money",
  "cat_food", "cat_nightlife", "cat_numbers", "cat_time", "cat_attractions", "cat_convenience",
];

export function isCategoryPackaged(categoryId: string): boolean {
  return PACKAGED_CATEGORY_IDS.includes(categoryId);
}

export function getCoursePackageName(lessonId: string): string {
  const prefix = lessonId.split("_")[1] || "";
  return PACKAGE_BY_LESSON_PREFIX[prefix] || "foundation";
}

export function getLessonRoute(lessonId: string, itemId = "", restart = false): string {
  const packageName = getCoursePackageName(lessonId);
  const params = [`lessonId=${encodeURIComponent(lessonId)}`];
  if (itemId) params.push(`itemId=${encodeURIComponent(itemId)}`);
  if (restart) params.push("restart=1");
  return `/packages/${packageName}/pages/lesson/index?${params.join("&")}`;
}

export function getQuizRoute(lessonId: string): string {
  const packageName = getCoursePackageName(lessonId);
  return `/packages/${packageName}/pages/quiz/index?lessonId=${encodeURIComponent(lessonId)}`;
}

export function getPackagedAudioResource(resource: AudioResource, lessonId: string): AudioResource {
  if (/^https:\/\//.test(resource.path)) return resource;
  const packageName = getCoursePackageName(lessonId);
  return { ...resource, path: `packages/${packageName}/${resource.path.replace(/^\//, "")}` };
}
