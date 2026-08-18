#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从 Excel 工作簿导出 content-source.json（PowerShell COM 的 Python 替代实现）。
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WORKBOOK_PATH = PROJECT_ROOT / "outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx"
OUTPUT_PATH = PROJECT_ROOT / "content/source/content-source.json"

SCHEMAS = {
    "categories": {
        "sheet": "场景",
        "columns": {
            "id": "id*", "title": "中文标题*", "description": "场景简介*", "order": "排序*",
            "status": "状态*", "cover": "封面资源 ID", "notes": "备注",
        },
    },
    "lessons": {
        "sheet": "课程",
        "columns": {
            "id": "id*", "categoryId": "场景 ID*", "title": "课程标题*", "summary": "课程简介*",
            "order": "排序*", "estimatedMinutes": "预计分钟*", "itemIds": "学习卡 ID（|分隔）*",
            "dialogueIds": "对话 ID（|分隔）", "status": "状态*", "notes": "备注", "unlock": "解锁方式",
        },
    },
    "items": {
        "sheet": "学习卡",
        "columns": {
            "id": "id*", "lessonId": "课程 ID*", "order": "排序*", "chinese": "中文意思*",
            "usageNote": "使用说明*", "pronunciationMeta": "声调/长短音说明*", "commonMistake": "常见错误",
            "searchKeywords": "中文搜索关键词*（|分隔）", "tags": "标签（|分隔）", "difficulty": "难度*",
            "reviewStatus": "审核状态*", "sourceNote": "来源/审核备注", "reviewer": "审核人", "contentVersion": "内容版本*",
        },
    },
    "variants": {
        "sheet": "表达变体",
        "columns": {
            "id": "variant_id*", "itemId": "学习卡 ID*", "type": "表达类型*", "thai": "泰文*",
            "romanization": "带声调罗马音*", "audioNormalId": "普通音频 ID*", "politenessNote": "礼貌/语气说明",
            "reviewStatus": "审核状态*", "reviewNote": "审核备注", "contentVersion": "内容版本*",
        },
    },
    "breakdown": {
        "sheet": "词语拆解",
        "columns": {
            "itemId": "学习卡 ID*", "order": "片段排序*", "thai": "泰文*", "romanization": "带声调罗马音*",
            "chinese": "独立中文意思*", "note": "独立用法说明*", "reviewStatus": "审核状态*",
        },
    },
    "dialogues": {
        "sheet": "对话",
        "columns": {
            "id": "id*", "lessonId": "课程 ID*", "title": "对话标题*", "context": "背景说明",
            "order": "排序*", "reviewStatus": "审核状态*", "notes": "备注",
        },
    },
    "dialogueTurns": {
        "sheet": "对话轮次",
        "columns": {
            "dialogueId": "对话 ID*", "order": "轮次*", "role": "角色*", "itemId": "学习卡 ID*",
            "variantType": "表达类型", "note": "补充说明", "reviewStatus": "审核状态*",
        },
    },
    "audio": {
        "sheet": "音频",
        "columns": {
            "id": "audio_id*", "itemId": "学习卡 ID*", "variantType": "表达类型*", "speed": "速度*",
            "path": "文件名/云端路径*", "source": "生成来源*", "reviewStatus": "试听状态*", "notes": "备注",
        },
    },
}


def coerce(value):
    if value is None:
        return ""
    if isinstance(value, (int, float)):
        return value
    return str(value).strip()


def parse_unlock(value):
    if not value:
        return {"type": "free"}
    m = re.search(r"连续打卡\s*(\d+)\s*天", str(value))
    if m:
        return {"type": "streak", "days": int(m.group(1))}
    return {"type": "free"}


def read_sheet(wb, schema):
    ws = wb[schema["sheet"]]
    header_row = 2
    headers = {cell.value: idx for idx, cell in enumerate(ws[header_row], start=1) if cell.value}
    missing = [h for h in schema["columns"].values() if h not in headers]
    if missing:
        raise ValueError(f"工作表 [{schema['sheet']}] 缺少列：{', '.join(missing)}")

    rows = []
    for raw in ws.iter_rows(min_row=header_row + 1, values_only=False):
        record = {}
        has_value = False
        for key, header in schema["columns"].items():
            value = raw[headers[header] - 1].value
            if value is not None and str(value).strip() != "":
                has_value = True
            record[key] = coerce(value)
        if has_value:
            rows.append(record)
    return rows


def main():
    wb = openpyxl.load_workbook(WORKBOOK_PATH, data_only=True)
    result = {}
    for key, schema in SCHEMAS.items():
        result[key] = read_sheet(wb, schema)

    # 解锁方式转换
    for les in result.get("lessons", []):
        les["unlock"] = parse_unlock(les.get("unlock", ""))

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"已导出内容源：{OUTPUT_PATH}")


if __name__ == "__main__":
    main()
