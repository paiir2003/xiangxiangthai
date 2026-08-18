#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量修复工作簿中表达变体的男女性别文本。

当前工作簿里每个 item 虽然同时存在「男性」「女性」两条 variant，
但泰文/罗马音被错误地填成了同一套文本（来自 generator 的 s.thai/s.roman）。
这导致学习页「男性表达/女性表达」切换按钮不显示，男性音频也失去意义。

修复逻辑：
1. 读取「学习卡」sheet，根据中文意思判断原句默认性别。
2. 对默认女性句，男性变体按规则替换礼貌尾词/人称代词。
3. 对默认男性句，女性变体按规则替换礼貌尾词/人称代词。
4. 中性句保持男女相同。
5. 去除中文意思中的性别后缀，让 item 本身性别中立。
"""
import re
import sys
from pathlib import Path

import openpyxl

WORKBOOK = Path("outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx")

GENDER_RE = re.compile(r"[（(](?:女性|男性)(?:说)?[)）]")


def detect_base_gender(chinese: str) -> str:
    """根据中文括号标注判断原句默认性别。"""
    m = re.search(r"[（(](女性|男性)(?:说)?[)）]", chinese)
    if not m:
        return "neutral"
    return "female" if m.group(1) == "女性" else "male"


def normalize_chinese(chinese: str) -> str:
    """去掉中文里的性别后缀，保留简洁中性释义。"""
    return GENDER_RE.sub("", chinese).strip()


import re


def to_male(thai: str, roman: str) -> tuple[str, str]:
    """把女性/中性表达转换为男性表达。只处理明确的礼貌尾词和第一人称。"""
    # 泰文：句尾礼貌词
    if thai.endswith("ค่ะ"):
        thai = re.sub(r"ค่ะ$", "ครับ", thai)
    elif thai.endswith("คะ"):
        thai = re.sub(r"คะ$", "ครับ", thai)

    # 罗马音：对应替换句尾 kâ / khá
    roman_parts = roman.split()
    if roman_parts and roman_parts[-1] in ("kâ", "khá"):
        roman_parts[-1] = "kráp"
    roman = " ".join(roman_parts)

    # 第一人称：ฉัน -> ผม（仅当位于句首独立词时）
    thai = re.sub(r"^ฉัน(?=\s|$)", "ผม", thai)
    roman = re.sub(r"^chǎn(?=\s|$)", "pǒm", roman)

    return thai, roman


def to_female(thai: str, roman: str) -> tuple[str, str]:
    """把男性表达转换为女性表达。"""
    if thai.endswith("ครับ"):
        thai = re.sub(r"ครับ$", "ค่ะ", thai)

    roman_parts = roman.split()
    if roman_parts and roman_parts[-1] == "kráp":
        roman_parts[-1] = "kâ"
    roman = " ".join(roman_parts)

    thai = re.sub(r"^ผม(?=\s|$)", "ฉัน", thai)
    roman = re.sub(r"^pǒm(?=\s|$)", "chǎn", roman)

    return thai, roman


def main() -> int:
    wb = openpyxl.load_workbook(WORKBOOK)
    items_ws = wb["学习卡"]
    variants_ws = wb["表达变体"]

    # 读取学习表头
    item_headers = {cell.value: idx for idx, cell in enumerate(items_ws[2], start=1) if cell.value}
    item_id_col = item_headers["id*"]
    item_chinese_col = item_headers["中文意思*"]

    # 构建 itemId -> chinese 映射
    item_chinese: dict[str, str] = {}
    for row in items_ws.iter_rows(min_row=3, values_only=False):
        item_id = row[item_id_col - 1].value
        chinese = row[item_chinese_col - 1].value
        if item_id:
            item_chinese[str(item_id)] = str(chinese or "")

    # 读取变体表头
    var_headers = {cell.value: idx for idx, cell in enumerate(variants_ws[2], start=1) if cell.value}
    var_item_id_col = var_headers["学习卡 ID*"]
    var_type_col = var_headers["表达类型*"]
    var_thai_col = var_headers["泰文*"]
    var_roman_col = var_headers["带声调罗马音*"]

    updated = 0
    skipped = 0
    for row in variants_ws.iter_rows(min_row=3, values_only=False):
        item_id = str(row[var_item_id_col - 1].value or "")
        vtype = str(row[var_type_col - 1].value or "")
        thai_cell = row[var_thai_col - 1]
        roman_cell = row[var_roman_col - 1]
        thai = str(thai_cell.value or "")
        roman = str(roman_cell.value or "")

        if not item_id or item_id not in item_chinese:
            continue

        base = detect_base_gender(item_chinese[item_id])
        if base == "neutral":
            skipped += 1
            continue

        if base == "female" and vtype == "男性":
            new_thai, new_roman = to_male(thai, roman)
        elif base == "male" and vtype == "女性":
            new_thai, new_roman = to_female(thai, roman)
        else:
            continue

        if new_thai != thai:
            thai_cell.value = new_thai
        if new_roman != roman:
            roman_cell.value = new_roman
        updated += 1

    # 更新学习卡中文意思（去性别后缀）
    normalized_count = 0
    for row in items_ws.iter_rows(min_row=3, values_only=False):
        item_id = row[item_id_col - 1].value
        chinese_cell = row[item_chinese_col - 1]
        chinese = str(chinese_cell.value or "")
        if item_id and GENDER_RE.search(chinese):
            chinese_cell.value = normalize_chinese(chinese)
            normalized_count += 1

    wb.save(WORKBOOK)
    print(f"已更新变体 {updated} 条，中性跳过 {skipped} 条，规范化中文 {normalized_count} 条。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
