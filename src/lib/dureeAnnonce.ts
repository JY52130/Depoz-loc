// Durée de mise en ligne d'une annonce.
// Décision du 12 décembre 2026 : publication gratuite et SANS limite de
// durée pour tout le monde (Poppins ne fait pas payer la publication).
// Toute annonce validée reçoit enLigneJusquau = null. L'ancien système
// (15 jours gratuits puis 2 € pour 30 jours) reste dans le code pour les
// annonces qui auraient encore une date de fin : le script SQL
// ajout-relance-janvier.sql les remet toutes sans limite.
// Une annonce expirée garde le statut EN_LIGNE mais n'est plus visible :
// aucune tâche planifiée n'est nécessaire pour la masquer.
import type { BookingStatus, Prisma } from "@prisma/client";

export const JOURS_GRATUITS = 15;
export const JOURS_PROLONGATION = 30;
export const PRIX_PROLONGATION = 2; // euros
export const JOURS_RAPPEL_AVANT_EXPIRATION = 3;

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

/** Réservations qui prouvent que l'objet a été loué (paiement reçu). */
export const STATUTS_LOCATION_PAYEE: BookingStatus[] = ["EN_COURS", "RETOURNEE", "CLOTUREE", "LITIGE"];

/** Date de fin de mise en ligne : null, plus de limite de durée (12 décembre 2026). */
export function finPeriodeGratuite(): Date | null {
  return null;
}

/** Nouvelle date de fin après une prolongation de 30 jours. */
export function dateApresProlongation(enLigneJusquau: Date | null, maintenant: Date): Date {
  const depart = enLigneJusquau && enLigneJusquau > maintenant ? enLigneJusquau : maintenant;
  return new Date(depart.getTime() + JOURS_PROLONGATION * MS_PAR_JOUR);
}

export function estExpiree(enLigneJusquau: Date | null, maintenant: Date = new Date()): boolean {
  return enLigneJusquau != null && enLigneJusquau <= maintenant;
}

/** Vrai si l'annonce expire dans les 3 prochains jours. */
export function expireBientot(enLigneJusquau: Date | null, maintenant: Date = new Date()): boolean {
  if (enLigneJusquau == null || estExpiree(enLigneJusquau, maintenant)) return false;
  return enLigneJusquau.getTime() - maintenant.getTime() <= JOURS_RAPPEL_AVANT_EXPIRATION * MS_PAR_JOUR;
}

/** Filtre Prisma des annonces visibles par le public. */
export function annonceVisible(maintenant: Date = new Date()): Prisma.ListingWhereInput {
  return {
    statut: "EN_LIGNE",
    AND: [{ OR: [{ enLigneJusquau: null }, { enLigneJusquau: { gt: maintenant } }] }],
  };
}
