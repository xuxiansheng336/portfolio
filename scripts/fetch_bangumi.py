#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 Bangumi 动漫收藏拉成静态 JSON（GitHub Actions 每天运行）。

数据源: https://api.bgm.tv/v0/users/1307704/collections?subject_type=2
输出:   assets/bangumi-collections.json  格式 {"updated": "...", "items": [...]}

items 里每条与追番页渲染所需字段一一对应:
  title / status(watching|toWatch|watched|onHold|abandoned) /
  progress / total / score(null=未评分) / cover / comment / url

官方要求非浏览器调用带可识别的 User-Agent，这里按仓库地址署名。
"""
import json
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

USER_ID = "1307704"
API = f"https://api.bgm.tv/v0/users/{USER_ID}/collections"
UA = "xuxiansheng336/portfolio (https://github.com/xuxiansheng336/portfolio)"
OUT = Path(__file__).resolve().parent.parent / "assets" / "bangumi-collections.json"
# Bangumi 收藏状态: 1 想看 2 看过 3 在看 4 搁置 5 弃坑
TYPE2KEY = {1: "toWatch", 2: "watched", 3: "watching", 4: "onHold", 5: "abandoned"}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def main():
    items, offset, total = [], 0, None
    while True:
        page = fetch(f"{API}?subject_type=2&limit=100&offset={offset}")
        data = page.get("data", [])
        if total is None:
            total = page.get("total", offset + len(data))
        for it in data:
            s = it.get("subject") or {}
            imgs = s.get("images") or {}
            items.append({
                "title": s.get("name_cn") or s.get("name") or f"条目 {it.get('subject_id')}",
                "status": TYPE2KEY.get(it.get("type"), "watched"),
                "progress": it.get("ep_status") or 0,
                "total": s.get("eps") or 0,
                "score": it.get("rate") or None,
                "cover": imgs.get("common") or imgs.get("medium") or imgs.get("large") or "",
                "comment": it.get("comment") or "",
                "url": f"https://bgm.tv/subject/{it.get('subject_id')}",
            })
        offset += len(data)
        if not data or offset >= min(total, 500):
            break

    OUT.parent.mkdir(parents=True, exist_ok=True)
    updated = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M")
    OUT.write_text(
        json.dumps({"updated": updated, "items": items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"OK: {len(items)} collections -> {OUT}")


if __name__ == "__main__":
    main()
