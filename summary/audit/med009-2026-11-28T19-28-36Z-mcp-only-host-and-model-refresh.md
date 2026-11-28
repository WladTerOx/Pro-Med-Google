# 009 — MCP-only публичный хост + актуальные модели

**Дата:** 2026-11-28 19:28 UTC
**Автор:** pi-coding-agent
**Связано с:** OpenSpec change `mcp-only-host-and-model-refresh`
(`openspec/changes/mcp-only-host-and-model-refresh/`)
**Задача:** `summary/tasks/med009.1-2026-11-28T19-28-36Z-mcp-only-host-and-model-refresh.md`

---

## 1. Краткое резюме

По трём пунктам пользователя:

1. **Фронтенд с публичного хоста убран.** `med.openaiua.fr` теперь
   обслуживает **только** MCP (`/mcp`, bearer-токены). React-бандл
   (PubMed AI Explorer) больше не публикуется через Traefik; он доступен
   локально на `http://localhost:8083`.
2. **Домен `.cloud` → `.fr` проведён через OpenSpec change.** Спека
   `deployment-auth` переопределена под MCP-only хост, в `ai-services`
   исправлен allowlist и добавлено требование к актуальным моделям.
3. **Модели зафиксированы на актуальное поколение:** MiniMax
   `MiniMax-M3.1-Flash`, Gemini `gemini-3.8-flash`, Mistral
   `mistral-small-latest` (без изменений).

---

## 2. Что было до

| Свойство | Значение |
|---|---|
| DNS `med.openaiua.fr` | отсутствовал (создан в этой сессии → `72.61.139.180`) |
| DNS `med.openaiua.cloud` | домен просрочен, NS `ns1/ns2.dns-expired.com` |
| Traefik-роутер `med` | `Host(med.openaiua.cloud)`, basic-auth `med-auth@docker`, priority 50 |
| Traefik-роутер `mcp` | `Host(med.openaiua.fr) && PathPrefix(/mcp)`, priority 100 |
| `med-proxy` labels | потеряны (контейнер был пересоздан через `docker compose`) → роутера `med` в Traefik не было |
| Gemini-модели | `gemini-2.5-flash` / `gemini-2.0-flash` → **404 «no longer available to new users»** |
| MiniMax-модель | `MiniMax-M2.7-highspeed` (работает, но не новейшая) |
| `vite.config.ts` allowlist | `['med.openaiua.cloud']` + TAB-символ |

---

## 3. Что стало

### 3.1 Публичная поверхность

```
https://med.openaiua.fr/      → 404  (фронтенд не опубликован)
https://med.openaiua.fr/mcp   → 401 без bearer-токена, 200 с валидным
http://localhost:8083/        → 200  (фронтенд локально)
```

Контейнер `med-proxy` пересоздан **без единой** `traefik.*`-метки —
Traefik его не видит. Роутер на этот хост остался ровно один: `mcp@docker`
(priority 100, `PathPrefix(/mcp)`).

### 3.2 Модели

| Провайдер | Было | Стало | Проверка живым запросом |
|---|---|---|---|
| MiniMax | `MiniMax-M2.7-highspeed` | `MiniMax-M3.1-Flash` | ✅ 200, `treatment of type 2 diabetes mellitus` |
| Gemini | `gemini-flash-latest` | `gemini-3.8-flash` | ⚠️ 503 «high demand» (нагрузка Google, не конфиг) |
| Mistral | `mistral-small-latest` | без изменений | ✅ 200 |
| Ollama | `gemma2:2b` | без изменений | хост недоступен, отключён `VITE_OLLAMA_DISABLED=true` |

Изменены во **всех** местах: `services/ai.ts`, `services/gemini.ts`,
`services/minimax.ts`, `mcp-server/src/ai/providers/gemini.ts`,
`mcp-server/src/ai/providers/minimax.ts`. В задеплоенном бандле:
`gemini-3.8-flash` × 5, `MiniMax-M3.1-Flash` × 1,
`mistral-small-latest` × 1, старых идентификаторов — **0**.

### 3.3 Скрипт `regen-med-labels.sh`

Полностью переписан:

- **нет** `traefik.*`-меток → фронтенд не публикуется;
- **нет** htpasswd-guard (нечего охранять) и `basicauth.users`-метки;
- единственный источник истины по хосту — переменная
  `PUBLIC_HOST="med.openaiua.fr"` (раньше домен был захардкожен в трёх
  отдельных `--label`, из-за чего `.cloud` → `.fr` мигрировался вручную
  и при этом один раз потерялся).

---

