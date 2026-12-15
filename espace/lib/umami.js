// Statistiques Umami : appel serveur uniquement (la clé ne part jamais dans le navigateur).
const BASE = (process.env.UMAMI_API_URL || "https://api.umami.is/v1").replace(/\/$/, "");

async function get(path, params) {
  const key = process.env.UMAMI_API_KEY;
  if (!key) return null;
  const url = `${BASE}${path}?${new URLSearchParams(params)}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${key}`, Accept: "application/json" }, next: { revalidate: 900 } });
  if (!r.ok) { console.error("Umami", r.status, path); return null; }
  return r.json();
}

/** Résumé sur `days` jours, comparé à la période précédente. null si Umami n'est pas configuré. */
export async function siteStats(websiteId, days = 30) {
  if (!websiteId || !process.env.UMAMI_API_KEY) return null;
  const endAt = Date.now(), startAt = endAt - days * 86400000;
  const common = { startAt, endAt };
  const [stats, series, pages, referrers, events] = await Promise.all([
    get(`/websites/${websiteId}/stats`, { ...common, compare: "prev" }),
    get(`/websites/${websiteId}/pageviews`, { ...common, unit: "day", timezone: "Europe/Paris" }),
    get(`/websites/${websiteId}/metrics`, { ...common, type: "path", limit: 6 }),
    get(`/websites/${websiteId}/metrics`, { ...common, type: "referrer", limit: 6 }),
    get(`/websites/${websiteId}/metrics`, { ...common, type: "event", limit: 10 }),
  ]);
  if (!stats) return { error: true };
  return { stats, series: series?.sessions || series?.pageviews || [], pages: pages || [], referrers: referrers || [], events: events || [] };
}
