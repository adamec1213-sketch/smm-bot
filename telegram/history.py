#!/usr/bin/env python3
"""Выгрузка уже опубликованных постов канала из веб-версии t.me/s/<канал> → telegram/history.json.
Нужна, чтобы не дублировать ролики. Запускается в GitHub Actions (из облачной сессии t.me недоступен)."""
import html, json, os, re, urllib.request

CHAT = os.environ.get("TELEGRAM_CHAT_ID", "@rsk_grupp").lstrip("@")

def page(before=None):
    url = f"https://t.me/s/{CHAT}" + (f"?before={before}" if before else "")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")

def parse(h):
    posts = []
    for block in re.split(r'(?=<div class="tgme_widget_message_wrap)', h)[1:]:
        m = re.search(r'data-post="[^/]+/(\d+)"', block)
        if not m: continue
        t = re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>', block, re.S)
        text = html.unescape(re.sub(r"<br\s*/?>", "\n", re.sub(r"<(?!br)[^>]+>", "", t.group(1)))) if t else ""
        d = re.search(r'<time datetime="([^"]+)"', block)
        posts.append({"id": int(m.group(1)), "date": d.group(1) if d else "", "video": "video" in block, "text": text.strip()})
    return posts

if __name__ == "__main__":
    allp, before = {}, None
    for _ in range(200):
        ps = parse(page(before))
        new = [p for p in ps if p["id"] not in allp]
        if not new: break
        for p in new: allp[p["id"]] = p
        before = min(p["id"] for p in ps)
        if before <= 1: break
    out = sorted(allp.values(), key=lambda p: p["id"])
    json.dump(out, open("telegram/history.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("постов в канале:", len(out), "с видео:", sum(p["video"] for p in out))
