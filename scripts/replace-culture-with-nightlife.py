#!/usr/bin/env python3
# Replace cat_culture (知识型内容) with cat_nightlife (游客可说泰语) in content-source.json.
import json, os

ROOT = r"D:\wayne的大脑\象象泰语"
SRC = os.path.join(ROOT, "content", "source", "content-source.json")

with open(SRC, "r", encoding="utf-8") as f:
    data = json.load(f)

# ---- 1. Remove all cat_culture records ----
data["categories"] = [c for c in data["categories"] if c["id"] != "cat_culture"]
data["lessons"]   = [l for l in data["lessons"] if not l["id"].startswith("lesson_culture_")]
data["items"]     = [i for i in data["items"] if not i["id"].startswith("item_culture_")]
data["variants"]  = [v for v in data["variants"] if not v["id"].startswith("var_culture_")]
data["breakdown"] = [b for b in data["breakdown"] if not (b.get("itemId") or "").startswith("item_culture_")]
data["audio"]     = [a for a in data["audio"] if not a["id"].startswith("audio_culture_") and not (a.get("itemId") or "").startswith("item_culture_")]

# ---- 2. New cat_nightlife content ----
# li is the zero-padded lesson key string "01".."04".
NL = {
    "01": {
        "title": "点单与饮品", "unlock": {"type": "free"},
        "items": [
            ("要一杯啤酒", "ขอเบียร์แก้วหนึ่ง", "kǒ-bia kâew-nùeng", [
                ("ขอ", "kǒ", "要（请求）"), ("เบียร์", "bia", "啤酒"), ("แก้ว", "kâew", "杯子"), ("หนึ่ง", "nùeng", "一")]),
            ("有什么推荐吗", "มีอะไรแนะนำไหม", "mii à-rai náe-nam mǎi", [
                ("มี", "mii", "有"), ("อะไร", "à-rai", "什么"), ("แนะนำ", "náe-nam", "推荐"), ("ไหม", "mǎi", "吗（疑问）")]),
            ("我要冰的", "ขอแบบเย็น", "kǒ bàep yen", [
                ("ขอ", "kǒ", "要"), ("แบบ", "bàep", "种类/方式"), ("เย็น", "yen", "凉的/冰的")]),
            ("不要酒", "ไม่เอาเหล้า", "mâi ao lâo", [
                ("ไม่", "mâi", "不"), ("เอา", "ao", "要"), ("เหล้า", "lâo", "酒")]),
            ("再来一杯", "ขออีกแก้ว", "kǒ ìik kâew", [
                ("ขอ", "kǒ", "要"), ("อีก", "ìik", "再/另一个"), ("แก้ว", "kâew", "杯")]),
        ],
    },
    "02": {
        "title": "结账与付款", "unlock": {"type": "free"},
        "items": [
            ("麻烦结账", "เรียกเก็บเงิน", "rîak kep ngern", [
                ("เรียก", "rîak", "叫/招呼"), ("เก็บ", "kep", "收"), ("เงิน", "ngern", "钱")]),
            ("分开买单", "แยกบิล", "yâek bin", [
                ("แยก", "yâek", "分开"), ("บิล", "bin", "账单")]),
            ("能刷卡吗", "ใช้บัตรได้ไหม", "chái bàt dâi mǎi", [
                ("ใช้", "chái", "用"), ("บัตร", "bàt", "卡"), ("ได้", "dâi", "能"), ("ไหม", "mǎi", "吗（疑问）")]),
            ("多少钱", "เท่าไหร่", "tâo-rài", [
                ("เท่าไหร่", "tâo-rài", "多少钱")]),
            ("请找零", "ทอนให้หน่อย", "tôn hâi nòi", [
                ("ทอน", "tôn", "找零"), ("ให้", "hâi", "给"), ("หน่อย", "nòi", "一下（委婉）")]),
        ],
    },
    "03": {
        "title": "氛围与音乐", "unlock": {"type": "streak", "days": 3},
        "items": [
            ("还开着吗", "ปิดยัง", "pìt yang", [
                ("ปิด", "pìt", "关"), ("ยัง", "yang", "还/仍")]),
            ("最后一杯", "แก้วสุดท้าย", "kâew sùt-thǎi", [
                ("แก้ว", "kâew", "杯"), ("สุดท้าย", "sùt-thǎi", "最后")]),
            ("放什么歌", "เปิดเพลงอะไร", "pòet pleeng à-rai", [
                ("เปิด", "pòet", "开/播放"), ("เพลง", "pleeng", "歌"), ("อะไร", "à-rai", "什么")]),
            ("开大声一点", "เปิดเสียงดังหน่อย", "pòet sǐang dang nòi", [
                ("เปิด", "pòet", "开"), ("เสียง", "sǐang", "声音"), ("ดัง", "dang", "大"), ("หน่อย", "nòi", "一点")]),
            ("这里能跳舞吗", "ที่นี่เต้นได้ไหม", "tîi-nîi tén dâi mǎi", [
                ("ที่นี่", "tîi-nîi", "这里"), ("เต้น", "tén", "跳舞"), ("ได้", "dâi", "能"), ("ไหม", "mǎi", "吗（疑问）")]),
        ],
    },
    "04": {
        "title": "安全与离开", "unlock": {"type": "streak", "days": 7},
        "items": [
            ("我得走了", "ฉันต้องไปแล้ว", "chǎn tông pai láew", [
                ("ฉัน", "chǎn", "我"), ("ต้อง", "tông", "必须"), ("ไป", "pai", "走/去"), ("แล้ว", "láew", "了")]),
            ("帮我叫辆车", "เรียกรถให้หน่อย", "rîak rót hâi nòi", [
                ("เรียก", "rîak", "叫"), ("รถ", "rót", "车"), ("ให้", "hâi", "给"), ("หน่อย", "nòi", "一下")]),
            ("洗手间在哪", "ห้องน้ำอยู่ไหน", "hông-nám yùu nǎi", [
                ("ห้องน้ำ", "hông-nám", "洗手间"), ("อยู่", "yùu", "在"), ("ไหน", "nǎi", "哪里")]),
            ("明天见", "เจอกันพรุ่งนี้", "jɔɔ kan phrûng-níi", [
                ("เจอ", "jɔɔ", "见"), ("กัน", "kan", "互相"), ("พรุ่งนี้", "phrûng-níi", "明天")]),
            ("一起走吗", "ไปกันไหม", "pai kan mǎi", [
                ("ไป", "pai", "走"), ("กัน", "kan", "一起"), ("ไหม", "mǎi", "吗（疑问）")]),
        ],
    },
}

