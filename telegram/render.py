"""Текст поста для Telegram в HTML: тело (экранированное) + фирменное окончание со скрытыми ссылками (telegram/footer.html).
Старое окончание в сохранённом тексте («Связаться с нами …» или строка «📞 …») отбрасывается — всегда ставится актуальное."""
import html, os, re
FOOTER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "footer.html")

def body_of(text):
    t = (text or "").split("Связаться с нами")[0]
    t = re.sub(r"\n*📞[^\n]*\s*$", "", t.strip())
    return t.strip()

def render(text):
    foot = open(FOOTER, encoding="utf-8").read().strip()
    b = body_of(text)
    return (html.escape(b, quote=False) + "\n\n" + foot) if b else foot
