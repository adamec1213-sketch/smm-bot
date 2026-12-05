"""Общие правила публикации в канал (решения владельца 05.12):
- тихие часы 23:00–9:00 МСК — ничего не публикуем;
- между любыми публикациями — минимум 60 минут (время последней — telegram/last_post.json, коммитится после каждой отправки)."""
import datetime, json, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "last_post.json")
GAP_MIN = 60

def now_msk():
    return datetime.datetime.utcnow() + datetime.timedelta(hours=3)

def quiet():
    h = now_msk().hour
    return h >= 23 or h < 9

def minutes_since_last():
    try: last = datetime.datetime.fromisoformat(json.load(open(F))["msk"])
    except Exception: return 10 ** 6
    return (now_msk() - last).total_seconds() / 60

def can_post():
    if quiet(): print("Тихие часы (23:00–9:00 МСК) — не публикую"); return False
    m = minutes_since_last()
    if m < GAP_MIN: print(f"С прошлой публикации прошло {m:.0f} мин (< {GAP_MIN}) — жду"); return False
    return True

def mark(what=""):
    json.dump({"msk": now_msk().isoformat(timespec="seconds"), "what": what}, open(F, "w", encoding="utf-8"), ensure_ascii=False)
