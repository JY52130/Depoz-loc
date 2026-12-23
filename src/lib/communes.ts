// Pages « Location à [commune] » (planning de lancement, semaine du
// 21 décembre 2026) : une page par commune de Haute-Marne, pour que Google
// montre Dépôt Malin quand quelqu'un cherche « location remorque Wassy »,
// « louer barnum Joinville »…
//
// Noms, codes postaux et populations : base officielle des communes
// (paquet @etalab/decoupage-administratif, 2025).
// Coordonnées : centre approximatif de la commune (précision ± 1 km),
// suffisant pour chercher les annonces dans un rayon de RAYON_COMMUNE_KM.
//
// Pour ajouter une commune : ajouter une ligne ici, la page et le plan du
// site (sitemap) se créent tout seuls.

import { slugify } from "@/lib/slugify";

export type Commune = {
  nom: string;
  codePostal: string;
  /** Code du département (52 = Haute-Marne, 55 = Meuse). */
  departement: "52" | "55";
  population: number;
  latitude: number;
  longitude: number;
  /** Phrase propre à la commune, pour que chaque page soit unique. */
  accroche?: string;
};

/** Rayon (km) dans lequel on cherche les annonces autour d'une commune. */
export const RAYON_COMMUNE_KM = 15;

const LISTE: Commune[] = [
  // Saint-Dizier et alentours
  { nom: "Saint-Dizier", codePostal: "52100", departement: "52", population: 22858, latitude: 48.6383, longitude: 4.9497, accroche: "Plus grande ville de la Haute-Marne, Saint-Dizier et ses villages voisins forment le premier bassin de Dépôt Malin." },
  { nom: "Bettancourt-la-Ferrée", codePostal: "52100", departement: "52", population: 1802, latitude: 48.65, longitude: 4.97 },
  { nom: "Chancenay", codePostal: "52100", departement: "52", population: 1003, latitude: 48.67, longitude: 4.987 },
  { nom: "Villiers-en-Lieu", codePostal: "52100", departement: "52", population: 1469, latitude: 48.667, longitude: 4.896 },
  { nom: "Valcourt", codePostal: "52100", departement: "52", population: 596, latitude: 48.617, longitude: 4.905 },
  { nom: "Moëslains", codePostal: "52100", departement: "52", population: 467, latitude: 48.606, longitude: 4.88 },
  { nom: "Hallignicourt", codePostal: "52100", departement: "52", population: 238, latitude: 48.66, longitude: 4.859 },
  { nom: "Perthes", codePostal: "52100", departement: "52", population: 518, latitude: 48.644, longitude: 4.824 },
  { nom: "Ancerville", codePostal: "55170", departement: "55", population: 2569, latitude: 48.636, longitude: 5.023, accroche: "Juste de l'autre côté de la limite avec la Meuse, Ancerville vit au rythme de Saint-Dizier : les annonces de toute l'agglomération sont à quelques minutes." },
  { nom: "Roches-sur-Marne", codePostal: "52410", departement: "52", population: 582, latitude: 48.606, longitude: 5.03 },
  { nom: "Chamouilley", codePostal: "52410", departement: "52", population: 721, latitude: 48.6, longitude: 5.045, accroche: "Au bord de la Marne, Chamouilley est à un saut de Saint-Dizier comme d'Eurville-Bienville." },
  { nom: "Eurville-Bienville", codePostal: "52410", departement: "52", population: 1974, latitude: 48.583, longitude: 5.028, accroche: "Dans la vallée de la Marne, entre Saint-Dizier et Joinville, Eurville-Bienville a deux bassins d'annonces à portée de main." },
  { nom: "Éclaron-Braucourt-Sainte-Livière", codePostal: "52290", departement: "52", population: 2008, latitude: 48.588, longitude: 4.846, accroche: "Aux portes du lac du Der : pensez à louer canoë, tente ou glacière pour les beaux jours plutôt que de les acheter." },
  { nom: "Humbécourt", codePostal: "52290", departement: "52", population: 761, latitude: 48.578, longitude: 4.905 },
  { nom: "Allichamps", codePostal: "52130", departement: "52", population: 348, latitude: 48.565, longitude: 4.93 },
  { nom: "Louvemont", codePostal: "52130", departement: "52", population: 694, latitude: 48.544, longitude: 4.95 },
  // Vallée de la Blaise et Der
  { nom: "Wassy", codePostal: "52130", departement: "52", population: 2771, latitude: 48.499, longitude: 4.948, accroche: "Dans la vallée de la Blaise, Wassy est à vingt minutes de Saint-Dizier : de quoi trouver un outil chez un voisin sans faire la route jusqu'au magasin." },
  { nom: "Brousseval", codePostal: "52130", departement: "52", population: 615, latitude: 48.489, longitude: 4.97 },
  { nom: "La Porte du Der", codePostal: "52220", departement: "52", population: 2099, latitude: 48.479, longitude: 4.77, accroche: "Autour de Montier-en-Der et du lac du Der, on loue aussi bien du matériel de jardin que de quoi profiter du plein air." },
  { nom: "Doulevant-le-Château", codePostal: "52110", departement: "52", population: 370, latitude: 48.379, longitude: 4.92, accroche: "En haut de la vallée de la Blaise, loin des grands magasins : la location entre voisins prend tout son sens." },
  // Vallée de la Marne, de Chevillon à Bologne
  { nom: "Bayard-sur-Marne", codePostal: "52170", departement: "52", population: 1260, latitude: 48.553, longitude: 5.077 },
  { nom: "Chevillon", codePostal: "52170", departement: "52", population: 1244, latitude: 48.529, longitude: 5.135 },
  { nom: "Rachecourt-sur-Marne", codePostal: "52170", departement: "52", population: 739, latitude: 48.515, longitude: 5.105 },
  { nom: "Joinville", codePostal: "52300", departement: "52", population: 2915, latitude: 48.444, longitude: 5.141, accroche: "Ville du château du Grand Jardin, Joinville fait le lien entre le nord du département et Chaumont." },
  { nom: "Vecqueville", codePostal: "52300", departement: "52", population: 502, latitude: 48.458, longitude: 5.123 },
  { nom: "Thonnance-lès-Joinville", codePostal: "52300", departement: "52", population: 720, latitude: 48.46, longitude: 5.18 },
  { nom: "Poissons", codePostal: "52230", departement: "52", population: 618, latitude: 48.417, longitude: 5.217 },
  { nom: "Doulaincourt-Saucourt", codePostal: "52270", departement: "52", population: 731, latitude: 48.317, longitude: 5.2 },
  { nom: "Froncles", codePostal: "52320", departement: "52", population: 1369, latitude: 48.298, longitude: 5.146 },
  { nom: "Bologne", codePostal: "52310", departement: "52", population: 1833, latitude: 48.2, longitude: 5.142 },
  // Chaumont et le sud
  { nom: "Chaumont", codePostal: "52000", departement: "52", population: 20827, latitude: 48.111, longitude: 5.139, accroche: "Préfecture de la Haute-Marne, Chaumont et ses villages voisins forment le deuxième grand bassin de Dépôt Malin." },
  { nom: "Biesles", codePostal: "52340", departement: "52", population: 1342, latitude: 48.085, longitude: 5.292 },
  { nom: "Châteauvillain", codePostal: "52120", departement: "52", population: 1482, latitude: 48.032, longitude: 4.918, accroche: "Entre forêt et parc aux daims, Châteauvillain est une commune où l'on a souvent besoin d'outils pour le bois et le jardin." },
  { nom: "Nogent", codePostal: "52800", departement: "52", population: 3550, latitude: 48.03, longitude: 5.337, accroche: "Capitale de la coutellerie, Nogent a aussi ses bricoleurs : louez-leur vos outils contre quelques euros." },
  { nom: "Arc-en-Barrois", codePostal: "52210", departement: "52", population: 671, latitude: 47.95, longitude: 5.008, accroche: "Au milieu de la forêt d'Arc, une fendeuse ou une tronçonneuse louée pour un week-end rend bien service." },
  { nom: "Rolampont", codePostal: "52260", departement: "52", population: 1373, latitude: 47.953, longitude: 5.284 },
  { nom: "Val-de-Meuse", codePostal: "52140", departement: "52", population: 1801, latitude: 48.0, longitude: 5.496 },
  { nom: "Langres", codePostal: "52200", departement: "52", population: 7421, latitude: 47.862, longitude: 5.333, accroche: "Cité fortifiée et porte du pays des lacs, Langres est le grand rendez-vous du sud de la Haute-Marne." },
  { nom: "Chalindrey", codePostal: "52600", departement: "52", population: 2353, latitude: 47.803, longitude: 5.44, accroche: "Ville du rail, Chalindrey est à quelques minutes de Langres : un bon point de rencontre pour se remettre un objet." },
  { nom: "Villegusien-le-Lac", codePostal: "52190", departement: "52", population: 1000, latitude: 47.736, longitude: 5.315, accroche: "Au bord du lac de la Vingeanne, l'été se passe dehors : louez le matériel de camping ou de fête au lieu de l'acheter." },
  { nom: "Le Montsaugeonnais", codePostal: "52190", departement: "52", population: 1140, latitude: 47.679, longitude: 5.28 },
  { nom: "Fayl-Billot", codePostal: "52500", departement: "52", population: 1296, latitude: 47.781, longitude: 5.6, accroche: "Capitale de la vannerie, Fayl-Billot est entre Langres et Bourbonne : les annonces des deux côtés sont accessibles." },
  { nom: "Bourbonne-les-Bains", codePostal: "52400", departement: "52", population: 1958, latitude: 47.954, longitude: 5.748, accroche: "Station thermale, Bourbonne-les-Bains accueille aussi des curistes de passage : louer sur place évite de tout transporter." },
];

