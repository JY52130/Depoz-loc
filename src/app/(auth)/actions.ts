"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adresseSite, cheminInterneSur, traduireErreurAuth } from "@/lib/auth/messagesErreur";

function erreurVers(page: string, message: string | undefined): never {
  redirect(`${page}?erreur=${encodeURIComponent(traduireErreurAuth(message))}`);
}

export async function connexion(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const destination = cheminInterneSur(String(formData.get("redirect") ?? ""));

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    erreurVers("/connexion", error.message);
  }

  revalidatePath("/", "layout");
  redirect(destination);
}

export async function inscription(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${adresseSite()}/auth/callback` },
  });

  if (error) {
    erreurVers("/inscription", error.message);
  }

  // Confirmation d'email activée dans Supabase : pas encore de session.
  // On demande au visiteur d'ouvrir le lien reçu par email.
  if (!data.session) {
    redirect("/inscription/verifie-tes-emails");
  }

  revalidatePath("/", "layout");
  redirect("/membre/tableau-de-bord");
}

export async function demanderNouveauMotDePasse(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${adresseSite()}/auth/callback?suite=/nouveau-mot-de-passe`,
  });

  // Par sécurité, on ne dit pas si l'email existe ou non : seul un
  // problème de limite d'envoi est signalé.
  if (error && /rate limit|too many|security purposes/i.test(error.message)) {
    erreurVers("/mot-de-passe-oublie", error.message);
  }

  redirect("/mot-de-passe-oublie?envoye=1");
}

export async function enregistrerNouveauMotDePasse(formData: FormData) {
  const supabase = await createClient();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (password !== confirmation) {
    redirect(`/nouveau-mot-de-passe?erreur=${encodeURIComponent("Les deux mots de passe ne sont pas identiques.")}`);
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    erreurVers("/nouveau-mot-de-passe", error.message);
  }

  revalidatePath("/", "layout");
  redirect("/membre/tableau-de-bord");
}

export async function deconnexion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
