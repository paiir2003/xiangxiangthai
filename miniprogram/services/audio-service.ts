import { CONTENT_CONFIG } from "../config/content";
import type { AudioResource } from "../types/content";

let context: WxAudioContext | null = null;

function resolveAudioUrl(path: string): string {
  if (/^https:\/\//.test(path)) return path;
  const base = CONTENT_CONFIG.audioBaseUrl.replace(/\/$/, "");
  return base ? `${base}/${path.replace(/^\//, "")}` : `/${path.replace(/^\//, "")}`;
}

export const audioService = {
  play(resource: AudioResource): void {
    const url = resource.available ? resolveAudioUrl(resource.path) : "";
    if (!url) {
      wx.showToast({ title: "音频待生成", icon: "none" });
      return;
    }
    if (!context) {
      context = wx.createInnerAudioContext();
      context.autoplay = false;
      context.onError(() => wx.showToast({ title: "音频播放失败", icon: "none" }));
    }
    context.stop();
    context.src = url;
    context.play();
  },

  destroy(): void {
    if (context) context.destroy();
    context = null;
  },
};
