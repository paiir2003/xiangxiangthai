#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 scripts/breakdowns.mjs 中的完整逐词拆解写回工作簿「词语拆解」sheet。
"""
import json
import sys
from pathlib import Path

import openpyxl

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WORKBOOK = PROJECT_ROOT / "outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx"
SOURCE_PATH = PROJECT_ROOT / "content/source/content-source.json"

HEADERS = ["学习卡 ID*", "片段排序*", "泰文*", "带声调罗马音*", "独立中文意思*", "独立用法说明*", "审核状态*"]


def load_breakdowns():
    """从当前规范化内容源读取全部逐词拆解，避免回写旧的拆解镜像。"""
    source = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    breakdowns = {}
    for part in source.get("breakdown", []):
        breakdowns.setdefault(part["itemId"], []).append(
            [part["thai"], part["romanization"], part["chinese"]]
        )
    return breakdowns


def header_map(ws):
    h = {}
    for c in range(1, ws.max_column + 1):
        v = ws.cell(row=2, column=c).value
        if v:
            h[str(v).strip()] = c
    return h


def main():
    breakdowns = load_breakdowns()

    wb = openpyxl.load_workbook(WORKBOOK)
    ws = wb["词语拆解"]
    h = header_map(ws)
    missing = [name for name in HEADERS if name not in h]
    if missing:
        raise ValueError(f"词语拆解表缺少列：{missing}")

    # 清空数据行（保留标题行 row 1 和表头 row 2）
    if ws.max_row >= 3:
        ws.delete_rows(3, ws.max_row - 2)

    r = 3
    for item_id, parts in breakdowns.items():
        for order, (thai, roman, chinese) in enumerate(parts, start=1):
            ws.cell(row=r, column=h["学习卡 ID*"]).value = item_id
            ws.cell(row=r, column=h["片段排序*"]).value = order
            ws.cell(row=r, column=h["泰文*"]).value = thai
            ws.cell(row=r, column=h["带声调罗马音*"]).value = roman
            ws.cell(row=r, column=h["独立中文意思*"]).value = chinese
            ws.cell(row=r, column=h["独立用法说明*"]).value = chinese
            ws.cell(row=r, column=h["审核状态*"]).value = "已审核"
            r += 1

    wb.save(WORKBOOK)
    print(f"已写回 {len(breakdowns)} 条学习卡的拆解，共 {r - 3} 行。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
