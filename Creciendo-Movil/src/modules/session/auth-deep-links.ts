export type AuthDeepLinkIntent =
  | { type: 'pkce_callback'; code: string }
  | { type: 'recovery'; code?: string; tokenHash?: string }
  | { type: 'email_confirmation'; tokenHash: string }
  | { type: 'invalid'; reason: string };

export class CreciendoAuthDeepLinks {
  private consumedLinks = new Set<string>();

  public parseDeepLink(urlStr: string): AuthDeepLinkIntent {
    if (!urlStr || typeof urlStr !== 'string') {
      return { type: 'invalid', reason: 'Empty or non-string URL' };
    }

    try {
      // Parse URL parameters cleanly across native scheme formats
      const queryIndex = urlStr.indexOf('?');
      const pathPart = queryIndex !== -1 ? urlStr.substring(0, queryIndex) : urlStr;
      const queryPart = queryIndex !== -1 ? urlStr.substring(queryIndex + 1) : '';

      const params = new URLSearchParams(queryPart);
      const code = params.get('code');
      const tokenHash = params.get('token_hash') || params.get('token');
      const typeParam = params.get('type');

      if (pathPart.includes('reset-password') || typeParam === 'recovery') {
        return {
          type: 'recovery',
          code: code || undefined,
          tokenHash: tokenHash || undefined,
        };
      }

      if (pathPart.includes('confirm-email') || typeParam === 'signup' || typeParam === 'email') {
        if (!tokenHash && !code) {
          return { type: 'invalid', reason: 'Missing confirmation token or code' };
        }
        return {
          type: 'email_confirmation',
          tokenHash: tokenHash || code || '',
        };
      }

      if (code) {
        return {
          type: 'pkce_callback',
          code,
        };
      }

      return { type: 'invalid', reason: 'No recognized auth parameters in link' };
    } catch (err: any) {
      return { type: 'invalid', reason: err.message || 'Malformed URL format' };
    }
  }

  public consumeDeepLink(urlStr: string): AuthDeepLinkIntent {
    if (this.consumedLinks.has(urlStr)) {
      return { type: 'invalid', reason: 'Deep link has already been consumed' };
    }

    const intent = this.parseDeepLink(urlStr);
    if (intent.type !== 'invalid') {
      this.consumedLinks.add(urlStr);
    }
    return intent;
  }

  public isConsumed(urlStr: string): boolean {
    return this.consumedLinks.has(urlStr);
  }

  public clearConsumedLinks(): void {
    this.consumedLinks.clear();
  }
}
