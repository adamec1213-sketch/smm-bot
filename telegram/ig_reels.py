#!/usr/bin/env python3
"""Список Reels из Instagram (все страницы): id, дата, ссылка, подпись, ссылка на видео.
Запуск в среде с доступом к Graph API: python3 telegram/ig_reels.py > reels.json"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import instagram as ig

def all_reels():
    uid = ig.me()
    out, after = [], None
    while True:
        params = dict(fields="id,caption,media_type,media_product_type,permalink,timestamp,media_url,thumbnail_url", limit=50)
        if after: params["after"] = after
        r = ig.call("GET", f"{uid}/media", **params)
        for m in r.get("data", []):
            if m.get("media_type") == "VIDEO":
                out.append(m)
        after = r.get("paging", {}).get("cursors", {}).get("after") if r.get("paging", {}).get("next") else None
        if not after: break
    return out

if __name__ == "__main__":
    json.dump(all_reels(), sys.stdout, ensure_ascii=False, indent=1)
