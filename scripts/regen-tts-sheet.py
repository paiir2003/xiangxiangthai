#!/usr/bin/env python3
# Regenerate the TTS生成清单 helper sheet from content-source.json for full consistency.
import json, openpyxl

ROOT = r"D:\wayne的大脑\象象泰语"
WB = r"D:\wayne的大脑\象象泰语\outputs\019fe531-74f3-73c1-a0ef-a1702665adfb\象象泰语-内容维护模板.xlsx"
SRC = r"D:\wayne的大脑\象象泰语\content\source\content-source.json"

data = json.load(open(SRC, encoding="utf-8"))
items = {i["id"]: i for i in data["items"]}
lessons = {l["id"]: l for l in data["lessons"]}
audio = {a["id"]: a for a in data["audio"]}

wb = openpyxl.load_workbook(WB)
ws = wb["TTS生成清单"]
# headers at row 2; find columns
h = {}
for c in range(1, ws.max_column + 1):
    v = ws.cell(row=2, column=c).value
    if v:
        h[str(v).strip()] = c

# clear existing data rows
if ws.max_row >= 3:
    ws.delete_rows(3, ws.max_row - 2)

r = 3
for v in data["variants"]:
    item = items.get(v["itemId"])
    if not item:
        continue
    lesson = lessons.get(item["lessonId"])
    category = lesson["categoryId"] if lesson else ""
    aud = audio.get(v["audioNormalId"])
    path = aud["path"] if aud else ""
    ws.cell(row=r, column=h["学习卡 ID*"]).value = v["itemId"]
    ws.cell(row=r, column=h["课程 ID*"]).value = item["lessonId"]
    ws.cell(row=r, column=h["场景*"]).value = category
    ws.cell(row=r, column=h["发音人*"]).value = v["type"]
    ws.cell(row=r, column=h["TTS 泰文*"]).value = v["thai"]
    ws.cell(row=r, column=h["罗马音"]).value = v["romanization"]
    ws.cell(row=r, column=h["输出文件*"]).value = path
    ws.cell(row=r, column=h["生成状态*"]).value = "待生成"
    ws.cell(row=r, column=h["试听备注"]).value = ""
    r += 1

wb.save(WB)
print(f"TTS生成清单 regenerated: {r - 3} rows")
