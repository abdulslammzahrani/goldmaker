/**
 * Server-side RSS fetcher for the news feed.
 *
 * Browsers cannot read most RSS feeds directly (CORS), and public CORS proxies
 * are slow and unreliable. This function fetches feeds from an allowlist of
 * hosts only, so it cannot be used as an open proxy.
 *
 *   GET /api/rss?url=<encoded feed url>
 */

const ALLOWED_HOSTS = new Set([
  'feeds.a.dj.com',
  'feeds.bbci.co.uk',
  'feeds.bloomberg.com',
  'feeds.finance.yahoo.com',
  'feeds.reuters.com',
  'goldprice.org',
  'rss.cnn.com',
  'seekingalpha.com',
  'www.alarabiya.net',
  'www.cnbc.com',
  'www.ft.com',
  'www.fxstreet.com',
  'www.investing.com',
  'www.kitco.com',
  'www.marketwatch.com',
]);

const MAX_BYTES = 2_000_000;

export async function GET(request: Request): Promise<Response> {
  const target = new URL(request.url).searchParams.get('url') || '';

  let feedUrl: URL;
  try {
    feedUrl = new URL(target);
  } catch {
    return new Response('Bad url', { status: 400 });
  }
  if (feedUrl.protocol !== 'https:' || !ALLOWED_HOSTS.has(feedUrl.hostname)) {
    return new Response('Feed not allowed', { status: 403 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(feedUrl.toString(), {
      headers: {
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
        'user-agent': 'Mozilla/5.0 (compatible; GoldMakerNews/1.0)',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    const body = await res.text();
    if (!res.ok || body.length > MAX_BYTES) {
      return new Response('Upstream error', { status: 502, headers: { 'cache-control': 'no-store' } });
    }
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        // Share one fetch per feed across visitors for 5 minutes.
        'cache-control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch {
    return new Response('Upstream timeout', { status: 504, headers: { 'cache-control': 'no-store' } });
  } finally {
    clearTimeout(timeout);
  }
}
