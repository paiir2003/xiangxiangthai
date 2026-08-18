# 象象泰语 · 项目交接文档（handoff.md）

> 更新日期：2026-08-16 · 内容版本：**v2026.08.008**
> 定位：面向中文零基础用户的微信原生泰语学习小程序（MVP 内测阶段）。
> 配套文档：`AGENTS.md`（规范）、`README.md`（运行）、`docs/`（发布/云发布）、`.workbuddy/memory/2026-08-16.md`（按日期的工作日志）。

---

## 一、当前状态快照

| 项 | 值 |
|---|---|
| 技术栈 | 微信原生小程序 · WXML/WXSS/TypeScript（无跨端框架、无后端、无云函数） |
| 内容 | 20 场景 × 4 子主题 × 5 句 = **400 句** / 80 课 / 20 类 |
| 音频 | 本地静态 1600 个 mp3（男+女 × 普通+慢速，32kbps）已全量生成 |
| 解锁 | **全部课程自由解锁**（无打卡解锁；已持久化进工作簿，重导出不会回退） |
| 已上传分包 | **12 个**场景（basic/visa/travel/transport/stay/money/food/nightlife/numbers/time/attractions/convenience） |
| 未上传分包 | 8 个（内容已在 content.json，第二批加回 `app.json` 即可，无需改内容）：shopping/weather/nightmarket/social/spa/festival/emergency/health |
| 上包体积 | 主包 ~1.68MB（≤2MB✅）；12 分包合计 ~16.3MB（≤20MB✅） |
| 校验 | `npm run validate` 通过（32 页 / 400 卡 / v2026.08.008） |
| 单元测试 | `npm test` 有 **5 个陈旧失败**（早期 105 卡基线/旧包名），与近期改动无关，见第六节 |
| 真机验证 | iOS / Android 全量验证**仍待做**（见第五节） |

---

## 二、架构与目录

- **本地 20 分包**为终定架构（用户 08-16 最终选择，放弃后端/服务器/域名）。1 场景 1 分包，分包只放音频 + 1 行跳转入口页；lesson/quiz 通用页收归主包。
- 学习页用独立的普通/慢速音频文件；用户本地状态（进度/收藏/打卡/设置）走 `storageService`，以稳定内容 ID 关联，内容更新不清空收藏/进度。

```
/
├── AGENTS.md / README.md / handoff.md(本文件)
├── content/
│   ├── source/content-source.json        # 内容源（由 gen-content-source.mjs 生成）
│   └── generated/v2026.08.008/content.json# 构建产物
├── miniprogram/
│   ├── app.json                          # subPackages=12，pages=8（主包）
│   ├── data/fallback/content.ts          # 内置兜底内容（构建生成，勿手改）
│   ├── controllers/lesson-page.ts        # 20 个分包学习页共用的 showItem 逻辑
│   ├── pages/lesson/index.ts             # 主包独立学习页 showItem（与控制器是两份副本！）
│   ├── packages/<scene>/pages/lesson|quiz/index.ts  # 20 个分包，均 Page(createLessonPage())
│   └── utils/learning.ts                 # hasGenderExpressionDifference / selectVariant / transformBreakdown
├── outputs/019fe531-…/象象泰语-内容维护模板.xlsx  # 人工维护权威源（8 个 sheet）
└── scripts/
    ├── breakdowns.mjs                    # ★逐词解析单一数据源（当前 863 段）
    ├── gen-content-source.mjs            # 由内联 SCENES + breakdowns.mjs 生成 content-source.json
    ├── build-content.mjs                 # 由 content-source.json → content.json / fallback / cloud-dist
    ├── export-workbook.py                # 工作簿 → content-source.json（备选，见管线风险提示）
    ├── sync-breakdowns-to-workbook.py    # breakdowns.mjs → 写回工作簿词语拆解 sheet
    ├── generate-audio.mjs                # Azure TTS 批量生成 mp3（并发2/重试6/单进程！）
    └── validate-project.mjs              # npm run validate 调用
```

---

## 三、内容管线（改内容必读）

**当前实际生效的管线**（近期改动均走这条）：

```
scripts/breakdowns.mjs（逐词解析真源）
        +  gen-content-source.mjs 内联 SCENES（400 句泰/罗/中 + 变体）
                    │ node scripts/gen-content-source.mjs
                    ▼
        content/source/content-source.json
                    │ CONTENT_VERSION=v2026.08.00X node scripts/build-content.mjs
                    ▼
  content/generated/<ver>/content.json  +  cloud-dist/<ver>/  +  miniprogram/data/fallback/{content,manifest}.ts
                    │ 同步镜像
                    ▼
  sync-breakdowns-to-workbook.py  →  工作簿「词语拆解」sheet
```

**命令速查**（用受管运行时）：
```bash
NODE=C:/Users/Windows11/.workbuddy/binaries/node/versions/22.22.2/node.exe
PY=C:/Users/Windows11/.workbuddy/binaries/python/envs/default/Scripts/python.exe

$NODE scripts/gen-content-source.mjs
CONTENT_VERSION=v2026.08.009 $NODE scripts/build-content.mjs   # 改内容务必升版本号以强制清缓存
$PY  scripts/sync-breakdowns-to-workbook.py                    # 把逐词解析镜像回工作簿
npm run validate                                                # 32 页 / 400 卡 / 版本号
```

