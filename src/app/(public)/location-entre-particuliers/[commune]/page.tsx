import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Malin } from "@/components/Malin";
import { BadgeALaUne, classeCarte } from "@/components/BadgeALaUne";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { annonceVisible } from "@/lib/dureeAnnonce";
import { estMiseEnAvant } from "@/lib/miseEnAvant";
import { CATEGORIES } from "@/lib/categories";
import { EMAIL_CONTACT, HORAIRES_TELEPHONE, TELEPHONE_AFFICHE, TELEPHONE_LIEN } from "@/lib/contactSite";
import {
  COMMUNES,
  RAYON_COMMUNE_KM,
  communesVoisines,
  distanceKm,
  nomDepartement,
  situation,
  trouverCommune,
  type CommuneAvecSlug,
} from "@/lib/communes";

// Page « Location entre particuliers à [commune] » : une par commune de
// src/lib/communes.ts, pour le référencement local sur Google.
// Exemple : /location-entre-particuliers/wassy

export const revalidate = 3600;
export const dynamicParams = false;

type Props = { params: Promise<{ commune: string }> };

export function generateStaticParams() {
  return COMMUNES.map((c) => ({ commune: c.slug }));
}

// Objets courants à la campagne : on les cite dans le texte de chaque page.
const EXEMPLES = [
  { objet: "un motoculteur ou une fendeuse", categorie: "jardinage-exterieur" },
  { objet: "une bétonnière ou un échafaudage", categorie: "outillage-bricolage" },
  { objet: "un barnum, des tables et des bancs", categorie: "evenementiel-reception" },
  { objet: "une remorque", categorie: "auto-moto-velo" },
  { objet: "une poussette ou un lit parapluie", categorie: "bebe-enfant" },
];

/** Recherche « autour de » la commune (rayon RAYON_COMMUNE_KM). */
function lienRecherche(commune: CommuneAvecSlug, categorie?: string) {
  const parametres: Record<string, string> = {
    lat: String(commune.latitude),
    lng: String(commune.longitude),
    rayon: String(RAYON_COMMUNE_KM),
  };
  if (categorie) parametres.categorie = categorie;
  return `/recherche?${new URLSearchParams(parametres)}`;
}

