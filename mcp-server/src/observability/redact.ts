export const redactPaths = [
  'req.headers.authorization',
  '*.apiKey',
  '*.api_key',
  '*.token',
  '*.secret',
];

export const redactCensor = '[REDACTED]';
