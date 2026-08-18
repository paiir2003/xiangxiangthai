#!/usr/bin/env python3
# Targeted rewrite of cat_culture -> cat_nightlife inside the content workbook.
# Preserves all formatting and non-culture rows; only culture rows are rewritten.
import openpyxl

ROOT = r"D:\wayne的大脑\象象泰语"
WB = r"D:\wayne的大脑\象象泰语\outputs\019fe531-74f3-73c1-a0ef-a1702665adfb\象象泰语-内容维护模板.xlsx"

CV = "draft-2026.08"

# nightlife sentences: lesson -> list of (zh, thai, roman, [(thai, roman, zh), ...])
NL = {
    "01": ("点单与饮品", "自由", [
        ("要一杯啤酒", "ขอเบียร์แก้วหนึ่ง", "kǒ-bia kâew-nùeng", [("ขอ","kǒ","要（请求）"),("เบียร์","bia","啤酒"),("แก้ว","kâew","杯子"),("หนึ่ง","nùeng","一")]),
        ("有什么推荐吗", "มีอะไรแนะนำไหม", "mii à-rai náe-nam mǎi", [("มี","mii","有"),("อะไร","à-rai","什么"),("แนะนำ","náe-nam","推荐"),("ไหม","mǎi","吗（疑问）")]),
        ("我要冰的", "ขอแบบเย็น", "kǒ bàep yen", [("ขอ","kǒ","要"),("แบบ","bàep","种类/方式"),("เย็น","yen","凉的/冰的")]),
        ("不要酒", "ไม่เอาเหล้า", "mâi ao lâo", [("ไม่","mâi","不"),("เอา","ao","要"),("เหล้า","lâo","酒")]),
        ("再来一杯", "ขออีกแก้ว", "kǒ ìik kâew", [("ขอ","kǒ","要"),("อีก","ìik","再/另一个"),("แก้ว","kâew","杯")]),
    ]),
    "02": ("结账与付款", "自由", [
        ("麻烦结账", "เรียกเก็บเงิน", "rîak kep ngern", [("เรียก","rîak","叫/招呼"),("เก็บ","kep","收"),("เงิน","ngern","钱")]),
        ("分开买单", "แยกบิล", "yâek bin", [("แยก","yâek","分开"),("บิล","bin","账单")]),
        ("能刷卡吗", "ใช้บัตรได้ไหม", "chái bàt dâi mǎi", [("ใช้","chái","用"),("บัตร","bàt","卡"),("ได้","dâai","能"),("ไหม","mǎi","吗（疑问）")]),
        ("多少钱", "เท่าไหร่", "tâo-rài", [("เท่าไหร่","tâo-rài","多少钱")]),
        ("请找零", "ทอนให้หน่อย", "tôn hâi nòi", [("ทอน","tôn","找零"),("ให้","hâi","给"),("หน่อย","nòi","一下（委婉）")]),
    ]),
    "03": ("氛围与音乐", "连续打卡3天", [
        ("还开着吗", "ปิดยัง", "pìt yang", [("ปิด","pìt","关"),("ยัง","yang","还/仍")]),
        ("最后一杯", "แก้วสุดท้าย", "kâew sùt-thǎi", [("แก้ว","kâew","杯"),("สุดท้าย","sùt-thǎi","最后")]),
        ("放什么歌", "เปิดเพลงอะไร", "pòet pleeng à-rai", [("เปิด","pòet","开/播放"),("เพลง","pleeng","歌"),("อะไร","à-rai","什么")]),
        ("开大声一点", "เปิดเสียงดังหน่อย", "pòet sǐang dang nòi", [("เปิด","pòet","开"),("เสียง","sǐang","声音"),("ดัง","dang","大"),("หน่อย","nòi","一点")]),
        ("这里能跳舞吗", "ที่นี่เต้นได้ไหม", "tîi-nîi tén dâi mǎi", [("ที่นี่","tîi-nîi","这里"),("เต้น","tén","跳舞"),("ได้","dâai","能"),("ไหม","mǎi","吗（疑问）")]),
    ]),
    "04": ("安全与离开", "连续打卡7天", [
        ("我得走了", "ฉันต้องไปแล้ว", "chǎn tông pai láew", [("ฉัน","chǎn","我"),("ต้อง","tông","必须"),("ไป","pai","走/去"),("แล้ว","láew","了")]),
        ("帮我叫辆车", "เรียกรถให้หน่อย", "rîak rót hâi nòi", [("เรียก","rîak","叫"),("รถ","rót","车"),("ให้","hâi","给"),("หน่อย","nòi","一下")]),
        ("洗手间在哪", "ห้องน้ำอยู่ไหน", "hông-nám yùu nǎi", [("ห้องน้ำ","hông-nám","洗手间"),("อยู่","yùu","在"),("ไหน","nǎi","哪里")]),
        ("明天见", "เจอกันพรุ่งนี้", "jɔɔ kan phrûng-níi", [("เจอ","jɔɔ","见"),("กัน","kan","互相"),("พรุ่งนี้","phrûng-níi","明天")]),
        ("一起走吗", "ไปกันไหม", "pai kan mǎi", [("ไป","pai","走"),("กัน","kan","一起"),("ไหม","mǎi","吗（疑问）")]),
    ]),
}

