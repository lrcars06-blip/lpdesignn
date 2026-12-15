"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/supabase/server";
import { STATUS } from "@/lib/labels";

export async function addMessage(id, _prev, formData) {
  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: "Message vide." };
  const { supabase, user } = await getSession();
  const { error } = await supabase.from("request_messages").insert({ request_id: id, author_id: user.id, body: body.slice(0, 3000) });
  if (error) return { error: "Envoi impossible." };
  revalidatePath(`/demandes/${id}`);
  return { ok: Date.now() };
}

export async function approve(id) {
  const { supabase } = await getSession();
  await supabase.rpc("approve_request", { p_id: id });
  revalidatePath(`/demandes/${id}`); revalidatePath("/");
}

export async function adminUpdate(id, _prev, formData) {
  const { supabase, profile, user } = await getSession();
  if (profile?.role !== "admin") return { error: "Réservé à l'administrateur." };
  const status = String(formData.get("status"));
  if (!STATUS[status]) return { error: "Statut inconnu." };
  const preview_url = String(formData.get("preview_url") || "").trim() || null;
  const { data: before } = await supabase.from("requests").select("status").eq("id", id).single();
  const { error } = await supabase.from("requests").update({ status, preview_url }).eq("id", id);
  if (error) return { error: error.message };
  const note = String(formData.get("note") || "").trim();
  if (before?.status !== status || note) {
    await supabase.from("request_messages").insert({ request_id: id, author_id: user.id,
      body: (before?.status !== status ? `Statut : ${STATUS[status].label}.` : "") + (note ? (before?.status !== status ? "\n" : "") + note : "") });
  }
  revalidatePath(`/demandes/${id}`); revalidatePath("/admin");
  return { ok: Date.now() };
}
