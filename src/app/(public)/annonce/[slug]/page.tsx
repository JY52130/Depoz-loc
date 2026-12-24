import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/prisma";
import { ReserverForm } from "@/components/ReserverForm";
import { AdSlot } from "@/components/AdSlot";
import { STATUTS_LOCATION_PAYEE, estExpiree } from "@/lib/dureeAnnonce";
import { offreLancementActive, premiereLocationOfferte } from "@/lib/offresLancement";
import { createClient } from "@/lib/supabase/server";
import { estProActif } from "@/lib/abonnementPro";
import { estIdentiteVerifiee } from "@/lib/verificationIdentite";
import { formatEuros } from "@/lib/formatEuros";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ erreur?: string }>;
};

// Offre de lancement : le visiteur connecté qui n'a encore rien loué ne paie
// pas de frais de service. Lecture seule (aucun compte créé ici).
async function fraisLocataireOfferts(): Promise<boolean> {
  if (!offreLancementActive()) return false;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const membre = await prisma.user.findUnique({ where: { supabaseAuthId: user.id }, select: { id: true } });
  if (!membre) return true;
  const locationsPayees = await prisma.booking.count({
    where: { locataireId: membre.id, statut: { in: STATUTS_LOCATION_PAYEE } },
  });
  return premiereLocationOfferte(locationsPayees);
}

