"""Раздел «Статьи» (SEO-статьи) для сайта РСК Групп.

Одна статья = один файл site/stati/<адрес>.md. Как добавить статью — site/stati/README.md.
Сборка — как обычно: python3 site/build.py (статьи попадают в docs/stati/ и sitemap.xml).
"""
import datetime, html, os, re

from pages import BASE, C, img

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, 'stati')
MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа',
          'сентября', 'октября', 'ноября', 'декабря']


# ---------------------------------------------------------------- мини-Markdown
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', t)

    def link(m):
        text, href = m.group(1), m.group(2)
        ext = href.startswith('http')
        href = href if ext or href.startswith(('#', '/', 'tel:', 'mailto:')) else '{up}' + href
        return f'<a href="{href}"' + (' target="_blank" rel="noopener"' if ext else '') + f'>{text}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)


def md(text):
    """Заголовки ## и ###, абзацы, списки (- и 1.), таблицы |…|, цитаты >, **жирный**, *курсив*, [ссылки](адрес)."""
    out, para, lst, table = [], [], None, []

    def flush():
        nonlocal lst
        if para:
            out.append('<p>' + inline(' '.join(para)) + '</p>'); para.clear()
        if lst:
            out.append(f'<{lst[0]}>' + ''.join(f'<li>{inline(i)}</li>' for i in lst[1]) + f'</{lst[0]}>'); lst = None
        if table:
            rows = [[c.strip() for c in r.strip().strip('|').split('|')] for r in table
                    if not re.fullmatch(r'\|?[\s:|-]+\|?', r.strip())]
            head = ''.join(f'<th>{inline(c)}</th>' for c in rows[0])
            body = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:])
            out.append(f'<div class="scroll"><table class="table"><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>')
            table.clear()

    for line in text.splitlines():
        s = line.strip()
        m_ul, m_ol = re.match(r'[-*]\s+(.*)', s), re.match(r'\d+[.)]\s+(.*)', s)
        if not s:
            flush()
        elif s.startswith('|'):
            if not table: flush()
            table.append(s)
        elif s.startswith('### '):
            flush(); out.append(f'<h3>{inline(s[4:])}</h3>')
        elif s.startswith('## '):
            flush(); out.append(f'<h2>{inline(s[3:])}</h2>')
        elif s.startswith('> '):
            flush(); out.append(f'<blockquote>{inline(s[2:])}</blockquote>')
        elif m_ul or m_ol:
            kind = 'ul' if m_ul else 'ol'
            if para or table or (lst and lst[0] != kind): flush()
            if not lst: lst = (kind, [])
            lst[1].append((m_ul or m_ol).group(1))
        elif lst and line.startswith(('  ', '\t')):
            lst[1][-1] += ' ' + s
        else:
            if lst or table: flush()
            para.append(s)
    flush()
    return '\n'.join(out)


# ---------------------------------------------------------------- чтение файлов
def load():
    arts = []
    if not os.path.isdir(DIR):
        return arts
    for name in sorted(os.listdir(DIR)):
        if not name.endswith('.md') or name.startswith(('_', '.')) or name == 'README.md':
            continue
        raw = open(os.path.join(DIR, name), encoding='utf-8').read()
        m = re.match(r'---\s*\n(.*?)\n---\s*\n(.*)', raw, re.S)
        if not m:
            raise SystemExit(f'site/stati/{name}: нет шапки между строками ---')
        meta = {}
        for ln in m.group(1).splitlines():
            if ':' in ln:
                k, v = ln.split(':', 1)
                meta[k.strip()] = v.strip()
        for k in ('title', 'desc', 'date'):
            if not meta.get(k):
                raise SystemExit(f'site/stati/{name}: в шапке не заполнено «{k}»')
        if meta.get('draft', '').lower() in ('да', 'yes', 'true', '1'):
            continue
        meta['slug'] = name[:-3]
        meta['date_obj'] = datetime.date.fromisoformat(meta['date'])
        meta['body_md'] = m.group(2)
        arts.append(meta)
    arts.sort(key=lambda a: a['date_obj'], reverse=True)
    return arts


def ru_date(d):
    return f'{d.day} {MONTHS[d.month - 1]} {d.year}'


def read_min(text):
    return max(1, round(len(re.findall(r'\w+', text)) / 180))


