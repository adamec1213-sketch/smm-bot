#!/usr/bin/env python3
"""Запускает Claude/Codex (где есть доступ к Instagram Graph API) раз в день:
1) новые Reels из Instagram (нет в queue/sent/skip) — в начало очереди telegram/reels/queue.json;
2) свежие ссылки на видео ("url") для ближайших N роликов очереди (ссылки Instagram живут несколько дней).
Потом: git add telegram/reels && git commit && git push."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT); sys.path.insert(0, os.path.join(ROOT, "telegram"))
os.chdir(ROOT)
import instagram as ig
from reels import load, save, text_for
N = int(os.environ.get("REFRESH_N", "8"))
queue, sent, skip = load("queue.json", []), load("sent.json", {}), load("skip.json", [])
known = {q["ig"] for q in queue} | set(sent) | set(skip)
data = ig.call("GET", f"{ig.me()}/media", fields="id,caption,media_type,timestamp", limit=25).get("data", [])
fresh = sorted([m for m in data if m.get("media_type") == "VIDEO" and m["id"] not in known], key=lambda m: m["timestamp"])
for m in reversed(fresh):
    queue.insert(0, {"ig": m["id"], "date": m["timestamp"][:10], "text": text_for(m.get("caption"))})
for q in queue[:N]:
    q["url"] = ig.call("GET", q["ig"], fields="media_url").get("media_url")
for q in queue[N:]:
    q.pop("url", None)
save("queue.json", queue)
print("новых Reels:", len(fresh), "| ссылок обновлено:", min(N, len(queue)), "| в очереди:", len(queue))
