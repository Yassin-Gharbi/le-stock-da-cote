// ⚠️ Valeurs de démonstration INVENTÉES pour simuler la fonctionnalité.
// Ce ne sont pas des références de marché : à remplacer par des données
// sourcées (cours des matières, prix observés sur la plateforme).
export class PriceRecommender {
  static PRIX_KG = {
    "Chêne": 1.8,
    "Hêtre": 1.4,
    "Sapin": 1.3,
    "Pin": 0.9,
    "Autre bois brut": 1.0,
    "Acier": 1.0,
    "Aluminium": 4.0,
    "Inox": 4.5,
    "Cuivre": 8.0,
    "Autre métal brut": 1.5,
  };

  static COEF_ETAT = { "Neuf": 1.1, "Bon état": 1.0, "État moyen": 0.75 };
  static MARGE = 0.2; // fourchette de ±20 %

  static estimer({ typeMatiere, poidsKg, etat }) {
    const prixKg = this.PRIX_KG[typeMatiere] ?? 1;
    const coef = this.COEF_ETAT[etat] ?? 1;
    const prix = poidsKg * prixKg * coef;
    return {
      recommande: Math.round(prix),
      min: Math.round(prix * (1 - this.MARGE)),
      max: Math.round(prix * (1 + this.MARGE)),
    };
  }
}