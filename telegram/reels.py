#!/usr/bin/env python3
"""Reels из Instagram → Telegram-канал (запускается в GitHub Actions по расписанию, 2 раза в день).

Файлы:
  telegram/reels/queue.json — очередь [{"ig": id, "date": "ГГГГ-ММ-ДД", "text": подпись}], первый уходит следующим
  telegram/reels/sent.json  — отправленные (id Instagram → ссылка в Telegram)
  telegram/reels/now.json   — новые Reels: отправляются сразу при пуше файла (без очереди)
  telegram/reels/skip.json  — id роликов, которые уже были в канале раньше (не дублировать)
  telegram/footer.txt       — фирменное окончание поста в канале
Каждый запуск:
  1) смотрит последние публикации Instagram; новые Reels (нет в queue/sent/skip) ставит В НАЧАЛО очереди;
  2) отправляет ОДИН ролик из начала очереди: свежая ссылка на видео из Graph API → загрузка в Telegram.
Секреты GitHub: TELEGRAM_BOT_TOKEN; IG_TOKEN — необязательно. Без IG_TOKEN новые Reels и свежие ссылки на видео
каждый день добавляет Claude/Codex: `python3 telegram/reels_refresh.py` (нужен доступ к Graph API)."""
import json, os, re, sys, urllib.request, urllib.parse, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render

