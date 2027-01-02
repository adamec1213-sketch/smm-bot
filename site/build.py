#!/usr/bin/env python3
"""Сборка сайта РСК Групп в папку docs/ (её публикует GitHub Pages).

    python3 site/build.py

Тексты страниц — в site/pages.py, общий стиль — site/site.css,
калькулятор — site/kp/ (config.js: ссылка на таблицу и контакты).
"""
import base64
import hashlib
import json, os, re, shutil, html
from pages import SOCIAL, META_NOTE, PAGES, CONTACTS, BASE, ADDRESS_MSK, ADDRESS_SPB
import articles

PAGES = PAGES[:-1] + articles.pages() + PAGES[-1:]   # статьи перед 404

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, '..', 'docs')
with open(os.path.join(ROOT, 'site.css'), 'rb') as stylesheet:
    CSS_VERSION = hashlib.sha256(stylesheet.read()).hexdigest()[:12]

ICON = {
 'calc': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/></svg>',
 'phone': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.1 4.2 2 2 0 0 1 3.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L7 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
 'tg': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3 18.6 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L6 13.5l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.5 3c.9-.3 1.7.2 1.4 1.3z"/></svg>',
 'ig': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 'mail': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>',
 'smeta': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h4.5"/></svg>',
 'eng': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V10l7-6 7 6v11"/><path d="M9.5 21v-6h5v6"/></svg>',
 'clock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/></svg>',
 'shield': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
 'sklad': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 21V8.5L12 3l9.5 5.5V21"/><path d="M6.5 21v-8h11v8M6.5 16.5h11"/></svg>',
 'ceh': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 21V11l5 3V11l5 3V11l5 3V4h4v17z"/><path d="M6.5 17.5h2M11 17.5h2M15.5 17.5h2"/></svg>',
 'angar': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 21V12a9.5 9 0 0 1 19 0v9"/><path d="M7.5 21v-7h9v7"/></svg>',
 'shop': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5 5 3.5h14l1.5 6M3.5 9.5h17v1.5a3 3 0 0 1-5.7 1.3 3 3 0 0 1-5.6 0A3 3 0 0 1 3.5 11z"/><path d="M5 13.5V21h14v-7.5"/></svg>',
 'office': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="2.5" width="15" height="19" rx="1.5"/><path d="M8.5 7h2M13.5 7h2M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M10.5 21.5v-3h3v3"/></svg>',
 'car': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17.5H3.5V12l2-5h13l2 5v5.5H19"/><path d="M3.5 12h17"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/></svg>',
 'sport': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.8 2.6 4.2 5.8 4.2 9.5s-1.4 6.9-4.2 9.5M12 2.5C9.2 5.1 7.8 8.3 7.8 12s1.4 6.9 4.2 9.5"/></svg>',
 'bc': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21.5h18M5.5 21.5V8l6.5-5 6.5 5v13.5"/><path d="M9.5 10.5h5M9.5 14h5M9.5 17.5h5"/></svg>',
 'panel': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5h18v4H3zM3 9.5h18v4H3zM3 13.5h18v4H3z"/><path d="M7 5.5v12"/></svg>',
 'beam': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h18M3 19.5h18M12 4.5v15M8 4.5v2M16 4.5v2M8 17.5v2M16 17.5v2"/></svg>',
 'truss': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17.5h20L12 6.5z"/><path d="m7 17.5 2.5-5.5L12 17.5l2.5-5.5L17 17.5"/></svg>',
 'stairs': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20.5h5v-5h5v-5h5v-5h3"/></svg>',
 'roof': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9.5 12 4l9.5 5.5M5 8v12.5M19 8v12.5"/></svg>',
 'gear': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 'truck': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 5.5h12.5v10H1.5zM14 9.5h4.5l3 3.5v2.5H14"/><circle cx="6" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/></svg>',
 'fire': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.5c4 0 7-2.8 7-6.8 0-4.4-3.8-6.6-5-11.2-2.8 2-4 4.5-3.6 7.2-1.4-.6-2.2-1.8-2.4-3.2C6.3 9.4 5 11.8 5 14.7c0 4 3 6.8 7 6.8z"/></svg>',
}

NAV = [('angary/', 'Ангары под ключ'), ('sendvich-paneli/', 'Сэндвич-панели'),
       ('metallokonstrukcii/', 'Металлоконструкции'), ('stati/', 'Статьи'), ('#obekty', 'Объекты'), ('#kontakty', 'Контакты')]


