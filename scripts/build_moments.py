#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 moments/ 目录下的单条动态合并成页面数据。

一次产出两份、内容完全一致：
  assets/moments.json —— 纯 JSON，给需要 fetch 的地方用
  assets/moments.js   —— window.MOMENTS_DATA = {...}，动态页直接引用，
                         本地双击 file:// 也能看到（不受浏览器 fetch 限制）

规则：
  - 按日期倒序排列；
  - 跳过以 _ 开头的文件（模板、草稿）；
  - 单个文件 JSON 写错时直接报错退出（Actions 会标红），避免静默丢条目；
  - 可选配图：image（单张字符串）或 images（数组），合并成 images。
"""
import json
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "moments"
OUT_JSON = ROOT / "assets" / "moments.json"
OUT_JS = ROOT / "assets" / "moments.js"


def norm_path(url):
    """把 CMS 写出的 /assets/uploads/x.jpg 规整成相对路径。

    本站是 GitHub Pages 项目页（域名下还有 /portfolio/ 前缀），
    绝对路径 /assets/... 会指到域名根目录而 404，必须存相对路径。
    """
    url = str(url).strip().replace("\\", "/")
    if url.lower().startswith(("http://", "https://")):
        return url
    while url.startswith("/"):
        url = url[1:]
    if url.startswith("portfolio/"):
        url = url[len("portfolio/"):]
    return url


def norm_media(value):
    if isinstance(value, str):
        value = value.strip()
        return [value] if value else []
    if isinstance(value, (list, tuple)):
        return [str(x).strip() for x in value if str(x).strip()]
    return []


def main():
    items = []
    errors = []
    for path in sorted(SRC.glob("*.json")):
        if path.name.startswith("_"):
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8-sig"))  # utf-8-sig：兼容记事本/PS 写出的 BOM
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{path.name}: {exc}")
            continue
        if not isinstance(data, dict):
            errors.append(f"{path.name}: 内容要用 {{ }} 包成一个对象")
            continue
        item = {
            "date": str(data.get("date") or "").strip(),
            "tag": str(data.get("tag") or "").strip(),
            "title": str(data.get("title") or "").strip(),
            "body": str(data.get("body") or ""),
        }
        media = [
            norm_path(u)
            for u in norm_media(data.get("image")) + norm_media(data.get("images"))
        ]
        if media:
            item["images"] = media
        items.append(item)

    if errors:
        print("有文件格式不对，已停止合并：")
        for err in errors:
            print(" -", err)
        sys.exit(1)

    items.sort(key=lambda x: x["date"], reverse=True)
    updated = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M")
    data = {"updated": updated, "items": items}
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    OUT_JS.write_text(
        "/* 由 scripts/build_moments.py 生成，请不要直接改这个文件 */\n"
        "window.MOMENTS_DATA = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"OK: {len(items)} moments -> {OUT_JSON.name} + {OUT_JS.name}")


if __name__ == "__main__":
    main()
