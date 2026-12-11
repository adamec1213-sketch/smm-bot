#!/usr/bin/env python3
"""Запускает Claude/Codex (где есть доступ к Instagram Graph API) каждые 4 часа:
1) новые Reels из Instagram (нет в queue/sent/skip) — в telegram/reels/now.json: пуш этого файла сразу отправляет их в канал;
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
now = load("now.json", [])
known |= {q["ig"] for q in now}
fresh = [m for m in fresh if m["id"] not in known]
for m in fresh:   # новые — сразу в Telegram, без очереди
    now.append({"ig": m["id"], "date": m["timestamp"][:10], "text": text_for(m.get("caption")),
                "url": ig.call("GET", m["id"], fields="media_url").get("media_url")})
save("now.json", now)
def media_url(mid):
    """Ссылка на видео; None — ролик удалён из Instagram или недоступен."""
    try: return ig.call("GET", mid, fields="media_url").get("media_url")
    except SystemExit as e:
        if "does not exist" in str(e) or "код 100" in str(e): return None
        raise
gone = []
for q in list(now):   # ссылки Instagram живут ~сутки: обновляем и у новых роликов, ждущих места в дне
    u = media_url(q["ig"])
    if u is None: now.remove(q); gone.append(q["ig"]); skip.append(q["ig"])
    else: q["url"] = u
save("now.json", now)
i = 0
while i < len(queue) and i < N:     # удалённые из Instagram ролики — в skip, на их место следующие
    u = media_url(queue[i]["ig"])
    if u is None:
        gone.append(queue.pop(i)["ig"]); skip.append(gone[-1]); continue
    queue[i]["url"] = u; i += 1
if gone: save("skip.json", skip); print("удалены из Instagram, пропускаю:", ", ".join(gone))
for q in queue[N:]:
    q.pop("url", None)
save("queue.json", queue)
import datetime
json.dump({"utc": datetime.datetime.utcnow().isoformat(timespec="seconds")}, open("telegram/reels/last_refresh.json", "w"))
print("новых Reels:", len(fresh), "| ссылок обновлено:", min(N, len(queue)), "| в очереди:", len(queue))