# ---------------------------------------------------------------- страницы
def index_body(arts):
    def body(up, I):
        cards = ''.join(f'''
    <a class="post-card" href="{up}stati/{a['slug']}/">
      {img(up, a.get('cover', 'hero'), '', 'cover', sizes='(max-width:640px) 100vw, 33vw')}
      <div class="tx"><span class="meta">{ru_date(a['date_obj'])} · {read_min(a['body_md'])} мин</span>
      <h3>{html.escape(a.get('h1') or a['title'])}</h3><p>{html.escape(a['desc'])}</p></div>
    </a>''' for a in arts)
        empty = '<p class="sub">Статьи скоро появятся.</p>'
        return f'''
<section class="page-hero">
  <div class="in">
    <div class="crumbs"><a href="{up}">Главная</a> / Статьи</div>
    <h1>Статьи о строительстве <em>ангаров и складов</em></h1>
    <p class="lead">Разбираем вопросы, которые задают заказчики: разрешения, фундаменты, сэндвич-панели, сроки и смета. Пишут инженеры РСК Групп по опыту своих объектов.</p>
  </div>
</section>
<section class="s"><div class="in">
  <div class="post-grid">{cards or empty}</div>
</div></section>'''
    return body


def article_body(a, arts):
    def body(up, I):
        text = md(a['body_md']).replace('{up}', up)
        more = [x for x in arts if x['slug'] != a['slug']][:3]
        more_html = ''.join(f'<li><a href="{up}stati/{x["slug"]}/">{html.escape(x.get("h1") or x["title"])}</a></li>' for x in more)
        kp_q = a.get('kp', '')
        return f'''
<section class="s article"><div class="in">
  <div class="crumbs"><a href="{up}">Главная</a> / <a href="{up}stati/">Статьи</a> / {html.escape(a.get('h1') or a['title'])}</div>
  <article class="prose">
    <h1>{html.escape(a.get('h1') or a['title'])}</h1>
    <p class="meta">{ru_date(a['date_obj'])} · {read_min(a['body_md'])} мин чтения</p>
    {img(up, a['cover'], html.escape(a.get('h1') or a['title']), 'cover', eager=True, sizes='(max-width:860px) 100vw, 800px') if a.get('cover') else ''}
    {text}
  </article>
  <div class="post-cta">
    <div><b>Посчитайте стоимость своего объекта</b><span>Калькулятор соберёт КП с разбивкой по позициям за 2 минуты.</span></div>
    <div class="acts"><a class="cta" href="{up}kp/{kp_q}">{I['calc']}Рассчитать стоимость</a><a class="cta line" href="tel:{C['phone_raw']}">{I['phone']}{C['phone']}</a></div>
  </div>
  {f'<div class="post-more"><h2>Ещё статьи</h2><ul>{more_html}</ul></div>' if more_html else ''}
</div></section>'''
    return body


def article_ld(a):
    url = BASE + f"stati/{a['slug']}/"
    name = a.get('h1') or a['title']
    return [
        {"@context": "https://schema.org", "@type": "BlogPosting", "headline": name, "description": a['desc'],
         "datePublished": a['date'], "dateModified": a.get('updated', a['date']),
         "image": BASE + f"assets/img/{a.get('cover', 'hero')}.jpg", "mainEntityOfPage": url,
         "author": {"@type": "Organization", "@id": BASE + "#org", "name": "РСК Групп", "url": BASE},
         "publisher": {"@type": "Organization", "@id": BASE + "#org", "name": "РСК Групп",
                       "logo": {"@type": "ImageObject", "url": BASE + "assets/img/logo-rsk-circle.jpg"}}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Главная", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Статьи", "item": BASE + "stati/"},
            {"@type": "ListItem", "position": 3, "name": name, "item": url}]},
    ]


def pages():
    arts = load()
    out = [dict(path='stati/', body=index_body(arts), og='proekt',
                title='Статьи о строительстве ангаров, складов и цехов — РСК Групп',
                desc='Разрешения, фундаменты, сэндвич-панели, сроки и смета: статьи инженеров РСК Групп о строительстве ангаров и складов.',
                ld={"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Главная", "item": BASE},
                    {"@type": "ListItem", "position": 2, "name": "Статьи", "item": BASE + "stati/"}]})]
    for a in arts:
        out.append(dict(path=f"stati/{a['slug']}/", body=article_body(a, arts), og=a.get('cover', 'hero'),
                        kp_q=a.get('kp', ''), og_type='article', title=a['title'], desc=a['desc'], ld=article_ld(a)))
    return out
