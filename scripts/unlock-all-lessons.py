#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把工作簿中所有课程的「解锁方式」改为自由，并同步备注文案。
"""
from pathlib import Path

import openpyxl

WORKBOOK = Path("outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx")


def header_map(ws):
    return {str(cell.value).strip(): idx for idx, cell in enumerate(ws[2], start=1) if cell.value}


def main():
    wb = openpyxl.load_workbook(WORKBOOK)
    ws = wb["课程"]
    h = header_map(ws)
    notes_col = h["备注"]
    unlock_col = h["解锁方式"]
    fixed = 0
    for row in ws.iter_rows(min_row=3, values_only=False):
        unlock_cell = row[unlock_col - 1]
        notes_cell = row[notes_col - 1]
        current = str(unlock_cell.value or "")
        if "打卡" in current or current != "自由":
            unlock_cell.value = "自由"
            notes_cell.value = "解锁：自由；每课 5 句"
            fixed += 1
    wb.save(WORKBOOK)
    print(f"已把 {fixed} 条课程解锁方式改为自由。")


if __name__ == "__main__":
    main()
