import type { Request, Response, NextFunction } from 'express';
import { isLoopbackRequest } from './loopback.js';
import { defaultTokenStore } from './store.js';

export interface AuthenticatedRequest extends Request {
  tokenId?: string;
  isLoopback?: boolean;
}

export const bearerAuthMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (isLoopbackRequest(req)) {
    req.isLoopback = true;
    req.tokenId = 'loopback-local';
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.setHeader('WWW-Authenticate', 'Bearer realm="MCP Server"');
    res.status(401).json({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32001, message: 'Unauthorized: Bearer token required' },
    });
    return;
  }

  const tokenSecret = authHeader.substring(7).trim();
  const tokenEntry = defaultTokenStore.findBySecret(tokenSecret);

  if (!tokenEntry) {
    res.setHeader('WWW-Authenticate', 'Bearer realm="MCP Server", error="invalid_token"');
    res.status(401).json({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32001, message: 'Unauthorized: Invalid bearer token' },
    });
    return;
  }

  req.tokenId = tokenEntry.id;
  req.isLoopback = false;
  next();
};
