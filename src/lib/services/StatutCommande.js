export class StatutCommande {
  static ETAPES = [
    { statut: "creee", libelle: "Commande créée", detail: "" },
    {
      statut: "payee",
      libelle: "Paiement reçu",
      detail: "Fonds bloqués jusqu’à la livraison (simulation)",
    },
    {
      statut: "collectee",
      libelle: "Marchandise collectée",
      detail: "Contrôle visuel chez le vendeur (simulation)",
    },
    {
      statut: "en_livraison",
      libelle: "En cours de livraison",
      detail: "Livraison directe, sans entrepôt (simulation)",
    },
    {
      statut: "livree",
      libelle: "Livrée",
      detail: "Marchandise remise à l’acheteur",
    },
    { statut: "confirmee", libelle: "Réception confirmée", detail: "" },
    {
      statut: "reversee",
      libelle: "Paiement reversé au vendeur",
      detail: "Simulation",
    },
  ];

  // Statuts que la console de démonstration sait faire avancer
  static SIMULABLES = ["payee", "collectee", "en_livraison"];

  static indice(statut) {
    return this.ETAPES.findIndex((e) => e.statut === statut);
  }

  static libelle(statut) {
    return this.ETAPES.find((e) => e.statut === statut)?.libelle ?? statut;
  }

  static peutEtreSimule(statut) {
    return this.SIMULABLES.includes(statut);
  }

  // Libellé de l'étape qui suivra, utilisé sur le bouton de la console
  static libelleSuivant(statut) {
    const i = this.indice(statut);
    return i >= 0 && i + 1 < this.ETAPES.length
      ? this.ETAPES[i + 1].libelle
      : "";
  }
}