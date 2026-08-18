// 手术式修改 content-source.json：
// 1) 按用户指定顺序重排 categories 数组（前 12 = 首批上传场景）
// 2) 设置每个 category.order 为单调序号（便于按 order 排序也一致）
// 3) 所有 lesson.unlock 改为 {type:"free"}，notes 改为「解锁：自由；每课 5 句」
// 不动泰文/罗马音/拆解等正文。
import fs from "node:fs";

const OUT = "content/source/content-source.json";
const src = JSON.parse(fs.readFileSync(OUT, "utf8"));

const DISPLAY_ORDER = [
  "cat_basic", "cat_visa", "cat_travel", "cat_transport", "cat_stay",
  "cat_money", "cat_food", "cat_nightlife", "cat_numbers", "cat_time",
  "cat_weather", "cat_convenience", "cat_shopping", "cat_attractions",
  "cat_nightmarket", "cat_social", "cat_spa", "cat_festival",
  "cat_emergency", "cat_health",
];

const byId = Object.fromEntries(src.categories.map((c) => [c.id, c]));
const missing = DISPLAY_ORDER.filter((id) => !byId[id]);
if (missing.length) throw new Error("缺少分类: " + missing.join(","));
if (src.categories.length !== DISPLAY_ORDER.length)
  throw new Error(`分类数 ${src.categories.length} != ${DISPLAY_ORDER.length}`);

// 1) + 2) 重排并设置 order
src.categories = DISPLAY_ORDER.map((id, i) => ({
  ...byId[id],
  order: (i + 1) * 10,
}));

// 3) 全部解锁
let changed = 0;
for (const les of src.lessons) {
  les.unlock = { type: "free" };
  les.notes = "解锁：自由；每课 5 句";
  changed += 1;
}

fs.writeFileSync(OUT, JSON.stringify(src, null, 2) + "\n", "utf8");
console.log(`已重排分类顺序并全解锁：${changed} 个 lesson 改为自由`);
console.log("新顺序:", src.categories.map((c) => c.id).join(" "));
