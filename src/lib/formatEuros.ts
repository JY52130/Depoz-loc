// Affiche un montant à la française : « 52,50 € », « 10 € ».
// Ce fichier ne dépend de rien (testé seul).
export function formatEuros(montant: { toString(): string } | number | null | undefined): string {
  if (montant == null) return "—";
  const n = typeof montant === "number" ? montant : Number(montant.toString());
  if (!Number.isFinite(n)) return "—";
  const entier = Number.isInteger(n);
  return (
    new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: entier ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(n) + " €"
  );
}
