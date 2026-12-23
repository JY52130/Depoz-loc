"use server";

import { revalidatePath } from "next/cache";
import { exigerAdmin } from "@/lib/exigerAdmin";
import { prisma } from "@/lib/prisma";
import { finPeriodeGratuite } from "@/lib/dureeAnnonce";
import { dateALaUneFondateur, placeFondateurDisponible } from "@/lib/offresLancement";
import { notifierAnnonceValidee } from "@/lib/email/notifications";

export async function approuverAnnonce(formData: FormData) {
  await exigerAdmin();
  const listingId = String(formData.get("listingId") ?? "");
  const annonce = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      misEnAvantJusquau: true,
      titre: true,
      slug: true,
      statut: true,
      proprietaire: { select: { id: true, email: true, statut: true, proActifJusquau: true, fondateurLe: true } },
    },
  });
  if (!annonce) return;
  const maintenant = new Date();

  // Offre de lancement « Membre fondateur » : à la première annonce validée
  // d'un membre, tant qu'il reste des places, badge, 30 jours « À la une »
  // et vérification d'identité offerte (comme si elle était payée).
  let devientFondateur = false;
  if (!annonce.proprietaire.fondateurLe) {
    const nombreFondateurs = await prisma.user.count({ where: { fondateurLe: { not: null } } });
    devientFondateur = placeFondateurDisponible(nombreFondateurs);
  }
  if (devientFondateur) {
    await prisma.user.update({ where: { id: annonce.proprietaire.id }, data: { fondateurLe: maintenant, verificationIdentitePayee: true } });
  }

  // Validation : en ligne sans limite de durée (voir dureeAnnonce.ts).
  await prisma.listing.update({
    where: { id: listingId },
    data: {
      statut: "EN_LIGNE",
      enLigneJusquau: finPeriodeGratuite(),
      ...(devientFondateur ? { misEnAvantJusquau: dateALaUneFondateur(annonce.misEnAvantJusquau, maintenant) } : {}),
    },
  });
  revalidatePath("/admin/utilisateurs-annonces");
  // Met à jour tout de suite les pages publiques (catégories, villes, fiches).
  revalidatePath("/", "layout");

  // Email au propriétaire seulement à la première validation.
  if (annonce.statut === "EN_ATTENTE_MODERATION") {
    await notifierAnnonceValidee({
      emailProprietaire: annonce.proprietaire.email,
      titreAnnonce: annonce.titre,
      slug: annonce.slug,
      devientFondateur,
    });
  }
}

export async function rejeterAnnonce(formData: FormData) {
  await exigerAdmin();
  const listingId = String(formData.get("listingId") ?? "");
  await prisma.listing.update({ where: { id: listingId }, data: { statut: "SUSPENDU" } });
  revalidatePath("/admin/utilisateurs-annonces");
  // Met à jour tout de suite les pages publiques (catégories, villes, fiches).
  revalidatePath("/", "layout");
}

export async function suspendreAnnonce(formData: FormData) {
  await exigerAdmin();
  const listingId = String(formData.get("listingId") ?? "");
  await prisma.listing.update({ where: { id: listingId }, data: { statut: "SUSPENDU" } });
  revalidatePath("/admin/utilisateurs-annonces");
  // Met à jour tout de suite les pages publiques (catégories, villes, fiches).
  revalidatePath("/", "layout");
}