async function getListing(slug: string) {
  return prisma.listing.findUnique({
    where: { slug },
    include: {
      category: true,
      proprietaire: { select: { nom: true, noteMoyenne: true, statut: true, nomEntreprise: true, proActifJusquau: true, identiteVerifieeLe: true, fondateurLe: true } },
      availabilities: true,
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) return { title: "Annonce introuvable" };

  return {
    title: listing.titre,
    description: listing.description.slice(0, 160),
    openGraph: {
      images: listing.photos.slice(0, 1),
    },
  };
}

const LABELS_REMISE: Record<string, string> = {
  P2P: "Main à main",
  POINT_RELAIS: "Chez un commerçant relais",
  LIVRAISON: "🚚 Livraison possible",
};

const euros = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €`;

export default async function AnnoncePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { erreur } = await searchParams;
  const listing = await getListing(slug);

  if (!listing || listing.statut !== "EN_LIGNE" || estExpiree(listing.enLigneJusquau)) {
    notFound();
  }

  // Commerçants relais proposés au locataire ; un mode n'est proposé que s'il
  // est vraiment possible (relais existants, prix de livraison renseigné).
  const relais = listing.modesRemise.includes("POINT_RELAIS")
    ? await prisma.relayPoint.findMany({ where: { actif: true }, orderBy: { ville: "asc" } })
    : [];
  const prixLivraison = listing.prixLivraison != null ? Number(listing.prixLivraison) : null;
  const modesProposes = listing.modesRemise.filter(
    (mode) => (mode !== "POINT_RELAIS" || relais.length > 0) && (mode !== "LIVRAISON" || prixLivraison != null)
  );

  const fraisOfferts = await fraisLocataireOfferts();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.depot-malin.fr";
  const prixAffiche = listing.prixJournee ?? listing.prixDemiJournee ?? listing.prixSemaine ?? listing.prixMois;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: listing.category.nom,
        item: `${siteUrl}/location/${listing.category.slug}`,
      },
      { "@type": "ListItem", position: 3, name: listing.titre, item: `${siteUrl}/annonce/${listing.slug}` },
    ],
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.titre,
    description: listing.description,
    image: listing.photos,
    category: listing.category.nom,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/annonce/${listing.slug}`,
      priceCurrency: "EUR",
      price: prixAffiche ? Number(prixAffiche) : undefined,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={productJsonLd} />

      <nav className="text-sm text-gray-500">
        <a href={`/location/${listing.category.slug}`} className="hover:underline">
          {listing.category.nom}
        </a>
      </nav>

      <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          {listing.photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {listing.photos.map((url: string) => (
                <div key={url} className="relative aspect-square w-full overflow-hidden rounded">
                  <Image
                    src={url}
                    alt={listing.titre}
                    fill
                    sizes="(max-width: 768px) 50vw, 300px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded bg-gray-100 text-gray-600">
              Aucune photo
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{listing.titre}</h1>
          <p className="mt-2 text-gray-600">{listing.description}</p>

          <div className="mt-6 rounded-xl border bg-white p-4 shadow-sm">
            <h2 className="font-medium">Tarifs</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              {listing.prixDemiJournee != null && <li>Demi-journée : {formatEuros(listing.prixDemiJournee)}</li>}
              {listing.prixJournee != null && <li>Journée : {formatEuros(listing.prixJournee)}</li>}
              {listing.prixSemaine != null && <li>Semaine : {formatEuros(listing.prixSemaine)}</li>}
              {listing.prixMois != null && <li>Mois : {formatEuros(listing.prixMois)}</li>}
            </ul>
            <p className="mt-3 text-sm text-gray-700">
              Caution demandée : <strong>{formatEuros(listing.montantCaution)}</strong>
            </p>
          </div>

          <div className="mt-4 rounded-xl border bg-white p-4 shadow-sm">
            <h2 className="font-medium">Mode(s) de remise</h2>
            <ul className="mt-2 text-sm text-gray-700">
              {modesProposes.map((mode) => (
                <li key={mode}>
                  {LABELS_REMISE[mode] ?? mode}
                  {mode === "LIVRAISON" &&
                    ` par le propriétaire : ${euros(prixLivraison!)} aller-retour, jusqu'à ${listing.distanceLivraisonKm} km${listing.ville ? ` autour de ${listing.ville}` : ""}`}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-xl border bg-white p-4 shadow-sm">
            <h2 className="font-medium">Propriétaire</h2>
            <p className="mt-2 text-sm text-gray-700">
              {estProActif(listing.proprietaire) && (
                <span className="mr-2 inline-block rounded bg-brand px-1.5 py-0.5 text-xs font-semibold text-white">
                  Pro
                </span>
              )}
              {(estProActif(listing.proprietaire) && listing.proprietaire.nomEntreprise) ||
                listing.proprietaire.nom ||
                "Membre Dépôt Malin"}
              {listing.proprietaire.statut === "PRO" && " · Professionnel"}
              {estIdentiteVerifiee(listing.proprietaire) && (
                <span className="ml-2 font-medium text-green-700">✓ Identité vérifiée</span>
              )}
              {listing.proprietaire.fondateurLe && (
                <span className="ml-2 inline-block rounded bg-accent-light px-1.5 py-0.5 text-xs font-semibold text-ink">
                  Membre fondateur
                </span>
              )}
              {listing.proprietaire.noteMoyenne != null && ` · Note ${listing.proprietaire.noteMoyenne}/5`}
            </p>
          </div>

          {erreur && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>
          )}

          {modesProposes.length === 0 ? (
            <p className="mt-6 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Cet objet ne peut pas être réservé pour le moment.
            </p>
          ) : (
            <ReserverForm
              listingId={listing.id}
              slug={listing.slug}
              modesRemise={modesProposes}
              relais={relais.map((r) => ({ id: r.id, nom: r.nom, adresse: `${r.adresse}, ${r.codePostal} ${r.ville}`, horaires: r.horaires }))}
              prixLivraison={prixLivraison}
              fraisOfferts={fraisOfferts}
              tarifs={{
                demiJournee: listing.prixDemiJournee != null ? Number(listing.prixDemiJournee) : undefined,
                journee: listing.prixJournee != null ? Number(listing.prixJournee) : undefined,
                semaine: listing.prixSemaine != null ? Number(listing.prixSemaine) : undefined,
                mois: listing.prixMois != null ? Number(listing.prixMois) : undefined,
              }}
            />
          )}

          <AdSlot slot="3234567890" />
        </div>
      </div>
    </main>
  );
}
