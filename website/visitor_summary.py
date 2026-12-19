#!/usr/bin/env python3
"""Summarize 月下灯舟 visits from access.log."""
import json
from collections import Counter
from pathlib import Path

LOG = Path("/workspace/yuexia-site/access.log")
rows = []
if LOG.exists():
    for line in LOG.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            continue

pages = [r for r in rows if r.get("status") == 200 and str(r.get("path", "")).split("?")[0] in ("/", "/index.html", "/game.html")]
vids = {r.get("vid") for r in pages if r.get("vid")}
new_vids = {r.get("vid") for r in pages if r.get("vid") and r.get("new")}
paths = Counter(str(r.get("path", "")).split("?")[0] for r in pages)
print(f"records {len(rows)}")
print(f"page_hits {len(pages)}")
print(f"unique_browsers {len(vids)}")
print(f"first_seen_browsers {len(new_vids)}")
if pages:
    print(f"first {pages[0].get('time')}")
    print(f"last {pages[-1].get('time')}")
print("paths " + ", ".join(f"{k}:{v}" for k, v in paths.most_common()))
