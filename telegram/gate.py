"""Общие правила публикации в канал (решения владельца):
- тихие часы 23:00–9:00 МСК — ничего не публикуем (05.12);
- между любыми публикациями — минимум 60 минут (05.12; время последней — telegram/last_post.json);
- НЕ БОЛЬШЕ 2 ПОСТОВ В ДЕНЬ, в приоритете новое из Instagram (07.12; счётчик — telegram/daily.json).
  kind="new"  — новые Reels (now.json), карусель дня (*-ex-*), ручные посты из outbox: в любой разрешённый час, пока за день < 2.
  kind="old"  — старые карусели и старые Reels из очереди: только заполняют свободные места —
                первый старый пост не раньше 14:00 (если за день ещё ничего не вышло), второй не раньше 19:00.
  В день — и карусель, и видео (07.12): старый пост берётся того вида (typ="carousel"/"reel"), которого сегодня ещё не было."""
import datetime, json, os
D = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(D, "last_post.json")
DAILY = os.path.join(D, "daily.json")
GAP_MIN = 60
MAX_PER_DAY = 2
OLD_SLOTS = {0: 14, 1: 19}   # сколько уже вышло за день → с какого часа можно старый пост

def now_msk():
    return datetime.datetime.utcnow() + datetime.timedelta(hours=3)

def quiet():
    h = now_msk().hour
    return h >= 23 or h < 9

def minutes_since_last():
    try: last = datetime.datetime.fromisoformat(json.load(open(F))["msk"])
    except Exception: return 10 ** 6
    return (now_msk() - last).total_seconds() / 60

def today_log():
    try: d = json.load(open(DAILY))
    except Exception: d = {}
    return d if d.get("date") == now_msk().date().isoformat() else {"date": now_msk().date().isoformat(), "n": 0, "types": []}

def posted_today():
    return today_log().get("n", 0)

def can_post(kind="new", typ=None):
    if quiet(): print("Тихие часы (23:00–9:00 МСК) — не публикую"); return False
    n = posted_today()
    if n >= MAX_PER_DAY: print(f"Сегодня уже {n} поста (максимум {MAX_PER_DAY}) — остальное завтра"); return False
    if kind == "old" and now_msk().hour < OLD_SLOTS.get(n, 24):
        print(f"Старый пост — не раньше {OLD_SLOTS.get(n)}:00 (место держим для нового из Instagram)"); return False
    if kind == "old" and typ and typ in today_log().get("types", []):
        print(f"Сегодня {typ} уже был — старый пост этого вида завтра (в день и карусель, и видео)"); return False
    m = minutes_since_last()
    if m < GAP_MIN: print(f"С прошлой публикации прошло {m:.0f} мин (< {GAP_MIN}) — жду"); return False
    return True

def mark(what="", typ=None):
    json.dump({"msk": now_msk().isoformat(timespec="seconds"), "what": what}, open(F, "w", encoding="utf-8"), ensure_ascii=False)
    d = today_log(); d["n"] = d.get("n", 0) + 1; d.setdefault("types", [])
    if typ: d["types"].append(typ)
    json.dump(d, open(DAILY, "w", encoding="utf-8"), ensure_ascii=False)
