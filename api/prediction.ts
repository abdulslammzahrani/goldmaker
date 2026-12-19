/**
 * Latest gold model output, read from the `gold-data` branch that the daily
 * GitHub Actions job writes (plan phase 1: no database yet).
 *
 *   GET /api/prediction            -> prediction.json (+ freshness check)
 *   GET /api/prediction?file=health|evaluation
 *
 * The forecast is marked not-for-display when the daily job has not run for
 * more than 26 hours, or when the job itself found stale input data.
 */

const DEFAULT_BASE = 'https://raw.githubusercontent.com/abdulslammzahrani/goldmaker/gold-data';
const FILES: Record<string, string> = {
  prediction: 'prediction.json',
  health: 'data_health.json',
  evaluation: 'evaluation.json',
};
const MAX_AGE_HOURS = 26;

export async function GET(request: Request): Promise<Response> {
  const which = new URL(request.url).searchParams.get('file') || 'prediction';
  const file = FILES[which];
  if (!file) return json({ error: 'unknown file' }, 400);

  const base = (process.env.GOLD_DATA_BASE_URL || DEFAULT_BASE).replace(/\/$/, '');
  const headers: Record<string, string> = { accept: 'application/json' };
  // Only needed if the repository is made private.
  if (process.env.GOLD_DATA_TOKEN) headers.authorization = `Bearer ${process.env.GOLD_DATA_TOKEN}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${base}/${file}`, { headers, signal: controller.signal });
    if (res.status === 404) return json({ status: 'unavailable', display: false, reason: 'no model output yet' }, 200, 60);
    if (!res.ok) return json({ error: 'upstream error' }, 502);
    const data = await res.json();

    if (which === 'prediction') {
      const ageHours = (Date.now() - Date.parse(data.computed_at)) / 3_600_000;
      data.age_hours = Math.round(ageHours * 10) / 10;
      if (!(ageHours <= MAX_AGE_HOURS)) {
        data.status = 'stale';
        data.display = false;
        data.stale_reason_ar = 'التوقع قيد التحديث: لم تعمل المهمة اليومية منذ أكثر من 26 ساعة';
      }
    }
    return json(data, 200, 600);
  } catch {
    return json({ error: 'upstream timeout' }, 504);
  } finally {
    clearTimeout(timeout);
  }
}

function json(body: unknown, status: number, maxAge = 0): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': maxAge ? `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}` : 'no-store',
    },
  });
}