**⚠️ 管线双源风险（必须知道）**：
- `gen-content-source.mjs` 里的**内联 SCENES**才是真正构建 JSON 的内容，工作簿是「平行可读镜像」。改句子/变体/音频时，若只改工作簿而不改内联 SCENES，重跑 `gen-content-source.mjs` 会**用内联覆盖工作簿的修改**。
- 安全做法：句子/变体类改动同时维护 **工作簿 + 内联 SCENES**；逐词解析类改动只改 `breakdowns.mjs`（真源）再走上面管线。
- `export-workbook.py` 是「工作簿 → JSON」的备选路径，但当前发布流程以 `gen-content-source.mjs` 为准，勿混用以免回退。

---

## 四、近几轮已落地的关键修复

1. **男女声切换恢复（Issue A/B）**
   - 根因：工作簿「表达变体」男/女泰文曾被填成同一套 → `hasGenderExpressionDifference` 判无差异，隐藏切换按钮。`scripts/fix-gender-variants.py` 已把男性句 ค่ะ/คะ→ครับ、句首 ฉัน→ผม，女性句反向；变体泰文现已分性别正确。
   - 课程重锁问题：解锁规则已在工作簿全部置「自由」并持久化（`unlock-all-lessons.py`），重导出不再回退。

2. **男性表达逐词解析补全（Issue C）**
   - 根因：`showItem` 用 `item.breakdown.filter(part => variant.thai.includes(part.thai))` 过滤，非默认性别的礼貌尾词（如 ครับ）被丢弃。
   - 修复：`utils/learning.ts` 新增 `transformBreakdown(parts, gender)`（按性别把 ค่ะ/คะ↔ครับ、ฉัน↔ผม、kâ/khá↔kráp、chǎn↔pǒm 互转，并把 note 里「女性/男性」措辞反转）。
   - **两个 showItem 都已改**（注意是两份副本）：
     - `controllers/lesson-page.ts:62`（20 分包共用）——并修了一个坑：原写 `transformBreakdown(..., gender)`，但 `gender` 在该作用域未定义会崩；现改为 `storageService.getGender()`。
     - `miniprogram/pages/lesson/index.ts:60`（主包独立页）。

3. **去掉逐词解析中的「填空」占位行**
   - 删除了 `breakdowns.mjs` 中 4 条 `... / ... / （填空）` 占位行（item_basic_04_01/02、item_visa_01_03、item_stay_01_03），拆分段 867→863。

---

## 五、真机验证待办（只能在微信开发者工具 + 真机做）

- [ ] iOS 主流机 + Android 主流机：泰文字体渲染、音频中断/续播、弱网/无网、安全区适配。
- [ ] 清缓存后确认 v2026.08.008 新内容加载（男性逐词含 ครับ、无填空行）。
- [ ] 8 个未上传场景：决定第二批上传顺序，加回 `app.json` subPackages（内容已就绪）。

---

## 六、已知问题 / 技术债

- **`npm test` 5 个陈旧失败**（与近期工作无关）：`build-content.test.mjs` 硬编码 105/8/21（实际 400/20/80）；`learning.test.mjs` 用旧平铺 id（item_transport_001 等）、旧包名（dining/essentials/foundation）、已删的 `item_pron_001`。预留单独清理。
- **学习页逻辑两份副本**：`controllers/lesson-page.ts` 与 `miniprogram/pages/lesson/index.ts` 的 `showItem` 是平行实现，任何逐词/变体相关改动要两处同步（见 Issue C 教训）。
- **逐词解析 token 约束**：`transformBreakdown` 后仍按 `variant.thai.includes(part.thai)` 过滤，故 breakdown 的泰文必须是句子真实词段，新增拆解段若不在句中出现会被过滤掉。
- **Azure TTS 纪律**：`generate-audio.mjs` 同一时刻**只跑一个进程**（多开会抢配额触发网关 400）。重跑用不 `--force` 跳过已存在补齐缺口。

---

## 七、铁律（改内容/改代码前必读）

1. **学泰语不是学知识**：学习卡必须是游客能直接对泰国人**说出口**的泰语短语。凡是 `ห้าม…`/`อย่า…`（禁止）、「应着端庄」「尊重王室」等「给别人看的禁忌/知识」**不能进学习卡**，这类看中文即可。
2. **先方案后执行**：涉及文件操作/系统改动/数据迁移等「干活」类任务，先给完整方案等用户确认再动；只读核查允许。
3. **不提交密钥**：AppSecret、云端写入凭证、`azure-speech.local.json`（已 gitignore）不得提交 Git。
4. **稳定 ID**：Category/Lesson/LearningItem/Dialogue 用稳定唯一 ID；用户本地状态（收藏/进度）不得写进课程内容。
5. **改内容升版本**：每次重建内容务必提高 `CONTENT_VERSION`（`v2026.08.00X`），否则设备/工具读旧缓存。

---

## 八、环境与记忆

- Node（受管）：`C:/Users/Windows11/.workbuddy/binaries/node/versions/22.22.2/node.exe`
- Python venv（受管，openpyxl 3.1.5）：`C:/Users/Windows11/.workbuddy/binaries/python/envs/default/Scripts/python.exe`
- 项目工作日志：`.workbuddy/memory/2026-08-16.md`（含音频架构决策、子主题命名、Azure 400 复盘、各次修复）。
- 跨项目用户偏好：`~/.workbuddy/MEMORY.md`（先方案后执行、Obsidian 知识库路径等）。
