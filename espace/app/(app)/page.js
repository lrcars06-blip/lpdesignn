import Link from "next/link";
import { getSession } from "@/lib/supabase/server";
import { monthlyUsage, quotaFor } from "@/lib/data";
import { KINDS, PLANS, RESEAUX, fmtDate } from "@/lib/labels";
import Status from "./status";

export default async function Home() {
  const { supabase, profile } = await getSession();
  const { data: sites } = await supabase.from("sites").select("*").order("created_at");
  const siteIds = (sites || []).map(s => s.id);
  const { data: requests } = siteIds.length
    ? await supabase.from("requests").select("id,title,kind,status,created_at,updated_at,site_id").in("site_id", siteIds).order("updated_at", { ascending: false }).limit(20)
    : { data: [] };
  const usage = await Promise.all((sites || []).map(s => monthlyUsage(supabase, s.id)));
  const toValidate = (requests || []).filter(r => r.status === "a_valider");
  const done = (requests || []).filter(r => r.status === "en_ligne").length;
  const firstName = (profile?.full_name || "").split(" ")[0];

  return (
    <>
      <h1>Bonjour{firstName ? ` ${firstName}` : ""} 👋</h1>
      <p className="sub">Tout ce qui concerne votre site, au même endroit.</p>

      {toValidate.length > 0 && (
        <div className="card hl" style={{ marginBottom: 20 }}>
          <div className="row"><b>{toValidate.length === 1 ? "Un aperçu attend votre validation" : `${toValidate.length} aperçus attendent votre validation`}</b><span className="spacer" />
            <Link className="btn primary small" href={`/demandes/${toValidate[0].id}`}>Voir</Link></div>
        </div>
      )}

      {!sites?.length && <div className="empty">Aucun site n'est encore rattaché à votre compte. LP Design s'en occupe : vous serez prévenu.</div>}

      <div className="grid g2" style={{ marginBottom: 32 }}>
        {(sites || []).map((s, i) => {
          const q = quotaFor(s);
          return (
            <div className="card" key={s.id}>
              <div className="row"><h2 style={{ margin: 0 }}>{s.name}</h2><span className="spacer" />
                {s.domain && <a className="dim" href={`https://${s.domain}`} target="_blank" rel="noopener">{s.domain} ↗</a>}</div>
              <p className="dim" style={{ margin: "6px 0 16px" }}>{PLANS[s.plan]?.label}{s.reseaux !== "aucun" ? ` · ${RESEAUX[s.reseaux]}` : ""}</p>
              <div className="grid g3">
                <div className="kpi"><b>{q === null ? usage[i] : `${usage[i]} / ${q}`}</b><small>demandes de modification ce mois-ci{q === null ? " (sans limite)" : ""}</small></div>
                <div className="kpi"><b>{done}</b><small>demandes mises en ligne</small></div>
              </div>
              <div className="row" style={{ marginTop: 18 }}>
                <Link className="btn primary small" href={`/demandes/nouvelle?site=${s.id}`}>Modifier mon site</Link>
                <Link className="btn small" href={`/demandes/nouvelle?site=${s.id}&type=contenu`}>Envoyer des photos</Link>
                <Link className="btn small" href={`/stats?site=${s.id}`}>Statistiques</Link>
              </div>
            </div>
          );
        })}
      </div>

      <h2>Vos demandes</h2>
      {!requests?.length ? <div className="empty">Aucune demande pour l'instant. <Link href="/demandes/nouvelle">Faire une première demande →</Link></div> : (
        <div className="list">
          {requests.map(r => (
            <Link className="item" href={`/demandes/${r.id}`} key={r.id}>
              <div style={{ flex: 1, minWidth: 0 }}><div className="t">{r.title}</div><div className="m">{KINDS[r.kind]} · {fmtDate(r.created_at)}</div></div>
              <Status s={r.status} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
