import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { COMMUNES, RAYON_COMMUNE_KM } from "@/lib/communes";
import { slugify } from "@/lib/slugify";

// Page « Louer près de chez vous » : la liste de toutes les pages commune.
// Elle aide Google à trouver chaque page et le visiteur à choisir la sienne.

export const metadata: Metadata = {
  title: "Location entre particuliers en Haute-Marne, commune par commune",
  description:
    "Saint-Dizier, Chaumont, Langres, Wassy, Joinville et les villages autour : trouvez les objets à louer près de chez vous sur Dépôt Malin.",
  alternates: { canonical: "/location-entre-particuliers" },
};

// Regroupement par secteur, du nord au sud du département.
const SECTEURS: { titre: string; communes: string[] }[] = [
  {
    titre: "Saint-Dizier et alentours",
    communes: [
      "Saint-Dizier", "Bettancourt-la-Ferrée", "Chancenay", "Villiers-en-Lieu", "Valcourt", "Moëslains",
      "Hallignicourt", "Perthes", "Ancerville", "Roches-sur-Marne", "Chamouilley", "Eurville-Bienville",
      "Éclaron-Braucourt-Sainte-Livière", "Humbécourt", "Allichamps", "Louvemont",
    ],
  },
  {
    titre: "Vallée de la Blaise et Der",
    communes: ["Wassy", "Brousseval", "La Porte du Der", "Doulevant-le-Château"],
  },
  {
    titre: "Vallée de la Marne, de Chevillon à Bologne",
    communes: [
      "Bayard-sur-Marne", "Chevillon", "Rachecourt-sur-Marne", "Joinville", "Vecqueville",
      "Thonnance-lès-Joinville", "Poissons", "Doulaincourt-Saucourt", "Froncles", "Bologne",
    ],
  },
  {
    titre: "Chaumont, Langres et le sud",
    communes: [
      "Chaumont", "Biesles", "Châteauvillain", "Nogent", "Arc-en-Barrois", "Rolampont", "Val-de-Meuse",
      "Langres", "Chalindrey", "Villegusien-le-Lac", "Le Montsaugeonnais", "Fayl-Billot", "Bourbonne-les-Bains",
    ],
  },
];

export default function CommunesPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.depot-malin.fr";
  const parNom = new Map(COMMUNES.map((c) => [c.nom, c]));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Louer près de chez vous", item: `${siteUrl}/location-entre-particuliers` },
    ],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <JsonLd data={breadcrumb} />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-5xl">
        Louer près de chez vous, en Haute-Marne
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-gray-700">
        Choisissez votre commune : vous verrez les objets à louer à moins de {RAYON_COMMUNE_KM} km,
        chez vos voisins. Votre village n&apos;est pas dans la liste ? Prenez le plus proche, ou{" "}
        <Link href="/recherche" className="font-semibold text-brand-dark underline">
          faites une recherche
        </Link>
        .
      </p>

      {SECTEURS.map((secteur) => (
        <section key={secteur.titre} aria-labelledby={`secteur-${slugify(secteur.titre)}`} className="mt-10">
          <h2 id={`secteur-${slugify(secteur.titre)}`} className="text-2xl font-bold tracking-tight">
            {secteur.titre}
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {secteur.communes.map((nom) => {
              const c = parNom.get(nom);
              if (!c) return null;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/location-entre-particuliers/${c.slug}`}
                    className="block rounded-xl border bg-white px-4 py-3 hover:border-brand hover:bg-brand-50"
                  >
                    <span className="font-medium text-ink">Location à {c.nom}</span>{" "}
                    <span className="text-sm text-gray-600">({c.codePostal})</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
