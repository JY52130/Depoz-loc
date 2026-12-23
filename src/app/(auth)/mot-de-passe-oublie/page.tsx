import { CarteAuth, classeBouton, classeChamp } from "@/components/CarteAuth";
import { demanderNouveauMotDePasse } from "../actions";

export const metadata = {
  title: "Mot de passe oublié — Dépôt Malin",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; envoye?: string }>;
}) {
  const params = await searchParams;
  const info = params.envoye
    ? "Si un compte existe avec cette adresse, un email vient de partir. Cliquez sur le lien qu'il contient pour choisir un nouveau mot de passe."
    : undefined;

  return (
    <CarteAuth titre="Mot de passe oublié" erreur={params.erreur} info={info}>
      <form action={demanderNouveauMotDePasse} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Votre email
          <input type="email" name="email" required autoComplete="email" className={classeChamp} />
        </label>
        <button type="submit" className={classeBouton}>
          Recevoir un lien par email
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-700">
        <a href="/connexion" className="underline">
          Retour à la connexion
        </a>
      </p>
    </CarteAuth>
  );
}
