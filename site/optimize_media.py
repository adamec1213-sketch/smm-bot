"""Лёгкие версии картинок и шрифтов для сайта (чтобы быстрее грузился на телефоне).

Запуск: python3 site/optimize_media.py  (после того как добавили новое фото в docs/assets/img/)
  - для каждого docs/assets/img/*.jpg делает рядом .webp (на ~30 % легче, браузер берёт его сам);
  - логотип и значок сайта (png) — тоже в .webp;
  - шрифты brand/fonts/Montserrat-*.ttf → docs/assets/fonts/*.woff2 (только латиница, кириллица и знаки).
Нужно: pip install pillow fonttools brotli. Готовые .webp уже лежат в репозитории, без новых фото запускать не нужно.
"""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
IMG = os.path.join(REPO, 'docs', 'assets', 'img')
FONTS_SRC = os.path.join(REPO, 'brand', 'fonts')
FONTS_OUT = os.path.join(REPO, 'docs', 'assets', 'fonts')
PNG_TO_WEBP = ['logo-rsk.png']
FONT_WEIGHTS = ['500', '700', '800']
# латиница, кириллица, типографские знаки, №, ₽, стрелки, ×, −
UNICODES = ('U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+0400-045F,U+0490-0491,'
            'U+2000-206F,U+20BD,U+2116,U+2122,U+2190-21FF,U+2212,U+2215')


def newer(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst)


def images(force=False):
    from PIL import Image
    n = 0
    for f in sorted(glob.glob(os.path.join(IMG, '*.jpg'))):
        out = f[:-4] + '.webp'
        if force or newer(f, out):
            Image.open(f).save(out, 'WEBP', quality=72, method=6)
            n += 1
    for name in PNG_TO_WEBP:
        f = os.path.join(IMG, name)
        out = f[:-4] + '.webp'
        if force or newer(f, out):
            Image.open(f).save(out, 'WEBP', quality=90, alpha_quality=90, method=6)
            n += 1
    print('webp сделано:', n)


def fonts(force=False):
    try:
        from fontTools import subset
    except ImportError:
        print('шрифты пропущены: нет fonttools (pip install fonttools brotli)')
        return
    os.makedirs(FONTS_OUT, exist_ok=True)
    for w in FONT_WEIGHTS:
        src = os.path.join(FONTS_SRC, f'Montserrat-{w}.ttf')
        out = os.path.join(FONTS_OUT, f'Montserrat-{w}.woff2')
        if force or newer(src, out):
            subset.main([src, f'--unicodes={UNICODES}', '--layout-features=*', '--flavor=woff2',
                         f'--output-file={out}'])
            print('шрифт:', os.path.basename(out), os.path.getsize(out) // 1024, 'КБ')


if __name__ == '__main__':
    force = '--force' in sys.argv
    images(force)
    fonts(force)
