import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { signFiles } from "@/lib/data";
import { KINDS, WANTS, STATUS_ORDER, STATUS, fmtDateTime } from "@/lib/labels";
import Status from "../../status";
import { approve } from "./actions";
import { MessageForm, AdminPanel } from "./forms";

function Files({ files }) {
  return (
    <div className="thumbs">
      {files.map(f => (
        <a key={f.id} href={f.url || "#"} target="_blank" rel="noopener" title={f.name}>
          {f.isImage && f.url ? <img src={f.url} alt={f.name} /> : <span className="file">{f.name}</span>}
        </a>
      ))}
    </div>
  );
}

export default async function RequestPage({ params, searchParams }) {
  const { id } = await params; const sp = await searchParams;
  const { supabase, user, profile } = await getSession();
  const { data: req } = await supabase.from("requests").select("*, sites(name, domain)").eq("id", id).single();
  if (!req) notFound();
  const [{ data: rawFiles }, { data: messages }] = await Promise.all([
    supabase.from("request_files").select("*").eq("request_id", id).order("created_at"),
    supabase.from("request_messages").select("*, profiles(full_name, email, role)").eq("request_id", id).order("created_at"),
  ]);
  const files = await signFiles(supabase, rawFiles || []);
  const clientFiles = files.filter(f => f.kind === "client"), previews = files.filter(f => f.kind === "apercu");
  const admin = profile?.role === "admin";
  const stepIdx = STATUS_ORDER.indexOf(req.status);

  return (
    <>
      <p className="dim"><Link href={admin ? "/admin" : "/"}>← Retour</Link></p>
      {sp?.envoyee && <div className="alert ok" style={{ marginBottom: 18 }}>Demande envoyée. Vous serez prévenu à chaque étape.</div>}
      <div className="row"><h1 style={{ margin: 0 }}>{req.title}</h1><Status s={req.status} /></div>
      <p className="sub" style={{ marginTop: 8 }}>{req.sites?.name} · {KINDS[req.kind]} · {fmtDateTime(req.created_at)}</p>

      {req.status !== "refusee" && (
        <div className="steps" aria-label="Avancement">
          {STATUS_ORDER.map((s, i) => <div key={s} className={i <= stepIdx ? "on" : ""}><i /><small>{STATUS[s].label}</small></div>)}
        </div>
      )}

      {req.status === "a_valider" && !admin && (
        <div className="card hl" style={{ marginBottom: 20 }}>
          <h2>Un aperçu attend votre validation</h2>
          {req.preview_url && <p><a href={req.preview_url} target="_blank" rel="noopener">Voir l'aperçu ↗</a></p>}
          {previews.length > 0 && <Files files={previews} />}
          <div className="row" style={{ marginTop: 16 }}>
            <form action={approve.bind(null, id)}><button className="btn primary">Je valide, vous pouvez publier</button></form>
            <span className="dim">Une retouche ? Écrivez-la dans la discussion ci-dessous.</span>
          </div>
        </div>
      )}

      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="grid">
          <div className="card">
            <h2>Votre demande</h2>
            {req.page && <p><span className="dim">Page :</span> {req.page}</p>}
            {req.current_content && <p className="old">{req.current_content}</p>}
            {req.new_content && <p style={{ whiteSpace: "pre-wrap" }}>{req.new_content}</p>}
            {req.wants?.length > 0 && <p className="dim">Souhaité : {req.wants.map(w => WANTS[w] || w).join(", ")}</p>}
            {clientFiles.length > 0 && <Files files={clientFiles} />}
          </div>
          {(admin || req.status !== "a_valider") && (previews.length > 0 || req.preview_url) && (
            <div className="card"><h2>Aperçu</h2>
              {req.preview_url && <p><a href={req.preview_url} target="_blank" rel="noopener">{req.preview_url} ↗</a></p>}
              {previews.length > 0 && <Files files={previews} />}
            </div>
          )}
          {admin && <AdminPanel req={req} userId={user.id} />}
        </div>

        <div className="card">
          <h2>Discussion</h2>
          <div className="thread">
            {!messages?.length && <p className="dim">Aucun message pour l'instant.</p>}
            {(messages || []).map(m => (
              <div key={m.id} className={`msg ${m.author_id === user.id ? "me" : ""}`}>
                <small>{m.profiles?.role === "admin" ? "LP Design" : (m.profiles?.full_name || m.profiles?.email)} · {fmtDateTime(m.created_at)}</small>
                <div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div>
              </div>
            ))}
          </div>
          <MessageForm id={id} />
        </div>
      </div>
    </>
  );
}
