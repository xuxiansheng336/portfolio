#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 Bangumi 动漫收藏拉成静态 JSON（GitHub Actions 运行，也可本地跑）。

数据源: https://api.bgm.tv/v0/users/1307704/collections?subject_type=2
输出:   assets/bangumi-collections.json  格式 {"updated": "...", "items": [...], "total": n}

items 每条与追番页渲染字段一一对应:
  title / status(watching|toWatch|watched|onHold|abandoned) /
  progress / total / score(null=未评分) / cover / comment / url

要点：
  - Bangumi 要求带可识别 User-Agent（这里按仓库地址署名）；
  - 网络抖动重试 3 次；
  - 一条都没拉到就报错退出，绝不把已有快照覆盖成空文件。
"""
import json
import sys
import time
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

USER_ID = "1307704"
API = f"https://api.bgm.tv/v0/users/{USER_ID}/collections"
UA = "xuxiansheng336/portfolio (https://github.com/xuxiansheng336/portfolio)"
OUT = Path(__file__).resolve().parent.parent / "assets" / "bangumi-collections.json"
TYPE2KEY = {1: "toWatch", 2: "watched", 3: "watching", 4: "onHold", 5: "abandoned"}


def fetch(url, tries=3):
    last = None
    for attempt in range(1, tries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.load(resp)
        except Exception as exc:  # noqa: BLE001
            last = exc
            print(f"第 {attempt} 次请求失败：{exc}", file=sys.stderr)
            if attempt < tries:
                time.sleep(3 * attempt)
    raise RuntimeError(f"请求最终失败：{last}")


def main():
    items, offset, total = [], 0, None
    while True:
        page = fetch(f"{API}?subject_type=2&limit=100&offset={offset}")
        data = page.get("data", [])
        if total is None:
            total = page.get("total", offset + len(data))
            print(f"接口返回 total={total}")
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

    if not items:
        print("没有拉到任何收藏，保留原快照不覆盖，退出码 1", file=sys.stderr)
        sys.exit(1)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    updated = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M")
    OUT.write_text(
        json.dumps({"updated": updated, "total": total, "items": items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"OK: {len(items)} collections -> {OUT}")


if __name__ == "__main__":
    main()
