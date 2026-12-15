"use server";
import { revalidatePath } from "next/cache";
import { getSession, createServiceClient } from "@/lib/supabase/server";
import { PLANS, RESEAUX } from "@/lib/labels";

async function requireAdmin() {
  const s = await getSession();
  if (s.profile?.role !== "admin") throw new Error("Réservé à l'administrateur");
  return s;
}

const pagesFrom = v => String(v || "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 30);

export async function createClientAndSite(_prev, formData) {
  await requireAdmin();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const fullName = String(formData.get("full_name") || "").trim();
  const name = String(formData.get("site_name") || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email) || !name) return { error: "E-mail et nom du site obligatoires." };
  const plan = PLANS[formData.get("plan")] ? formData.get("plan") : "concierge";
  const reseaux = RESEAUX[formData.get("reseaux")] ? formData.get("reseaux") : "aucun";
  const admin = createServiceClient();

  // Client existant ? Sinon invitation par e-mail (crée le compte).
  let { data: existing } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
  let userId = existing?.id, invited = false;
  if (!userId) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name: fullName }, redirectTo: `${siteUrl}/auth/callback` });
    if (error) return { error: "Invitation impossible : " + error.message };
    userId = data.user.id; invited = true;
    await admin.from("profiles").upsert({ id: userId, email, full_name: fullName });
  }
  const { error } = await admin.from("sites").insert({
    owner_id: userId, name, domain: String(formData.get("domain") || "").trim().replace(/^https?:\/\//, "").replace(/\/$/, "") || null,
    plan, reseaux, umami_website_id: String(formData.get("umami") || "").trim() || null,
    ...(pagesFrom(formData.get("pages")).length ? { pages: pagesFrom(formData.get("pages")) } : {}),
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/clients");
  return { ok: invited ? `Invitation envoyée à ${email}.` : `Site ajouté au compte de ${email}.` };
}

export async function updateSite(id, _prev, formData) {
  const { supabase } = await requireAdmin();
  const patch = {
    plan: PLANS[formData.get("plan")] ? formData.get("plan") : undefined,
    reseaux: RESEAUX[formData.get("reseaux")] ? formData.get("reseaux") : undefined,
    umami_website_id: String(formData.get("umami") || "").trim() || null,
    domain: String(formData.get("domain") || "").trim() || null,
  };
  const pages = pagesFrom(formData.get("pages")); if (pages.length) patch.pages = pages;
  const { error } = await supabase.from("sites").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/clients");
  return { ok: "Enregistré." };
}