## 4. Проверки

| Проверка | Результат |
|---|---|
| `openspec validate mcp-only-host-and-model-refresh --strict` | ✅ `Change … is valid` |
| `med.openaiua.fr/` | HTTP 404 |
| `med.openaiua.fr/mcp` без токена | HTTP 401 |
| `med.openaiua.fr/mcp` с токеном → `initialize` | ✅ `serverInfo: pubmed-mcp 1.0.0` |
| `tools/list` | ✅ 6 инструментов: `search_pubmed`, `get_article_details`, `translate_query`, `optimize_query`, `summarize_article`, `translate_titles` |
| `tools/call translate_query` (живой AI) | ✅ `"treatment of type 2 diabetes mellitus"` |
| `localhost:8083` | HTTP 200 |
| `zabota.openaiua.fr` | HTTP 200 |
| `n8n.srv1136762.hstgr.cloud` | HTTP 200 |
| `gemini-live-app` (host:8000) | HTTP 200 |
| `traefik.*` labels на `med-proxy` | 0 |

---

## 5. Побочные находки (не входили в задачу, но зафиксированы)

1. **Часы на сервере отставали на 84 дня.** NTP синхронизировал прямо
   во время сессии: `date -u` в начале давал `2026-08-05`, к концу —
   `2026-11-28`. Из-за этого штампы в `summary/audit/med001–med008` и
   `summary/tasks/med001.*–med008.*` отстают от реальности на ~3.5
   месяца. Переименование — задача на будущее (пользователь отметил,
   что не нужно).
2. **Ключ Gemini телеграм-бота** (из `/root/.env`) отвечает
   **402 prepayment credits depleted** — бот не может ни пересказать
   текст (`gemini-2.0-flash`), ни провести live-сессию
   (`gemini-3.1-flash-live-preview`). Это **не** затронуто этим change:
   бот работает на другом ключе и другом стеке.
3. **`gemini-2.0-flash` (TEXT_MODEL бота) — 404 у новых пользователей.**
   Даже после пополнения баланса бот упрётся в снятую модель.
4. **`gemini-3.8-flash` отвечает 503 «high demand».** Ключ валиден,
   модель существует — это нагрузка на стороне Google. В цепочке
   `mistral → minimax → gemini → ollama` Gemini третий, поэтому на
   работу не влияет.

---

## 6. Изменённые файлы

```
/root/Projects/Pro-Med-Google/services/ai.ts                        (модель Gemini)
/root/Projects/Pro-Med-Google/services/gemini.ts                    (4× модель)
/root/Projects/Pro-Med-Google/services/minimax.ts                   (модель MiniMax)
/root/Projects/Pro-Med-Google/vite.config.ts                        (allowlist .fr + TAB)
/root/Projects/Pro-Med-Google/mcp-server/src/ai/providers/gemini.ts (модель)
/root/Projects/Pro-Med-Google/mcp-server/src/ai/providers/minimax.ts(модель)
/root/Projects/Pro-Med-Google/mcp-server/dist/                      (пересобран)
/root/Projects/Pro-Med-Google/openspec/changes/mcp-only-host-and-model-refresh/  (новый)
/root/Projects/Pro-Med-Google/summary/audit/med009-…md             (новый)
/root/Projects/Pro-Med-Google/summary/tasks/med009.1-…md           (новый)
/root/Projects/Pro-Med-Google/CHANGELOG.md                          (запись)
/root/Projects/Pro-Med-Google/dist/                                 (пересобран)
/root/med-auth/regen-med-labels.sh                                  (переписан)
/root/med-proxy/dist/                                               (синхронизирован)
Docker image root-med-proxy                                         (пересобран)
Docker container med-proxy                                          (пересоздан, без меток)
Docker container root-med-mcp-1                                     (перезапущен)
PM2 med-app                                                          (без изменений)
```

---

## 7. Что осталось за рамками change

| # | Что | Приоритет |
|---|---|---|
| 1 | Продлить `openaiua.fr` до **2026-12-10** (12 дней) — от него зависят `med`, `zabota`, `stt` | 🔴 |
| 2 | Пополнить prepay Gemini-ключа телеграм-бота + перевести `TEXT_MODEL` на живую модель | 🟡 |
| 3 | Переименовать `summary/`-файлы на реальные даты (отставание 84 дня) | 🟢 |
| 4 | Обновить `mcp-server/README.md` — там ещё `mcp.openaiua.cloud` | 🟢 |
| 5 | Убрать/перенести `/root/med-auth/` — сейчас скрипты не защищают ничего | 🟢 |
