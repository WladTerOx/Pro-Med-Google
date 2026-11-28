import fs from 'node:fs';
import path from 'node:path';

export interface TokenEntry {
  id: string;
  secret: string;
  label: string;
  createdAt: string;
  lastUsedAt?: string;
}

export class TokenStore {
  private tokensFilePath: string;
  private tokens: Map<string, TokenEntry> = new Map();

  constructor(filePath: string = '/root/med-mcp/tokens.json') {
    this.tokensFilePath = filePath;
    this.reload();
  }

  public reload(): void {
    this.tokens.clear();
    if (!fs.existsSync(this.tokensFilePath)) {
      return;
    }
    try {
      const data = fs.readFileSync(this.tokensFilePath, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (entry && typeof entry.secret === 'string' && typeof entry.id === 'string') {
            this.tokens.set(entry.secret, entry);
          }
        }
      }
    } catch (error) {
      console.error(`Failed to load tokens from ${this.tokensFilePath}:`, error);
    }
  }

  public findBySecret(secret: string): TokenEntry | undefined {
    return this.tokens.get(secret);
  }

  public getActiveCount(): number {
    return this.tokens.size;
  }
}

export const defaultTokenStore = new TokenStore();
