// Petit script de vérification des fonctions pures (aucune dépendance à la
// base de données) : caution auto-calculée et combinaison de tarifs.
// Lancer avec : npx tsx scripts/test-lib.ts
import { calculerCaution } from "../src/lib/caution";
import { calculerPrixLocation } from "../src/lib/tarifs";
import {
  construirePeriode,
  libellePeriode,
  nombreDemiJournees,
} from "../src/lib/periodeLocation";
import {
  dateApresProlongation,
  estExpiree,
  finPeriodeGratuite,
} from "../src/lib/dureeAnnonce";
import {
  dateApresMiseEnAvant,
  prixMiseEnAvant,
  trierMisesEnAvant,
} from "../src/lib/miseEnAvant";
import {
  finOffreLancement,
  lireDateOuverture,
  offreLancementActive,
  placeFondateurDisponible,
  dateALaUneFondateur,
  commissionOfferteAuFondateur,
} from "../src/lib/offresLancement";
import { bandeauEnCours, dateFormulaire, lienBandeauValide } from "../src/lib/bandeaux";
import {
  estProActif,
  finAvantagesPro,
  miseEnAvantOfferteDisponible,
  normaliserSiret,
  siretValide,
  tauxCommissionProprietaire,
} from "../src/lib/abonnementPro";
import {
  calculerCommissionLivraison,
  distanceKm,
  erreursOffreLivraison,
  montantReverseProprietaire,
} from "../src/lib/livraison";
import { notesAvecVerifications } from "../src/lib/etatDesLieux";
import { estIdentiteVerifiee, etatVerification, peutLancerVerification } from "../src/lib/verificationIdentite";
import {
  TAUX_COMMISSION_PROPRIETAIRE,
  arrondiCentimes,
  calculerFraisLocataire,
} from "../src/lib/constantesReservation";
import { CATEGORIES } from "../src/lib/categories";
import { verifierMessageContact } from "../src/lib/contact";
import { GUIDES_CATEGORIES } from "../src/lib/guidesCategories";
import { estFormule, lienPublicationValide, prixFormule } from "../src/lib/promotionReseaux";

