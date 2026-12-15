"use client";
import { useActionState } from "react";
import { sendLink } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(sendLink, null);
  if (state?.ok) {
    return <div className="alert ok">Si <b>{state.email}</b> correspond à un compte client, un lien de connexion vient d'y être envoyé. Ouvrez-le sur cet appareil.</div>;
  }
  return (
    <form action={action} className="f">
      <div className="field">
        <label htmlFor="email">Votre e-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder="vous@entreprise.fr" />
      </div>
      {state?.error && <div className="alert err">{state.error}</div>}
      <button className="btn primary" disabled={pending}>{pending ? "Envoi…" : "Recevoir mon lien de connexion"}</button>
    </form>
  );
}
