# smm-bot

Ведение Instagram, Telegram и MAX через Claude Code + сайт «РСК Групп».

## Сайт
`site/` — исходники, `python3 site/build.py` собирает `docs/` для GitHub Pages.
Калькулятор КП — `site/kp/`, считает по Google Таблице владельца через `kp/apps-script.gs`.

## Навыки
`.claude/skills/` — 53 маркетинговых навыка из библиотеки
[Marketing Skills](https://github.com/coreyhaines31/marketingskills) (Corey Haines, MIT, коммит 1f83744).
Claude Code подхватывает их автоматически при открытии этого репозитория.

Обновить навыки до свежей версии:

    git clone --depth 1 https://github.com/coreyhaines31/marketingskills /tmp/ms
    cp -r /tmp/ms/skills/* .claude/skills/

Не удаляйте папку `.claude/skills` целиком: там же лежат `stop-slop`, `remotion-*`, `ui-ux-pro-max` и `graphify`, которых нет в Marketing Skills.

Правила для ИИ-агента — `AGENTS.md`, переезд в новую сессию — `ops/ПЕРЕЕЗД.md`.
