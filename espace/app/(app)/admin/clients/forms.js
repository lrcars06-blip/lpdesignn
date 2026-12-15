"use client";
import { useActionState } from "react";
import { createClientAndSite, updateSite } from "./actions";
import { PLANS, RESEAUX } from "@/lib/labels";

const Opts = ({ map }) => Object.entries(map).map(([k, v]) => <option key={k} value={k}>{typeof v === "string" ? v : v.label}</option>);

export function NewClientForm() {
  const [state, action, pending] = useActionState(createClientAndSite, null);
  return (
    <form action={action} className="f card">
      <h2>Ajouter un client</h2>
      <div className="grid g2">
        <div className="field"><label htmlFor="n-email">E-mail du client</label><input id="n-email" name="email" type="email" required /></div>
        <div className="field"><label htmlFor="n-name">Nom du client</label><input id="n-name" name="full_name" type="text" /></div>
        <div className="field"><label htmlFor="n-site">Nom du site</label><input id="n-site" name="site_name" type="text" required /></div>
        <div className="field"><label htmlFor="n-domain">Domaine</label><input id="n-domain" name="domain" type="text" placeholder="exemple.fr" /></div>
        <div className="field"><label htmlFor="n-plan">Abonnement</label><select id="n-plan" name="plan" defaultValue="concierge"><Opts map={PLANS} /></select></div>
        <div className="field"><label htmlFor="n-res">Réseaux</label><select id="n-res" name="reseaux"><Opts map={RESEAUX} /></select></div>
        <div className="field"><label htmlFor="n-pages">Pages du site (séparées par des virgules)</label><input id="n-pages" name="pages" type="text" placeholder="Accueil, Horaires, Tarifs, Contact" /></div>
        <div className="field"><label htmlFor="n-umami">ID du site dans Umami</label><input id="n-umami" name="umami" type="text" /></div>
      </div>
      {state?.error && <div className="alert err">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}
      <div><button className="btn primary" disabled={pending}>{pending ? "…" : "Créer et inviter"}</button></div>
    </form>
  );
}

export function SiteRow({ site }) {
  const [state, action, pending] = useActionState(updateSite.bind(null, site.id), null);
  return (
    <form action={action} className="card f">
      <div className="row"><b>{site.name}</b><span className="dim">{site.profiles?.full_name || site.profiles?.email}</span></div>
      <div className="grid g3">
        <div className="field"><label>Abonnement</label><select name="plan" defaultValue={site.plan}><Opts map={PLANS} /></select></div>
        <div className="field"><label>Réseaux</label><select name="reseaux" defaultValue={site.reseaux}><Opts map={RESEAUX} /></select></div>
        <div className="field"><label>Domaine</label><input name="domain" type="text" defaultValue={site.domain || ""} /></div>
        <div className="field"><label>ID Umami</label><input name="umami" type="text" defaultValue={site.umami_website_id || ""} /></div>
      </div>
      <div className="field"><label>Pages</label><input name="pages" type="text" defaultValue={(site.pages || []).join(", ")} /></div>
      <div className="row"><button className="btn small" disabled={pending}>Enregistrer</button>
        {state?.ok && <span className="dim">{state.ok}</span>}{state?.error && <span className="dim">{state.error}</span>}</div>
    </form>
  );
}
