# 象象泰语数据模型

## 1. 原则

- 内容数据与用户本地状态分离；
- 所有关系使用稳定 ID；
- 表格字段可校验、可转换、可追踪审核状态；
- MVP 不建立无实际用途的 User、Word 或后台权限表；
- 生成的数据结构需要版本号。

## 2. 内容实体

### ContentManifest

云端当前发布版本的入口。

| 字段 | 必填 | 说明 |
|---|---:|---|
| schemaVersion | 是 | 数据格式版本 |
| contentVersion | 是 | 内容发布版本 |
| minimumAppVersion | 是 | 最低兼容小程序版本 |
| publishedAt | 是 | 发布时间 |
| files | 是 | JSON 文件地址与校验值 |
| audioBaseUrl | 是 | 音频基础地址 |

### Category

内容场景。

| 字段 | 必填 | 说明 |
|---|---:|---|
| id | 是 | 稳定唯一 ID |
| title | 是 | 中文标题 |
| description | 是 | 场景简介 |
| cover | 否 | 封面资源 ID |
| order | 是 | 排序 |
| status | 是 | 草稿/启用/停用 |

### Lesson

5～10 分钟的一节课。

| 字段 | 必填 | 说明 |
|---|---:|---|
| id | 是 | 稳定唯一 ID |
| categoryId | 是 | 所属场景 |
| title | 是 | 课程标题 |
| summary | 是 | 课程说明 |
| order | 是 | 场景内排序 |
| estimatedMinutes | 是 | 预计时长 |
| itemIds | 是 | 有序学习卡 ID |
| dialogueIds | 否 | 关联对话 ID |
| status | 是 | 草稿/启用/停用 |

### LearningItem

一条核心学习卡。

| 字段 | 必填 | 说明 |
|---|---:|---|
| id | 是 | 稳定唯一 ID |
| lessonId | 是 | 所属课程 |
| order | 是 | 课程内排序 |
| chinese | 是 | 中文意思 |
| thai | 是 | 中性或基础泰文 |
| romanization | 是 | 带声调符号或数字调号的罗马音 |
| pronunciationMeta | 是 | 声调、长短音等信息 |
| variants | 否 | 男性/女性表达覆盖 |
| audio | 是 | 普通语速音频资源 ID；慢速字段仅作旧内容兼容 |
| usageNote | 是 | 使用场景和语气 |
| breakdown | 是 | 每个单词/语素的泰文、带声调罗马音、独立中文意思和独立用法 |
| commonMistake | 否 | 常见错误 |
| searchKeywords | 是 | 中文搜索关键词 |
| tags | 否 | 内容标签 |
| difficulty | 是 | 难度 |
| reviewStatus | 是 | 草稿/待审核/已审核 |
| sourceNote | 否 | 来源和审核备注 |

`variants` 仅覆盖真正不同的字段，例如：

```text
neutral: 基础表达
male: 泰文、带声调罗马音、音频覆盖
female: 泰文、带声调罗马音、音频覆盖
```

如果表达无性别差异，只保存 neutral。

### Dialogue

2～4 轮短对话，优先引用 LearningItem，避免重复维护。

| 字段 | 必填 | 说明 |
|---|---:|---|
| id | 是 | 稳定唯一 ID |
| lessonId | 是 | 所属课程 |
| title | 是 | 对话标题 |
| turns | 是 | 角色与学习卡引用 |
| usageNote | 否 | 对话背景 |
| reviewStatus | 是 | 审核状态 |

## 3. 本地用户实体

### UserSettings

- preferredGender；
- dailyGoal，P0 固定为 5；
- lastLearningPosition；
- contentVersion；
- audioCacheLimit；
- onboardingCompleted。

### LearningProgress

- lessonId；
- itemStates；
- completedAt；
- lastStudiedAt；
- dailyCompletionDate；
- dailyCompletionCount。

学习卡状态由学习流程自动记录为未学习或已学习；旧版“还不熟”值只用于兼容已有本地数据。

### Favorite

- itemId；
- createdAt。

收藏与学习进度互不替代。

### AudioCacheEntry

- audioId；
- localPath；
- size；
- lastAccessedAt；
- contentVersion。

## 4. 表格与生成数据映射

建议工作簿包含：

- 使用说明；
- 场景；
- 课程；
- 学习卡；
- 表达变体；
- 词语拆解；
- 对话；
- 对话轮次；
- 音频；
- 枚举与校验规则。

表格中的多值字段使用明确分隔规则；转换后生成嵌套 JSON。生成工具必须检查：

- ID 非空且唯一；
- 引用对象存在；
- 排序为有效整数；
- 必填文本存在；
- 审核状态在允许范围；
- 男女性 variant 字段成组出现；
- 音频 ID 唯一且资源可定位；
- 对话轮数符合 2～4 轮；
- 内容版本与 schemaVersion 兼容。

## 5. 不在 MVP 中建立的实体

- User：首版无登录；
- Word：词语拆解嵌入 LearningItem；
- Membership、Order、Ad：首版无商业化；
- ReviewSchedule：首版不做遗忘曲线；
- Admin、Role：首版无内容后台。
