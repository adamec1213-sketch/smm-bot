#!/usr/bin/env python3
"""Правка подписей уже опубликованных постов канала: telegram/edits.json = [{"id": message_id, "caption": текст}].
Запускается в GitHub Actions при пуше edits.json; после применения файл очищается."""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render
TG = os.environ["TELEGRAM_BOT_TOKEN"]; CHAT = os.environ.get("TELEGRAM_CHAT_ID", "@rsk_grupp")
edits = json.load(open("telegram/edits.json", encoding="utf-8"))
left = []
for e in edits:
    method, payload = "editMessageCaption", {"chat_id": CHAT, "message_id": e["id"], "caption": render(e["caption"]), "parse_mode": "HTML"}
    if e.get("text"): method, payload = "editMessageText", {"chat_id": CHAT, "message_id": e["id"], "text": render(e["caption"]), "parse_mode": "HTML"}
    req = urllib.request.Request(f"https://api.telegram.org/bot{TG}/{method}", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    res = {}
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r: res = json.load(r); break
        except urllib.error.HTTPError as err: res = json.loads(err.read().decode() or "{}"); break
        except Exception as err: res = {"description": str(err)}
    ok = res.get("ok") or "message is not modified" in str(res.get("description"))
    print("✅" if ok else "⚠️", e["id"], "" if ok else res.get("description"))
json.dump([], open("telegram/edits.json", "w"))
