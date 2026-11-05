import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from './bearer.js';
import { config } from '../config.js';

const windowMs = 60 * 1000;
const requestsMap = new Map<string, number[]>();

// MCP Streamable HTTP открывает SSE-канал: один tools/call даёт несколько HTTP-запросов
// (GET /mcp на открытие потока + POST /mcp на сам вызов + POST на уведомление). Если считать
// каждый HTTP-запрос, лимит в 60/мин исчерпывается за ~12 вызовов инструментов — агент
// получает 429 и вынужден вставлять паузы. Поэтому считаем только запросы, несущие
// JSON-RPC вызов инструмента (POST с телом), а транспортные запросы не учитываем.
const isToolInvocation = (req: AuthenticatedRequest): boolean => {
  if (req.method !== 'POST') return false;
  const body = (req as { body?: unknown }).body;
  if (typeof body === 'string') {
    return body.includes('"tools/call"');
  }
  if (body && typeof body === 'object') {
    const method = (body as { method?: unknown }).method;
    return method === 'tools/call';
  }
  return false;
};

export const rateLimitMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.isLoopback) {
    return next();
  }

  // Транспортные запросы MCP (SSE-открытие, уведомления) лимитом не считаются.
  if (!isToolInvocation(req)) {
    return next();
  }

  const tokenId = req.tokenId || 'anonymous';
  const limit = config.MCP_RATE_LIMIT_PER_MIN;
  const now = Date.now();

  let timestamps = requestsMap.get(tokenId) || [];
  timestamps = timestamps.filter(ts => now - ts < windowMs);

  if (timestamps.length >= limit) {
    const oldestTs = timestamps[0];
    const retryAfterSec = Math.ceil((windowMs - (now - oldestTs)) / 1000);

    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32000,
        message: `Rate limit exceeded. Maximum ${limit} requests per minute allowed.`,
      },
    });
    return;
  }

  timestamps.push(now);
  requestsMap.set(tokenId, timestamps);
  next();
};