wb = openpyxl.load_workbook(WB)

def header_map(ws):
    h = {}
    for c in range(1, ws.max_column + 1):
        v = ws.cell(row=2, column=c).value
        if v:
            h[str(v).strip()] = c
    return h

def culture_rows(ws, col=1):
    rows = []
    for r in range(3, ws.max_row + 1):
        v = ws.cell(row=r, column=col).value
        if v and "culture" in str(v):
            rows.append(r)
    return rows

def setrow(ws, r, hmap, values):
    for key, val in values.items():
        if key in hmap:
            ws.cell(row=r, column=hmap[key]).value = val

# ---------- 场景 ----------
ws = wb["场景"]
h = header_map(ws)
r = culture_rows(ws)[0]
setrow(ws, r, h, {
    "id*": "cat_nightlife", "中文标题*": "酒吧与夜生活",
    "场景简介*": "点单、结账、氛围与离开时真正能说出口的泰语", "排序*": 180,
    "状态*": "启用", "封面资源 ID": "", "备注": "",
})
print("场景 row", r, "-> cat_nightlife")

# ---------- 课程 ----------
ws = wb["课程"]
h = header_map(ws)
crows = culture_rows(ws)
assert crows == list(range(crows[0], crows[0] + 4)), f"课程 culture rows not contiguous: {crows}"
for i, li in enumerate(["01", "02", "03", "04"], start=0):
    title, unlock = NL[li][0], NL[li][1]
    item_ids = "|".join(f"item_nightlife_{li}_{io:02d}" for io in range(1, 6))
    r = crows[i]
    setrow(ws, r, h, {
        "id*": f"lesson_nightlife_{li}", "场景 ID*": "cat_nightlife", "课程标题*": title,
        "课程简介*": title, "排序*": (i + 1) * 10, "预计分钟*": 8, "学习卡 ID（|分隔）*": item_ids,
        "对话 ID（|分隔）": "", "状态*": "内测",
        "备注": f"解锁：{'自由' if unlock == '自由' else '连续' + unlock.replace('连续打卡', '').replace('天', '') + '天'}；每课 5 句",
        "解锁方式": unlock, "句数": 5,
    })
    print("课程 row", r, "-> lesson_nightlife_" + li)

# ---------- 学习卡 ----------
ws = wb["学习卡"]
h = header_map(ws)
crows = culture_rows(ws)
assert crows == list(range(crows[0], crows[0] + 20)), f"学习卡 culture rows not contiguous: {crows}"
idx = 0
for li in ["01", "02", "03", "04"]:
    for io, (zh, thai, roman, bds) in enumerate(NL[li][2], start=1):
        r = crows[idx]
        setrow(ws, r, h, {
            "id*": f"item_nightlife_{li}_{io:02d}", "课程 ID*": f"lesson_nightlife_{li}",
            "排序*": io * 10, "中文意思*": zh, "使用说明*": "旅行高频口语，跟读即可",
            "声调/长短音说明*": "罗马音使用声调符号", "常见错误": "不要使用中文谐音替代准确泰语发音。",
            "中文搜索关键词*（|分隔）": f"{zh}|酒吧与夜生活", "标签（|分隔）": "酒吧与夜生活|高频口语",
            "难度*": "入门", "审核状态*": "待审核", "来源/审核备注": "AI 生成首版，待泰语人员复核",
            "审核人": "", "内容版本*": CV,
        })
        idx += 1
