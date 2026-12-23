import { CarteAuth, classeBouton, classeChamp } from "@/components/CarteAuth";
import { connexion } from "../actions";

export const metadata = {
  title: "Connexion — Dépôt Malin",
};

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; redirect?: string }>;
}) {
  const params = await searchParams;

  return (
    <CarteAuth titre="Connexion" erreur={params.erreur}>
      <form action={connexion} className="flex flex-col gap-4">
        <input type="hidden" name="redirect" value={params.redirect ?? ""} />
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input type="email" name="email" required autoComplete="email" className={classeChamp} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Mot de passe
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="current-password"
            className={classeChamp}
          />
        </label>
        <button type="submit" className={classeBouton}>
          Se connecter
        </button>
      </form>

      <p className="mt-4 text-sm text-gray-700">
        <a href="/mot-de-passe-oublie" className="underline">
          Mot de passe oublié ?
        </a>
      </p>
      <p className="mt-2 text-sm text-gray-700">
        Pas encore de compte ?{" "}
        <a href="/inscription" className="underline">
          Créer un compte
        </a>
      </p>
    </CarteAuth>
  );
}
