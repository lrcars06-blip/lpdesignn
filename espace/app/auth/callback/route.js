import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Lien magique / invitation : échange le code contre une session.
export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const supabase = await createClient();
  let error = null;
  if (code) ({ error } = await supabase.auth.exchangeCodeForSession(code));
  else if (tokenHash && type) ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  else error = new Error("missing");
  return NextResponse.redirect(new URL(error ? "/login?erreur=1" : "/", url.origin));
}
