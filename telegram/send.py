#!/usr/bin/env python3
"""Отправка постов из telegram/outbox/*.json в Telegram-канал (запускается в GitHub Actions).

Формат файла:
  {"text": "текст поста", "photos": ["https://.../01.jpg", ...]}   # photos необязательно, до 10
Токен бота — секрет TELEGRAM_BOT_TOKEN, канал — переменная TELEGRAM_CHAT_ID (например @rsk_grupp).
После успешной отправки файл переносится в telegram/sent/.
Отложенные посты — telegram/scheduled/ГГГГ-ММ-ДД-<имя>.json, уходят по одному в день в 10:00 МСК (cron в workflow).
"""
import glob, json, os, shutil, sys, urllib.request, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render

TOKEN = os.environ["TELEGRAM_BOT_TOKEN"]
CHAT = os.environ["TELEGRAM_CHAT_ID"]
API = f"https://api.telegram.org/bot{TOKEN}/"


def call(method, payload):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(API + method, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            res = json.load(r)
    except urllib.error.HTTPError as e:
        res = json.loads(e.read().decode() or "{}")
    if not res.get("ok"):
        sys.exit(f"Telegram ошибка в {method}: {res.get('description')}")
    return res["result"]


def link(msg):
    m = msg[0] if isinstance(msg, list) else msg
    u = m["chat"].get("username")
    return f"https://t.me/{u}/{m['message_id']}" if u else f"message_id={m['message_id']}"


def send(post):
    text, photos = render(post.get("text", "")), post.get("photos", [])
    H = {"parse_mode": "HTML"}
    plain = len(__import__("re").sub(r"<[^>]+>", "", text))
    if not photos:
        return call("sendMessage", {"chat_id": CHAT, "text": text, **H})
    if plain > 1024:  # подпись к фото ограничена 1024 символами
        call("sendMediaGroup", {"chat_id": CHAT, "media": [{"type": "photo", "media": p} for p in photos[:10]]})
        return call("sendMessage", {"chat_id": CHAT, "text": text, **H})
    if len(photos) == 1:
        return call("sendPhoto", {"chat_id": CHAT, "photo": photos[0], "caption": text, **H})
    media = [{"type": "photo", "media": p} for p in photos[:10]]
    media[0]["caption"] = text; media[0]["parse_mode"] = "HTML"
    return call("sendMediaGroup", {"chat_id": CHAT, "media": media})


def check():
    """Проверка без публикации: токен, канал и права бота."""
    me = call("getMe", {})
    print("Бот:", "@" + me["username"])
    chat = call("getChat", {"chat_id": CHAT})
    print("Канал:", chat.get("title"), "@" + str(chat.get("username")))
    m = call("getChatMember", {"chat_id": CHAT, "user_id": me["id"]})
    print("Статус бота в канале:", m.get("status"), "| может публиковать:", m.get("can_post_messages"))
    if m.get("status") != "administrator" or not m.get("can_post_messages"):
        sys.exit("Бот не администратор канала или не может публиковать")
    print("✅ Всё готово к публикации")


if __name__ == "__main__":
    if not TOKEN:
        sys.exit("Секрет TELEGRAM_BOT_TOKEN не задан в GitHub")
    if os.environ.get("CHECK_ONLY") == "true":
        check(); sys.exit(0)
    from gate import can_post, mark, now_msk
    files = sorted(glob.glob("telegram/outbox/*.json"))
    # Публикуем НЕ БОЛЬШЕ ОДНОГО поста за запуск и только если с прошлой публикации прошёл час (gate.py).
    # Порядок: сначала ручные из outbox, потом отложенные telegram/scheduled/ГГГГ-ММ-ДД-<имя>.json, у которых дата наступила
    # (по Москве, не раньше 10:00). Workflow запускается каждый час 10:05–22:05 МСК.
    today = now_msk().date().isoformat()
    due = [f for f in sorted(glob.glob("telegram/scheduled/*.json")) if os.path.basename(f)[:10] <= today and now_msk().hour >= 10]
    fresh = files + [f for f in due if "-ex-" in os.path.basename(f)]     # новое: ручные посты и карусель дня из Instagram
    old = [f for f in due if "-ex-" not in os.path.basename(f)]          # старые карусели — только на свободные места (gate.py)
    nxt, kind = (fresh[:1], "new") if fresh else (old[:1], "old")
    if nxt and can_post(kind, "carousel"):
        f = nxt[0]
        msg = send(json.load(open(f, encoding="utf-8")))
        print("✅", f, "→", link(msg)); mark(os.path.basename(f), "carousel")
        shutil.move(f, "telegram/sent/" + os.path.basename(f))
    elif not nxt:
        print("Публиковать нечего")
    files = []
    if os.environ.get("TEST_MESSAGE"):
        print("✅", link(call("sendMessage", {"chat_id": CHAT, "text": os.environ["TEST_MESSAGE"]})))
    for f in files:
        msg = send(json.load(open(f, encoding="utf-8")))
        print("✅", f, "→", link(msg))
        shutil.move(f, "telegram/sent/" + os.path.basename(f))