CV = "draft-2026.08"

# category
data["categories"].append({
    "id": "cat_nightlife", "title": "酒吧与夜生活", "description": "点单、结账、氛围与离开时真正能说出口的泰语",
    "order": 180, "status": "启用", "cover": "", "notes": "",
})

for li, blk in NL.items():
    lid = f"lesson_nightlife_{li}"
    item_ids = []
    io = 0
    for (chinese, thai, roman, bds) in blk["items"]:
        io += 1
        iid = f"item_nightlife_{li}_{io:02d}"
        item_ids.append(iid)
        # item
        data["items"].append({
            "id": iid, "lessonId": lid, "order": io * 10,
            "chinese": chinese, "usageNote": "夜场高频口语，跟读即可",
            "pronunciationMeta": "罗马音使用声调符号", "commonMistake": "不要使用中文谐音替代准确泰语发音。",
            "searchKeywords": f"{chinese}|酒吧与夜生活", "tags": "酒吧与夜生活|高频口语",
            "difficulty": "入门", "reviewStatus": "待审核", "sourceNote": "AI 生成首版，待泰语人员复核",
            "reviewer": "", "contentVersion": CV,
        })
        # variants (male + female, identical Thai)
        for gender in (("m", "男性"), ("f", "女性")):
            vid = f"var_nightlife_{li}_{io:02d}_{gender[0]}"
            aid = f"audio_nightlife_{li}_{io:02d}_{gender[0]}_normal"
            data["variants"].append({
                "id": vid, "itemId": iid, "type": gender[1], "thai": thai, "romanization": roman,
                "audioNormalId": aid, "politenessNote": "", "reviewStatus": "待审核",
                "reviewNote": "正式 TTS 生成前须完成泰语文本和罗马音复核", "contentVersion": CV,
            })
            data["audio"].append({
                "id": aid, "itemId": iid, "variantType": gender[1], "speed": "普通",
                "path": f"audio/{iid}/{gender[0]}-normal.mp3", "source": "TTS",
                "reviewStatus": "已通过", "notes": "文本复核后再生成；生成后须真机逐条试听",
            })
        # breakdown (word-level)
        for bi, (b_thai, b_roman, b_chinese) in enumerate(bds, start=1):
            data["breakdown"].append({
                "itemId": iid, "order": bi, "thai": b_thai, "romanization": b_roman,
                "chinese": b_chinese, "note": b_chinese, "reviewStatus": "待审核", "contentVersion": CV,
            })
    # lesson
    data["lessons"].append({
        "id": lid, "categoryId": "cat_nightlife", "title": blk["title"], "summary": blk["title"],
        "order": int(li) * 10, "estimatedMinutes": 8, "itemIds": "|".join(item_ids),
        "dialogueIds": "", "status": "内测", "notes": f"解锁：{blk['unlock'].get('type')}；每课 5 句",
        "unlock": blk["unlock"],
    })

# ---- 3. Validation ----
assert not any(c["id"] == "cat_culture" for c in data["categories"]), "cat_culture still present"
assert any(c["id"] == "cat_nightlife" for c in data["categories"]), "cat_nightlife missing"
nl_lessons = [l for l in data["lessons"] if l["categoryId"] == "cat_nightlife"]
assert len(nl_lessons) == 4, f"expected 4 nightlife lessons, got {len(nl_lessons)}"
nl_items = [i for i in data["items"] if i["lessonId"].startswith("lesson_nightlife_")]
assert len(nl_items) == 20, f"expected 20 nightlife items, got {len(nl_items)}"
nl_vars = [v for v in data["variants"] if v["id"].startswith("var_nightlife_")]
nl_aud = [a for a in data["audio"] if a["id"].startswith("audio_nightlife_")]
nl_bd = [b for b in data["breakdown"] if b["itemId"].startswith("item_nightlife_")]
print(f"nightlife -> lessons={len(nl_lessons)} items={len(nl_items)} variants={len(nl_vars)} audio={len(nl_aud)} breakdown={len(nl_bd)}")
print(f"totals -> categories={len(data['categories'])} lessons={len(data['lessons'])} items={len(data['items'])} variants={len(data['variants'])} audio={len(data['audio'])} breakdown={len(data['breakdown'])}")

with open(SRC, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("WROTE", SRC)
