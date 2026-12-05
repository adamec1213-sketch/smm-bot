#!/usr/bin/env python3
"""Проверка «всё ли выложено» — для резервного агента (Codex) и основного (Claude).

Запуск из корня репозитория: python3 ops/healthcheck.py
Печатает состояние и список ДЕЙСТВИЙ, которые нужно сделать прямо сейчас (если основной агент не сделал).
Код выхода: 0 — всё в порядке, 1 — есть действия.
Нужен доступ к graph.facebook.com (секрет IG_TOKEN) — для проверки Instagram; без него проверяется только Telegram/GitHub-часть."""
import datetime, glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
MSK = datetime.datetime.utcnow() + datetime.timedelta(hours=3)
TODAY = MSK.date().isoformat()
actions, info = [], []

def age_hours(utc_iso):
    try: return (datetime.datetime.utcnow() - datetime.datetime.fromisoformat(utc_iso)).total_seconds() / 3600
    except Exception: return 1e9

# 1) Свежесть ссылок на видео и проверка новых Reels (делает reels_refresh.py каждые 4 часа)
try: lr = json.load(open("telegram/reels/last_refresh.json"))["utc"]
except Exception: lr = ""
h = age_hours(lr)
info.append(f"Последнее обновление очереди Reels: {lr or 'никогда'} UTC ({h:.1f} ч назад)")
if h > 6:
    actions.append("REELS_REFRESH: python3 telegram/reels_refresh.py && git add telegram/reels && git commit -m 'Telegram Reels: обновление' && git push")

# 2) Новые Reels ждут отправки
now = json.load(open("telegram/reels/now.json")) if os.path.exists("telegram/reels/now.json") else []
if now: info.append(f"Новых Reels ждут отправки в Telegram: {len(now)} (уйдут в ближайший разрешённый час)")

# 3) Последняя публикация в Telegram
try: lp = json.load(open("telegram/last_post.json"))
except Exception: lp = {}
info.append(f"Последняя публикация в Telegram: {lp.get('msk', 'нет данных')} МСК ({lp.get('what', '')})")

# 4) Отложенные карусели Telegram, которые уже должны были выйти
overdue = [f for f in sorted(glob.glob("telegram/scheduled/*.json")) if os.path.basename(f)[:10] < TODAY]
if overdue: info.append(f"Просроченные карусели Telegram: {len(overdue)} — {', '.join(os.path.basename(f) for f in overdue[:5])}")
if (overdue or now) and 10 <= MSK.hour < 22:
    actions.append("TG_KICK: gh api -X POST repos/adamec1213-sketch/smm-bot/actions/workflows/telegram.yml/dispatches -f ref=main -f 'inputs[run_scheduled]=true'; "
                   "gh api -X POST repos/adamec1213-sketch/smm-bot/actions/workflows/telegram-reels.yml/dispatches -f ref=main")

# 5) Instagram: карусель на сегодня из плана, согласованная владельцем, должна выйти в 10:00
plan = open("drafts/plan-karuseli-noyabr-dekabr.md", encoding="utf-8").read()
dd = MSK.strftime("%d.%m")
for line in plan.splitlines():
    if f" {dd} 10:00 " in line and "согласовано" in line and "опубликовано" not in line:
        title = re.findall(r"«([^»]+)»", line)
        info.append(f"Instagram: на сегодня запланирована карусель {title[-1] if title else line}")
        if MSK.hour * 60 + MSK.minute >= 10 * 60 + 30 and MSK.hour < 23:
            media = sorted(glob.glob(f"media/{TODAY}-*"))
            actions.append(f"IG_CAROUSEL: карусель дня не отмечена как опубликованная. Проверь `python3 instagram.py profile` (нет ли уже такого поста), "
                           f"если нет — опубликуй из {media[0] if media else 'media/' + TODAY + '-*'} c подписью из drafts/carousel_ex_<имя>/caption.txt "
                           "(команда — в AGENTS.md, раздел «Резервный агент»), отметь в плане и запушь.")

print("Сейчас (МСК):", MSK.strftime("%d.%m %H:%M"))
for i in info: print("•", i)
if actions:
    print("\nНУЖНО СДЕЛАТЬ:")
    for a in actions: print("→", a)
    sys.exit(1)
print("\nВсё в порядке, действий не нужно.")