def page(p):
    depth = p['path'].count('/')
    up = BASE if p.get('abs') else '../' * depth     # 404.html открывается по любому адресу — ссылки абсолютные
    C = CONTACTS
    def nav_href(h):
        return up + h if (up or not h.startswith('#')) else h
    nav = ''.join(f'<a href="{nav_href(h)}"{" aria-current=\"page\"" if h == p["path"] or (h == 'stati/' and p['path'].startswith('stati/')) else ""}>{t}</a>' for h, t in NAV)
    drop = ''.join(f'<a href="{nav_href(h)}">{t}</a>' for h, t in NAV)
    canon = BASE + p['path']
    ld = json.dumps(p.get('ld') or {}, ensure_ascii=False) if p.get('ld') else ''
    org = json.dumps({
        "@context": "https://schema.org", "@type": "GeneralContractor", "name": "РСК Групп",
        "url": BASE, "logo": BASE + "assets/img/logo-rsk-circle.jpg", "image": BASE + "assets/img/hero.jpg",
        "telephone": C['phone_raw'], "email": C['email'], "foundingDate": "2011",
        "areaServed": ["Москва", "Московская область", "Санкт-Петербург", "Ленинградская область"],
        "sameAs": [C['instagram'], C['telegram']] if p['path'] == 'kp/' else [u for _, _, u in SOCIAL if u]}, ensure_ascii=False)
    fab = '' if p.get('no_fab') else f'''<div class="fab"><a class="cta" href="{up}kp/{p.get('kp_q','')}">{ICON['calc']}Рассчитать стоимость</a><a class="cta tel" href="tel:{C['phone_raw']}" aria-label="Позвонить">{ICON['phone']}</a></div>'''
    body = p['body'](up, ICON)
    messenger_links = ''.join(
        f'<a href="{html.escape(C[key], quote=True)}" target="_blank" rel="noopener">{label}</a>'
        for key, label in (('telegram_contact', 'Telegram'), ('whatsapp', 'WhatsApp'), ('max', 'MAX'))
        if C.get(key)
    )
    # на страницах с блоком контактов вторая полоса «Связаться» не нужна
    strip = '' if 'id="kontakty"' in body else f'''<section class="in noprint" id="svyaz" aria-labelledby="contact-title">
  <div class="contact-strip">
    <h2 id="contact-title">Связаться</h2>
    <div class="contact-links">{messenger_links}</div>
  </div>
</section>
'''
    # подвал калькулятора не меняем: там прежние две ссылки
    if p['path'] == 'kp/':
        foot_soc = f'''<a href="{C['telegram']}" target="_blank" rel="noopener">Telegram</a><a href="{C['instagram']}" target="_blank" rel="noopener">Instagram @prorab.artem</a>'''
    else:
        foot_soc = ''.join(f'<a href="{u}" target="_blank" rel="noopener">{n}{"" if n == "Telegram" else "*"}: {who.replace("Канал", "канал")}</a>'
                           for n, who, u in SOCIAL if u) + f'<small class="soc-note">{META_NOTE}</small>'
    contact_script = CONTACT_SCROLL + '\n' if p['path'] == 'kp/' else ''
    return f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!--CSP-->
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="X-Content-Type-Options" content="nosniff">
<meta name="yandex-verification" content="5835f17ebf0c6c78" />
<meta name="google-site-verification" content="LFKk-XZfXt2E4vBklQZz-0AKe9KmIVnMTkuJuFFqIeg" />
<title>{html.escape(p['title'])}</title>
<meta name="description" content="{html.escape(p['desc'])}">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="{p.get('og_type', 'website')}">
<meta property="og:title" content="{html.escape(p['title'])}">
<meta property="og:description" content="{html.escape(p['desc'])}">
<meta property="og:image" content="{BASE}assets/img/{p.get('og','hero')}.jpg">
<meta property="og:url" content="{canon}">
<meta property="og:locale" content="ru_RU">
<meta name="theme-color" content="#F6F3EE">
<link rel="icon" href="{up}assets/img/favicon-rsk.png">
<link rel="preload" href="{up}assets/fonts/Montserrat-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}assets/site.css?v={CSS_VERSION}">
{p.get('head','')}<script type="application/ld+json">{org}</script>
{f'<script type="application/ld+json">{ld}</script>' if ld else ''}
</head>
<body class="{'' if p.get('no_fab') else 'has-fab'}">
{METRIKA}
<header class="site-head noprint"><div class="in">
  <a class="brand" href="{up or './'}" aria-label="РСК Групп — на главную"><img class="lockup" src="{up}assets/img/logo-rsk.png" alt="РСК Групп" width="118" height="48"></a>
  <nav class="nav" aria-label="Основное меню">{nav}</nav>
  <a class="head-tel" href="tel:{C['phone_raw']}">{C['phone']}</a>
  <a class="cta sm cta-head" href="{up}kp/">Рассчитать стоимость</a>
  <details class="menu"><summary aria-label="Меню"><i></i></summary><div class="drop">{drop}<a href="tel:{C['phone_raw']}">{C['phone']}</a><a class="cta" href="{up}kp/">{ICON['calc']}Рассчитать стоимость</a></div></details>
