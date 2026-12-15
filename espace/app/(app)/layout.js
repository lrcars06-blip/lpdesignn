import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";

export default async function AppLayout({ children }) {
  const { user, profile } = await getSession();
  if (!user) redirect("/login");
  const admin = profile?.role === "admin";
  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" className="brand"><span className="mark">LP</span><span>Espace client</span></Link>
        <Link className="nav" href="/">Accueil</Link>
        <Link className="nav" href="/demandes/nouvelle">Nouvelle demande</Link>
        <Link className="nav" href="/stats">Statistiques</Link>
        {admin && <>
          <p className="sep">Administration</p>
          <Link className="nav" href="/admin">Toutes les demandes</Link>
          <Link className="nav" href="/admin/clients">Clients et sites</Link>
        </>}
        <div className="who">
          <b>{profile?.full_name || user.email}</b>
          {profile?.full_name && <span>{user.email}</span>}
          <form action="/auth/signout" method="post" style={{ marginTop: 8 }}>
            <button className="btn small">Se déconnecter</button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
