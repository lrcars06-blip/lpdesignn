import { getSession } from "@/lib/supabase/server";
import { monthlyUsage, quotaFor } from "@/lib/data";
import NewRequestForm from "./form";

export default async function NewRequest({ searchParams }) {
  const sp = await searchParams;
  const { supabase, user } = await getSession();
  const { data: sites } = await supabase.from("sites").select("id,name,plan,pages").order("created_at");
  if (!sites?.length) return <><h1>Nouvelle demande</h1><div className="empty">Aucun site n'est rattaché à votre compte pour l'instant.</div></>;
  const usage = Object.fromEntries(await Promise.all(sites.map(async s => [s.id, { used: await monthlyUsage(supabase, s.id), quota: quotaFor(s) }])));
  return (
    <>
      <h1>Nouvelle demande</h1>
      <p className="sub">Dites ce qui doit changer : je m'occupe du reste et vous suivez l'avancement ici.</p>
      <NewRequestForm sites={sites} usage={usage} userId={user.id} initialSite={sp?.site} initialKind={sp?.type} />
    </>
  );
}
