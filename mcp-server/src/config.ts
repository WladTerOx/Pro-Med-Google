import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  PORT: z.coerce.number().default(8765),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  MCP_RATE_LIMIT_PER_MIN: z.coerce.number().default(60),
  OLLAMA_BASE_URL: z.string().default('http://192.168.50.250:11434'),
  VITE_OLLAMA_DISABLED: z.string().default('true'),
  MISTRAL_API_KEY: z.string().optional().default(''),
  VITE_MINIMAX_API_KEY: z.string().optional().default(''),
  VITE_API_KEY: z.string().optional().default(''),
  NCBI_API_KEY: z.string().optional().default(''),
});

export type Config = z.infer<typeof configSchema>;

export const config: Config = configSchema.parse(process.env);
