# Подключение внешних агентов к PubMed MCP Server

Наш проект включает автономный сервер Model Context Protocol (MCP), который предоставляет внешним ИИ-агентам (Hermes, Claude, Cursor и др.) прямой доступ к базе данных PubMed и специализированным AI-инструментам нашего приложения.

Сервер работает поверх протокола HTTP (Streamable HTTP) и защищен с помощью **Bearer-токенов**.

---

## 1. Доступные инструменты (Tools)

После подключения агенту станут доступны следующие 6 инструментов (JSON-RPC Tools):
1. `search_pubmed` — Поиск статей по ключевым словам. Возвращает массив кратких описаний (ID, Title, Abstract, Date).
2. `get_article_details` — Получение полных деталей статьи по её PMID.
3. `translate_query` — Перевод поисковых запросов пользователя на английский (родной язык PubMed).
4. `optimize_query` — Оптимизация длинных естественных запросов до лаконичных ключевых слов.
5. `summarize_article` — Краткий пересказ статьи (PMID) простым и понятным языком.
6. `translate_titles` — Групповой перевод заголовков статей на нужный язык.

---

## 2. Генерация токена доступа (Для Администратора)

Внешний агент не сможет подключиться без валидного Bearer-токена.
Администратор сервера генерирует этот токен прямо на сервере (через SSH):

```bash
/root/med-mcp/issue-mcp-token.sh
```
В консоль будет выведен уникальный 32-байтный токен. **Его необходимо передать владельцу внешного агента.**

*Справка для админа: посмотреть активные токены можно через `/root/med-mcp/list-mcp-tokens.sh`, а отозвать — через `/root/med-mcp/revoke-mcp-token.sh`.*

---

## 3. Подключение агента Hermes (или другого клиента)

### Параметры подключения:
- **Transport**: `Streamable HTTP`
- **MCP URL**: `https://med.openaiua.cloud/mcp`
- **Auth Header**: `Authorization: Bearer <выданный_токен>`

### Пример настройки в коде (JavaScript / Node.js)

Если вы пишете собственный коннектор для Hermes с использованием `@modelcontextprotocol/sdk`:

```javascript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = "https://med.openaiua.cloud/mcp";
const token = "<выданный_токен>";

// 1. Настраиваем транспорт с передачей Bearer-токена
const transport = new StreamableHTTPClientTransport(new URL(url), {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

// 2. Создаем клиент
const client = new Client(
  { name: 'hermes-agent', version: '1.0.0' },
  { capabilities: {} }
);

// 3. Подключаемся к серверу
await client.connect(transport);
console.log('Успешное подключение к MCP серверу!');

// 4. Вызываем нужный инструмент
const result = await client.callTool({
  name: 'search_pubmed',
  arguments: {
    query: 'coffee cardiovascular diabetes',
    max_results: 5,
  },
});

console.log(result.content);
```

### Подключение через Cursor
Если вы используете IDE Cursor:
1. Зайдите в **Settings** -> **Features** -> **MCP**.
2. Добавьте новый сервер:
   - Type: `command`
   - Name: `PubMed-MCP`
   - Command: Оберните JS-скрипт или используйте CLI-адаптер для HTTP-подключений (так как Cursor пока нативно поддерживает SSE или stdio, вам может потребоваться промежуточный stdio-to-http мост).

---

## Ограничения
- **Rate Limit**: Действует ограничение 60 запросов в минуту на один токен (защита от злоупотреблений). При превышении агент получит ошибку HTTP 429 или JSON-RPC ошибку `-32000`.
- **Права доступа**: На текущий момент доступны только операции чтения и анализа (Read-Only). Деструктивные команды (создание, удаление) в MCP-сервере отсутствуют.
