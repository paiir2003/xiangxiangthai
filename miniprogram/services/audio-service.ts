import { CONTENT_CONFIG } from "../config/content";
import type { AudioResource } from "../types/content";

let context: WxAudioContext | null = null;
let currentCallbacks: AudioPlaybackCallbacks | null = null;

export interface AudioPlaybackCallbacks {
  onLoading?: () => void;
  onPlaying?: () => void;
  onIdle?: () => void;
  onError?: () => void;
}

function resolveAudioUrl(path: string): string {
  if (/^https:\/\//.test(path)) return path;
  const base = CONTENT_CONFIG.audioBaseUrl.replace(/\/$/, "");
  return base ? `${base}/${path.replace(/^\//, "")}` : `/${path.replace(/^\//, "")}`;
}

function disposeContext(): void {
  const currentContext = context;
  context = null;
  currentCallbacks?.onIdle?.();
  currentCallbacks = null;
  currentContext?.destroy();
}

export const audioService = {
  play(resource: AudioResource, callbacks: AudioPlaybackCallbacks = {}): void {
    const url = resource.available ? resolveAudioUrl(resource.path) : "";
    if (!url) {
      wx.showToast({ title: "音频待生成", icon: "none" });
      callbacks.onError?.();
      return;
    }
    disposeContext();
    context = wx.createInnerAudioContext();
    context.autoplay = false;
    currentCallbacks = callbacks;
    context.onCanplay(() => currentCallbacks?.onPlaying?.());
    context.onPlay(() => currentCallbacks?.onPlaying?.());
    context.onEnded(() => disposeContext());
    context.onStop(() => disposeContext());
    context.onError(() => {
      currentCallbacks?.onError?.();
      currentCallbacks = null;
      context?.destroy();
      context = null;
      wx.showToast({ title: "音频播放失败", icon: "none" });
    });
    callbacks.onLoading?.();
    context.src = url;
    context.play();
  },

  stop(): void {
    disposeContext();
  },

  destroy(): void {
    disposeContext();
  },
};