async function annoncesAutour(commune: CommuneAvecSlug) {
  const annonces = await prisma.listing
    .findMany({
      where: annonceVisible(),
      select: {
        id: true,
        slug: true,
        titre: true,
        ville: true,
        latitude: true,
        longitude: true,
        misEnAvantJusquau: true,
        createdAt: true,
        category: { select: { nom: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 2000,
    })
    .catch(() => []);

  return annonces
    .map((a) => ({
      ...a,
      distance:
        a.latitude != null && a.longitude != null
          ? distanceKm(commune.latitude, commune.longitude, a.latitude, a.longitude)
          : a.ville && slugify(a.ville) === commune.slug
            ? 0
            : Infinity,
    }))
    .filter((a) => a.distance <= RAYON_COMMUNE_KM)
    .sort((a, b) => {
      // Annonces « À la une » d'abord, puis les plus proches.
      const une = Number(estMiseEnAvant(b.misEnAvantJusquau)) - Number(estMiseEnAvant(a.misEnAvantJusquau));
      return une !== 0 ? une : a.distance - b.distance;
    })
    .slice(0, 12);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { commune: slug } = await params;
  const commune = trouverCommune(slug);
  if (!commune) return { title: "Commune introuvable" };

  return {
    title: `Location entre particuliers à ${commune.nom} (${commune.codePostal})`,
    description: `Louez outils, matériel de jardin, barnum, remorque ou affaires de bébé chez vos voisins à ${commune.nom} et autour (${nomDepartement(commune)}). Publication gratuite, sans appli, livraison possible.`,
    alternates: { canonical: `/location-entre-particuliers/${commune.slug}` },
  };
}

export default async function CommunePage({ params }: Props) {
  const { commune: slug } = await params;
  const commune = trouverCommune(slug);
  if (!commune) notFound();

  const annonces = await annoncesAutour(commune);
  const voisines = communesVoisines(commune);
  const ouSituer = situation(commune);
  const departement = nomDepartement(commune);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.depot-malin.fr";
  const urlPage = `${siteUrl}/location-entre-particuliers/${commune.slug}`;

  const faq = [
    {
      question: `Comment louer un objet à ${commune.nom} ?`,
      reponse: `Cherchez l'objet sur Dépôt Malin, choisissez vos dates sur le calendrier et envoyez une demande au propriétaire. Le prix et la caution sont affichés à l'avance. Tout se fait sur le site, sans appli à installer.`,
    },
    {
      question: `Comment récupérer l'objet si j'habite à ${commune.nom} ?`,
      reponse: `Selon l'annonce : en main propre chez le propriétaire, chez un commerçant relais, ou livré chez vous si le propriétaire propose la livraison. Les annonces à moins de ${RAYON_COMMUNE_KM} km de ${commune.nom} sont affichées sur cette page.`,
    },
    {
      question: `Combien coûte la location entre particuliers ?`,
      reponse: `Le propriétaire fixe son prix. Le locataire paie 5 % de frais de service (1 € minimum), et rien du tout sur sa première location pendant l'offre de lancement. Publier une annonce est gratuit.`,
    },
    {
      question: `Je n'ai pas l'habitude d'Internet, quelqu'un peut m'aider ?`,
      reponse: `Oui. Appelez le ${TELEPHONE_AFFICHE} ${HORAIRES_TELEPHONE} ou écrivez à ${EMAIL_CONTACT} : on vous aide à louer ou à publier votre annonce.`,
    },
  ];

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Louer près de chez vous", item: `${siteUrl}/location-entre-particuliers` },
      { "@type": "ListItem", position: 3, name: commune.nom, item: urlPage },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.reponse },
    })),
  };

  return (
    <main>
      <JsonLd data={breadcrumb} />
      <JsonLd data={faqJsonLd} />

      <section className="bg-gradient-to-b from-brand-50 to-creme">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-6 px-4 pt-8 pb-12 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <nav aria-label="Fil d'Ariane" className="text-sm text-gray-600">
              <ol className="flex flex-wrap gap-1">
                <li>
                  <Link href="/" className="underline hover:text-brand-dark">Accueil</Link>
                  <span aria-hidden="true"> / </span>
                </li>
                <li>
                  <Link href="/location-entre-particuliers" className="underline hover:text-brand-dark">
                    Louer près de chez vous
                  </Link>
                  <span aria-hidden="true"> / </span>
                </li>
                <li aria-current="page">{commune.nom}</li>
              </ol>
            </nav>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink md:text-5xl">
              Location entre particuliers à {commune.nom}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-gray-700">
              {commune.nom} ({commune.codePostal}, {departement})
              {ouSituer ? `, ${ouSituer}` : ""}. Besoin de{" "}
              {EXEMPLES.slice(0, 3).map((e) => e.objet).join(", ")} pour quelques jours ?
              Louez-les à vos voisins au lieu de les acheter, ou gagnez de l&apos;argent avec
              les vôtres.
            </p>
            {commune.accroche && <p className="mt-3 max-w-2xl text-gray-700">{commune.accroche}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={lienRecherche(commune)}
                className="rounded-full bg-brand px-5 py-3 font-medium text-white transition-colors hover:bg-brand-dark"
              >
                Chercher un objet à {commune.nom}
              </Link>
              <Link
                href="/annoncer"
                className="rounded-full border border-brand bg-white px-5 py-3 font-medium text-brand-dark transition-colors hover:bg-brand-50"
              >
                Publier une annonce gratuite
              </Link>
            </div>
          </div>
          <Malin pose="livraison" hauteur={260} classeTaille="h-40 md:h-64" className="mx-auto -order-1 md:order-none" />
        </div>
      </section>

      <section aria-labelledby="titre-annonces" className="mx-auto max-w-6xl px-4 pt-12">
        <h2 id="titre-annonces" className="text-2xl font-bold tracking-tight">
          Annonces autour de {commune.nom}
        </h2>
        {annonces.length === 0 ? (
          <div className="mt-4 rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-gray-700">
              Pas encore d&apos;annonce à moins de {RAYON_COMMUNE_KM} km de {commune.nom}. Soyez le
              premier ! Les 100 premiers propriétaires deviennent <strong>membres fondateurs</strong> :
              aucune commission pendant 3 mois et une annonce mise à la une pendant un mois.
            </p>
            <Link href="/annoncer" className="mt-3 inline-block font-semibold text-brand-dark underline">
              Je publie mon annonce
            </Link>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {annonces.map((a) => (
              <li key={a.id} className={classeCarte(estMiseEnAvant(a.misEnAvantJusquau))}>
                {estMiseEnAvant(a.misEnAvantJusquau) && <BadgeALaUne />}
                <Link href={`/annonce/${a.slug}`} className="block font-medium hover:underline">
                  {a.titre}
                </Link>
                <p className="mt-1 text-sm text-gray-600">
                  {a.category.nom}
                  {a.ville ? ` · ${a.ville}` : ""}
                  {a.distance > 0.5 ? ` · à ${Math.round(a.distance)} km` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titre-categories" className="mx-auto max-w-6xl px-4 pt-12">
        <h2 id="titre-categories" className="text-2xl font-bold tracking-tight">
          Que louer à {commune.nom} ?
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link
                href={lienRecherche(commune, c.slug)}
                className="inline-block rounded-full border bg-white px-4 py-2 text-sm hover:border-brand hover:bg-brand-50"
              >
                {c.nom}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-faq" className="mx-auto max-w-6xl px-4 pt-12">
        <h2 id="titre-faq" className="text-2xl font-bold tracking-tight">
          Questions fréquentes
        </h2>
        <dl className="mt-4 space-y-4">
          {faq.map((f) => (
            <div key={f.question} className="rounded-2xl border bg-white p-5 shadow-sm">
              <dt className="font-semibold text-ink">{f.question}</dt>
              <dd className="mt-1 text-gray-700">{f.reponse}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-gray-700">
          Une question ? Appelez le{" "}
          <a href={TELEPHONE_LIEN} className="font-semibold text-brand-dark underline">
            {TELEPHONE_AFFICHE}
          </a>{" "}
          ({HORAIRES_TELEPHONE}) ou écrivez à{" "}
          <a href={`mailto:${EMAIL_CONTACT}`} className="font-semibold text-brand-dark underline">
            {EMAIL_CONTACT}
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="titre-voisines" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="titre-voisines" className="text-2xl font-bold tracking-tight">
          Louer aussi près de {commune.nom}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {voisines.map((v) => (
            <li key={v.slug}>
              <Link
                href={`/location-entre-particuliers/${v.slug}`}
                className="inline-block rounded-full border bg-white px-4 py-2 text-sm hover:border-brand hover:bg-brand-50"
              >
                {v.nom} <span className="text-gray-600">({Math.round(v.distance)} km)</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/location-entre-particuliers" className="mt-4 inline-block font-semibold text-brand-dark underline">
          Toutes les communes
        </Link>
      </section>
    </main>
  );
}
