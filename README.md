# Аналітична монополія

Настільна гра в стилі «Монополії» з кейсами з продуктової, платіжної та маркетингової аналітики.

**Грати:** https://antoneva-lab.github.io/analytics-monopoly/

## Режими
- **На одному пристрої** – сам або компанією до 6 гравців за одним екраном.
- **Онлайн** – кожен на своєму пристрої: ведучий створює кімнату й називає код, інші вводять його.

## Як це влаштовано
- `index.html` – уся гра одним файлом (збирається з `src/`).
- Онлайн-режим працює через Firebase Realtime Database (проєкт `analytics-monopoly`). Правила бази – `src/database.rules.json`.
- Збірка: у `src/` виконати `npm install`, потім `node build.js && SITE_URL=https://antoneva-lab.github.io/analytics-monopoly/ node build-site.js` і скопіювати вміст `site/` у корінь репозиторію.
