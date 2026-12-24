// Lien reçu par email (confirmation d'inscription, mot de passe oublié) :
// Supabase renvoie ici avec un code à échanger contre une session.
import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { cheminInterneSur } from "@/lib/auth/messagesErreur";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const suite = cheminInterneSur(searchParams.get("suite"));

  const supabase = await createClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  }

  if (ok) {
    return NextResponse.redirect(`${origin}${type === "recovery" ? "/nouveau-mot-de-passe" : suite}`);
  }

  const message = "Ce lien a expiré ou a déjà servi. Connectez-vous, ou faites une nouvelle demande.";
  return NextResponse.redirect(`${origin}/connexion?erreur=${encodeURIComponent(message)}`);
}
