interface WxRequestOptions<T> {
  url: string;
  method?: "GET" | "POST";
  timeout?: number;
  success?: (response: { data: T; statusCode: number }) => void;
  fail?: (error: { errMsg: string }) => void;
}

interface WxAudioContext {
  src: string;
  autoplay: boolean;
  play(): void;
  stop(): void;
  destroy(): void;
  onError(callback: (error: { errMsg: string }) => void): void;
}

interface WxApi {
  getStorageSync<T = unknown>(key: string): T;
  setStorageSync(key: string, value: unknown): void;
  removeStorageSync(key: string): void;
  request<T>(options: WxRequestOptions<T>): void;
  createInnerAudioContext(): WxAudioContext;
  showToast(options: { title: string; icon?: "none" | "success"; duration?: number }): void;
  navigateTo(options: { url: string }): void;
  redirectTo(options: { url: string }): void;
  switchTab(options: { url: string }): void;
}

declare const wx: WxApi;
declare function App(options: Record<string, unknown> & ThisType<any>): void;
declare function Page(options: Record<string, unknown> & ThisType<any>): void;
declare function Component(options: Record<string, unknown> & ThisType<any>): void;
