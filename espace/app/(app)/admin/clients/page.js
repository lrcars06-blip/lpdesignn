import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { NewClientForm, SiteRow } from "./forms";

export default async function Clients() {
  const { supabase, profile } = await getSession();
  if (profile?.role !== "admin") redirect("/");
  const { data: sites } = await supabase.from("sites").select("*, profiles(full_name, email)").order("created_at", { ascending: false });
  return (
    <>
      <h1>Clients et sites</h1>
      <p className="sub">Le client reçoit un e-mail d'invitation et se connecte sans mot de passe.</p>
      <NewClientForm />
      <h2 style={{ marginTop: 32 }}>Sites ({sites?.length || 0})</h2>
      <div className="grid">{(sites || []).map(s => <SiteRow key={s.id} site={s} />)}</div>
    </>
  );
}
