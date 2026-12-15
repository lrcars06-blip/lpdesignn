import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { KINDS, STATUS, fmtDateTime } from "@/lib/labels";
import Status from "../status";

export default async function AdminRequests({ searchParams }) {
  const sp = await searchParams;
  const { supabase, profile } = await getSession();
  if (profile?.role !== "admin") redirect("/");
  const filter = STATUS[sp?.statut] ? sp.statut : "ouvertes";
  let q = supabase.from("requests").select("id,title,kind,status,created_at,updated_at, sites(name)").order("created_at", { ascending: true }).limit(200);
  q = filter === "ouvertes" ? q.in("status", ["recue", "en_cours", "a_valider"]) : q.eq("status", filter);
  const { data: requests } = await q;
  const { data: counts } = await supabase.from("requests").select("status");
  const n = s => (counts || []).filter(r => r.status === s).length;

  return (
    <>
      <h1>Toutes les demandes</h1>
      <p className="sub">Les plus anciennes en premier : traitez-les par lots.</p>
      <div className="row" style={{ marginBottom: 20 }}>
        <Link className={`btn small ${filter === "ouvertes" ? "primary" : ""}`} href="/admin">À traiter ({n("recue") + n("en_cours") + n("a_valider")})</Link>
        {Object.entries(STATUS).map(([k, v]) => <Link key={k} className={`btn small ${filter === k ? "primary" : ""}`} href={`/admin?statut=${k}`}>{v.label} ({n(k)})</Link>)}
      </div>
      {!requests?.length ? <div className="empty">Rien ici. 🎉</div> : (
        <div className="list">
          {requests.map(r => (
            <Link className="item" key={r.id} href={`/demandes/${r.id}`}>
              <div style={{ flex: 1, minWidth: 0 }}><div className="t">{r.title}</div><div className="m">{r.sites?.name} · {KINDS[r.kind]} · {fmtDateTime(r.created_at)}</div></div>
              <Status s={r.status} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
