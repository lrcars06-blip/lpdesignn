import LoginForm from "./form";

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <main className="login">
      <div className="card">
        <div className="row" style={{ marginBottom: 22 }}><span className="mark">LP</span><b>LP Design</b></div>
        <h1>Espace client</h1>
        <p className="sub">Pas de mot de passe : vous recevez un lien de connexion par e-mail.</p>
        {sp?.erreur && <div className="alert err" style={{ marginBottom: 16 }}>Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.</div>}
        <LoginForm />
      </div>
    </main>
  );
}
