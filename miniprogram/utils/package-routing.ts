import type { AudioResource } from "../types/content";

const PACKAGE_BY_LESSON_PREFIX: Record<string, string> = {
  pron: "foundation",
  basic: "foundation",
  food: "dining",
  nightlife: "dining",
  transport: "travel",
  emergency: "travel",
  shopping: "essentials",
  stay: "essentials",
};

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
