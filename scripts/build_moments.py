#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 moments/ 目录下的单条动态合并成 assets/moments.json。

GitHub Actions 在 moments/ 有变动时自动运行本脚本：
每条动态一个 JSON 文件（后台 Decap CMS 发布产生），按日期倒序合并、
写入页面实际读取的 assets/moments.json，然后由工作流提交。"""
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "moments"
OUT = ROOT / "assets" / "moments.json"


def main():
    items = []
    for p in sorted(SRC.glob("*.json")):
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
        except Exception as e:
            print(f"跳过 {p.name}: {e}")
            continue
        if not isinstance(d, dict):
            continue
        items.append({
            "date": d.get("date") or "",
            "tag": d.get("tag") or "",
            "title": d.get("title") or "",
            "body": d.get("body") or "",
        })
    items.sort(key=lambda x: x["date"], reverse=True)
    updated = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M")
    OUT.write_text(
        json.dumps({"updated": updated, "items": items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"OK: {len(items)} moments -> {OUT}")


if __name__ == "__main__":
    main()
