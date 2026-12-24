// Offres de lancement (décisions du 22 octobre, du 12 et du 24 décembre 2026) :
// - « Membre fondateur » : les 30 premiers membres dont une annonce est
//   validée reçoivent un badge, 30 jours « À la une », le badge
//   « Identité vérifiée » offert, et 0 % de commission propriétaire
//   pendant les 3 premiers mois du site ;
// - les locataires paient les frais de service (5 %, 1 € minimum) dès leur
//   première location : ils couvrent les frais Stripe, l'offre ne coûte
//   donc rien à Dépôt Malin (décision du 24 décembre 2026) ;
// - premier mois de l'abonnement Pro offert (essai gratuit Stripe) pendant
//   les 3 premiers mois.
// La date d'ouverture se règle dans Vercel (variable DATE_OUVERTURE_SITE,
// au format AAAA-MM-JJ), le jour où le site est ouvert au public. Tant
// qu'elle est vide, le site n'est pas encore ouvert : les offres s'appliquent
// déjà aux annonces publiées avant l'ouverture.
// Ce fichier ne doit dépendre ni de Prisma ni de Stripe (testé seul).

export const MOIS_OFFRE_LANCEMENT = 3;
export const NOMBRE_MEMBRES_FONDATEURS = 30;
export const JOURS_ESSAI_PRO = 30;
export const JOURS_A_LA_UNE_FONDATEUR = 30;

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

/** Fin de la mise « À la une » offerte à un nouveau membre fondateur. */
export function dateALaUneFondateur(misEnAvantJusquau: Date | null, maintenant: Date): Date {
  const depart = misEnAvantJusquau && misEnAvantJusquau > maintenant ? misEnAvantJusquau : maintenant;
  return new Date(depart.getTime() + JOURS_A_LA_UNE_FONDATEUR * MS_PAR_JOUR);
}

/**
 * Vrai si le propriétaire ne paie pas de commission : il est « Membre
 * fondateur » et l'offre de lancement est en cours.
 */
export function commissionOfferteAuFondateur(
  fondateurLe: Date | null | undefined,
  offreActive: boolean = offreLancementActive()
): boolean {
  return offreActive && fondateurLe != null;
}

/** Lit la date d'ouverture (AAAA-MM-JJ) ; null si vide ou invalide. */
export function lireDateOuverture(valeur: string | undefined = process.env.DATE_OUVERTURE_SITE): Date | null {
  if (!valeur || !/^\d{4}-\d{2}-\d{2}$/.test(valeur.trim())) return null;
  const date = new Date(`${valeur.trim()}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date de fin des offres : 3 mois après l'ouverture. */
export function finOffreLancement(dateOuverture: Date): Date {
  const fin = new Date(dateOuverture);
  fin.setUTCMonth(fin.getUTCMonth() + MOIS_OFFRE_LANCEMENT);
  return fin;
}

/** Vrai pendant les offres de lancement (et avant l'ouverture du site). */
export function offreLancementActive(
  dateOuverture: Date | null = lireDateOuverture(),
  maintenant: Date = new Date()
): boolean {
  if (dateOuverture == null) return true;
  return maintenant < finOffreLancement(dateOuverture);
}

/** Date de fin à afficher, ou null si le site n'est pas encore ouvert. */
export function dateFinOffreLancement(dateOuverture: Date | null = lireDateOuverture()): Date | null {
  return dateOuverture ? finOffreLancement(dateOuverture) : null;
}

/** Vrai s'il reste des places de « Membre fondateur ». */
export function placeFondateurDisponible(nombreFondateurs: number): boolean {
  return nombreFondateurs < NOMBRE_MEMBRES_FONDATEURS;
}
