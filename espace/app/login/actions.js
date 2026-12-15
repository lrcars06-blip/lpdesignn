"use server";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export async function sendLink(_prev, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Adresse e-mail invalide." };
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` },
  });
  // Même message que l'adresse existe ou non : on ne révèle pas qui est client.
  if (error && error.status !== 400 && error.status !== 422) return { error: "Envoi impossible pour le moment. Réessayez dans une minute." };
  return { ok: true, email };
}