</div></header>
<main>
{body}
{strip}</main>
<footer class="site-foot noprint"><div class="in">
  <div class="cols">
    <div><a class="brand" href="{up or './'}" aria-label="РСК Групп — на главную"><img class="lockup" src="{up}assets/img/logo-rsk.png" alt="РСК Групп" width="128" height="52"></a>
      <p style="margin-top:16px">Склады, цеха, ангары и коммерческие здания в Москве, Санкт-Петербурге и областях. Строим с 2011 года.</p></div>
    <div><h4>Услуги</h4><a href="{up}angary/">Ангары под ключ</a><a href="{up}spb/">Ангары в Санкт-Петербурге</a><a href="{up}msk/">Ангары в Москве</a><a href="{up}sendvich-paneli/">Сэндвич-панели</a><a href="{up}metallokonstrukcii/">Металлоконструкции</a><a href="{up}kp/">Калькулятор стоимости</a></div>
    <div><h4>Компания</h4><a href="{up}#obekty">Объекты</a><a href="{up}#etapy">Этапы работ</a><a href="{up}#voprosy">Вопросы</a><a href="{up}stati/">Статьи</a><a href="{up}politika/">Политика конфиденциальности</a></div>
    <div><h4>Контакты</h4><a href="tel:{C['phone_raw']}">{C['phone']}</a><a href="mailto:{C['email']}">{C['email']}</a>{foot_soc}<a href="{up}msk/">Офис в Москве: пл. Спартаковская, 14, стр. 3, пом. 9/2</a><a href="{up}spb/">Офис в СПб: Кондратьевский пр., 2, корп. 4, оф. 631/1</a></div>
  </div>
  <div class="bottom"><span>© 2011–2026 РСК Групп · ИП Кравченко П.В., ИНН 272409430430, ОГРНИП 323270000035375</span><span>Информация на сайте не является публичной офертой</span></div>
</div></footer>
{fab}
{contact_script}{p.get('foot','')}{'' if p['path'] == 'kp/' else REVEAL}
  <script>
  (()=>{{
    if(location.hostname!=='rsk-grup.ru'&&location.hostname!=='www.rsk-grup.ru')return;
    let v='',ref='Без источника';
    try{{
      const k='rsk-browser-v2',now=Date.now();
      let x;
      try{{x=JSON.parse(localStorage.getItem(k))}}catch(e){{}}
      if(!x||!x.id||!(x.expires>now)){{
        const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
        x={{id,expires:now+30*86400000}};
        localStorage.setItem(k,JSON.stringify(x));
      }}
      v=x.id;
    }}catch(e){{}}
    window.rskVisitor=v;
    try{{
      const q=new URLSearchParams(location.search),tag=(q.get('utm_source')||q.get('src')||'').trim().toLowerCase();
      const host=document.referrer?new URL(document.referrer).hostname:'';
      const source=tag||host;
      if(/(^|[._-])(instagram|ig|vk|vkontakte|facebook|inst|insta|ok|tiktok)([._-]|$)/.test(source))ref='Соцсети';
      else if(/(^|[._-])(telegram|t[.]me|tg)([._-]|$)/.test(source))ref='Telegram';
      else if(/(^|[._-])(wa|whatsapp)([._-]|$)/.test(source))ref='WhatsApp';
      else if(tag)ref='Другие метки';
      else if(/(^|[.])(yandex|ya|google|bing|duckduckgo)[.]/.test(host))ref='Поиск';
      else if(host)ref=host===location.hostname?'Внутри сайта':'Другие сайты';
    }}catch(e){{}}
    try{{
      const k='rsk-origin-v1',now=Date.now()
      const prev=JSON.parse(sessionStorage.getItem(k)||'null')
      if(prev&&now-prev.t<1800000&&['Внутри сайта','Без источника'].includes(ref))ref=prev.ref
      sessionStorage.setItem(k,JSON.stringify({{ref,t:now}}))
    }}catch(e){{}}
    window.rskOrigin=ref
    const data={{type:'visit',kind:'browser-v2',visitor:v,ref,path:location.pathname}};
    function count(){{
      fetch('https://186-246-10-47.sslip.io/api/site/track',{{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify(data)}}).catch(()=>{{}});
    }}
    if(document.prerendering)document.addEventListener('prerenderingchange',count,{{once:true}});else count();
    window.addEventListener('pageshow',e=>{{if(e.persisted)count()}});
  }})();
  </script>
  <script>
{open(os.path.join(ROOT,'journey.js'),encoding='utf-8').read()}
  </script>
