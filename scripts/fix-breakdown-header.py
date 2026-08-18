#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
恢复「词语拆解」工作表第 2 行的表头。
之前写入 breakdown 数据时误把表头行覆盖成了数据，
导致 export-workbook.ps1 无法按列名读取。
"""
from pathlib import Path

import openpyxl

WORKBOOK = Path("outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx")
HEADERS = ["学习卡 ID*", "片段排序*", "泰文*", "带声调罗马音*", "独立中文意思*", "独立用法说明*", "审核状态*"]


def main():
    wb = openpyxl.load_workbook(WORKBOOK)
    ws = wb["词语拆解"]

    # 在 row 2 插入一行，原 row 2 及之后下移
    ws.insert_rows(2)
    for col, header in enumerate(HEADERS, start=1):
        ws.cell(row=2, column=col, value=header)

    wb.save(WORKBOOK)
    print("已恢复词语拆解表头。")


if __name__ == "__main__":
    main()
