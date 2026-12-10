// ⚠️ Toutes les valeurs ci-dessous sont des HYPOTHÈSES PROVISOIRES.
// Elles ne sont pas validées par le groupe ni par l'étude financière.
export class FeeCalculator {
  // Commission dégressive selon le poids total (hypothèse)
  static PALIERS = [
    { maxKg: 100, taux: 0.12 },
    { maxKg: 500, taux: 0.09 },
    { maxKg: Infinity, taux: 0.06 },
  ];

  // Frais de livraison (hypothèse) : base + distance + poids
  static FRAIS_BASE_EUR = 25;
  static EUR_PAR_KM = 1.2;
  static EUR_PAR_100KG = 2;

  // Part de la commission supportée par le vendeur (1 = 100 %).
  // Répartition de la commission non décidée : à valider avec le groupe.
  static PART_COMMISSION_VENDEUR = 1;
  static VERSION_GRILLE = "grille-provisoire-v0";

  static arrondir(n) {
    return Math.round(n * 100) / 100;
  }

  static tauxCommission(poidsKg) {
    return this.PALIERS.find((p) => poidsKg <= p.maxKg).taux;
  }

  static fraisLivraison(poidsKg, distanceKm) {
    return this.arrondir(
      this.FRAIS_BASE_EUR +
        this.EUR_PAR_KM * distanceKm +
        this.EUR_PAR_100KG * (poidsKg / 100)
    );
  }

  static calculer({ prixEur, poidsKg, distanceKm }) {
    const taux = this.tauxCommission(poidsKg);
    const commission = this.arrondir(prixEur * taux);
    const commissionVendeur = this.arrondir(commission * this.PART_COMMISSION_VENDEUR);
    const commissionAcheteur = this.arrondir(commission - commissionVendeur);

    const frais = this.fraisLivraison(poidsKg, distanceKm);
    const fraisVendeur = this.arrondir(frais / 2); // 50 % vendeur
    const fraisAcheteur = this.arrondir(frais - fraisVendeur); // 50 % acheteur

    return {
      tauxCommission: taux,
      commission,
      fraisLivraison: frais,
      fraisVendeur,
      fraisAcheteur,
      totalAcheteur: this.arrondir(prixEur + commissionAcheteur + fraisAcheteur),
      netVendeur: this.arrondir(prixEur - commissionVendeur - fraisVendeur),
      // Chiffre d'affaires de Restok sur cette transaction (≠ marge)
      revenuRestok: this.arrondir(commission + frais),
    };
  }
}