"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import { KINDS, WANTS } from "@/lib/labels";

const HINTS = {
  modification: "Horaires, prix, textes, photos",
  contenu: "Vos photos → posts et vidéos",
  bug: "Quelque chose ne marche pas",
  autre: "Une idée, une question",
};
const safe = n => n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-80) || "fichier";

export default function NewRequestForm({ sites, usage, userId, initialSite, initialKind }) {
  const router = useRouter();
  const [siteId, setSiteId] = useState(sites.some(s => s.id === initialSite) ? initialSite : sites[0].id);
  const [kind, setKind] = useState(KINDS[initialKind] ? initialKind : "modification");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const site = sites.find(s => s.id === siteId);
  const u = usage[siteId];
  const quotaReached = kind === "modification" && u.quota !== null && u.used >= u.quota;
  const noPlan = site.plan === "aucun" && kind === "modification";
  const pages = useMemo(() => site.pages?.length ? site.pages : ["Accueil"], [site]);

  async function onSubmit(e) {
    e.preventDefault(); setError("");
    const fd = new FormData(e.currentTarget);
    const title = String(fd.get("title") || "").trim();
    if (!title) { setError("Donnez un titre court à votre demande."); return; }
    setBusy(true);
    const supabase = getBrowserClient();
    const { data: req, error: err } = await supabase.from("requests").insert({
      site_id: siteId, author_id: userId, kind, title,
      page: fd.get("page") || null,
      current_content: fd.get("current_content") || null,
      new_content: fd.get("new_content") || null,
      wants: fd.getAll("wants"),
    }).select("id").single();
    if (err) {
      setBusy(false);
      setError(/QUOTA_ATTEINT/.test(err.message) ? "Vous avez utilisé vos 3 demandes de modification ce mois-ci. Passez au Gérant pour des demandes sans limite, ou attendez le mois prochain."
        : /SANS_ABONNEMENT/.test(err.message) ? "Les demandes de modification sont incluses dans les abonnements." : "L'envoi a échoué. Réessayez.");
      return;
    }
    for (const f of files) {
      const path = `${siteId}/${req.id}/${Date.now()}-${safe(f.name)}`;
      const up = await supabase.storage.from("uploads").upload(path, f, { contentType: f.type || undefined });
      if (!up.error) await supabase.from("request_files").insert({ request_id: req.id, path, name: f.name, uploaded_by: userId });
    }
    router.push(`/demandes/${req.id}?envoyee=1`);
    router.refresh();
  }

  return (
    <form className="f card" onSubmit={onSubmit}>
      {sites.length > 1 && (
        <div className="field"><label htmlFor="site">Site</label>
          <select id="site" value={siteId} onChange={e => setSiteId(e.target.value)}>{sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      )}
      <div className="field"><span className="lbl">Type de demande</span>
        <div className="kinds" role="radiogroup">
          {Object.entries(KINDS).map(([k, label]) => (
            <label className="kind" key={k}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} /><span>{label}<small>{HINTS[k]}</small></span></label>
          ))}
        </div>
      </div>
      {kind === "modification" && u.quota !== null && (
        <div className={`alert ${quotaReached ? "err" : "info"}`}>{u.used} / {u.quota} demandes de modification utilisées ce mois-ci.</div>
      )}
      {noPlan && <div className="alert err">Les demandes de modification sont incluses dans les abonnements.</div>}

      <div className="field"><label htmlFor="title">En une phrase</label>
        <input id="title" name="title" type="text" maxLength={140} required placeholder={kind === "contenu" ? "Ex. : chantier terminé à Verdun" : "Ex. : horaires de Noël"} /></div>

      {kind === "modification" && <>
        <div className="field"><label htmlFor="page">Page concernée</label>
          <select id="page" name="page">{pages.map(p => <option key={p}>{p}</option>)}<option>Autre</option></select></div>
        <div className="field"><label htmlFor="current_content">Ce qui est écrit aujourd'hui (facultatif)</label>
          <textarea id="current_content" name="current_content" style={{ minHeight: 70 }} placeholder="Copiez le texte actuel si vous l'avez sous la main" /></div>
      </>}

      <div className="field"><label htmlFor="new_content">{kind === "modification" ? "Ce qui doit apparaître à la place" : kind === "contenu" ? "Racontez en deux lignes" : "Décrivez"}</label>
        <textarea id="new_content" name="new_content" maxLength={5000} /></div>

      {kind === "contenu" && (
        <div className="field"><span className="lbl">J'en veux</span>
          <div className="chips">{Object.entries(WANTS).map(([k, l]) => <label className="chip" key={k}><input type="checkbox" name="wants" value={k} defaultChecked={k === "post"} /><span>{l}</span></label>)}</div></div>
      )}

      <div className="field"><label htmlFor="files">Photos, vidéos ou documents (facultatif)</label>
        <input id="files" type="file" multiple accept="image/*,video/*,application/pdf" onChange={e => setFiles(Array.from(e.target.files || []))} />
        {files.length > 0 && <span className="dim">{files.length} fichier(s) · {(files.reduce((a, f) => a + f.size, 0) / 1048576).toFixed(1)} Mo</span>}</div>

      {error && <div className="alert err">{error}</div>}
      <div className="row"><button className="btn primary" disabled={busy || quotaReached || noPlan}>{busy ? "Envoi en cours…" : "Envoyer la demande"}</button>
        <span className="dim">Vous serez prévenu à chaque étape.</span></div>
    </form>
  );
}
