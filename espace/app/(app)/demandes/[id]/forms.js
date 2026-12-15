"use client";
import { useActionState, useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import { addMessage, adminUpdate } from "./actions";
import { STATUS } from "@/lib/labels";

export function MessageForm({ id }) {
  const [state, action, pending] = useActionState(addMessage.bind(null, id), null);
  const ref = useRef(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="f" style={{ marginTop: 12 }}>
      <textarea name="body" placeholder="Une précision, une question…" style={{ minHeight: 70 }} required maxLength={3000} />
      {state?.error && <div className="alert err">{state.error}</div>}
      <div><button className="btn small" disabled={pending}>{pending ? "Envoi…" : "Envoyer"}</button></div>
    </form>
  );
}

export function AdminPanel({ req, userId }) {
  const [state, action, pending] = useActionState(adminUpdate.bind(null, req.id), null);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();
  async function uploadPreview(e) {
    const files = Array.from(e.target.files || []); if (!files.length) return;
    setUploading(true);
    const supabase = getBrowserClient();
    for (const f of files) {
      const path = `${req.site_id}/${req.id}/apercu-${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]+/g, "-")}`;
      const up = await supabase.storage.from("uploads").upload(path, f, { contentType: f.type || undefined });
      if (!up.error) await supabase.from("request_files").insert({ request_id: req.id, path, name: f.name, kind: "apercu", uploaded_by: userId });
    }
    setUploading(false); e.target.value = ""; router.refresh();
  }
  return (
    <div className="card" style={{ borderColor: "rgba(245,200,107,.35)" }}>
      <h2>Administration</h2>
      <form action={action} className="f">
        <div className="field"><label htmlFor="status">Statut</label>
          <select id="status" name="status" defaultValue={req.status}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
        <div className="field"><label htmlFor="preview_url">Lien d'aperçu (facultatif)</label>
          <input id="preview_url" name="preview_url" type="url" defaultValue={req.preview_url || ""} placeholder="https://…" /></div>
        <div className="field"><label htmlFor="note">Message au client (facultatif)</label>
          <textarea id="note" name="note" style={{ minHeight: 60 }} /></div>
        {state?.error && <div className="alert err">{state.error}</div>}
        {state?.ok && <div className="alert ok">Enregistré.</div>}
        <div><button className="btn primary small" disabled={pending}>{pending ? "…" : "Enregistrer"}</button></div>
      </form>
      <div className="field" style={{ marginTop: 18 }}><label htmlFor="apercu">Déposer un visuel à valider (post, vidéo, capture)</label>
        <input id="apercu" type="file" multiple accept="image/*,video/*" onChange={uploadPreview} disabled={uploading} />
        {uploading && <span className="dim">Envoi…</span>}</div>
    </div>
  );
}
