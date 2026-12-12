import Link from "next/link";
import { TitreAvecMalin } from "@/components/Malin";
import { FormulaireContact } from "@/components/FormulaireContact";
import { EMAIL_CONTACT, HORAIRES_TELEPHONE, TELEPHONE_AFFICHE, TELEPHONE_LIEN } from "@/lib/contactSite";

export const metadata = {
  title: "Contact",
  description: "Une question sur Dépôt Malin ? Appelez-nous ou écrivez-nous : on vous aide aussi à publier votre annonce.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <TitreAvecMalin titre="Contact" pose="contact" />
      <p className="mt-4 text-gray-700">
        Une question, un souci ? Avant d&apos;écrire, jetez un œil à la{" "}
        <Link href="/faq" className="font-medium text-brand underline hover:text-brand-dark">
          foire aux questions
        </Link>
        . Pour un problème sur une location en cours, signalez-le plutôt depuis la page de votre réservation : c&apos;est
        plus rapide.
      </p>
      <section aria-labelledby="titre-coordonnees" className="mt-6 rounded-2xl border bg-white p-5 shadow-sm">
        <h2 id="titre-coordonnees" className="text-lg font-semibold">
          Nous joindre directement
        </h2>
        <ul className="mt-3 space-y-2 text-gray-700">
          <li>
            Téléphone :{" "}
            <a href={TELEPHONE_LIEN} className="font-medium text-brand underline hover:text-brand-dark">
              {TELEPHONE_AFFICHE}
            </a>{" "}
            ({HORAIRES_TELEPHONE})
          </li>
          <li>
            E-mail :{" "}
            <a href={`mailto:${EMAIL_CONTACT}`} className="font-medium text-brand underline hover:text-brand-dark">
              {EMAIL_CONTACT}
            </a>
          </li>
        </ul>
        <p className="mt-3 text-sm text-gray-600">
          Pas à l&apos;aise avec Internet ? Appelez-nous : on vous aide à publier votre annonce, pas à pas.
        </p>
      </section>
      <FormulaireContact />
    </main>
  );
}
