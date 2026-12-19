/**
 * Server-side proxy for paid data APIs.
 *
 * The browser calls /api/proxy/<provider>/<path>?<params> (rewritten to this
 * function by vercel.json). This function adds the secret API key on the
 * server, so the keys never reach the browser bundle.
 *
 * Keys are read from server-only environment variables (no VITE_ prefix):
 *   GOLDAPI_KEY, NEWSAPI_KEY, ALPHA_VANTAGE_KEY, FRED_API_KEY
 */

type Provider = {
  baseUrl: string;
  envVar: string;
  /** Allowed path prefixes (after the base URL). */
  paths: string[];
  /** How the key is sent upstream. */
  auth: { type: 'query'; name: string } | { type: 'header'; name: string };
  /** Query params a client must never be able to set. */
  stripParams: string[];
};

const PROVIDERS: Record<string, Provider> = {
  goldapi: {
    baseUrl: 'https://www.goldapi.io/api',
    envVar: 'GOLDAPI_KEY',
    paths: ['XAU/USD'],
    auth: { type: 'header', name: 'x-access-token' },
    stripParams: [],
  },
  newsapi: {
    baseUrl: 'https://newsapi.org/v2',
    envVar: 'NEWSAPI_KEY',
    paths: ['everything', 'top-headlines'],
    auth: { type: 'header', name: 'X-Api-Key' },
    stripParams: ['apiKey', 'apikey'],
  },
  alphavantage: {
    baseUrl: 'https://www.alphavantage.co/query',
    envVar: 'ALPHA_VANTAGE_KEY',
    paths: [''],
    auth: { type: 'query', name: 'apikey' },
    stripParams: ['apikey'],
  },
  fred: {
    baseUrl: 'https://api.stlouisfed.org/fred',
    envVar: 'FRED_API_KEY',
    paths: ['series/observations'],
    auth: { type: 'query', name: 'api_key' },
    stripParams: ['api_key'],
  },
};

// Short CDN cache so many visitors share one upstream call (protects free-tier quotas).
const CACHE_SECONDS: Record<string, number> = {
  goldapi: 30,
  newsapi: 300,
  alphavantage: 60,
  fred: 3600,
};

function json(status: number, body: unknown, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...extraHeaders },
  });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const providerName = url.searchParams.get('provider') || '';
  const path = (url.searchParams.get('path') || '').replace(/^\/+|\/+$/g, '');

  const provider = PROVIDERS[providerName];
  if (!provider) {
    return json(404, { error: 'Unknown provider' });
  }
  if (!provider.paths.includes(path)) {
    return json(400, { error: 'Path not allowed' });
  }

  const apiKey = process.env[provider.envVar];
  if (!apiKey) {
    return json(503, { error: `${provider.envVar} is not configured` });
  }

  const upstream = new URL(path ? `${provider.baseUrl}/${path}` : provider.baseUrl);
  url.searchParams.forEach((value, key) => {
    if (key === 'provider' || key === 'path') return;
    if (provider.stripParams.includes(key)) return;
    upstream.searchParams.set(key, value);
  });

  const headers: Record<string, string> = { accept: 'application/json' };
  if (provider.auth.type === 'query') {
    upstream.searchParams.set(provider.auth.name, apiKey);
  } else {
    headers[provider.auth.name] = apiKey;
  }

  try {
    const res = await fetch(upstream.toString(), { headers });
    const body = await res.text();
    const cache = CACHE_SECONDS[providerName] ?? 60;
    return new Response(body, {
      status: res.status,
      headers: {
        'content-type': res.headers.get('content-type') || 'application/json',
        'cache-control': res.ok ? `public, s-maxage=${cache}, stale-while-revalidate=${cache}` : 'no-store',
      },
    });
  } catch {
    return json(502, { error: 'Upstream request failed' });
  }
}