IG_TOKEN = os.environ.get("IG_TOKEN", "")
IG_USER = os.environ.get("IG_USER_ID", "17841404137234059")
TG = os.environ.get("TELEGRAM_BOT_TOKEN", "")
CHAT = os.environ.get("TELEGRAM_CHAT_ID", "@rsk_grupp")
D = "telegram/reels/"
# Задержаны только для Telegram по решению владельца от 19.12.2026.
# Удалять ID из этого списка только после явного разрешения на выпуск.
HELD_REELS = frozenset({
    "18495494242119930",  # Как режем панель
    "18200752561396400",  # Песок со снегом
    "17896607778653089",  # Почему у дешёвой панели отрывается лист?
    "18096096290234200",  # Ковёр из минваты
    "18154439458559544",  # Ошибки сэндвич-панелей. Часть 5
})
load = lambda f, d: json.load(open(D + f, encoding="utf-8")) if os.path.exists(D + f) else d
def save(f, v): json.dump(v, open(D + f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def ig(path, **p):
    p["access_token"] = IG_TOKEN
    with urllib.request.urlopen(f"https://graph.facebook.com/v21.0/{path}?" + urllib.parse.urlencode(p), timeout=60) as r:
        return json.load(r)

def clean(caption):
    """Подпись из Instagram без старого блока контактов и хэштегов в конце."""
    t = (caption or "").split("Связаться с нами")[0]
    t = re.sub(r"(\s*#\S+)+\s*$", "", t.strip())
    return t.strip()

def text_for(caption):
    footer = open("telegram/footer.txt", encoding="utf-8").read().strip()
    body = clean(caption)
    return (body + "\n\n" + footer) if body else footer

def tg_call(method, fields, files=None):
    url = f"https://api.telegram.org/bot{TG}/{method}"
    if files:
        b = uuid.uuid4().hex; body = b""
        for k, v in fields.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        for k, (name, data) in files.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{name}"\r\nContent-Type: video/mp4\r\n\r\n'.encode() + data + b"\r\n"
        body += f"--{b}--\r\n".encode()
        req = urllib.request.Request(url, data=body, headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    else:
        req = urllib.request.Request(url, data=json.dumps(fields).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r: res = json.load(r)
    except urllib.error.HTTPError as e:
        res = json.loads(e.read().decode() or "{}")
    if not res.get("ok"): raise RuntimeError(f"{method}: {res.get('description')}")
    return res["result"]

def add_new(queue, sent, skip):
    known = {q["ig"] for q in queue} | set(sent) | set(skip)
    data = ig(f"{IG_USER}/media", fields="id,caption,media_type,timestamp", limit=25).get("data", [])
    fresh = [m for m in data if m.get("media_type") == "VIDEO" and m["id"] not in known]
    fresh.sort(key=lambda m: m["timestamp"])          # старые из новых — раньше
    for m in reversed(fresh):
        queue.insert(0, {"ig": m["id"], "date": m["timestamp"][:10], "text": text_for(m.get("caption"))})
    if fresh: print("Новые Reels из Instagram поставлены в начало очереди:", len(fresh))

def next_publishable(queue):
    return next((i for i, q in enumerate(queue) if q["ig"] not in HELD_REELS), None)

def send_one(queue, sent, skip):
    while (idx := next_publishable(queue)) is not None:
        q = queue[idx]
        try:
            # Ссылку на видео заранее кладёт в очередь Claude (поле "url", обновляется каждый день);
            # если есть секрет IG_TOKEN — берём свежую ссылку прямо из Graph API.
            url = q.get("url") or (ig(q["ig"], fields="media_url")["media_url"] if IG_TOKEN else None)
            if not url: raise RuntimeError("нет ссылки на видео (url) и нет IG_TOKEN")
            video = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120).read()
            if len(video) > 49 * 1024 * 1024: raise RuntimeError("видео больше 50 МБ")
            text = render(q["text"]); cap = text if len(re.sub(r"<[^>]+>", "", text)) <= 1024 else ""
            msg = tg_call("sendVideo", {"chat_id": CHAT, "caption": cap, "parse_mode": "HTML", "supports_streaming": "true"}, {"video": ("reel.mp4", video)})
            if not cap: tg_call("sendMessage", {"chat_id": CHAT, "text": text, "parse_mode": "HTML"})
            u = msg["chat"].get("username"); link = f"https://t.me/{u}/{msg['message_id']}" if u else str(msg["message_id"])
            sent[q["ig"]] = link; queue.pop(idx); print("✅", q["ig"], "→", link); return
        except Exception as e:
            if "HTTP Error 403" in str(e) or "нет ссылки" in str(e):
                print("⏳ ссылка на видео устарела, ждём обновления:", q["ig"]); return
            print("⚠️ пропускаю", q["ig"], "—", e); skip.append(q["ig"]); queue.pop(idx)

if __name__ == "__main__":
    if not TG: sys.exit("Нужен секрет GitHub TELEGRAM_BOT_TOKEN")
    queue, sent, skip = load("queue.json", []), load("sent.json", {}), load("skip.json", [])
    if IG_TOKEN:
        try: add_new(queue, sent, skip)
        except Exception as e: print("⚠️ не удалось проверить новые Reels:", e)
    from gate import can_post, mark, now_msk, today_log
    now = load("now.json", [])
    # Новые Reels (now.json) — в приоритете; старые из очереди — только на свободные места (не больше 2 постов в день, gate.py).
    import glob as _g
    # Место для карусели дня (решение владельца 07.12: в день и карусель, и видео): если ролик сегодня уже был,
    # а карусель дня (*-ex-*) ещё ждёт в telegram/scheduled — второй ролик не ставим, он уйдёт завтра.
    _today = now_msk().date().isoformat()
    _ex_wait = [f for f in _g.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scheduled", "*-ex-*.json")) if os.path.basename(f)[:10] <= _today]
    _hold = bool(_ex_wait) and "reel" in today_log().get("types", [])
    if _hold: print("Ролик сегодня уже был, карусель дня ещё не вышла — место держим для неё")
    now_idx = next_publishable(now)
    if now_idx is not None and not _hold and can_post("new", "reel"):
        q = now[now_idx]; before = len(sent); send_one([q], sent, skip)
        if len(sent) > before or q["ig"] in skip: now.pop(now_idx)
        if len(sent) > before: mark("reel " + q["ig"], "reel")
    elif now_idx is None and next_publishable(queue) is not None and os.environ.get("ONLY_CHECK") != "true" and can_post("old", "reel"):
        before = len(sent); send_one(queue, sent, skip)
        if len(sent) > before: mark("old reel", "reel")
    save("now.json", now)
    save("queue.json", queue); save("sent.json", sent); save("skip.json", skip)
    print("в очереди осталось:", len(queue))
