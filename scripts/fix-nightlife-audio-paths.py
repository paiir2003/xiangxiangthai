#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
修复「酒吧与夜生活」场景音频文件名简写问题。
sync-workbook-nightlife.py 把路径写成 m-normal/f-normal，
但实际 TTS 生成与所有其他场景一致使用 male-normal/female-normal。
"""
from pathlib import Path

import openpyxl

WORKBOOK = Path("outputs/019fe531-74f3-73c1-a0ef-a1702665adfb/象象泰语-内容维护模板.xlsx")


def header_map(ws):
    return {str(cell.value).strip(): idx for idx, cell in enumerate(ws[2], start=1) if cell.value}


def main():
    wb = openpyxl.load_workbook(WORKBOOK)
    ws = wb["音频"]
    h = header_map(ws)
    path_col = h["文件名/云端路径*"]
    fixed = 0
    for row in ws.iter_rows(min_row=3, values_only=False):
        path_cell = row[path_col - 1]
        path = str(path_cell.value or "")
        if "nightlife" in path:
            new_path = path.replace("/m-normal.mp3", "/male-normal.mp3").replace("/f-normal.mp3", "/female-normal.mp3")
            if new_path != path:
                path_cell.value = new_path
                fixed += 1
    wb.save(WORKBOOK)
    print(f"已修复 {fixed} 条 nightlife 音频路径。")


if __name__ == "__main__":
    main()
