import { PLANS } from "./labels";

/** Nombre de demandes de modification du mois civil pour un site. */
export async function monthlyUsage(supabase, siteId) {
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
  const { count } = await supabase.from("requests").select("id", { count: "exact", head: true })
    .eq("site_id", siteId).eq("kind", "modification").gte("created_at", start.toISOString());
  return count || 0;
}

export function quotaFor(site) { return PLANS[site?.plan]?.quota ?? null; }

/** URL signées (1 h) pour les fichiers privés. */
export async function signFiles(supabase, files) {
  if (!files?.length) return [];
  const { data } = await supabase.storage.from("uploads").createSignedUrls(files.map(f => f.path), 3600);
  return files.map((f, i) => ({ ...f, url: data?.[i]?.signedUrl || null, isImage: /\.(jpe?g|png|webp|gif|heic|avif)$/i.test(f.name) }));
}

export function safeName(name) {
  return String(name).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-80) || "fichier";
}
