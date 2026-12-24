// Traduction en français des messages d'erreur de Supabase Auth, pour que
// le visiteur comprenne quoi faire. Ce fichier ne dépend de rien (testé seul).

const TRADUCTIONS: { motif: RegExp; message: string }[] = [
  { motif: /invalid login credentials/i, message: "Email ou mot de passe incorrect." },
  { motif: /email not confirmed/i, message: "Votre adresse email n'est pas encore confirmée. Cliquez sur le lien reçu par email." },
  { motif: /user already registered|already been registered/i, message: "Un compte existe déjà avec cet email. Connectez-vous, ou utilisez « Mot de passe oublié »." },
  { motif: /password should be at least|password is too short/i, message: "Le mot de passe doit contenir au moins 8 caractères." },
  { motif: /weak password|password is known to be weak/i, message: "Ce mot de passe est trop facile à deviner. Choisissez-en un autre." },
  { motif: /rate limit|too many requests|security purposes/i, message: "Trop de tentatives. Patientez quelques minutes avant de réessayer." },
  { motif: /invalid email|unable to validate email|email address .* is invalid/i, message: "L'adresse email n'est pas valide." },
  { motif: /same.*password|should be different/i, message: "Le nouveau mot de passe doit être différent de l'ancien." },
  { motif: /expired|invalid.*(token|code|link)|otp/i, message: "Ce lien a expiré ou a déjà servi. Faites une nouvelle demande." },
];

export function traduireErreurAuth(message: string | null | undefined): string {
  if (!message) return "Une erreur est survenue. Réessayez dans un instant.";
  const trouve = TRADUCTIONS.find((t) => t.motif.test(message));
  return trouve ? trouve.message : "Une erreur est survenue. Réessayez dans un instant.";
}

/** Garde seulement un chemin interne au site (évite les redirections vers un autre site). */
export function cheminInterneSur(valeur: string | null | undefined, parDefaut = "/membre/tableau-de-bord"): string {
  if (!valeur || !valeur.startsWith("/") || valeur.startsWith("//") || valeur.startsWith("/\\")) return parDefaut;
  return valeur;
}

/** Adresse publique du site, sans « / » final. */
export function adresseSite(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