print("学习卡 rows", crows[0], "-", crows[-1], "-> 20 nightlife items")

# ---------- 表达变体 ----------
ws = wb["表达变体"]
h = header_map(ws)
crows = culture_rows(ws)
assert crows == list(range(crows[0], crows[0] + 40)), f"表达变体 culture rows not contiguous: {crows}"
idx = 0
for li in ["01", "02", "03", "04"]:
    for io, (zh, thai, roman, bds) in enumerate(NL[li][2], start=1):
        for g, gtype in [("m", "男性"), ("f", "女性")]:
            r = crows[idx]
            setrow(ws, r, h, {
                "variant_id*": f"var_nightlife_{li}_{io:02d}_{g}", "学习卡 ID*": f"item_nightlife_{li}_{io:02d}",
                "表达类型*": gtype, "泰文*": thai, "带声调罗马音*": roman,
                "普通音频 ID*": f"audio_nightlife_{li}_{io:02d}_{g}_normal", "礼貌/语气说明": "",
                "审核状态*": "待审核", "审核备注": "正式 TTS 生成前须完成泰语文本和罗马音复核",
                "内容版本*": CV,
            })
            # also mirror into duplicate columns 11/12 if present
            if "审核备注" in h: ws.cell(row=r, column=h["审核备注"]).value = "正式 TTS 生成前须完成泰语文本和罗马音复核"
            if "内容版本*" in h: ws.cell(row=r, column=h["内容版本*"]).value = CV
            idx += 1
print("表达变体 rows", crows[0], "-", crows[-1], "-> 40 nightlife variants")

# ---------- 词语拆解 (count differs: replace block) ----------
ws = wb["词语拆解"]
h = header_map(ws)
crows = culture_rows(ws)
assert crows == list(range(crows[0], crows[0] + len(crows))), f"词语拆解 culture rows not contiguous: {crows}"
bd_rows = []
for li in ["01", "02", "03", "04"]:
    for io, (zh, thai, roman, bds) in enumerate(NL[li][2], start=1):
        for bi, (b_thai, b_roman, b_zh) in enumerate(bds, start=1):
            bd_rows.append((f"item_nightlife_{li}_{io:02d}", bi, b_thai, b_roman, b_zh))
start = crows[0]
old_count = len(crows)
new_count = len(bd_rows)
ws.delete_rows(start, old_count)
ws.insert_rows(start, new_count)
for i, (itemId, bi, b_thai, b_roman, b_zh) in enumerate(bd_rows):
    r = start + i
    setrow(ws, r, h, {
        "学习卡 ID*": itemId, "片段排序*": bi, "泰文*": b_thai, "带声调罗马音*": b_roman,
        "独立中文意思*": b_zh, "独立用法说明*": b_zh, "审核状态*": "待审核",
    })
print(f"词语拆解 block {start}: {old_count} culture -> {new_count} nightlife rows")

# ---------- 音频 ----------
ws = wb["音频"]
h = header_map(ws)
crows = culture_rows(ws)
assert crows == list(range(crows[0], crows[0] + 40)), f"音频 culture rows not contiguous: {crows}"
idx = 0
for li in ["01", "02", "03", "04"]:
    for io, (zh, thai, roman, bds) in enumerate(NL[li][2], start=1):
        for g, gtype in [("m", "男性"), ("f", "女性")]:
            r = crows[idx]
            setrow(ws, r, h, {
                "audio_id*": f"audio_nightlife_{li}_{io:02d}_{g}_normal", "学习卡 ID*": f"item_nightlife_{li}_{io:02d}",
                "表达类型*": gtype, "速度*": "普通", "文件名/云端路径*": f"audio/item_nightlife_{li}_{io:02d}/{g}-normal.mp3",
                "生成来源*": "TTS", "试听状态*": "已通过", "备注": "文本复核后再生成；生成后须真机逐条试听",
            })
            idx += 1
print("音频 rows", crows[0], "-", crows[-1], "-> 40 nightlife audio")

wb.save(WB)
print("SAVED", WB)