</body>
</html>
'''


REVEAL = '''<script>
(() => {
  // Появление блоков при прокрутке. Без JS или при «уменьшить движение» всё видно сразу.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('main .tile, main .obj, main .ocard, main .dir, main .kp-mock');
  document.documentElement.classList.add('rv-on');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('rv-in'); io.unobserve(t); setTimeout(() => { t.classList.remove('rv', 'rv-in'); t.style.removeProperty('--rv-d'); }, 1000); } }), {rootMargin: '0px 0px 12% 0px', threshold: 0});
  els.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--rv-d', (i % 4) * 70 + 'ms'); io.observe(el); });
})();
</script>'''


CONTACT_SCROLL = '''<script>
(() => {
  const contact = document.getElementById('svyaz');
  const panel = contact.querySelector('.contact-strip');
  const update = () => {
    const panelTop = panel.getBoundingClientRect().top;
    contact.classList.toggle('contact-visible', contact.getBoundingClientRect().top <= panelTop);
  };
  contact.classList.add('contact-fixed');
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(document.querySelector('main'));
  update();
})();
</script>'''


CSP_TEMPLATE = ("default-src 'self'; script-src 'self' https://mc.yandex.ru https://mc.yandex.com {hashes}; "
                "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://mc.yandex.ru https://mc.yandex.com; font-src 'self'; "
                "connect-src 'self' https://186-246-10-47.sslip.io https://script.google.com https://script.googleusercontent.com https://mc.yandex.ru https://mc.yandex.com wss://mc.yandex.ru wss://mc.yandex.com; "
                "frame-src 'self' https://mc.yandex.ru https://mc.yandex.com; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests")

METRIKA = '''<!-- Yandex.Metrika counter -->
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=116422206', 'ym');

    ym(116422206, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/116422206" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<!-- /Yandex.Metrika counter -->'''


def csp_meta(html_text):
    """CSP с хешами всех встроенных <script>: посторонний inline-скрипт браузер не выполнит."""
    hashes = []
    for m in re.finditer(r'<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)</script>', html_text, re.I):
        h = base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode('ascii')
        hashes.append("'sha256-" + h + "'")
    content = html.escape(CSP_TEMPLATE.format(hashes=' '.join(dict.fromkeys(hashes))), quote=False)
    return '<meta http-equiv="Content-Security-Policy" content="' + content + '">'


def main():
    os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
    shutil.copy(os.path.join(ROOT, 'site.css'), os.path.join(OUT, 'assets', 'site.css'))
    shutil.copy(os.path.join(ROOT, 'kp', 'vendor', 'viz3d.min.js'), os.path.join(OUT, 'assets', 'viz3d.min.js'))
    urls = []
    for p in PAGES:
        d = os.path.join(OUT, p['path'])
        os.makedirs(d, exist_ok=True)
        name = p.get('file', 'index.html')
        page_html = page(p)
        page_html = page_html.replace('<!--CSP-->', csp_meta(page_html))
        with open(os.path.join(d, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(page_html)
        if not p.get('noindex'):
            urls.append(BASE + p['path'])
    for slug in ('instagram-privacy', 'instagram-data-deletion'):
        src = os.path.join(ROOT, slug, 'index.html')
        dst = os.path.join(OUT, slug, 'index.html')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
    with open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    with open(os.path.join(OUT, 'robots.txt'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
    open(os.path.join(OUT, '.nojekyll'), 'w').close()
    with open(os.path.join(OUT, 'CNAME'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('rsk-grup.ru\n')
    print('Собрано страниц:', len(PAGES))


if __name__ == '__main__':
    main()
