import { CarteAuth, classeBouton, classeChamp } from "@/components/CarteAuth";
import { inscription } from "../actions";

export const metadata = {
  title: "Créer un compte — Dépôt Malin",
};

export default async function InscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const params = await searchParams;

  return (
    <CarteAuth titre="Créer un compte" erreur={params.erreur}>
      <form action={inscription} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input type="email" name="email" required autoComplete="email" className={classeChamp} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Mot de passe (8 caractères minimum)
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={classeChamp}
          />
        </label>
        <button type="submit" className={classeBouton}>
          Créer mon compte
        </button>
      </form>

      <p className="mt-4 text-sm text-gray-700">
        Le statut particulier/professionnel sera choisi lors de votre première
        mise en location.
      </p>

      <p className="mt-2 text-sm text-gray-700">
        Déjà un compte ? <a href="/connexion" className="underline">Se connecter</a>
      </p>
    </CarteAuth>
  );
}
