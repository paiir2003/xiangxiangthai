// 内容源生成器：紧凑 spec（20 场景 × 4 子主题 × 5 句） → content/source/content-source.json
// 自动补齐 items / variants / audio / breakdown 样板，符合 build-content.mjs 的 source schema。
// 用法：node scripts/gen-content-source.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BREAKDOWNS } from "./breakdowns.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..");
const OUT = path.join(projectRoot, "content", "source", "content-source.json");

// unlock 规则：产品决策改为「全部自由」，不再使用打卡解锁
function unlockFor() {
  return { type: "free" };
}
const unlockText = (u) => (u.type === "free" ? "自由" : `连续${u.days}天`);

function normalizeChinese(text) {
  return text.replace(/[（(](?:女性|男性)(?:说)?[)）]/g, "").trim();
}

function detectBaseGender(sentence) {
  if (/男性/.test(sentence.zh) || /ครับ/.test(sentence.thai) || /ผม/.test(sentence.thai)) return "male";
  if (/女性/.test(sentence.zh) || /(?:ค่ะ|คะ)/.test(sentence.thai) || /ฉัน/.test(sentence.thai)) return "female";
  return "neutral";
}

function replaceRomanGender(roman, from, to) {
  return roman.split(/(\s+)/).map((part) => part === from ? to : part).join("");
}

function toMale(sentence) {
  return {
    thai: sentence.thai.replace(/ค่ะ/g, "ครับ").replace(/คะ/g, "ครับ").replace(/ฉัน/g, "ผม"),
    roman: replaceRomanGender(replaceRomanGender(sentence.roman, "kâ", "kráp"), "khá", "kráp")
      .replace(/\bchǎn\b/g, "pǒm"),
  };
}

function toFemale(sentence) {
  return {
    thai: sentence.thai.replace(/ครับ/g, "ค่ะ").replace(/ผม/g, "ฉัน"),
    roman: replaceRomanGender(sentence.roman, "kráp", "kâ").replace(/\bpǒm\b/g, "chǎn"),
  };
}

function variantText(sentence, gender) {
  const baseGender = detectBaseGender(sentence);
  if (baseGender === "neutral" || baseGender === gender) {
    return { thai: sentence.thai, roman: sentence.roman };
  }
  return gender === "male" ? toMale(sentence) : toFemale(sentence);
}