export type CommuneAvecSlug = Commune & { slug: string };

export const COMMUNES: CommuneAvecSlug[] = LISTE.map((c) => ({ ...c, slug: slugify(c.nom) }));

export function trouverCommune(slug: string): CommuneAvecSlug | undefined {
  return COMMUNES.find((c) => c.slug === slug);
}

/** Distance à vol d'oiseau, en kilomètres (formule de haversine). */
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Les communes de la liste les plus proches (hors elle-même). */
export function communesVoisines(commune: Commune, nombre = 6): (CommuneAvecSlug & { distance: number })[] {
  return COMMUNES.filter((c) => c.nom !== commune.nom)
    .map((c) => ({ ...c, distance: distanceKm(commune.latitude, commune.longitude, c.latitude, c.longitude) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, nombre);
}

/** Phrase de situation, calculée : « à 18 km de Saint-Dizier ». */
export function situation(commune: Commune): string {
  const villesRepere = COMMUNES.filter((c) => ["Saint-Dizier", "Chaumont", "Langres"].includes(c.nom));
  if (villesRepere.some((v) => v.nom === commune.nom)) return "";
  const plusProche = villesRepere
    .map((v) => ({ nom: v.nom, d: distanceKm(commune.latitude, commune.longitude, v.latitude, v.longitude) }))
    .sort((a, b) => a.d - b.d)[0];
  const km = Math.max(1, Math.round(plusProche.d));
  return `à environ ${km} km de ${plusProche.nom}`;
}

/** Département affiché : « Haute-Marne » ou « Meuse ». */
export function nomDepartement(commune: Commune): string {
  return commune.departement === "52" ? "Haute-Marne" : "Meuse";
}
