# 象象泰语 · 项目长期记忆

## 内容设计铁律（用户 08-16 强确认）
- **学泰语，不是学知识**：每个学习卡必须是「游客能对着泰国人直接说出口的泰语短语」，而不是注意事项/文化知识笔记。凡是 `ห้าม…`（禁止）、`อย่า…`（不要）、「应着端庄」「尊重王室」这类「给别人看的禁忌/知识」都**不能进学习卡**，这类内容用户看中文即可。
- 反例（已踩坑）：「文化礼仪与禁忌」场景原 4 子主题全是 `ห้าม/อย่า` 禁忌句（给别人看的禁忌/知识）。用户最终决策：**整场景删除，替换为「酒吧与夜生活」(cat_nightlife)**——点单/结账/氛围/离开等游客真能说的泰语 20 句。cat_culture 已从 content-source.json、工作簿、gen-content-source.mjs 删除；`packages/culture` 重命名为 `packages/nightlife`。
- 落地检查：新增/修改任何场景，先自检「这 5 句是不是游客会说的泰语？」再写。

## 架构（终定）
- **本地 20 分包**，1 场景 1 分包，无后端/服务器/域名。男+女 × 普通+慢速 = 4 文件/句。`generate-audio.mjs` 的 `OUTPUT_FORMAT` 用 `audio-16khz-32kbitrate-mono-mp3`（更小包体）；`audio-24khz-64kbitrate-mono-mp3` 也是合法格式，不会 400。
- **音频 400 真因（08-16 复盘）**：不是格式、不是内容，而是**同时跑了多个 `generate-audio.mjs` 进程**抢同一 Azure TTS 配额，网关(throttling, istio-envoy)返回空 body HTTP 400 且持续成片失败。**纪律：同一时刻只跑一个生成进程**；`scripts/generate-audio.mjs` 已加固（并发 2、重试 6 次指数退避+抖动、失败整体冷却 15s、`fileExists` 增加 ≥1KB 且 MP3 帧头校验以跳过残缺文件）。重跑用「不 --force」跳过已存在、补齐缺口。
- 内容权威源 = `outputs/.../象象泰语-内容维护模板.xlsx`，`scripts/export-workbook.ps1` 经 Excel COM 覆盖 `content/source/content-source.json`；改内容后务必同步工作簿，否则 `prepare-content.ps1` 会回退。已加「解锁方式/句数」列。
- 解锁：子主题 ① ② 自由；③ 连续打卡 3 天；④ 连续 7 天；以**历史最长连续打卡**判定，断签不回退。

## 导航链
首页场景卡 / 更多列表页 → `pages/learn/index?categoryId=`（该场景 4 子主题）→ `lesson`（5 句）→ `quiz`。