function assertEqual(actual: unknown, expected: unknown, label: string) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "OK  " : "FAIL"} ${label} -> obtenu=${JSON.stringify(actual)} attendu=${JSON.stringify(expected)}`);
  if (!ok) process.exitCode = 1;
}

// --- Caution ---
assertEqual(calculerCaution(100, "< 1 an"), 90, "caution < 1 an");
assertEqual(calculerCaution(100, "1-3 ans"), 70, "caution 1-3 ans");
assertEqual(calculerCaution(100, "3-5 ans"), 50, "caution 3-5 ans");
assertEqual(calculerCaution(100, "> 5 ans"), 30, "caution > 5 ans");
assertEqual(calculerCaution(10, "> 5 ans"), 20, "caution plancher minimum");

// --- Tarification ---
const d = (s: string) => new Date(s + "T00:00:00Z");

assertEqual(
  calculerPrixLocation(d("2026-08-01"), d("2026-08-03"), { journee: 10 }).montant,
  30,
  "3 jours, journee seule"
);

assertEqual(
  calculerPrixLocation(d("2026-08-01"), d("2026-08-07"), { journee: 10, semaine: 50 }).montant,
  50,
  "7 jours, semaine avantageuse"
);

assertEqual(
  calculerPrixLocation(d("2026-08-01"), d("2026-08-10"), { journee: 10, semaine: 50 }).montant,
  80,
  "10 jours, semaine + jours"
);

assertEqual(
  calculerPrixLocation(d("2026-08-01"), d("2026-08-01"), { journee: 10 }).montant,
  10,
  "1 jour (meme date)"
);

// --- Commissions (10 % locataire, 1 € minimum ; 15 % propriétaire) ---
assertEqual(calculerFraisLocataire(25), 1.25, "frais locataire cafetière 25 € (5 %)");
assertEqual(calculerFraisLocataire(40), 2, "frais locataire 40 € (5 %)");
assertEqual(calculerFraisLocataire(10), 1, "frais locataire dès la 1re location : 1 € minimum");
assertEqual(arrondiCentimes(25 * TAUX_COMMISSION_PROPRIETAIRE), 2.5, "commission propriétaire 25 € (10 %)");
assertEqual(calculerFraisLocataire(5), 1, "frais locataire minimum 1 €");
assertEqual(calculerFraisLocataire(0), 0, "pas de frais sur 0 €");

// --- Durées de location (demi-journée / jours / semaines) ---
const periode = (saisie: Parameters<typeof construirePeriode>[0]) => {
  const r = construirePeriode(saisie);
  if ("erreur" in r) throw new Error(r.erreur);
  return r;
};

const matin = periode({ formule: "demi_journee", date: "2026-08-01", creneau: "matin" });
assertEqual(nombreDemiJournees(matin.dateDebut, matin.dateFin), 1, "matin = 1 demi-journée");
assertEqual(
  calculerPrixLocation(matin.dateDebut, matin.dateFin, { demiJournee: 6, journee: 10 }).montant,
  6,
  "prix d'une demi-journée"
);
assertEqual(libellePeriode(matin.dateDebut, matin.dateFin), "le 1 août 2026 (matin)", "libellé matin");

const apresMidi = periode({ formule: "demi_journee", date: "2026-08-01", creneau: "apres_midi" });
assertEqual(nombreDemiJournees(apresMidi.dateDebut, apresMidi.dateFin), 1, "après-midi = 1 demi-journée");
assertEqual(
  libellePeriode(apresMidi.dateDebut, apresMidi.dateFin),
  "le 1 août 2026 (après-midi)",
  "libellé après-midi"
);

const unJour = periode({ formule: "jours", date: "2026-08-01", dateFin: "2026-08-01" });
assertEqual(nombreDemiJournees(unJour.dateDebut, unJour.dateFin), 2, "un jour = 2 demi-journées");
assertEqual(
  calculerPrixLocation(unJour.dateDebut, unJour.dateFin, { demiJournee: 6, journee: 10 }).montant,
  10,
  "une journée coûte le tarif journée"
);

const troisJours = periode({ formule: "jours", date: "2026-08-01", dateFin: "2026-08-03" });
assertEqual(
  calculerPrixLocation(troisJours.dateDebut, troisJours.dateFin, { journee: 10 }).montant,
  30,
  "3 jours via le formulaire"
);

const uneSemaine = periode({ formule: "semaines", date: "2026-08-01", nbSemaines: 1 });
assertEqual(nombreDemiJournees(uneSemaine.dateDebut, uneSemaine.dateFin), 14, "1 semaine = 7 jours");
assertEqual(
  calculerPrixLocation(uneSemaine.dateDebut, uneSemaine.dateFin, { journee: 10, semaine: 50 }).montant,
  50,
  "prix d'une semaine"
);

const deuxSemaines = periode({ formule: "semaines", date: "2026-08-01", nbSemaines: 2 });
assertEqual(
  calculerPrixLocation(deuxSemaines.dateDebut, deuxSemaines.dateFin, { journee: 10, semaine: 50 }).montant,
  100,
  "prix de deux semaines"
);

assertEqual(
  construirePeriode({ formule: "jours", date: "2026-08-05", dateFin: "2026-08-01" }),
  { erreur: "La date de fin doit être après la date de début." },
  "date de fin avant le début refusée"
);
assertEqual(
  construirePeriode({ formule: "semaines", date: "2026-08-01", nbSemaines: 0 }),
  { erreur: "Choisissez entre 1 et 8 semaines." },
  "0 semaine refusée"
);
assertEqual(
  construirePeriode({ formule: "demi_journee", date: "2026-08-01" }),
  { erreur: "Choisissez le matin ou l'après-midi." },
  "demi-journée sans créneau refusée"
);

// --- Durée de mise en ligne des annonces (15 jours gratuits, +30 jours) ---
const t0 = new Date("2026-10-05T10:00:00Z");
assertEqual(finPeriodeGratuite(), null, "publication sans limite de durée");
assertEqual(
  dateApresProlongation(new Date("2026-10-08T10:00:00Z"), t0).toISOString(),
  "2026-11-07T10:00:00.000Z",
  "prolongation avant expiration : +30 jours après la fin prévue"
);
assertEqual(
  dateApresProlongation(new Date("2026-09-01T10:00:00Z"), t0).toISOString(),
  "2026-11-04T10:00:00.000Z",
  "prolongation après expiration : +30 jours à partir d'aujourd'hui"
);
assertEqual(estExpiree(new Date("2026-10-05T09:00:00Z"), t0), true, "annonce expirée");
assertEqual(estExpiree(new Date("2026-10-06T09:00:00Z"), t0), false, "annonce encore en ligne");
assertEqual(estExpiree(null, t0), false, "sans limite : jamais expirée");

// --- Annonce mise en avant (paliers 2 / 4 / 6 €, 7 jours) ---
assertEqual(prixMiseEnAvant({ prixJournee: 8 }), 2, "mise en avant : 8 €/jour → 2 €");
assertEqual(prixMiseEnAvant({ prixJournee: 10 }), 2, "mise en avant : 10 €/jour → 2 €");
assertEqual(prixMiseEnAvant({ prixJournee: "25.00" }), 4, "mise en avant : 25 €/jour (Decimal) → 4 €");
assertEqual(prixMiseEnAvant({ prixJournee: 45 }), 6, "mise en avant : 45 €/jour → 6 €");
assertEqual(prixMiseEnAvant({ prixDemiJournee: 8 }), 4, "mise en avant : demi-journée 8 € = 16 €/jour → 4 €");
assertEqual(prixMiseEnAvant({ prixSemaine: 280 }), 6, "mise en avant : semaine 280 € = 40 €/jour → 6 €");
assertEqual(
  dateApresMiseEnAvant(null, t0).toISOString(),
  "2026-10-12T10:00:00.000Z",
  "mise en avant : 7 jours à partir d'aujourd'hui"
);
assertEqual(
  trierMisesEnAvant(
    [
      { id: "a", misEnAvantJusquau: null },
      { id: "b", misEnAvantJusquau: new Date("2026-10-10T00:00:00Z") },
      { id: "c", misEnAvantJusquau: new Date("2026-10-01T00:00:00Z") },
    ],
    t0
  ).map((a) => a.id),
  ["b", "a", "c"],
  "annonces à la une en premier (expirée = normale)"
);

// --- Abonnement Pro ---
const pro = { statut: "PRO", proActifJusquau: new Date("2026-11-05T10:00:00Z") };
assertEqual(estProActif(pro, t0), true, "Pro : abonnement en cours");
assertEqual(estProActif({ ...pro, proActifJusquau: new Date("2026-10-01T00:00:00Z") }, t0), false, "Pro : abonnement terminé");
assertEqual(estProActif({ statut: "PARTICULIER", proActifJusquau: null }, t0), false, "Pro : particulier");
assertEqual(tauxCommissionProprietaire(true), 0.05, "Pro : commission 5 %");
assertEqual(tauxCommissionProprietaire(false), TAUX_COMMISSION_PROPRIETAIRE, "non Pro : commission 10 %");
assertEqual(TAUX_COMMISSION_PROPRIETAIRE, 0.1, "commission propriétaire 10 %");
assertEqual(normaliserSiret("732 829 320 00074"), "73282932000074", "SIRET : espaces retirés");
assertEqual(siretValide("73282932000074"), true, "SIRET valide (clé de Luhn)");
assertEqual(siretValide("73282932000075"), false, "SIRET : mauvaise clé refusée");
assertEqual(siretValide("1234"), false, "SIRET : trop court refusé");
assertEqual(siretValide("35600000000001"), true, "SIRET La Poste (règle spéciale)");
assertEqual(miseEnAvantOfferteDisponible(null, t0), true, "À la une offerte : jamais utilisée");
assertEqual(
  miseEnAvantOfferteDisponible(new Date("2026-09-20T10:00:00Z"), t0),
  false,
  "À la une offerte : déjà utilisée il y a 15 jours"
);
assertEqual(
  miseEnAvantOfferteDisponible(new Date("2026-09-05T10:00:00Z"), t0),
  true,
  "À la une offerte : de nouveau disponible après 30 jours"
);
const fin = Math.floor(new Date("2026-11-05T10:00:00Z").getTime() / 1000);
assertEqual(
  finAvantagesPro({ status: "active", items: { data: [{ current_period_end: fin }] } })?.toISOString(),
  "2026-11-05T10:00:00.000Z",
  "Pro : avantages jusqu'à la fin du mois payé"
);
assertEqual(
  finAvantagesPro({ status: "canceled", items: { data: [{ current_period_end: fin }] } }),
  null,
  "Pro : abonnement annulé = plus d'avantages"
);

// --- Badge « Identité vérifiée » ---
assertEqual(estIdentiteVerifiee({ identiteVerifieeLe: t0 }), true, "identité : vérifiée");
assertEqual(estIdentiteVerifiee({ identiteVerifieeLe: null }), false, "identité : pas vérifiée");
assertEqual(peutLancerVerification({ verificationIdentitePayee: false }, false), false, "identité : doit payer 2,99 €");
assertEqual(peutLancerVerification({ verificationIdentitePayee: true }, false), true, "identité : payé → peut lancer");
assertEqual(peutLancerVerification({ verificationIdentitePayee: false }, true), true, "identité : offerte aux Pros");
assertEqual(
  peutLancerVerification({ verificationIdentitePayee: true, identiteVerifieeLe: t0 }, false),
  false,
  "identité : déjà vérifiée → rien à relancer"
);

assertEqual(etatVerification("requires_input", false), "a_terminer", "identité : session pas terminée ≠ échec");
assertEqual(etatVerification("requires_input", true), "echec", "identité : erreur Stripe = échec");
assertEqual(etatVerification("verified", false), "verified", "identité : vérifiée");

// --- Livraison par le propriétaire ---
assertEqual(calculerCommissionLivraison(8), 0.8, "livraison : 10 % de 8 €");
assertEqual(calculerCommissionLivraison(3), 0.5, "livraison : minimum 0,50 €");
assertEqual(calculerCommissionLivraison(0.3), 0.3, "livraison : jamais plus que les frais");
assertEqual(calculerCommissionLivraison(0), 0, "livraison : gratuite = pas de commission");
assertEqual(erreursOffreLivraison(8, 15).length, 0, "livraison : offre valide");
assertEqual(erreursOffreLivraison(undefined, 15).length, 1, "livraison : prix manquant");
assertEqual(erreursOffreLivraison(8, 0).length, 1, "livraison : distance nulle refusée");
assertEqual(erreursOffreLivraison(80, 2.5).length, 2, "livraison : prix trop haut et distance non entière");
assertEqual(
  Math.round(distanceKm({ latitude: 48.6383, longitude: 4.9497 }, { latitude: 48.1113, longitude: 5.1392 })),
  60,
  "livraison : Saint-Dizier → Chaumont ≈ 60 km"
);
assertEqual(
  montantReverseProprietaire({ montantLocation: 20, commissionProprietaire: 3, fraisLivraison: 8, commissionLivraison: 0.8 }),
  24.2,
  "livraison : reversement location + livraison"
);
assertEqual(
  montantReverseProprietaire({ montantLocation: 20, commissionProprietaire: 3 }),
  17,
  "livraison : reversement sans livraison"
);

// --- État des lieux : liste de vérification ---
assertEqual(
  notesAvecVerifications("SORTIE", ["fonctionne", "accessoires", "propre", "dommage", "photos"], ""),
  "Vérifié : L'objet fonctionne toujours ; Tous les accessoires sont rendus ; L'objet est rendu propre ; Aucun nouveau dommage, ou dommages notés ci-dessous ; Des photos ont été prises sous tous les angles.",
  "état des lieux : tout coché"
);
assertEqual(
  notesAvecVerifications("ENTREE", ["teste"], " Rayure sur le capot "),
  "Vérifié : L'objet a été testé ensemble et il fonctionne.\nNon coché : Les accessoires, câbles et pièces prévus sont présents ; La notice est remise ou l'utilisation a été expliquée ; Aucun défaut visible (fil dénudé, rouille, pièce cassée), ou défauts notés ci-dessous ; Des photos ont été prises sous tous les angles.\nRayure sur le capot",
  "état des lieux : cases non cochées et remarques"
);
assertEqual(notesAvecVerifications("ENTREE", ["inconnu"], "").startsWith("Non coché"), true, "état des lieux : valeur inconnue ignorée");

// --- Promotion sur les réseaux sociaux ---
assertEqual(prixFormule("PUBLICATION"), "2,99 €", "promotion : prix publication");
assertEqual(prixFormule("PUBLICITE"), "9,90 €", "promotion : prix publicité");
assertEqual(estFormule("PUBLICITE"), true, "promotion : formule connue");
assertEqual(estFormule("AUTRE"), false, "promotion : formule inconnue refusée");
assertEqual(lienPublicationValide(" https://www.facebook.com/depotmalin/posts/1 "), "https://www.facebook.com/depotmalin/posts/1", "promotion : lien https accepté");
assertEqual(lienPublicationValide("http://facebook.com/x"), null, "promotion : lien http refusé");
assertEqual(lienPublicationValide("javascript:alert(1)"), null, "promotion : lien javascript refusé");
assertEqual(lienPublicationValide("pas un lien"), null, "promotion : texte refusé");

// --- Guides « Bien louer » : un guide complet par catégorie ---
for (const c of CATEGORIES) {
  const g = GUIDES_CATEGORIES[c.slug];
  assertEqual(Boolean(g && g.verifier.length && g.prevoir.length && g.proprietaire.length), true, `guide : ${c.slug}`);
}

// --- Formulaire de contact ---
{
  const ok = verifierMessageContact({ nom: " Jean ", email: " Jean@Exemple.FR ", sujet: "Autre", message: "Bonjour, une question." });
  assertEqual(ok.erreurs.length, 0, "contact : message valide");
  assertEqual(ok.valeur?.email, "jean@exemple.fr", "contact : e-mail nettoyé");
  const ko = verifierMessageContact({ nom: "", email: "pas-un-email", sujet: "Inventé", message: "court" });
  assertEqual(ko.erreurs.length, 4, "contact : 4 erreurs");
  assertEqual(ko.valeur, null, "contact : rien enregistré si erreur");
}

// --- Offres de lancement ---
{
  const ouverture = lireDateOuverture("2026-11-15")!;
  assertEqual(lireDateOuverture(undefined), null, "lancement : date vide");
  assertEqual(lireDateOuverture("15/11/2026"), null, "lancement : format refusé");
  assertEqual(finOffreLancement(ouverture).toISOString().slice(0, 10), "2027-02-15", "lancement : fin 3 mois après");
  assertEqual(offreLancementActive(null), true, "lancement : active avant l'ouverture");
  assertEqual(offreLancementActive(ouverture, new Date("2027-02-14T12:00:00Z")), true, "lancement : active pendant 3 mois");
  assertEqual(offreLancementActive(ouverture, new Date("2027-02-15T00:00:00Z")), false, "lancement : terminée ensuite");
  assertEqual(tauxCommissionProprietaire(false, true), 0, "lancement : 0 % fondateur particulier");
  assertEqual(tauxCommissionProprietaire(true, true), 0, "lancement : 0 % fondateur Pro");
  assertEqual(tauxCommissionProprietaire(false, false), 0.1, "lancement : 10 % hors fondateur");
  const fondeLe = new Date("2026-12-20T10:00:00Z");
  assertEqual(commissionOfferteAuFondateur(fondeLe, true), true, "fondateur : 0 % pendant l'offre");
  assertEqual(commissionOfferteAuFondateur(null, true), false, "non fondateur : commission normale pendant l'offre");
  assertEqual(commissionOfferteAuFondateur(fondeLe, false), false, "fondateur : commission normale après l'offre");
  assertEqual(placeFondateurDisponible(29), true, "fondateur : 30e place libre");
  assertEqual(placeFondateurDisponible(30), false, "fondateur : complet à 30");
  const t = new Date("2026-12-12T10:00:00Z");
  assertEqual(dateALaUneFondateur(null, t).toISOString(), "2027-01-11T10:00:00.000Z", "fondateur : 30 jours à la une");
}

// --- Bandeaux publicitaires ---
{
  const debut = dateFormulaire("2026-11-01")!;
  const fin = dateFormulaire("2026-11-07", true)!;
  assertEqual(dateFormulaire("2026-13-45"), null, "bandeau : date invalide");
  assertEqual(bandeauEnCours({ actif: true, debut, fin }, new Date("2026-11-07T20:00:00Z")), true, "bandeau : dernier jour inclus");
  assertEqual(bandeauEnCours({ actif: true, debut, fin }, new Date("2026-11-08T12:00:00Z")), false, "bandeau : terminé");
  assertEqual(bandeauEnCours({ actif: false, debut, fin }, new Date("2026-11-03T12:00:00Z")), false, "bandeau : arrêté");
  assertEqual(lienBandeauValide("https://garage-martin.fr"), "https://garage-martin.fr/", "bandeau : lien https");
  assertEqual(lienBandeauValide("javascript:alert(1)"), null, "bandeau : lien javascript refusé");
}

console.log("Terminé.");
