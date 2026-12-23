import { Logo } from "@/components/Logo";

// Cadre commun des pages de compte (connexion, inscription, mot de passe).
export function CarteAuth({ titre, erreur, info, children }: {
  titre: string;
  erreur?: string;
  info?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-gradient-to-b from-brand-50 to-white px-4 py-12">
      <Logo />
      <div className="mt-8 w-full max-w-sm rounded-2xl border bg-white p-8 shadow-lg shadow-brand/5">
        <h1 className="mb-6 text-2xl font-bold">{titre}</h1>
        {erreur && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {erreur}
          </p>
        )}
        {info && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
            {info}
          </p>
        )}
        {children}
      </div>
    </main>
  );
}

export const classeChamp = "rounded-lg border border-gray-500 px-3 py-2";
export const classeBouton =
  "rounded-lg bg-brand px-4 py-2 font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark";
