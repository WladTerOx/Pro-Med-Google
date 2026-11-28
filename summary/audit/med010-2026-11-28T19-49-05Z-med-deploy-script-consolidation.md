# 010 — Деплой фронтенда сведён в один скрипт, мёртвое credential-тулзинг удалён

**Дата:** 202611-28T19-49-05Z
**Связано с:** OpenSpec change `med-deploy-script-consolidation`
**Задача:** `summary/tasks/med010.1-2026-11-28T19-49-05Z-med-deploy-script-consolidation.md`

---

## 1. Краткое резюме

По решению оператора («А + В»):

- **А:** `/root/med-auth/` удалён целиком — htpasswd-хранилище и три
  скрипта управления пользователями больше не защищают ничего
  (фронтенд не публикуется, basic-auth middleware снят).
- **В:** на их месте — `/root/med-proxy/deploy.sh`, единая точка
  деплоя фронтенда: build → sync `dist/` → `docker build` →
  пересоздание контейнера.

Бэкап удалённого каталога оставлен в `/root/med-auth.bak-2026-11-28/`
(для справки оператора, не живое хранилище).

---

## 2. Что было

| Артефакт | Назначение | Статус |
|---|---|---|
| `/root/med-auth/.htpasswd` | bcrypt-хэши юзеров `wlad`, `ala` | **мёртвый** — никто не читает |
| `/root/med-auth/add-med-user.sh` | добавить юзера в htpasswd | **мёртвый** |
| `/root/med-auth/del-med-user.sh` | удалить юзера | **мёртвый** |
| `/root/med-auth/list-med-users.sh` | показать юзеров | **мёртвый** |
| `/root/med-auth/regen-med-labels.sh` | метки basic-auth + пересоздание контейнера | частично жив: контейнер да, метки уже нет |
| деплой фронтенда | 4 ручных команды | **не автоматизировано** |

---

## 3. Что стало

### 3.1 `/root/med-proxy/deploy.sh`

Один скрипт, четыре стадии, порядок важен — **контейнер пересоздаётся
последним**, поэтому сбой на любой ранней стадии оставляет работающим
текущий контейнер со старым бандлом (а не «ничего не работает»):

1. `npm run build` в `/root/Projects/Pro-Med-Google`
2. `cp -r dist` → `/root/med-proxy/dist/`
3. `docker build -t root-med-proxy .`
4. `docker rm -f med-proxy` + `docker run …` (без `traefik.*`-меток)

Плюс верификация:
- контейнер жив;
- **число `traefik.*`-меток = 0** — иначе скрипт падает с кодом 1
  и печатает метки (страховка от случайной публикации фронтенда);
- печатаются: bundle-хеш, локальный URL, публичный MCP-URL, и
  закомментированный блок меток на случай будущей публикации.

Единственный источник истины по хосту — `PUBLIC_HOST="med.openaiua.fr"`.

### 3.2 Удалённое

`/root/med-auth/` — удалён. `/root/med-auth.bak-2026-11-28/` — бэкап.
Проверка: `grep -rl basicauth /root --include='*.sh'` → пусто;
единственный скрипт, пересоздающий `med-proxy` — `deploy.sh`.

---

## 4. Проверки

| Проверка | Результат |
|---|---|
| `openspec validate med-deploy-script-consolidation --strict` | ✅ valid |
| `/root/med-proxy/deploy.sh` — полный цикл | ✅ Deploy OK, bundle `assets/index-R0_Wu77V.js` |
| bundle в контейнере = bundle в dist | ✅ `index-R0_Wu77V.js` совпадает |
| `traefik.*` меток на контейнере | ✅ 0 |
| `https://med.openaiua.fr/` | HTTP 404 |
| `https://med.openaiua.fr/mcp` | HTTP 401 |
| `http://localhost:8083` | HTTP 200 |
| `zabota.openaiua.fr` | HTTP 200 |
| `n8n.srv1136762.hstgr.cloud` | HTTP 200 |
| `basicauth` в скриптах хоста | ✅ отсутствует |

---

## 5. Изменённые файлы

```
/root/med-proxy/deploy.sh                          (НОВЫЙ)
/root/med-auth/                                    (УДАЛЁН)
/root/med-auth.bak-2026-11-28/                     (бэкап)
/root/docker-compose.yml                            (комментарии → deploy.sh)
/root/Projects/Pro-Med-Google/README.md            (раздел «Запуск»)
/root/Projects/Pro-Med-Google/openspec/specs/deployment-auth/spec.md  (обновлён)
/root/Projects/Pro-Med-Google/openspec/changes/archive/2026-11-28-med-deploy-script-consolidation/  (архив)
/root/Projects/Pro-Med-Google/summary/audit/med010-*.md
/root/Projects/Pro-Med-Google/summary/tasks/med010.1-*.md
/root/Projects/Pro-Med-Google/CHANGELOG.md
```

---

## 6. Осталось

| # | Что | Приоритет |
|---|---|---|
| 1 | Продлить `openaiua.fr` до 2026-12-10 | 🔴 (оператор сделает сам) |
| 2 | `summary/tasks/med001.5` (deploy.sh) — **закрыт этим аудитом** | ✅ |
| 3 | `mcp-server/README.md` — упоминает `openaiua.fr`, но описывает запуск через PM2, а контейнером управляет Compose | 🟢 |
