import Link from "next/link";
import { getSession } from "@/lib/supabase/server";
import { siteStats } from "@/lib/umami";

const EVENT_LABELS = { appel: "Clics sur « Appeler »", whatsapp: "Clics WhatsApp", devis: "Demandes de devis", formulaire: "Formulaires envoyés", itineraire: "Clics « Itinéraire »" };

function Kpi({ label, value, prev, suffix = "" }) {
  const diff = prev ? Math.round(((value - prev) / prev) * 100) : null;
  return (
    <div className="card kpi"><b>{value.toLocaleString("fr-FR")}{suffix}
      {diff !== null && <span className={`delta ${diff >= 0 ? "up" : "down"}`}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff)} %</span>}</b>
      <small>{label}</small></div>
  );
}

export default async function Stats({ searchParams }) {
  const sp = await searchParams;
  const { supabase } = await getSession();
  const { data: sites } = await supabase.from("sites").select("id,name,domain,umami_website_id").order("created_at");
  if (!sites?.length) return <><h1>Statistiques</h1><div className="empty">Aucun site rattaché à votre compte.</div></>;
  const site = sites.find(s => s.id === sp?.site) || sites[0];
  const days = [7, 30, 90].includes(Number(sp?.jours)) ? Number(sp.jours) : 30;
  const data = await siteStats(site.umami_website_id, days);

  const header = (
    <>
      <h1>Statistiques</h1>
      <p className="sub">{site.name}{site.domain ? ` · ${site.domain}` : ""} · {days} derniers jours</p>
      <div className="row" style={{ marginBottom: 22 }}>
        {sites.length > 1 && sites.map(s => <Link key={s.id} className={`btn small ${s.id === site.id ? "primary" : ""}`} href={`/stats?site=${s.id}&jours=${days}`}>{s.name}</Link>)}
        <span className="spacer" />
        {[7, 30, 90].map(d => <Link key={d} className={`btn small ${d === days ? "primary" : ""}`} href={`/stats?site=${site.id}&jours=${d}`}>{d} j</Link>)}
      </div>
    </>
  );
  if (!data) return <>{header}<div className="empty">La mesure d'audience de ce site est en cours d'installation. Les chiffres apparaîtront ici dès les premières visites.</div></>;
  if (data.error) return <>{header}<div className="empty">Statistiques momentanément indisponibles. Réessayez plus tard.</div></>;

  const { stats, series, pages, referrers, events } = data;
  const c = stats.comparison || {};
  const max = Math.max(1, ...series.map(p => p.y));
  const avg = stats.visits ? Math.round(stats.totaltime / stats.visits) : 0;
  const keyEvents = events.filter(e => EVENT_LABELS[e.x]);

  return (
    <>
      {header}
      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Kpi label="visiteurs" value={stats.visitors} prev={c.visitors} />
        <Kpi label="visites" value={stats.visits} prev={c.visits} />
        <Kpi label="pages vues" value={stats.pageviews} prev={c.pageviews} />
        <Kpi label="durée moyenne d'une visite" value={Math.round(avg / 60 * 10) / 10} suffix=" min" />
      </div>
      {keyEvents.length > 0 && (
        <div className="grid g3" style={{ marginBottom: 16 }}>
          {keyEvents.map(e => <div className="card kpi hl" key={e.x}><b>{e.y}</b><small>{EVENT_LABELS[e.x]}</small></div>)}
        </div>
      )}
      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Visites par jour</h2>
        <div className="bars">{series.map(p => <div key={p.x} style={{ height: `${(p.y / max) * 100}%` }} data-l={`${new Date(p.x).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} : ${p.y}`} />)}</div>
      </div>
      <div className="grid g2">
        <div className="card"><h2>Pages les plus vues</h2>
          <table className="t"><tbody>{pages.map(p => <tr key={p.x}><td>{p.x === "/" ? "Accueil" : p.x}</td><td style={{ textAlign: "right" }}>{p.y}</td></tr>)}</tbody></table></div>
        <div className="card"><h2>D'où viennent vos visiteurs</h2>
          {referrers.length ? <table className="t"><tbody>{referrers.map(p => <tr key={p.x}><td>{p.x || "Accès direct"}</td><td style={{ textAlign: "right" }}>{p.y}</td></tr>)}</tbody></table>
            : <p className="dim">Surtout des accès directs et des recherches Google.</p>}</div>
      </div>
    </>
  );
}
