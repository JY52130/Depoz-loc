import { redirect } from "next/navigation";
import { CarteAuth, classeBouton, classeChamp } from "@/components/CarteAuth";
import { createClient } from "@/lib/supabase/server";
import { enregistrerNouveauMotDePasse } from "../actions";

export const metadata = {
  title: "Nouveau mot de passe — Dépôt Malin",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const params = await searchParams;

  // On arrive ici depuis le lien de l'email : la session est déjà ouverte.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(
      `/mot-de-passe-oublie?erreur=${encodeURIComponent("Ce lien a expiré ou a déjà servi. Faites une nouvelle demande.")}`
    );
  }

  return (
    <CarteAuth titre="Choisir un nouveau mot de passe" erreur={params.erreur}>
      <form action={enregistrerNouveauMotDePasse} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Nouveau mot de passe (8 caractères minimum)
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={classeChamp}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Le même, une deuxième fois
          <input
            type="password"
            name="confirmation"
            required
            minLength={8}
            autoComplete="new-password"
            className={classeChamp}
          />
        </label>
        <button type="submit" className={classeBouton}>
          Enregistrer
        </button>
      </form>
    </CarteAuth>
  );
}
