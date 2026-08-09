import fallbackContent from "../data/fallback/content";
import { CONTENT_CONFIG } from "../config/content";
import type { ContentBundle, ContentManifest } from "../types/content";
import { storageService } from "./storage-service";

function isValidBundle(value: unknown): value is ContentBundle {
  if (!value || typeof value !== "object") return false;
  const bundle = value as Partial<ContentBundle>;
  return bundle.meta?.schemaVersion === 1
    && typeof bundle.meta.contentVersion === "string"
    && Array.isArray(bundle.categories)
    && Array.isArray(bundle.lessons)
    && Array.isArray(bundle.items)
    && Array.isArray(bundle.dialogues);
}

function requestJson<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    wx.request<T>({
      url,
      method: "GET",
      timeout: CONTENT_CONFIG.requestTimeoutMs,
      success: (response) => response.statusCode >= 200 && response.statusCode < 300
        ? resolve(response.data)
        : reject(new Error(`请求失败：${response.statusCode}`)),
      fail: (error) => reject(new Error(error.errMsg)),
    });
  });
}

function resolveContentUrl(manifestUrl: string, contentFile: string): string {
  if (/^https:\/\//.test(contentFile)) return contentFile;
  return `${manifestUrl.slice(0, manifestUrl.lastIndexOf("/") + 1)}${contentFile}`;
}

let activeBundle: ContentBundle | null = null;

export const contentService = {
  getBundle(): ContentBundle {
    if (activeBundle) return activeBundle;
    const cached = storageService.getCachedContent<ContentBundle>();
    activeBundle = isValidBundle(cached) ? cached : fallbackContent as unknown as ContentBundle;
    return activeBundle;
  },

  async syncRemote(): Promise<{ updated: boolean; reason: string }> {
    if (!CONTENT_CONFIG.manifestUrl) return { updated: false, reason: "manifest-unconfigured" };
    const manifest = await requestJson<ContentManifest>(CONTENT_CONFIG.manifestUrl);
    if (manifest.schemaVersion !== 1) return { updated: false, reason: "unsupported-schema" };
    if (manifest.containsUnreviewedContent && !CONTENT_CONFIG.allowUnreviewedContent) {
      return { updated: false, reason: "unreviewed-content-blocked" };
    }
    if (this.getBundle().meta.contentVersion === manifest.contentVersion) return { updated: false, reason: "already-current" };
    const candidate = await requestJson<ContentBundle>(resolveContentUrl(CONTENT_CONFIG.manifestUrl, manifest.contentFile));
    if (!isValidBundle(candidate) || candidate.meta.contentVersion !== manifest.contentVersion) {
      return { updated: false, reason: "invalid-content" };
    }
    if (candidate.items.length !== manifest.counts.items || candidate.lessons.length !== manifest.counts.lessons) {
      return { updated: false, reason: "count-mismatch" };
    }
    storageService.setCachedContent(candidate);
    activeBundle = candidate;
    return { updated: true, reason: "updated" };
  },
};