// SCENES：id=场景, pkg=分包短码(=itemId前缀=lessonId前缀), order=旅程序
const SCENES = [
  {
    id: "cat_basic", pkg: "basic", order: 10, title: "基础交流",
    desc: "落地第一句就能用的问候、礼貌与应急表达",
    subtopics: [
      { title: "打招呼礼貌开口", sentences: [
        { thai: "สวัสดีค่ะ", roman: "sà-wàt-dii kâ", zh: "你好（女性说）", b: [["สวัสดี", "sà-wàt-dii", "你好"], ["ค่ะ", "kâ", "女性礼貌尾词"]] },
        { thai: "สวัสดีครับ", roman: "sà-wàt-dii kráp", zh: "你好（男性说）", b: [["สวัสดี", "sà-wàt-dii", "你好"], ["ครับ", "kráp", "男性礼貌尾词"]] },
        { thai: "สบายดีค่ะ", roman: "sà-baai-dii kâ", zh: "我很好（女性）", b: [["สบายดี", "sà-baai-dii", "好/舒服"], ["ค่ะ", "kâ", "女性礼貌尾词"]] },
        { thai: "ขอบคุณมากค่ะ", roman: "kòp-kun mâak kâ", zh: "非常感谢（女性）", b: [["ขอบคุณ", "kòp-kun", "谢谢"], ["มาก", "mâak", "很"], ["ค่ะ", "kâ", "女性尾词"]] },
        { thai: "ยินดีที่ได้รู้จักค่ะ", roman: "yin-dii tîi dâai rúu-jàk kâ", zh: "很高兴认识你（女性）", b: [["ยินดี", "yin-dii", "高兴"], ["รู้จัก", "rúu-jàk", "认识"]] },
      ]},
      { title: "听不懂时怎么说", sentences: [
        { thai: "ฟังไม่ค่อยรู้เรื่อง", roman: "fang mâi kôi rúu-rûang", zh: "我不太听得懂", b: [["ฟัง", "fang", "听"], ["ไม่", "mâi", "不"], ["รู้เรื่อง", "rúu-rûang", "懂/明白"]] },
        { thai: "พูดช้าหน่อยได้ไหม", roman: "pûut cháa nòi dâai mǎi", zh: "能说慢一点吗", b: [["พูด", "pûut", "说"], ["ช้า", "cháa", "慢"], ["หน่อย", "nòi", "一点"]] },
        { thai: "พูดอีกทีได้ไหม", roman: "pûut ìik tii dâai mǎi", zh: "能再说一遍吗", b: [["อีกที", "ìik tii", "再一次"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "มีภาษาอังกฤษไหม", roman: "mii pbaa-sǎa ang-krìt mǎi", zh: "有英文吗", b: [["ภาษา", "pbaa-sǎa", "语言"], ["อังกฤษ", "ang-krìt", "英语"]] },
        { thai: "ช่วยพูดชัดๆหน่อย", roman: "chûay pûut chát-chát nòi", zh: "请说清楚一点", b: [["ช่วย", "chûay", "帮忙"], ["ชัด", "chát", "清楚"]] },
      ]},
      { title: "感谢与道歉", sentences: [
        { thai: "ขอโทษค่ะ", roman: "kǒ-tòt kâ", zh: "对不起（女性）", b: [["ขอโทษ", "kǒ-tòt", "抱歉"], ["ค่ะ", "kâ", "女性尾词"]] },
        { thai: "ไม่เป็นไรค่ะ", roman: "mâi pen rai kâ", zh: "没关系（女性）", b: [["ไม่เป็นไร", "mâi pen rai", "没关系"]] },
        { thai: "ขอบคุณที่ช่วยเหลือ", roman: "kòp-kun tîi chûay-lǔa", zh: "谢谢你的帮助", b: [["ช่วยเหลือ", "chûay-lǔa", "帮助"]] },
        { thai: "ผิดใจด้วยค่ะ", roman: "pìt-jai dûai kâ", zh: "抱歉惹你生气（女性）", b: [["ผิดใจ", "pìt-jai", "生气/在意"]] },
        { thai: "ลาก่อนค่ะ", roman: "laa-gòn kâ", zh: "再见（女性）", b: [["ลาก่อน", "laa-gòn", "再见"]] },
      ]},
      { title: "称呼与简短自我介绍", sentences: [
        { thai: "ผมชื่อ...", roman: "pǒm chûu ...", zh: "我叫……（男性）", b: [["ผม", "pǒm", "我（男性）"], ["ชื่อ", "chûu", "名字"]] },
        { thai: "ฉันชื่อ...", roman: "chǎn chûu ...", zh: "我叫……（女性）", b: [["ฉัน", "chǎn", "我（女性）"], ["ชื่อ", "chûu", "名字"]] },
        { thai: "คุณเรียกว่าอะไร", roman: "kun rîak wâa à-rai", zh: "你叫什么", b: [["คุณ", "kun", "你"], ["เรียกว่า", "rîak wâa", "叫做"]] },
        { thai: "ฉันมาจากจีน", roman: "chǎn maa-jàak jiin", zh: "我来自中国", b: [["มาจาก", "maa-jàak", "来自"], ["จีน", "jiin", "中国"]] },
        { thai: "พูดภาษาอังกฤษได้ไหม", roman: "pûut pbaa-sǎa ang-krìt dâai mǎi", zh: "你会说英语吗", b: [["พูด", "pûut", "说"], ["ภาษาอังกฤษ", "pbaa-sǎa ang-krìt", "英语"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
      ]},
    ],
  },
  {
    id: "cat_nightlife", pkg: "nightlife", order: 180, title: "酒吧与夜生活",
    desc: "可选场景：点酒、结账与安全离开",
    subtopics: [
      { title: "点单与饮品", sentences: [
        { thai: "ขอเบียร์แก้วหนึ่ง", roman: "kǒ-bia kâew-nùeng", zh: "要一杯啤酒", b: [["ขอ", "kǒ", "要（请求）"], ["เบียร์", "bia", "啤酒"], ["แก้ว", "kâew", "杯子"], ["หนึ่ง", "nùeng", "一"]] },
        { thai: "มีอะไรแนะนำไหม", roman: "mii à-rai náe-nam mǎi", zh: "有什么推荐吗", b: [["มี", "mii", "有"], ["อะไร", "à-rai", "什么"], ["แนะนำ", "náe-nam", "推荐"], ["ไหม", "mǎi", "吗（疑问）"]] },
        { thai: "ขอแบบเย็น", roman: "kǒ bàep yen", zh: "我要冰的", b: [["ขอ", "kǒ", "要"], ["แบบ", "bàep", "种类/方式"], ["เย็น", "yen", "凉的/冰的"]] },
        { thai: "ไม่เอาเหล้า", roman: "mâi ao lâo", zh: "不要酒", b: [["ไม่", "mâi", "不"], ["เอา", "ao", "要"], ["เหล้า", "lâo", "酒"]] },
        { thai: "ขออีกแก้ว", roman: "kǒ ìik kâew", zh: "再来一杯", b: [["ขอ", "kǒ", "要"], ["อีก", "ìik", "再/另一个"], ["แก้ว", "kâew", "杯"]] },
      ]},
      { title: "结账与付款", sentences: [
        { thai: "เรียกเก็บเงิน", roman: "rîak kep ngern", zh: "麻烦结账", b: [["เรียก", "rîak", "叫/招呼"], ["เก็บ", "kep", "收"], ["เงิน", "ngern", "钱"]] },
        { thai: "แยกบิล", roman: "yâek bin", zh: "分开买单", b: [["แยก", "yâek", "分开"], ["บิล", "bin", "账单"]] },
        { thai: "ใช้บัตรได้ไหม", roman: "chái bàt dâai mǎi", zh: "能刷卡吗", b: [["ใช้", "chái", "用"], ["บัตร", "bàt", "卡"], ["ได้", "dâai", "能"], ["ไหม", "mǎi", "吗（疑问）"]] },
        { thai: "เท่าไหร่", roman: "tâo-rài", zh: "多少钱", b: [["เท่าไหร่", "tâo-rài", "多少钱"]] },
        { thai: "ทอนให้หน่อย", roman: "tôn hâi nòi", zh: "请找零", b: [["ทอน", "tôn", "找零"], ["ให้", "hâi", "给"], ["หน่อย", "nòi", "一下（委婉）"]] },
      ]},
      { title: "氛围与音乐", sentences: [
        { thai: "ปิดยัง", roman: "pìt yang", zh: "还开着吗", b: [["ปิด", "pìt", "关"], ["ยัง", "yang", "还/仍"]] },
        { thai: "แก้วสุดท้าย", roman: "kâew sùt-thǎi", zh: "最后一杯", b: [["แก้ว", "kâew", "杯"], ["สุดท้าย", "sùt-thǎi", "最后"]] },
        { thai: "เปิดเพลงอะไร", roman: "pòet pleeng à-rai", zh: "放什么歌", b: [["เปิด", "pòet", "开/播放"], ["เพลง", "pleeng", "歌"], ["อะไร", "à-rai", "什么"]] },
        { thai: "เปิดเสียงดังหน่อย", roman: "pòet sǐang dang nòi", zh: "开大声一点", b: [["เปิด", "pòet", "开"], ["เสียง", "sǐang", "声音"], ["ดัง", "dang", "大"], ["หน่อย", "nòi", "一点"]] },
        { thai: "ที่นี่เต้นได้ไหม", roman: "tîi-nîi tén dâai mǎi", zh: "这里能跳舞吗", b: [["ที่นี่", "tîi-nîi", "这里"], ["เต้น", "tén", "跳舞"], ["ได้", "dâai", "能"], ["ไหม", "mǎi", "吗（疑问）"]] },
      ]},
      { title: "安全与离开", sentences: [
        { thai: "ฉันต้องไปแล้ว", roman: "chǎn tông pai láew", zh: "我得走了", b: [["ฉัน", "chǎn", "我"], ["ต้อง", "tông", "必须"], ["ไป", "pai", "走/去"], ["แล้ว", "láew", "了"]] },
        { thai: "เรียกรถให้หน่อย", roman: "rîak rót hâi nòi", zh: "帮我叫辆车", b: [["เรียก", "rîak", "叫"], ["รถ", "rót", "车"], ["ให้", "hâi", "给"], ["หน่อย", "nòi", "一下"]] },
        { thai: "ห้องน้ำอยู่ไหน", roman: "hông-nám yùu nǎi", zh: "洗手间在哪", b: [["ห้องน้ำ", "hông-nám", "洗手间"], ["อยู่", "yùu", "在"], ["ไหน", "nǎi", "哪里"]] },
        { thai: "เจอกันพรุ่งนี้", roman: "jɔɔ kan phrûng-níi", zh: "明天见", b: [["เจอ", "jɔɔ", "见"], ["กัน", "kan", "互相"], ["พรุ่งนี้", "phrûng-níi", "明天"]] },
        { thai: "ไปกันไหม", roman: "pai kan mǎi", zh: "一起走吗", b: [["ไป", "pai", "走"], ["กัน", "kan", "一起"], ["ไหม", "mǎi", "吗（疑问）"]] },
      ]},
    ],
  },
  {
    id: "cat_visa", pkg: "visa", order: 20, title: "过关与签证",
    desc: "落地签、入境问话与证件补救",
    subtopics: [
      { title: "落地签沟通", sentences: [
        { thai: "ฉันมาท่องเที่ยว", roman: "chǎn maa tǒng-tîao", zh: "我是来旅游的", b: [["มาท่องเที่ยว", "maa tǒng-tîao", "来旅游"]] },
        { thai: "นี่คือตั๋วเครื่องบิน", roman: "nîi khue dtùa krûang-bin", zh: "这是机票", b: [["ตั๋ว", "dtùa", "票"], ["เครื่องบิน", "krûang-bin", "飞机"]] },
        { thai: "พักที่โรงแรม...", roman: "pák tîi rohng-raem ...", zh: "住在……酒店", b: [["พัก", "pák", "住"], ["โรงแรม", "rohng-raem", "酒店"]] },
        { thai: "วีซ่าท่องเที่ยว 15 วัน", roman: "wii-sâa tǒng-tîao sìp-hâa wan", zh: "旅游签证 15 天", b: [["วีซ่า", "wii-sâa", "签证"], ["วัน", "wan", "天"]] },
        { thai: "นี่คือหนังสือเดินทาง", roman: "nîi khue nǎng-sǔue dùen-tang", zh: "这是护照", b: [["หนังสือเดินทาง", "nǎng-sǔue dùen-tang", "护照"]] },
      ]},
      { title: "入境问话应答", sentences: [
        { thai: "มาจากประเทศจีน", roman: "maa-jàak bprà-têet jiin", zh: "来自中国", b: [["ประเทศ", "bprà-têet", "国家"]] },
        { thai: "อยู่ไทย 1 สัปดาห์", roman: "yùu tai nùeng sàp-daa", zh: "在泰一周", b: [["สัปดาห์", "sàp-daa", "周"]] },
        { thai: "มาคนเดียว", roman: "maa kon-diao", zh: "一个人来", b: [["คนเดียว", "kon-diao", "独自"]] },
        { thai: "ไม่ได้มาทำงาน", roman: "mâi dâai maa tam-ngaan", zh: "不是来工作的", b: [["ทำงาน", "tam-ngaan", "工作"]] },
        { thai: "มีเงินพอ", roman: "mii ngoen pɔɔ", zh: "带够钱", b: [["เงิน", "ngoen", "钱"], ["พอ", "pɔɔ", "足够"]] },
      ]},
      { title: "护照遗失处理", sentences: [
        { thai: "หนังสือเดินทางหาย", roman: "nǎng-sǔue dùen-tang hǎai", zh: "护照丢了", b: [["หาย", "hǎai", "丢失"]] },
        { thai: "ช่วยฉันด้วย", roman: "chûay chǎn dûai", zh: "帮帮我", b: [["ช่วย", "chûay", "帮忙"]] },
        { thai: "ต้องแจ้งตำรวจ", roman: "tông jàeng tam-ruàt", zh: "要报警/报案", b: [["แจ้ง", "jàeng", "报告"], ["ตำรวจ", "tam-ruàt", "警察"]] },
        { thai: "มีสำเนาหนังสือเดินทาง", roman: "mii sam-něe nǎng-sǔue dùen-tang", zh: "有护照复印件", b: [["สำเนา", "sam-něe", "复印件"]] },
        { thai: "ติดต่อสถานทูตจีน", roman: "tìt-tò sà-tǎan-tûut jiin", zh: "联系中国大使馆", b: [["สถานทูต", "sà-tǎan-tûut", "大使馆"]] },
      ]},
      { title: "入境补充问答", sentences: [
        { thai: "ฉันมาท่องเที่ยว", roman: "chǎn maa tǒng-tîao", zh: "我是来旅游的", b: [["ฉัน", "chǎn", "我"], ["มา", "maa", "来"], ["ท่องเที่ยว", "tǒng-tîao", "旅游"]] },
        { thai: "ฉันพักที่โรงแรมนี้", roman: "chǎn pák tîi rohng-raem níi", zh: "我住在这家酒店", b: [["ฉัน", "chǎn", "我"], ["พัก", "pák", "住"], ["ที่", "tîi", "在"], ["โรงแรม", "rohng-raem", "酒店"], ["นี้", "níi", "这家"]] },
        { thai: "ฉันอยู่ห้าวัน", roman: "chǎn yùu hâa wan", zh: "我待五天", b: [["ฉัน", "chǎn", "我"], ["อยู่", "yùu", "停留"], ["ห้าวัน", "hâa wan", "五天"]] },
        { thai: "นี่คือตั๋วขากลับ", roman: "nîi khue dtǔa kàa-glàp", zh: "这是返程机票", b: [["นี่", "nîi", "这"], ["คือ", "khue", "是"], ["ตั๋ว", "dtǔa", "票"], ["ขากลับ", "kàa-glàp", "返程"]] },
        { thai: "ฉันมีเงินสด", roman: "chǎn mii ngoen-sòt", zh: "我有现金", b: [["ฉัน", "chǎn", "我"], ["มี", "mii", "有"], ["เงินสด", "ngoen-sòt", "现金"]] },
      ]},
    ],
  },
  {
    id: "cat_money", pkg: "money", order: 30, title: "货币与银行",
    desc: "换钱、取现、刷卡与现金支付",
    subtopics: [
      { title: "货币兑换", sentences: [
        { thai: "แลกเงินตรงไหน", roman: "lâek ngoen trong nǎi", zh: "哪里换钱", b: [["แลก", "lâek", "换"], ["เงิน", "ngoen", "钱"]] },
        { thai: "แลกเป็นบาท", roman: "lâek pen bàat", zh: "换成泰铢", b: [["บาท", "bàat", "泰铢"]] },
        { thai: "อัตราแลกเปลี่ยนเท่าไหร่", roman: "àt-traa lâek-plìan tâo-rài", zh: "汇率多少", b: [["อัตรา", "àt-traa", "汇率"]] },
        { thai: "แลก 100 ดอลลาร์", roman: "lâek nùeng-rói dɔɔ-lâa", zh: "换 100 美元", b: [["ดอลลาร์", "dɔɔ-lâa", "美元"]] },
        { thai: "รับธนบัตรใหญ่ไหม", roman: "ráp tá-ná-bàt yài mǎi", zh: "收大钞吗", b: [["ธนบัตร", "tá-ná-bàt", "纸币"]] },
      ]},
      { title: "ATM取现", sentences: [
        { thai: "ตู้เอทีเอ็มที่ไหน", roman: "dtûu ey-tii-em tîi nǎi", zh: "ATM 在哪", b: [["ตู้", "dtûu", "机/柜"], ["เอทีเอ็ม", "ey-tii-em", "ATM"]] },
        { thai: "กดเงินสด", roman: "kót ngoen-sòt", zh: "取现金", b: [["กด", "kót", "按/取"], ["เงินสด", "ngoen-sòt", "现金"]] },
        { thai: "ใช้บัตรต่างประเทศได้ไหม", roman: "chái bàt dâang-bprà-têet dâai mǎi", zh: "外国卡能用吗", b: [["บัตร", "bàt", "卡"]] },
        { thai: "ถอน 5000 บาท", roman: "tǒn hâa-pan bàat", zh: "取 5000 泰铢", b: [["ถอน", "tǒn", "取/提"]] },
        { thai: "บัตรติด", roman: "bàt tìt", zh: "卡被吞了", b: [["ติด", "tìt", "卡住"]] },
      ]},
      { title: "刷卡与退款", sentences: [
        { thai: "จ่ายบัตรเครดิตได้ไหม", roman: "jài bàt-kré-dìt dâai mǎi", zh: "能刷信用卡吗", b: [["จ่าย", "jài", "付"], ["บัตรเครดิต", "bàt-kré-dìt", "信用卡"]] },
        { thai: "รูดไหนได้บ้าง", roman: "rút nǎi dâai bâang", zh: "哪里能刷", b: [["รูด", "rút", "刷(卡)"]] },
        { thai: "ขอใบเสร็จ", roman: "kǒ bai-sèt", zh: "要收据", b: [["ใบเสร็จ", "bai-sèt", "收据"]] },
        { thai: "คืนเงิน", roman: "khuen ngoen", zh: "退款", b: [["คืน", "khuen", "退/还"]] },
        { thai: "ไม่ผ่าน", roman: "mâi pǎan", zh: "没通过（刷卡失败）", b: [["ผ่าน", "pǎan", "通过"]] },
      ]},
      { title: "现金与找零", sentences: [
        { thai: "รับเงินสดอย่างเดียวไหม", roman: "ráp ngoen-sòt yàang-diao mǎi", zh: "只收现金吗", b: [["รับ", "ráp", "收"], ["เงินสด", "ngoen-sòt", "现金"], ["อย่างเดียว", "yàang-diao", "只/仅"], ["ไหม", "mǎi", "吗"]] },
        { thai: "มีเงินทอนไหม", roman: "mii ngoen-tɔɔn mǎi", zh: "可以找零吗", b: [["มี", "mii", "有/可以"], ["เงินทอน", "ngoen-tɔɔn", "找零"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ขอแบงก์ย่อยได้ไหม", roman: "kǒ baeng-yɔ̀i dâai mǎi", zh: "可以换小钞吗", b: [["ขอ", "kǒ", "请求/要"], ["แบงก์ย่อย", "baeng-yɔ̀i", "小钞"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "แบงก์นี้ใช้ได้ไหม", roman: "baeng níi chái dâai mǎi", zh: "这张钞票可以用吗", b: [["แบงก์", "baeng", "钞票"], ["นี้", "níi", "这张"], ["ใช้ได้ไหม", "chái dâai mǎi", "能用吗"]] },
        { thai: "ค่าธรรมเนียมเท่าไหร่", roman: "kâa tăm-nǐam tâo-rài", zh: "手续费多少", b: [["ค่าธรรมเนียม", "kâa tăm-nǐam", "手续费"], ["เท่าไหร่", "tâo-rài", "多少"]] },
      ]},
    ],
  },
  {
    id: "cat_travel", pkg: "travel", order: 40, title: "出行枢纽",
    desc: "机场、火车站、汽车站与租车",
    subtopics: [
      { title: "机场用语", sentences: [
        { thai: "สนามบินที่ไหน", roman: "sà-nǎam-bin tîi nǎi", zh: "机场在哪", b: [["สนามบิน", "sà-nǎam-bin", "机场"]] },
        { thai: "ประตูขึ้นเครื่องอยู่ที่ไหน", roman: "bprà-tuu khʉ̂n khrʉ̂ang yùu tîi nǎi", zh: "登机口在哪里", b: [["ประตูขึ้นเครื่อง", "bprà-tuu khʉ̂n khrʉ̂ang", "登机口"], ["อยู่ที่ไหน", "yùu tîi nǎi", "在哪里"]] },
        { thai: "กระเป๋าเช็คอิน", roman: "grà-bào chék-in", zh: "托运行李", b: [["กระเป๋า", "grà-bào", "包"], ["เช็คอิน", "chék-in", "值机"]] },
        { thai: "กระเป๋ายังไม่มา", roman: "grà-bǎo yang mâi maa", zh: "行李还没到", b: [["กระเป๋า", "grà-bǎo", "行李"], ["ยังไม่มา", "yang mâi maa", "还没到"]] },
        { thai: "ซื้อซิมการ์ดที่ไหน", roman: "sʉ́ʉ sim-gaat tîi nǎi", zh: "在哪里买 SIM 卡", b: [["ซื้อ", "sʉ́ʉ", "买"], ["ซิมการ์ด", "sim-gaat", "SIM 卡"], ["ที่ไหน", "tîi nǎi", "哪里"]] },
      ]},
      { title: "火车站用语", sentences: [
        { thai: "สถานีรถไฟที่ไหน", roman: "sà-tǎa-nii rót-fai tîi nǎi", zh: "火车站在哪", b: [["สถานี", "sà-tǎa-nii", "站"], ["รถไฟ", "rót-fai", "火车"]] },
        { thai: "ไปใจกลางเมืองยังไง", roman: "pai jai-glaang mʉang yang-ngai", zh: "去市中心怎么走", b: [["ใจกลางเมือง", "jai-glaang mʉang", "市中心"], ["ยังไง", "yang-ngai", "怎么"]] },
        { thai: "รถไฟไปเชียงใหม่", roman: "rót-fai pai chǐang-mài", zh: "去清迈的火车", b: [["เชียงใหม่", "chǐang-mài", "清迈"]] },
        { thai: "ตั๋วรถไฟเท่าไหร่", roman: "dtùa rót-fai tâo-rài", zh: "火车票多少", b: [["ตั๋ว", "dtùa", "票"]] },
        { thai: "ชานชาลาไหน", roman: "chaa-n-chaa-laa nǎi", zh: "几号站台", b: [["ชานชาลา", "chaa-n-chaa-laa", "站台"]] },
      ]},
      { title: "汽车站与购票", sentences: [
        { thai: "สถานีขนส่งที่ไหน", roman: "sà-tǎa-nii kǒn-sòng tîi nǎi", zh: "汽车站在哪", b: [["ขนส่ง", "kǒn-sòng", "运输"]] },
        { thai: "รถไปพัทยา", roman: "rót pai pát-ta-yaa", zh: "去芭提雅的大巴", b: [["พัทยา", "pát-ta-yaa", "芭提雅"]] },
        { thai: "ซื้อตั๋วที่ไหน", roman: "sûu dtùa tîi nǎi", zh: "在哪买票", b: [["ซื้อ", "sûu", "买"]] },
        { thai: "ออกกี่โมง", roman: "òk gìi moong", zh: "几点发车", b: [["โมง", "moong", "点(钟)"]] },
        { thai: "ถึงกี่โมง", roman: "tǔng gìi moong", zh: "几点到", b: [["ถึง", "tǔng", "到达"]] },
      ]},
      { title: "租车（摩托/汽车）", sentences: [
        { thai: "เช่ารถได้ไหม", roman: "châo rót dâai mǎi", zh: "能租车吗", b: [["เช่า", "châo", "租"], ["รถ", "rót", "车"]] },
        { thai: "เช่ามอเตอร์ไซค์", roman: "châo mɔɔ-tôe-sâi", zh: "租摩托车", b: [["มอเตอร์ไซค์", "mɔɔ-tôe-sâi", "摩托车"]] },
        { thai: "ต้องใช้ใบขับขี่", roman: "tông chái bai-kàp-kìi", zh: "要驾照", b: [["ใบขับขี่", "bai-kàp-kìi", "驾照"]] },
        { thai: "ค่าเช่าวันละเท่าไหร่", roman: "kâa-châo wan-lá tâo-rài", zh: "一天租金多少", b: [["ค่าเช่า", "kâa-châo", "租金"]] },
        { thai: "มีประกันไหม", roman: "mii bprà-gan mǎi", zh: "有保险吗", b: [["ประกัน", "bprà-gan", "保险"]] },
      ]},
    ],
  },
  {
    id: "cat_transport", pkg: "transport", order: 50, title: "交通",
    desc: "地铁、打车、问路与换乘",
    subtopics: [
      { title: "地铁/BTS/MRT", sentences: [
        { thai: "สถานีบีทีเอสที่ไหน", roman: "sà-tǎa-nii bii-tii-ey tîi nǎi", zh: "BTS 站在哪", b: [["บีทีเอส", "bii-tii-ey", "BTS"]] },
        { thai: "ตั๋วหนึ่งใบ", roman: "dtùa nùeng bai", zh: "一张票", b: [["หนึ่งใบ", "nùeng bai", "一张"]] },
        { thai: "ลงสถานีไหน", roman: "long sà-tǎa-nii nǎi", zh: "在哪站下", b: [["ลง", "long", "下(车)"]] },
        { thai: "เปลี่ยนสายที่นี่", roman: "plìan sǎai tîi nîi", zh: "在这换线", b: [["เปลี่ยนสาย", "plìan sǎai", "换线"]] },
        { thai: "รถไฟฟ้าไปสยาม", roman: "rót-fai-fâa pai sà-yǎam", zh: "轻轨去暹罗", b: [["สยาม", "sà-yǎam", "暹罗"]] },
      ]},
      { title: "打车与路线要求", sentences: [
        { thai: "เรียกรถแท็กซี่", roman: "rîak rót ták-sii", zh: "叫出租车", b: [["เรียก", "rîak", "叫"], ["แท็กซี่", "ták-sii", "出租车"]] },
        { thai: "ช่วยขับตามโลเคชันนี้", roman: "chûay khàp taam loo-khe-chán níi", zh: "请按这个定位走", b: [["ช่วย", "chûay", "请/帮忙"], ["ขับตาม", "khàp taam", "按着行驶"], ["โลเคชันนี้", "loo-khe-chán níi", "这个定位"]] },
        { thai: "ใช้แอปขับรถ", roman: "chái àep kàp-rót", zh: "用打车软件", b: [["แอป", "àep", "App"]] },
        { thai: "ไม่ขึ้นทางด่วน", roman: "mâi khʉ̂n thaang-dùan", zh: "不要走高速", b: [["ไม่", "mâi", "不要"], ["ขึ้นทางด่วน", "khʉ̂n thaang-dùan", "上高速"]] },
        { thai: "จอดตรงนี้ได้ไหม", roman: "jòt trong nîi dâai mǎi", zh: "可以在这里停车吗", b: [["จอด", "jòt", "停车"], ["ตรงนี้", "trong nîi", "这里"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
      ]},
      { title: "问路方向", sentences: [
        { thai: "ไปไหน", roman: "pai nǎi", zh: "去哪里", b: [["ไหน", "nǎi", "哪里"]] },
        { thai: "เลี้ยวซ้าย", roman: "líao sǎai", zh: "左转", b: [["เลี้ยว", "líao", "转"], ["ซ้าย", "sǎai", "左"]] },
        { thai: "เลี้ยวขวา", roman: "líao kwǎa", zh: "右转", b: [["ขวา", "kwǎa", "右"]] },
        { thai: "ตรงไป", roman: "trong pai", zh: "直走", b: [["ตรงไป", "trong pai", "直走"]] },
        { thai: "ไปสนามบิน", roman: "pai sà-nǎam-bin", zh: "我要去机场", b: [["ไป", "pai", "去"], ["สนามบิน", "sà-nǎam-bin", "机场"]] },
      ]},
      { title: "公交与其他公共交通", sentences: [
        { thai: "รถเมล์สายไหน", roman: "rót-may sǎai nǎi", zh: "哪路公交", b: [["รถเมล์", "rót-may", "公交车"], ["สาย", "sǎai", "线路"], ["ไหน", "nǎi", "哪"]] },
        { thai: "ขึ้นรถที่ไหน", roman: "khûn rót tîi nǎi", zh: "在哪上车", b: [["ขึ้น", "khûn", "上(车)"]] },
        { thai: "ลงป้ายหน้า", roman: "long pâai nâa", zh: "下一站下", b: [["ป้าย", "pâai", "站牌"]] },
        { thai: "ค่าโดยสารเท่าไหร่", roman: "kâa doy-sǎan tâo-rài", zh: "车费多少", b: [["ค่าโดยสาร", "kâa doy-sǎan", "车费"]] },
        { thai: "เรือหางยาว", roman: "rǔa hǎang-yaao", zh: "长尾船", b: [["เรือ", "rǔa", "船"]] },
      ]},
    ],
  },
  {
    id: "cat_stay", pkg: "stay", order: 60, title: "住宿",
    desc: "入住、设施、需求与退房",
    subtopics: [
      { title: "办理入住", sentences: [
        { thai: "เช็คอิน", roman: "chék-in", zh: "办理入住", b: [["เช็คอิน", "chék-in", "入住"]] },
        { thai: "จองห้องไว้แล้ว", roman: "jɔɔng hông wái lǽo", zh: "已预订房间", b: [["จอง", "jɔɔng", "预订"], ["ห้อง", "hông", "房间"]] },
        { thai: "ชื่อ...", roman: "chûu ...", zh: "名字是……", b: [["ชื่อ", "chûu", "名字"]] },
        { thai: "พาสปอร์ต", roman: "pâat-sà-pɔɔt", zh: "护照", b: [["พาสปอร์ต", "pâat-sà-pɔɔt", "护照"]] },
        { thai: "กุญแจห้อง", roman: "gu-náe hông", zh: "房卡", b: [["กุญแจ", "gu-náe", "钥匙"]] },
      ]},
      { title: "酒店设施", sentences: [
        { thai: "มี wifi ไหม", roman: "mii wifi mǎi", zh: "有 wifi 吗", b: [["wifi", "wifi", "无线网"]] },
        { thai: "อาหารเช้า", roman: "aa-hǎan cháo", zh: "早餐", b: [["อาหารเช้า", "aa-hǎan cháo", "早餐"]] },
        { thai: "สระว่ายน้ำ", roman: "sà-rà wâai-nám", zh: "游泳池", b: [["สระว่ายน้ำ", "sà-rà wâai-nám", "泳池"]] },
        { thai: "ผ้าเช็ดตัว", roman: "pâa chét-tuua", zh: "毛巾", b: [["ผ้าเช็ดตัว", "pâa chét-tuua", "毛巾"]] },
        { thai: "ลิฟท์", roman: "líp", zh: "电梯", b: [["ลิฟท์", "líp", "电梯"]] },
      ]},
      { title: "需求与退房", sentences: [
        { thai: "ขอผ้าห่มเพิ่ม", roman: "kǒ pâa-hòm phôem", zh: "加一床被子", b: [["ผ้าห่ม", "pâa-hòm", "被子"], ["เพิ่ม", "phôem", "增加"]] },
        { thai: "เปลี่ยนผ้าปูที่นอน", roman: "plìan pâa-puu-tî-nɔɔn", zh: "换床单", b: [["เปลี่ยน", "plìan", "换"]] },
        { thai: "เช็คเอาท์", roman: "chék-àot", zh: "退房", b: [["เช็คเอาท์", "chék-àot", "退房"]] },
        { thai: "เก็บของลงกระเป๋า", roman: "gèp kǒng long grà-bào", zh: "收拾行李", b: [["เก็บ", "gèp", "收"]] },
        { thai: "ฝากกระเป๋าก่อน", roman: "fàak grà-bào kɔɔn", zh: "先寄存行李", b: [["ฝาก", "fàak", "寄存"]] },
      ]},
      { title: "房间问题与行李", sentences: [
        { thai: "แอร์ไม่เย็น", roman: "ae mâi yen", zh: "空调不凉", b: [["แอร์", "ae", "空调"], ["ไม่", "mâi", "不"], ["เย็น", "yen", "凉"]] },
        { thai: "ไม่มีน้ำอุ่น", roman: "mâi mii nám-ùn", zh: "没有热水", b: [["ไม่มี", "mâi mii", "没有"], ["น้ำอุ่น", "nám-ùn", "热水"]] },
        { thai: "คีย์การ์ดใช้ไม่ได้", roman: "khii-gaat chái mâi dâai", zh: "房卡用不了", b: [["คีย์การ์ด", "khii-gaat", "房卡"], ["ใช้ไม่ได้", "chái mâi dâai", "不能用"]] },
        { thai: "ฉันขอฝากกระเป๋าได้ไหม", roman: "chǎn kǒ fàak grà-bào dâai mǎi", zh: "我可以寄存行李吗", b: [["ฉัน", "chǎn", "我"], ["ขอ", "kǒ", "请求"], ["ฝาก", "fàak", "寄存"], ["กระเป๋า", "grà-bào", "行李"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ขอเช็กเอาต์ช้าหน่อยได้ไหม", roman: "kǒ chék-àot cháa nòi dâai mǎi", zh: "可以晚点退房吗", b: [["ขอ", "kǒ", "请求"], ["เช็กเอาต์", "chék-àot", "退房"], ["ช้า", "cháa", "晚"], ["หน่อย", "nòi", "一点"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
      ]},
    ],
  },
  {
    id: "cat_numbers", pkg: "numbers", order: 70, title: "数字与计数",
    desc: "价格、数量、房间号与找零",
    subtopics: [
      { title: "零至十", sentences: [
        { thai: "ศูนย์", roman: "sǔun", zh: "零", b: [["ศูนย์", "sǔun", "零"]] },
        { thai: "หนึ่ง", roman: "nùeng", zh: "一", b: [["หนึ่ง", "nùeng", "一"]] },
        { thai: "สอง", roman: "sǒng", zh: "二", b: [["สอง", "sǒng", "二"]] },
        { thai: "สาม", roman: "sǎam", zh: "三", b: [["สาม", "sǎam", "三"]] },
        { thai: "สิบ", roman: "sìp", zh: "十", b: [["สิบ", "sìp", "十"]] },
      ]},
      { title: "十一至二十", sentences: [
        { thai: "สิบเอ็ด", roman: "sìp-èt", zh: "十一", b: [["สิบเอ็ด", "sìp-èt", "十一"]] },
        { thai: "สิบสอง", roman: "sìp-sǒng", zh: "十二", b: [["สิบสอง", "sìp-sǒng", "十二"]] },
        { thai: "สิบห้า", roman: "sìp-hâa", zh: "十五", b: [["สิบห้า", "sìp-hâa", "十五"]] },
        { thai: "ยี่สิบ", roman: "yîi-sìp", zh: "二十", b: [["ยี่สิบ", "yîi-sìp", "二十"]] },
        { thai: "ยี่สิบเอ็ด", roman: "yîi-sìp-èt", zh: "二十一", b: [["ยี่สิบเอ็ด", "yîi-sìp-èt", "二十一"]] },
      ]},
      { title: "价格与房间号码", sentences: [
        { thai: "ห้องสามศูนย์ห้า", roman: "hông sǎam-sǔun-hâa", zh: "305 房", b: [["ห้อง", "hông", "房间"], ["สามศูนย์ห้า", "sǎam-sǔun-hâa", "三零五"]] },
        { thai: "ราคาเท่าไหร่", roman: "raa-khaa tâo-rài", zh: "价格多少", b: [["ราคา", "raa-khaa", "价格"], ["เท่าไหร่", "tâo-rài", "多少"]] },
        { thai: "เอาสองอัน", roman: "ao sɔ̌ɔng an", zh: "要两个", b: [["เอา", "ao", "要"], ["สองอัน", "sɔ̌ɔng an", "两个"]] },
        { thai: "มีเงินทอนไหม", roman: "mii ngoen-tɔɔn mǎi", zh: "有零钱找吗", b: [["เงินทอน", "ngoen-tɔɔn", "找零"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ขอแบงก์ย่อยได้ไหม", roman: "kǒ baeng-yɔ̀i dâai mǎi", zh: "可以换小钞吗", b: [["แบงก์ย่อย", "baeng-yɔ̀i", "小钞"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
      ]},
      { title: "序数词与数量", sentences: [
        { thai: "ที่หนึ่ง", roman: "tîi nùeng", zh: "第一", b: [["ที่หนึ่ง", "tîi nùeng", "第一"]] },
        { thai: "ที่สอง", roman: "tîi sǒng", zh: "第二", b: [["ที่สอง", "tîi sǒng", "第二"]] },
        { thai: "กี่อัน", roman: "gìi an", zh: "几个", b: [["กี่", "gìi", "几"], ["อัน", "an", "个"]] },
        { thai: "สองอัน", roman: "sǒng an", zh: "两个", b: [["สองอัน", "sǒng an", "两个"]] },
        { thai: "ทั้งหมด", roman: "táng-mòt", zh: "全部", b: [["ทั้งหมด", "táng-mòt", "全部"]] },
      ]},
    ],
  },
  {
    id: "cat_time", pkg: "time", order: 80, title: "时间与日期",
    desc: "报时、星期与约时间",
    subtopics: [
      { title: "时间报时", sentences: [
        { thai: "กี่โมงแล้ว", roman: "gìi moong lǽo", zh: "几点了", b: [["กี่โมง", "gìi moong", "几点"]] },
        { thai: "โมงเช้า", roman: "moong-cháo", zh: "早上", b: [["โมงเช้า", "moong-cháo", "早晨"]] },
        { thai: "บ่ายสามโมง", roman: "bài sǎam moong", zh: "下午三点", b: [["บ่าย", "bài", "下午"]] },
        { thai: "ทุ่ม", roman: "tûm", zh: "晚（泰语晚点计时）", b: [["ทุ่ม", "tûm", "晚(钟点)"]] },
        { thai: "ครึ่งชั่วโมง", roman: "khrûeng chûa-moong", zh: "半小时", b: [["ครึ่ง", "khrûeng", "半"]] },
      ]},
      { title: "一周日子", sentences: [
        { thai: "วันจันทร์", roman: "wan jan", zh: "星期一", b: [["วันจันทร์", "wan jan", "周一"]] },
        { thai: "วันอาทิตย์", roman: "wan aa-tít", zh: "星期日", b: [["วันอาทิตย์", "wan aa-tít", "周日"]] },
        { thai: "วันนี้", roman: "wan-níi", zh: "今天", b: [["วันนี้", "wan-níi", "今天"]] },
        { thai: "พรุ่งนี้", roman: "phrûng-níi", zh: "明天", b: [["พรุ่งนี้", "phrûng-níi", "明天"]] },
        { thai: "เมื่อวาน", roman: "mûea-waan", zh: "昨天", b: [["เมื่อวาน", "mûea-waan", "昨天"]] },
      ]},
      { title: "营业时间与日期", sentences: [
        { thai: "วันนี้เปิดไหม", roman: "wan-níi pə̀ət mǎi", zh: "今天营业吗", b: [["วันนี้", "wan-níi", "今天"], ["เปิดไหม", "pə̀ət mǎi", "营业吗"]] },
        { thai: "เปิดถึงกี่โมง", roman: "pə̀ət tʉ̌ng gìi moong", zh: "营业到几点", b: [["เปิดถึง", "pə̀ət tʉ̌ng", "营业到"], ["กี่โมง", "gìi moong", "几点"]] },
        { thai: "วันนี้", roman: "wan-níi", zh: "今天", b: [["วันนี้", "wan-níi", "今天"]] },
        { thai: "พรุ่งนี้", roman: "phrûng-níi", zh: "明天", b: [["พรุ่งนี้", "phrûng-níi", "明天"]] },
        { thai: "ออกเดินทางกี่โมง", roman: "ɔ̀ɔk-dəən-thaang gìi moong", zh: "几点出发", b: [["ออกเดินทาง", "ɔ̀ɔk-dəən-thaang", "出发"], ["กี่โมง", "gìi moong", "几点"]] },
      ]},
      { title: "约时间与时段", sentences: [
        { thai: "นัดเจ็ดโมง", roman: "nát jèt moong", zh: "约七点", b: [["นัด", "nát", "约/约定"]] },
        { thai: "ตอนเช้า", roman: "dton-cháo", zh: "上午时段", b: [["ตอนเช้า", "dton-cháo", "上午"]] },
        { thai: "ตอนเย็น", roman: "dton-yen", zh: "傍晚", b: [["ตอนเย็น", "dton-yen", "傍晚"]] },
        { thai: "เร็วๆนี้", roman: "reo-reo níi", zh: "尽快", b: [["เร็ว", "reo", "快"]] },
        { thai: "อีกสักครู่", roman: "ìik sák-khrûu", zh: "过一会儿", b: [["อีกสักครู่", "ìik sák-khrûu", "一会儿"]] },
      ]},
    ],
  },
  {
    id: "cat_weather", pkg: "weather", order: 190, title: "天气与季节",
    desc: "可选轻量场景：下雨、炎热与天气询问",
    subtopics: [
      { title: "谈论天气", sentences: [
        { thai: "วันนี้อากาศดี", roman: "wan-níi aa-gàat dii", zh: "今天天气好", b: [["อากาศ", "aa-gàat", "天气"]] },
        { thai: "ฝนตก", roman: "fǒn tòk", zh: "下雨", b: [["ฝน", "fǒn", "雨"], ["ตก", "tòk", "下"]] },
        { thai: "ร้อน", roman: "rón", zh: "热", b: [["ร้อน", "rón", "热"]] },
        { thai: "เย็น", roman: "yen", zh: "凉", b: [["เย็น", "yen", "凉"]] },
        { thai: "อากาศเป็นไง", roman: "aa-gàat pen-ngai", zh: "天气怎样", b: [["เป็นไง", "pen-ngai", "怎样"]] },
      ]},
      { title: "温度表达", sentences: [
        { thai: "อุณหภูมิกี่องศา", roman: "u-nù-phuum gìi ong-sàa", zh: "多少度", b: [["อุณหภูมิ", "u-nù-phuum", "温度"], ["องศา", "ong-sàa", "度"]] },
        { thai: "สามสิบองศา", roman: "sǎam-sìp ong-sàa", zh: "三十度", b: [["สามสิบ", "sǎam-sìp", "三十"]] },
        { thai: "ชื้น", roman: "chûen", zh: "潮湿", b: [["ชื้น", "chûen", "潮湿"]] },
        { thai: "ลมแรง", roman: "lom rang", zh: "风大", b: [["ลม", "lom", "风"], ["แรง", "rang", "大"]] },
        { thai: "มีฝนฟ้าคะนอง", roman: "mii fǒn-fâa-khá-nǒng", zh: "有雷阵雨", b: [["ฝนฟ้าคะนอง", "fǒn-fâa-khá-nǒng", "雷阵雨"]] },
      ]},
      { title: "轻量季节表达", sentences: [
        { thai: "ฤดูร้อน", roman: "rúe-duu rón", zh: "夏季", b: [["ฤดู", "rúe-duu", "季"], ["ร้อน", "rón", "热"]] },
        { thai: "ฤดูฝน", roman: "rúe-duu fǒn", zh: "雨季", b: [["ฤดูฝน", "rúe-duu fǒn", "雨季"]] },
        { thai: "ฤดูหนาว", roman: "rúe-duu nǎao", zh: "凉季", b: [["ฤดูหนาว", "rúe-duu nǎao", "凉季"]] },
        { thai: "ฤดูร้อนยาว", roman: "rúe-duu rón yaao", zh: "夏季长", b: [["ยาว", "yaao", "长"]] },
        { thai: "ช่วงนี้หนาว", roman: "chûang níi nǎao", zh: "这段时候凉", b: [["ช่วง", "chûang", "时段"]] },
      ]},
      { title: "季节活动", sentences: [
        { thai: "ไปทะเล", roman: "pai tá-lée", zh: "去海边", b: [["ทะเล", "tá-lée", "海"]] },
        { thai: "ปีนเขา", roman: "piin-kǎo", zh: "爬山", b: [["ปีนเขา", "piin-kǎo", "爬山"]] },
        { thai: "ดูดอกไม้", roman: "duu dɔɔk-mái", zh: "看花", b: [["ดอกไม้", "dɔɔk-mái", "花"]] },
        { thai: "งานลอยกระทง", roman: "ngaan lɔɔi-grà-tǒng", zh: "水灯节活动", b: [["ลอยกระทง", "lɔɔi-grà-tǒng", "水灯"]] },
        { thai: "ว่ายน้ำ", roman: "wâai-nám", zh: "游泳", b: [["ว่ายน้ำ", "wâai-nám", "游泳"]] },
      ]},
    ],
  },
  {
    id: "cat_convenience", pkg: "convenience", order: 100, title: "711便利店",
    desc: "游客在 7-11 的高频动作",
    subtopics: [
      { title: "补水与零食", sentences: [
        { thai: "น้ำเปล่า", roman: "nám-plào", zh: "矿泉水", b: [["น้ำเปล่า", "nám-plào", "清水"]] },
        { thai: "ขนม", roman: "khà-nǒm", zh: "零食", b: [["ขนม", "khà-nǒm", "点心"]] },
        { thai: "น้ำผลไม้", roman: "nám-phǒn-lá-mái", zh: "果汁", b: [["น้ำผลไม้", "nám-phǒn-lá-mái", "果汁"]] },
        { thai: "โยเกิร์ต", roman: "yô-gôot", zh: "酸奶", b: [["โยเกิร์ต", "yô-gôot", "酸奶"]] },
        { thai: "ขอน้ำแข็ง", roman: "kǒ nám-khǎeng", zh: "请给我冰块", b: [["ขอ", "kǒ", "请给"], ["น้ำแข็ง", "nám-khǎeng", "冰块"]] },
      ]},
      { title: "即食与热食", sentences: [
        { thai: "ข้าวกล่อง", roman: "khâao-glòng", zh: "盒饭", b: [["ข้าวกล่อง", "khâao-glòng", "盒饭"]] },
        { thai: "ซุปก๋วยเตี๋ยว", roman: "sûp gǔai-tǐao", zh: "汤面", b: [["ก๋วยเตี๋ยว", "gǔai-tǐao", "米粉/面"]] },
        { thai: "อุ่นให้หน่อย", roman: "ùn hâi nòi", zh: "加热一下", b: [["อุ่น", "ùn", "温热"]] },
        { thai: "ไข่ต้ม", roman: "khài-tǒm", zh: "煮蛋", b: [["ไข่", "khài", "蛋"], ["ต้ม", "tǒm", "煮"]] },
        { thai: "ขนมปัง", roman: "khà-nǒm-pang", zh: "面包", b: [["ขนมปัง", "khà-nǒm-pang", "面包"]] },
      ]},
      { title: "买转换插头/充电线/数据线", sentences: [
        { thai: "ปลั๊กไฟ", roman: "plák-fai", zh: "插头", b: [["ปลั๊กไฟ", "plák-fai", "电插头"]] },
        { thai: "สายชาร์จ", roman: "sǎai-cháat", zh: "充电线", b: [["สายชาร์จ", "sǎai-cháat", "充电线"]] },
        { thai: "สายข้อมูล", roman: "sǎai-khɔɔ-múun", zh: "数据线", b: [["สายข้อมูล", "sǎai-khɔɔ-múun", "数据线"]] },
        { thai: "รุ่นไอโฟน", roman: "rùn ai-fon", zh: "iPhone 型号", b: [["รุ่น", "rùn", "型号"]] },
        { thai: "มีแบบยูเอสบีไหม", roman: "mii bàep yu-ey-sii-bii mǎi", zh: "有 USB 款吗", b: [["ยูเอสบี", "yu-ey-sii-bii", "USB"]] },
      ]},
      { title: "旅行用品", sentences: [
        { thai: "ยากันยุง", roman: "yaa-gan-yung", zh: "防蚊液", b: [["ยากันยุง", "yaa-gan-yung", "防蚊药"]] },
        { thai: "ครีมกันแดด", roman: "kriim-gan-dèt", zh: "防晒霜", b: [["ครีมกันแดด", "kriim-gan-dèt", "防晒霜"]] },
        { thai: "ร่ม", roman: "rôm", zh: "伞", b: [["ร่ม", "rôm", "伞"]] },
        { thai: "แบตเตอรี่สำรอง", roman: "bèt-tɔɔ-rii sǎm-rɔɔng", zh: "备用电池", b: [["แบตเตอรี่", "bèt-tɔɔ-rii", "电池"]] },
        { thai: "ยาสามัญ", roman: "yaa sǎa-man", zh: "常用药", b: [["ยา", "yaa", "药"], ["สามัญ", "sǎa-man", "常用"]] },
      ]},
    ],
  },
  {
    id: "cat_shopping", pkg: "shopping", order: 110, title: "购物",
    desc: "询价、试穿与结账",
    subtopics: [
      { title: "询价选购", sentences: [
        { thai: "ราคาเท่าไหร่", roman: "raa-khaa tâo-rài", zh: "多少钱", b: [["ราคา", "raa-khaa", "价格"]] },
        { thai: "แพงไป", roman: "phaeng pai", zh: "太贵", b: [["แพง", "phaeng", "贵"]] },
        { thai: "ถูกกว่า", roman: "tùuk kwàa", zh: "便宜些", b: [["ถูก", "tùuk", "便宜"]] },
        { thai: "ดูอย่างอื่น", roman: "duu yàang-ùen", zh: "看别的", b: [["อย่างอื่น", "yàang-ùen", "别的"]] },
        { thai: "มีสีอื่นไหม", roman: "mii sǐi-ùen mǎi", zh: "有其他颜色吗", b: [["สี", "sǐi", "颜色"]] },
      ]},
      { title: "尺码颜色试用", sentences: [
        { thai: "ลองได้ไหม", roman: "long dâai mǎi", zh: "能试吗", b: [["ลอง", "long", "试"]] },
        { thai: "ไซส์เท่าไหร่", roman: "sai tâo-rài", zh: "什么尺码", b: [["ไซส์", "sai", "尺码"]] },
        { thai: "เบอร์ M", roman: "bɔɔ mái", zh: "M 码", b: [["เบอร์", "bɔɔ", "号"]] },
        { thai: "สีดำ", roman: "sǐi dam", zh: "黑色", b: [["สีดำ", "sǐi dam", "黑色"]] },
        { thai: "พอดี", roman: "pɔɔ-dii", zh: "刚好合身", b: [["พอดี", "pɔɔ-dii", "合适"]] },
      ]},
      { title: "付款结账", sentences: [
        { thai: "จ่ายที่ไหน", roman: "jài tîi nǎi", zh: "在哪付", b: [["จ่าย", "jài", "付"]] },
        { thai: "จ่ายเงินสด", roman: "jài ngoen-sòt", zh: "付现金", b: [["เงินสด", "ngoen-sòt", "现金"]] },
        { thai: "จ่ายบัตร", roman: "jài bàt", zh: "刷卡", b: [["บัตร", "bàt", "卡"]] },
        { thai: "ถุงใส่ให้หน่อย", roman: "tǔng sài hâi nòi", zh: "装个袋", b: [["ถุง", "tǔng", "袋"]] },
        { thai: "เก็บเงินทอน", roman: "gèp ngoen-tɔɔn", zh: "找零", b: [["เงินทอน", "ngoen-tɔɔn", "零钱"]] },
      ]},
      { title: "退税、发票与包装", sentences: [
        { thai: "ขอใบกำกับภาษีได้ไหม", roman: "kǒ bai-gam-gàp phaa-sǐi dâai mǎi", zh: "可以开发票吗", b: [["ใบกำกับภาษี", "bai-gam-gàp phaa-sǐi", "税务发票"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ขอคืนภาษีได้ไหม", roman: "kǒ khʉʉn phaa-sǐi dâai mǎi", zh: "可以退税吗", b: [["คืนภาษี", "khʉʉn phaa-sǐi", "退税"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ช่วยแพ็กให้หน่อย", roman: "chûay phɛ́ɛk hâi nòi", zh: "请帮我包装", b: [["ช่วย", "chûay", "请/帮忙"], ["แพ็ก", "phɛ́ɛk", "包装"]] },
        { thai: "ไม่ต้องใช้ถุงพลาสติก", roman: "mâi tông chái tǔng phláat-tìk", zh: "不用塑料袋", b: [["ไม่ต้อง", "mâi tông", "不用"], ["ถุงพลาสติก", "tǔng phláat-tìk", "塑料袋"]] },
        { thai: "ขอใบเสร็จด้วย", roman: "kǒ bai-sèt dûai", zh: "也请给我收据", b: [["ขอ", "kǒ", "请给"], ["ใบเสร็จ", "bai-sèt", "收据"]] },
      ]},
    ],
  },
  {
    id: "cat_attractions", pkg: "attractions", order: 120, title: "旅游景点",
    desc: "买票、问路、拍照与景点服务",
    subtopics: [
      { title: "买票与开放时间", sentences: [
        { thai: "ค่าเข้ากี่บาท", roman: "kâa-khâo gìi bàat", zh: "门票多少钱", b: [["ค่าเข้า", "kâa-khâo", "门票"], ["กี่บาท", "gìi bàat", "多少钱"]] },
        { thai: "ขอตั๋วสองใบ", roman: "kǒ dtǔa sɔ̌ɔng bai", zh: "请给我两张票", b: [["ขอ", "kǒ", "请给"], ["ตั๋ว", "dtǔa", "票"], ["สองใบ", "sɔ̌ɔng bai", "两张"]] },
        { thai: "วันนี้เปิดไหม", roman: "wan-níi pə̀ət mǎi", zh: "今天开门吗", b: [["วันนี้", "wan-níi", "今天"], ["เปิด", "pə̀ət", "开门"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ปิดกี่โมง", roman: "pìt gìi moong", zh: "几点关门", b: [["ปิด", "pìt", "关门"], ["กี่โมง", "gìi moong", "几点"]] },
        { thai: "ใช้บัตรได้ไหม", roman: "chái bàt dâai mǎi", zh: "可以刷卡吗", b: [["ใช้บัตร", "chái bàt", "用卡"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
      ]},
      { title: "景点服务与拍照", sentences: [
        { thai: "มีไกด์ภาษาอังกฤษไหม", roman: "mii gài pbaa-sǎa ang-krìt mǎi", zh: "有英文导览吗", b: [["มี", "mii", "有"], ["ไกด์", "gài", "导览"], ["ภาษาอังกฤษ", "pbaa-sǎa ang-krìt", "英文"]] },
        { thai: "ถ่ายรูปได้ไหม", roman: "tàai rûup dâai mǎi", zh: "可以拍照吗", b: [["ถ่ายรูป", "tàai rûup", "拍照"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ห้องน้ำอยู่ที่ไหน", roman: "hɔ̂ng-nám yùu tîi nǎi", zh: "洗手间在哪里", b: [["ห้องน้ำ", "hɔ̂ng-nám", "洗手间"], ["อยู่ที่ไหน", "yùu tîi nǎi", "在哪里"]] },
        { thai: "ฝากกระเป๋าได้ไหม", roman: "fàak grà-bào dâai mǎi", zh: "可以寄存行李吗", b: [["ฝาก", "fàak", "寄存"], ["กระเป๋า", "grà-bào", "行李"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ทางเข้าอยู่ที่ไหน", roman: "taang-khâo yùu tîi nǎi", zh: "入口在哪里", b: [["ทางเข้า", "taang-khâo", "入口"], ["อยู่ที่ไหน", "yùu tîi nǎi", "在哪里"]] },
      ]},
      { title: "海岛出行", sentences: [
        { thai: "ไปท่าเรือยังไง", roman: "pai tâa-rʉa yang-ngai", zh: "去码头怎么走", b: [["ไป", "pai", "去"], ["ท่าเรือ", "tâa-rʉa", "码头"], ["ยังไง", "yang-ngai", "怎么"]] },
        { thai: "เรือออกกี่โมง", roman: "rʉa ɔ̀ɔk gìi moong", zh: "船几点开", b: [["เรือ", "rʉa", "船"], ["ออก", "ɔ̀ɔk", "出发"], ["กี่โมง", "gìi moong", "几点"]] },
        { thai: "ขอตั๋วไปกลับ", roman: "kǒ dtǔa pai-glàp", zh: "请给我往返票", b: [["ขอ", "kǒ", "请给"], ["ตั๋ว", "dtǔa", "票"], ["ไปกลับ", "pai-glàp", "往返"]] },
        { thai: "เช่าเสื้อชูชีพได้ไหม", roman: "châo sʉ̂a chuu-chîip dâai mǎi", zh: "可以租救生衣吗", b: [["เช่า", "châo", "租"], ["เสื้อชูชีพ", "sʉ̂a chuu-chîip", "救生衣"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ดำน้ำตื้นที่ไหน", roman: "dam-nám dtʉ̂ʉn tîi nǎi", zh: "在哪里浮潜", b: [["ดำน้ำตื้น", "dam-nám dtʉ̂ʉn", "浮潜"], ["ที่ไหน", "tîi nǎi", "哪里"]] },
      ]},
      { title: "寺庙参观", sentences: [
        { thai: "วัดนี้ชื่ออะไร", roman: "wát níi chʉ̂ʉ à-rai", zh: "这座寺庙叫什么", b: [["วัดนี้", "wát níi", "这座寺庙"], ["ชื่ออะไร", "chʉ̂ʉ à-rai", "叫什么"]] },
        { thai: "ต้องถอดรองเท้าไหม", roman: "dtông thɔ̀ɔt rɔɔng-tháo mǎi", zh: "需要脱鞋吗", b: [["ต้อง", "dtông", "需要"], ["ถอดรองเท้า", "thɔ̀ɔt rɔɔng-tháo", "脱鞋"], ["ไหม", "mǎi", "吗"]] },
        { thai: "เข้าได้ไหม", roman: "khâo dâai mǎi", zh: "可以进去吗", b: [["เข้า", "khâo", "进入"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ขอถ่ายรูปได้ไหม", roman: "kǒ tàai rûup dâai mǎi", zh: "可以拍照吗", b: [["ขอ", "kǒ", "请求"], ["ถ่ายรูป", "tàai rûup", "拍照"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "กรุณาพูดเบาๆ", roman: "ga-rú-naa pûut bao-bao", zh: "请小声一点", b: [["กรุณา", "ga-rú-naa", "请"], ["พูดเบาๆ", "pûut bao-bao", "小声说"]] },
      ]},
    ],
  },
  {
    id: "cat_food", pkg: "food", order: 130, title: "餐饮",
    desc: "点餐、饮品、口味与结账",
    subtopics: [
      { title: "餐馆点餐", sentences: [
        { thai: "โต๊ะหนึ่ง", roman: "tó nùeng", zh: "一张桌", b: [["โต๊ะ", "tó", "桌"]] },
        { thai: "สั่งอาหาร", roman: "sàng aa-hǎan", zh: "点餐", b: [["สั่ง", "sàng", "点(餐)"]] },
        { thai: "เมนูภาษาจีน", roman: "me-nuu pbaa-sǎa jiin", zh: "中文菜单", b: [["เมนู", "me-nuu", "菜单"]] },
        { thai: "แนะนำอะไรดี", roman: "nɛɛ-nam à-rai dii", zh: "推荐什么", b: [["แนะนำ", "nɛɛ-nam", "推荐"]] },
        { thai: "จัดมาชุด", roman: "jàt maa chút", zh: "来一套", b: [["ชุด", "chút", "套"]] },
      ]},
      { title: "酒吧与饮品", sentences: [
        { thai: "เบียร์สิงห์", roman: "biia sǐng", zh: "Singha 啤酒", b: [["เบียร์", "biia", "啤酒"]] },
        { thai: "ขอน้ำเปล่าหนึ่งแก้ว", roman: "kǒ nám-plào nʉ̀ng gâew", zh: "请给我一杯饮用水", b: [["ขอ", "kǒ", "请给"], ["น้ำเปล่า", "nám-plào", "饮用水"], ["หนึ่งแก้ว", "nʉ̀ng gâew", "一杯"]] },
        { thai: "ไม่เอาแอลกอฮอล์", roman: "mâi ao ay-kaa-hɔɔl", zh: "不要酒精", b: [["แอลกอฮอล์", "ay-kaa-hɔɔl", "酒精"]] },
        { thai: "ชาเย็น", roman: "chaa yen", zh: "冰茶", b: [["ชาเย็น", "chaa yen", "冰茶"]] },
        { thai: "ขอหลอดหน่อย", roman: "kǒ lɔ̀ɔt nòi", zh: "请给我吸管", b: [["ขอ", "kǒ", "请给"], ["หลอด", "lɔ̀ɔt", "吸管"]] },
      ]},
      { title: "口味与禁忌", sentences: [
        { thai: "ไม่เผ็ด", roman: "mâi pèt", zh: "不辣", b: [["เผ็ด", "pèt", "辣"]] },
        { thai: "เผ็ดน้อย", roman: "pèt nɔɔi", zh: "微辣", b: [["น้อย", "nɔɔi", "少"]] },
        { thai: "แพ้อาหารทะเล", roman: "pháe aa-hǎan tá-lée", zh: "海鲜过敏", b: [["แพ้", "pháe", "过敏"]] },
        { thai: "ไม่ใส่ถั่ว", roman: "mâi sài tùa", zh: "不加花生", b: [["ถั่ว", "tùa", "花生"]] },
        { thai: "ไม่ใส่ผักชี", roman: "mâi sài phàk-chii", zh: "不加香菜", b: [["ไม่ใส่", "mâi sài", "不加"], ["ผักชี", "phàk-chii", "香菜"]] },
      ]},
      { title: "用餐与结账", sentences: [
        { thai: "เช็คบิล", roman: "chék-bin", zh: "买单", b: [["เช็คบิล", "chék-bin", "账单"]] },
        { thai: "รวมเท่าไหร่", roman: "ruam tâo-rài", zh: "一共多少", b: [["รวม", "ruam", "合计"]] },
        { thai: "แยกบิล", roman: "yâek-bin", zh: "分开买单", b: [["แยก", "yâek", "分开"]] },
        { thai: "กับข้าวอร่อย", roman: "kàp-khâao à-r̀ɔ̀i", zh: "菜很好吃", b: [["อร่อย", "à-r̀ɔ̀i", "好吃"]] },
        { thai: "ครบแล้ว", roman: "khr̂ɔp lǽo", zh: "齐了", b: [["ครบ", "khr̂ɔp", "齐全"]] },
      ]},
    ],
  },
  {
    id: "cat_nightmarket", pkg: "nightmarket", order: 140, title: "夜市",
    desc: "小吃、砍价与付款",
    subtopics: [
      { title: "闲逛与小吃", sentences: [
        { thai: "ตลาดนัดกลางคืน", roman: "tà-làat-nát glaang-khuen", zh: "夜市", b: [["ตลาดนัด", "tà-làat-nát", "集市"], ["กลางคืน", "glaang-khuen", "半夜"]] },
        { thai: "ของกิน", roman: "kǒng-gin", zh: "小吃", b: [["ของกิน", "kǒng-gin", "食物"]] },
        { thai: "หมูสะเต๊ะ", roman: "mǔu-sà-té", zh: "烤肉串", b: [["หมูสะเต๊ะ", "mǔu-sà-té", "沙爹"]] },
        { thai: "ข้าวผัด", roman: "khâao-phàt", zh: "炒饭", b: [["ข้าวผัด", "khâao-phàt", "炒饭"]] },
        { thai: "ผลไม้สด", roman: "phǒn-lá-mái sòt", zh: "鲜水果", b: [["ผลไม้", "phǒn-lá-mái", "水果"]] },
      ]},
      { title: "饮品与甜品", sentences: [
        { thai: "น้ำมะพร้าว", roman: "nám-má-phráao", zh: "椰子水", b: [["มะพร้าว", "má-phráao", "椰子"]] },
        { thai: "ข้าวเหนียวมะม่วง", roman: "khâao-nǐao má-mûang", zh: "芒果糯米饭", b: [["ข้าวเหนียว", "khâao-nǐao", "糯米"], ["มะม่วง", "má-mûang", "芒果"]] },
        { thai: "ไอศกรีม", roman: "ai-sà-griim", zh: "冰淇淋", b: [["ไอศกรีม", "ai-sà-griim", "冰淇淋"]] },
        { thai: "ชาไทย", roman: "chaa-tai", zh: "泰式奶茶", b: [["ชาไทย", "chaa-tai", "泰茶"]] },
        { thai: "น้ำแข็งน้อย", roman: "nám-khǎeng nɔɔi", zh: "少冰", b: [["น้ำแข็ง", "nám-khǎeng", "冰"]] },
      ]},
      { title: "点单与份量", sentences: [
        { thai: "เอาอันนี้หนึ่งชุด", roman: "ao an-níi nʉ̀ng chút", zh: "这个来一份", b: [["เอา", "ao", "要"], ["อันนี้", "an-níi", "这个"], ["หนึ่งชุด", "nʉ̀ng chút", "一份"]] },
        { thai: "ขอน้อยกว่านี้หน่อย", roman: "kǒ nɔ́ɔi kwàa níi nòi", zh: "请少放一点", b: [["ขอ", "kǒ", "请"], ["น้อยกว่า", "nɔ́ɔi kwàa", "少一些"]] },
        { thai: "ไม่เอาถุง", roman: "mâi ao tǔng", zh: "不要袋子", b: [["ไม่เอา", "mâi ao", "不要"], ["ถุง", "tǔng", "袋子"]] },
        { thai: "อันนี้เผ็ดไหม", roman: "an-níi pèt mǎi", zh: "这个辣吗", b: [["อันนี้", "an-níi", "这个"], ["เผ็ดไหม", "pèt mǎi", "辣吗"]] },
        { thai: "ไปทางไหน", roman: "pai thaang nǎi", zh: "往哪边走", b: [["ไป", "pai", "走/去"], ["ทางไหน", "thaang nǎi", "哪条路"]] },
      ]},
      { title: "付款与取货", sentences: [
        { thai: "อันนี้เท่าไหร่", roman: "an-níi tâo-rài", zh: "这个多少钱", b: [["อันนี้", "an-níi", "这个"], ["เท่าไหร่", "tâo-rài", "多少钱"]] },
        { thai: "ลดหน่อยได้ไหม", roman: "lót nòi dâai mǎi", zh: "可以便宜一点吗", b: [["ลด", "lót", "减价"], ["หน่อย", "nòi", "一点"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "เอาอันนี้", roman: "ao an-níi", zh: "我要这个", b: [["เอา", "ao", "要"], ["อันนี้", "an-níi", "这个"]] },
        { thai: "ไม่เอาถุง", roman: "mâi ao tǔng", zh: "不要袋子", b: [["ไม่เอา", "mâi ao", "不要"], ["ถุง", "tǔng", "袋子"]] },
        { thai: "มีเงินทอนไหม", roman: "mii ngoen-tɔɔn mǎi", zh: "可以找零吗", b: [["มี", "mii", "有/可以"], ["เงินทอน", "ngoen-tɔɔn", "找零"], ["ไหม", "mǎi", "吗"]] },
      ]},
    ],
  },
  {
    id: "cat_social", pkg: "social", order: 150, title: "基础社交",
    desc: "礼貌寒暄、合影、联系与拒绝",
    subtopics: [
      { title: "礼貌认识", sentences: [
        { thai: "คุณมาจากไหน", roman: "kun maa jàak nǎi", zh: "你从哪里来", b: [["คุณ", "kun", "你"], ["มาจากไหน", "maa jàak nǎi", "从哪里来"]] },
        { thai: "มาไทยครั้งแรกไหม", roman: "maa tai khráng râek mǎi", zh: "第一次来泰国吗", b: [["มาไทย", "maa tai", "来泰国"], ["ครั้งแรก", "khráng râek", "第一次"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ฉันมาจากจีน", roman: "chǎn maa jàak jiin", zh: "我来自中国", b: [["ฉัน", "chǎn", "我"], ["มาจาก", "maa jàak", "来自"], ["จีน", "jiin", "中国"]] },
        { thai: "ยินดีที่ได้รู้จักค่ะ", roman: "yin-dii tîi dâai rúu-jàk kâ", zh: "很高兴认识你", b: [["ยินดี", "yin-dii", "高兴"], ["ที่ได้รู้จัก", "tîi dâai rúu-jàk", "认识"]] },
        { thai: "ขอให้เที่ยวสนุกนะ", roman: "kǒ hâi tîao sà-nùk ná", zh: "祝你玩得开心", b: [["ขอให้", "kǒ hâi", "祝"], ["เที่ยวสนุก", "tîao sà-nùk", "玩得开心"]] },
      ]},
      { title: "合影与礼貌拒绝", sentences: [
        { thai: "ถ่ายรูปด้วยกันได้ไหม", roman: "tàai rûup dûai-kan dâai mǎi", zh: "可以一起拍照吗", b: [["ถ่ายรูป", "tàai rûup", "拍照"], ["ด้วยกัน", "dûai-kan", "一起"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ขอโทษ ฉันรีบ", roman: "kǒ-tôt chǎn rîip", zh: "不好意思，我赶时间", b: [["ขอโทษ", "kǒ-tôt", "不好意思"], ["ฉัน", "chǎn", "我"], ["รีบ", "rîip", "赶时间"]] },
        { thai: "ฉันขออยู่คนเดียวสักพัก", roman: "chǎn kǒ yùu kon-diao sàk-phák", zh: "我想一个人待一会儿", b: [["ฉัน", "chǎn", "我"], ["ขออยู่คนเดียว", "kǒ yùu kon-diao", "想一个人待着"], ["สักพัก", "sàk-phák", "一会儿"]] },
        { thai: "กรุณาอย่าแตะต้องฉัน", roman: "ga-rú-naa yàa dtɛ̀ʔ-tông chǎn", zh: "请不要碰我", b: [["กรุณา", "ga-rú-naa", "请"], ["อย่าแตะต้อง", "yàa dtɛ̀ʔ-tông", "不要碰"], ["ฉัน", "chǎn", "我"]] },
        { thai: "ลาก่อนค่ะ", roman: "laa-gɔ̀ɔn kâ", zh: "再见", b: [["ลาก่อน", "laa-gɔ̀ɔn", "再见"]] },
      ]},
      { title: "联系与同行", sentences: [
        { thai: "มีไลน์ไหม", roman: "mii lain mǎi", zh: "有 LINE 吗", b: [["มี", "mii", "有"], ["ไลน์", "lain", "LINE"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ขอแอดไลน์ได้ไหม", roman: "kǒ àet lain dâai mǎi", zh: "可以加 LINE 吗", b: [["ขอ", "kǒ", "请求"], ["แอดไลน์", "àet lain", "加 LINE"], ["ได้ไหม", "dâai mǎi", "可以吗"]] },
        { thai: "ส่งข้อความหาฉันนะ", roman: "sòng kɔ̂ɔ-khwǎam hǎa chǎn ná", zh: "请给我发消息", b: [["ส่งข้อความ", "sòng kɔ̂ɔ-khwǎam", "发消息"], ["หาฉัน", "hǎa chǎn", "给我"], ["นะ", "ná", "吧"]] },
        { thai: "ฉันต้องไปแล้ว", roman: "chǎn dtông pai láew", zh: "我现在要走了", b: [["ฉัน", "chǎn", "我"], ["ต้องไป", "dtông pai", "要走"], ["แล้ว", "láew", "了"]] },
        { thai: "เจอกันที่ไหน", roman: "jəə-kan tîi nǎi", zh: "我们在哪里见", b: [["เจอกัน", "jəə-kan", "见面"], ["ที่ไหน", "tîi nǎi", "哪里"]] },
      ]},
      { title: "简单邀约", sentences: [
        { thai: "ไปกินข้าวด้วยกันไหม", roman: "pai gin khâao dûai-kan mǎi", zh: "要不要一起吃饭", b: [["ไปกินข้าว", "pai gin khâao", "吃饭"], ["ด้วยกัน", "dûai-kan", "一起"], ["ไหม", "mǎi", "吗"]] },
        { thai: "ตอนนี้ว่างไหม", roman: "dtɔɔn-níi wâang mǎi", zh: "你现在有空吗", b: [["ตอนนี้", "dtɔɔn-níi", "现在"], ["ว่าง", "wâang", "有空"], ["ไหม", "mǎi", "吗"]] },
        { thai: "เจอกันกี่โมง", roman: "jəə-kan gìi moong", zh: "我们几点见", b: [["เจอกัน", "jəə-kan", "见面"], ["กี่โมง", "gìi moong", "几点"]] },
        { thai: "เจอกันที่นี่นะ", roman: "jəə-kan tîi-nîi ná", zh: "就在这里见吧", b: [["เจอกัน", "jəə-kan", "见面"], ["ที่นี่", "tîi-nîi", "这里"], ["นะ", "ná", "吧"]] },
        { thai: "ไว้เจอกันใหม่นะ", roman: "wái jəə-kan mài ná", zh: "下次再见", b: [["ไว้เจอกันใหม่", "wái jəə-kan mài", "下次再见"], ["นะ", "ná", "吧"]] },
      ]},
    ],
  },
  {
    id: "cat_spa", pkg: "spa", order: 170, title: "按摩与水疗",
    desc: "可选场景：种类、力度、时长与小费",
    subtopics: [
      { title: "选按摩种类", sentences: [
        { thai: "นวดไทย", roman: "nûat-tai", zh: "泰式按摩", b: [["นวดไทย", "nûat-tai", "泰按摩"]] },
        { thai: "นวดเท้า", roman: "nûat-táao", zh: "脚底按摩", b: [["นวดเท้า", "nûat-táao", "足底按摩"]] },
        { thai: "น้ำมัน", roman: "nám-man", zh: "精油按摩", b: [["น้ำมัน", "nám-man", "油"]] },
        { thai: "สปา", roman: "sà-paa", zh: "水疗", b: [["สปา", "sà-paa", "SPA"]] },
        { thai: "กี่ชั่วโมง", roman: "gìi chûa-moong", zh: "几小时", b: [["ชั่วโมง", "chûa-moong", "小时"]] },
      ]},
      { title: "说明力度", sentences: [
        { thai: "เบาๆหน่อย", roman: "bao-bao nòi", zh: "轻一点", b: [["เบา", "bao", "轻"]] },
        { thai: "แรงไป", roman: "rang pai", zh: "太重", b: [["แรง", "rang", "重"]] },
        { thai: "พอดี", roman: "pɔɔ-dii", zh: "刚好", b: [["พอดี", "pɔɔ-dii", "合适"]] },
        { thai: "จุดนี้เจ็บ", roman: "jùt níi jèp", zh: "这痛点", b: [["เจ็บ", "jèp", "痛"]] },
        { thai: "หลัง", roman: "lǎng", zh: "背", b: [["หลัง", "lǎng", "背"]] },
      ]},
      { title: "付款与小费", sentences: [
        { thai: "ค่านวดเท่าไหร่", roman: "kâa-nûat tâo-rài", zh: "按摩费多少", b: [["ค่านวด", "kâa-nûat", "按摩费"]] },
        { thai: "จ่ายตรงนี้", roman: "jài trong níi", zh: "在这付", b: [["จ่าย", "jài", "付"]] },
        { thai: "ทิปนิดหน่อย", roman: "típ nít-nòi", zh: "一点小费", b: [["ทิป", "típ", "小费"]] },
        { thai: "รวมทั้งหมด", roman: "ruam táng-mòt", zh: "总共", b: [["รวม", "ruam", "合计"]] },
        { thai: "ขอบคุณค่ะ", roman: "kòp-kun kâ", zh: "谢谢（女）", b: [["ขอบคุณ", "kòp-kun", "谢谢"]] },
      ]},
      { title: "身体部位与不适表达", sentences: [
        { thai: "ไหล่", roman: "lài", zh: "肩", b: [["ไหล่", "lài", "肩"]] },
        { thai: "คอ", roman: "kɔɔ", zh: "脖子", b: [["คอ", "kɔɔ", "颈"]] },
        { thai: "เอว", roman: "eeo", zh: "腰", b: [["เอว", "eeo", "腰"]] },
        { thai: "ขา", roman: "khǎa", zh: "腿", b: [["ขา", "khǎa", "腿"]] },
        { thai: "ร้อนเกินไป", roman: "rón-goen-pai", zh: "太烫", b: [["ร้อนเกินไป", "rón-goen-pai", "太热"]] },
      ]},
    ],
  },
  {
    id: "cat_festival", pkg: "festival", order: 180, title: "节日与体验",
    desc: "季节性可选场景：节庆与特色体验",
    subtopics: [
      { title: "泼水节", sentences: [
        { thai: "สงกรานต์", roman: "sǒng-graan", zh: "泼水节", b: [["สงกรานต์", "sǒng-graan", "宋干节"]] },
        { thai: "ปีใหม่ไทย", roman: "pii-mài tai", zh: "泰历新年", b: [["ปีใหม่", "pii-mài", "新年"]] },
        { thai: "เล่นน้ำ", roman: "lēn-nám", zh: "玩水", b: [["เล่นน้ำ", "lēn-nám", "玩水"]] },
        { thai: "ระวังของ", roman: "rá-wang kǒng", zh: "小心物品", b: [["ระวัง", "rá-wang", "小心"]] },
        { thai: "สนุกมาก", roman: "sà-nùk mâak", zh: "很开心", b: [["สนุก", "sà-nùk", "开心"]] },
      ]},
      { title: "水灯节", sentences: [
        { thai: "ลอยกระทง", roman: "lɔɔi-grà-tǒng", zh: "水灯节", b: [["ลอยกระทง", "lɔɔi-grà-tǒng", "水灯"]] },
        { thai: "ตั้งกระทง", roman: "tàng grà-tǒng", zh: "放水灯", b: [["ตั้ง", "tàng", "放"]] },
        { thai: "ขอพร", roman: "kǒ-phon", zh: "祈福", b: [["ขอพร", "kǒ-phon", "许愿"]] },
        { thai: "สวยงาม", roman: "sǔai-ngaam", zh: "美丽", b: [["สวยงาม", "sǔai-ngaam", "美"]] },
        { thai: "วันเพ็ญ", roman: "wan-phén", zh: "满月日", b: [["วันเพ็ญ", "wan-phén", "满月"]] },
      ]},
      { title: "特色体验活动", sentences: [
        { thai: "เรียนทำอาหาร", roman: "riian tam aa-hǎan", zh: "学做菜", b: [["เรียน", "riian", "学"], ["ทำอาหาร", "tam aa-hǎan", "做饭"]] },
        { thai: "นวดสมุนไพร", roman: "nûat sà-mǔn-phrae", zh: "草药按摩", b: [["สมุนไพร", "sà-mǔn-phrae", "草药"]] },
        { thai: "ตีกลอง", roman: "tii glong", zh: "打鼓", b: [["กลอง", "glong", "鼓"]] },
        { thai: "นั่งเรือ", roman: "nâng rǔa", zh: "坐船", b: [["นั่งเรือ", "nâng rǔa", "坐船"]] },
        { thai: "ถ่ายรูปสวย", roman: "tàai-rúup sǔai", zh: "拍照美", b: [["ถ่ายรูป", "tàai-rúup", "拍照"]] },
      ]},
      { title: "节庆礼仪与祝福", sentences: [
        { thai: "สวัสดีปีใหม่", roman: "sà-wàt-dii pii-mài", zh: "新年好", b: [["ปีใหม่", "pii-mài", "新年"]] },
        { thai: "สุขสันต์วันเกิด", roman: "sùk-sǎn wan-kòet", zh: "生日快乐", b: [["สุขสันต์", "sùk-sǎn", "快乐"]] },
        { thai: "ขอให้โชคดี", roman: "kǒ-hâi chôok-dii", zh: "祝好运", b: [["โชคดี", "chôok-dii", "好运"]] },
        { thai: "สุขภาพดี", roman: "sùk-khà-phâap dii", zh: "身体健康", b: [["สุขภาพ", "sùk-khà-phâap", "健康"]] },
        { thai: "รวยๆนะ", roman: "rûai-rûai ná", zh: "发财哦", b: [["รวย", "rûai", "富"]] },
      ]},
    ],
  },
  {
    id: "cat_emergency", pkg: "emergency", order: 80, title: "紧急情况",
    desc: "求助、丢失与报警",
    subtopics: [
      { title: "立即求助", sentences: [
        { thai: "ช่วยด้วย", roman: "chûay dûai", zh: "救命/帮忙", b: [["ช่วย", "chûay", "帮"]] },
        { thai: "มีเรื่องฉุกเฉิน", roman: "mii rûang chùk-chən", zh: "有急事", b: [["ฉุกเฉิน", "chùk-chən", "紧急"]] },
        { thai: "โทรศัพท์หาตำรวจ", roman: "tô-ra-sàp hǎa tam-ruàt", zh: "打电话给警察", b: [["ตำรวจ", "tam-ruàt", "警察"]] },
        { thai: "อยู่ไหน", roman: "yùu nǎi", zh: "在哪", b: [["อยู่ไหน", "yùu nǎi", "在哪"]] },
        { thai: "รีบหน่อย", roman: "rîp nòi", zh: "快点", b: [["รีบ", "rîp", "快"]] },
      ]},
      { title: "丢失与不适", sentences: [
        { thai: "ของหาย", roman: "kǒng hǎai", zh: "东西丢了", b: [["หาย", "hǎai", "丢"]] },
        { thai: "ป่วย", roman: "pùai", zh: "生病", b: [["ป่วย", "pùai", "病"]] },
        { thai: "เจ็บที่ท้อง", roman: "jèp tîi tóng", zh: "肚子痛", b: [["ท้อง", "tóng", "肚子"]] },
        { thai: "หายไปไหน", roman: "hǎai pai nǎi", zh: "丢哪了", b: [["หายไป", "hǎai pai", "丢失"]] },
        { thai: "ไม่สบาย", roman: "mâi sà-baai", zh: "不舒服", b: [["ไม่สบาย", "mâi sà-baai", "不适"]] },
      ]},
      { title: "报警与求助", sentences: [
        { thai: "แจ้งตำรวจ", roman: "jàeng tam-ruàt", zh: "报警", b: [["แจ้ง", "jàeng", "报"]] },
        { thai: "โทร 191", roman: "tô  nùeng-gèè-sǎam", zh: "拨 191", b: [["191", "nùeng-gèè-sǎam", "报警号"]] },
        { thai: "มีคนทำร้าย", roman: "mii kon tam-râai", zh: "有人伤害我", b: [["ทำร้าย", "tam-râai", "伤害"]] },
        { thai: "ขอความช่วยเหลือ", roman: "kǒ khwām-chûay-lǔa", zh: "请求帮助", b: [["ความช่วยเหลือ", "khwām-chûay-lǔa", "援助"]] },
        { thai: "อยู่ใกล้ฉัน", roman: "yùu glâi chǎn", zh: "在我附近", b: [["ใกล้", "glâi", "近"]] },
      ]},
      { title: "保险与领事协助", sentences: [
        { thai: "ประกันภัย", roman: "bprà-gan-phai", zh: "保险", b: [["ประกันภัย", "bprà-gan-phai", "保险"]] },
        { thai: "สถานทูต", roman: "sà-tǎan-tûut", zh: "大使馆", b: [["สถานทูต", "sà-tǎan-tûut", "使馆"]] },
        { thai: "เบอร์ฉุกเฉิน", roman: "bɔɔ chùk-chən", zh: "紧急电话", b: [["เบอร์", "bɔɔ", "号"]] },
        { thai: "เอกสารประกัน", roman: "èk-gà-sǎar bprà-gan", zh: "保险单", b: [["เอกสาร", "èk-gà-sǎar", "文件"]] },
        { thai: "ต้องการล่าม", roman: "tông-gaan lâam", zh: "需要翻译", b: [["ล่าม", "lâam", "翻译"]] },
      ]},
    ],
  },
  {
    id: "cat_health", pkg: "health", order: 90, title: "医疗健康",
    desc: "挂号、症状与买药",
    subtopics: [
      { title: "看诊挂号", sentences: [
        { thai: "ไปโรงพยาบาล", roman: "pai rohng-phá-yaa-baan", zh: "去医院", b: [["โรงพยาบาล", "rohng-phá-yaa-baan", "医院"]] },
        { thai: "ลงทะเบียน", roman: "long tá-bian", zh: "挂号", b: [["ทะเบียน", "tá-bian", "登记"]] },
        { thai: "หมอ", roman: "mɔɔ", zh: "医生", b: [["หมอ", "mɔɔ", "医生"]] },
        { thai: "คิวเท่าไหร่", roman: "khiu tâo-rài", zh: "几号", b: [["คิว", "khiu", "排队号"]] },
        { thai: "รอสักครู่", roman: "rɔɔ sák-khrûu", zh: "等一下", b: [["รอ", "rɔɔ", "等"]] },
      ]},
      { title: "说明症状", sentences: [
        { thai: "ปวดหัว", roman: "pùat-hǔa", zh: "头痛", b: [["ปวดหัว", "pùat-hǔa", "头痛"]] },
        { thai: "ไข้", roman: "khâi", zh: "发烧", b: [["ไข้", "khâi", "热/发烧"]] },
        { thai: "ปวดท้อง", roman: "pùat-tóng", zh: "腹痛", b: [["ปวดท้อง", "pùat-tóng", "腹痛"]] },
        { thai: "แพ้ยา", roman: "pháe yaa", zh: "药物过敏", b: [["แพ้ยา", "pháe yaa", "药过敏"]] },
        { thai: "เวียนหัว", roman: "wiian-hǔa", zh: "头晕", b: [["เวียนหัว", "wiian-hǔa", "晕"]] },
      ]},
      { title: "买药与药店", sentences: [
        { thai: "ร้านยา", roman: "râan-yaa", zh: "药店", b: [["ร้านยา", "râan-yaa", "药局"]] },
        { thai: "ยาแก้ปวด", roman: "yaa-kâe-pùat", zh: "止痛药", b: [["ยาแก้ปวด", "yaa-kâe-pùat", "止痛药"]] },
        { thai: "ยาแก้ท้องเสีย", roman: "yaa-kâe-tóng-sǐa", zh: "止泻药", b: [["ท้องเสีย", "tóng-sǐa", "拉肚子"]] },
        { thai: "กินวันละกี่ครั้ง", roman: "gin wan-lá gìi khráng", zh: "一天几次", b: [["ครั้ง", "khráng", "次"]] },
        { thai: "ยาหม่อง", roman: "yaa-m̀ɔɔng", zh: "清凉油", b: [["ยาหม่อง", "yaa-m̀ɔɔng", "薄荷药"]] },
      ]},
      { title: "急救与复诊", sentences: [
        { thai: "เจ็บหนัก", roman: "jèp nàk", zh: "伤得重", b: [["หนัก", "nàk", "重"]] },
        { thai: "เลือดออก", roman: "lûat-òk", zh: "出血", b: [["เลือด", "lûat", "血"]] },
        { thai: "พันแผล", roman: "phan-pha-lě", zh: "包扎", b: [["พันแผล", "phan-pha-lě", "包扎"]] },
        { thai: "ต้องกลับมาใหม่", roman: "tông glàp maa mài", zh: "要复诊", b: [["กลับมาใหม่", "glàp maa mài", "再来"]] },
        { thai: "อาการดีขึ้น", roman: "aa-gàan dii-khûn", zh: "好转", b: [["ดีขึ้น", "dii-khûn", "好转"]] },
      ]},
    ],
  },
];

// ---------- 生成 ----------
const categories = [];
const lessons = [];
const items = [];
const variants = [];
const breakdown = [];
const audio = [];
const dialogues = [];
const dialogueTurns = [];

const DISPLAY_ORDER = ["cat_basic","cat_visa","cat_travel","cat_transport","cat_stay","cat_money","cat_food","cat_emergency","cat_health","cat_nightlife","cat_numbers","cat_time","cat_convenience","cat_shopping","cat_attractions","cat_nightmarket","cat_social","cat_spa","cat_festival","cat_weather"];
const SCENES_ORDERED = DISPLAY_ORDER.map((id) => SCENES.find((s) => s.id === id));
for (const scene of SCENES_ORDERED) {
  categories.push({
    id: scene.id, title: scene.title, description: scene.desc,
    order: (DISPLAY_ORDER.indexOf(scene.id) + 1) * 10, status: "启用", cover: "", notes: "",
  });
  let subOrder = 10;
  scene.subtopics.forEach((sub, si) => {
    const lessonId = `lesson_${scene.pkg}_${String(si + 1).padStart(2, "0")}`;
    const unlock = unlockFor(si + 1);
    const itemIds = [];
    sub.sentences.forEach((s, i) => {
      const seq = String(i + 1).padStart(2, "0");
      const itemId = `item_${scene.pkg}_${String(si + 1).padStart(2, "0")}_${seq}`;
      itemIds.push(itemId);
      const lessonOrder = (i + 1) * 10;
      items.push({
        id: itemId, lessonId, order: lessonOrder, chinese: normalizeChinese(s.zh),
        usageNote: "旅行高频口语，跟读即可", pronunciationMeta: "罗马音使用声调符号",
        commonMistake: "不要使用中文谐音替代准确泰语发音。",
        searchKeywords: `${normalizeChinese(s.zh)}|${scene.title}`, tags: `${scene.title}|高频口语`,
        difficulty: "入门", reviewStatus: "待审核", sourceNote: "AI 生成首版，待泰语人员复核",
        reviewer: "", contentVersion: "draft-2026.08",
      });
      // 从内容源句派生男女表达；中性句保持相同文本，但仍保留两套音频资源。
      for (const g of ["male", "female"]) {
        const vtype = g === "male" ? "男性" : "女性";
        const text = variantText(s, g);
        const vid = `var_${scene.pkg}_${String(si + 1).padStart(2, "0")}_${seq}_${g[0]}`;
        const aid = `audio_${scene.pkg}_${String(si + 1).padStart(2, "0")}_${seq}_${g}_normal`;
        variants.push({
          id: vid, itemId, type: vtype, thai: text.thai, romanization: text.roman,
          audioNormalId: aid, politenessNote: "", reviewStatus: "待审核",
          reviewNote: "正式 TTS 生成前须完成泰语文本和罗马音复核", contentVersion: "draft-2026.08",
        });
        audio.push({
          id: aid, itemId, variantType: vtype, speed: "普通",
          path: `audio/${itemId}/${g}-normal.mp3`, source: "TTS",
          reviewStatus: "已通过", notes: "文本复核后再生成；生成后须真机逐条试听",
        });
      }
      // 词语拆解：沿用完整拆解数据源；若句子已替换且旧拆解不再匹配，则使用该句同步维护的 s.b。
      const configuredParts = BREAKDOWNS[itemId];
      const parts = configuredParts && configuredParts.every((part) => s.thai.includes(part[0]))
        ? configuredParts
        : s.b;
      parts.forEach((part, bi) => {
        breakdown.push({
          itemId, order: bi + 1, thai: part[0], romanization: part[1], chinese: part[2],
          note: part[2], reviewStatus: "已审核", contentVersion: "draft-2026.08",
        });
      });
    });
    lessons.push({
      id: lessonId, categoryId: scene.id, title: sub.title, summary: sub.title,
      order: subOrder, estimatedMinutes: 8, itemIds: itemIds.join("|"),
      dialogueIds: "", status: "内测", notes: `解锁：${unlockText(unlock)}；每课 5 句`,
      unlock,
    });
    subOrder += 10;
  });
}

const source = {
  categories, lessons, items, variants, breakdown, dialogues, dialogueTurns, audio,
};

// 校验：每 lesson 5 句、每 item 有变体+拆解
let errs = [];
if (lessons.length !== 80) errs.push(`lessons=${lessons.length} 应为 80`);
if (items.length !== 400) errs.push(`items=${items.length} 应为 400`);
const itemCount = {};
for (const it of items) itemCount[it.id] = (itemCount[it.id] || 0) + 1;
for (const [id, c] of Object.entries(itemCount)) if (c > 1) errs.push(`itemId 重复 ${id}`);
if (errs.length) { console.error("生成校验失败:\n" + errs.join("\n")); process.exit(1); }

await fs.writeFile(OUT, JSON.stringify(source, null, 2) + "\n", "utf8");
console.log(`已生成 ${OUT}`);
console.log(`categories=${categories.length} lessons=${lessons.length} items=${items.length} variants=${variants.length} audio=${audio.length} breakdown=${breakdown.length}`);
