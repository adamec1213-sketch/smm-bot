#!/usr/bin/env python3
"""Лёгкие версии фото для сайта: из docs/assets/img/<имя>.jpg делает <имя>.webp, -m.webp и -s.webp.

    python3 site/images.py            # нужен Pillow; уже готовые пропускает

Исходные .jpg остаются: их берут калькулятор и карточки ссылок в мессенджерах.
"""
import os
from PIL import Image

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'assets', 'img')
SKIP = ('logo',)


def main():
    for f in sorted(os.listdir(IMG)):
        name, ext = os.path.splitext(f)
        if ext != '.jpg' or name.endswith('-s') or name.startswith(SKIP):
            continue
        im = None
        for suffix, width, q in (('', 1600, 74), ('-m', 1200, 74), ('-s', 800, 74)):
            out = os.path.join(IMG, name + suffix + '.webp')
            if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(os.path.join(IMG, f)):
                continue
            im = im or Image.open(os.path.join(IMG, f)).convert('RGB')
            v = im if im.width <= width else im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
            v.save(out, 'WEBP', quality=q, method=6)


if __name__ == '__main__':
    main()
