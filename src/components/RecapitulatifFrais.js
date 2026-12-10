import { formatPrix } from "@/lib/format";

function Ligne({ libelle, valeur, fort, detail }) {
  return (
    <div
      className={`flex items-start justify-between gap-4 py-2 text-sm ${
        fort ? "font-titre text-base font-bold" : ""
      }`}
    >
      <div>
        <p>{libelle}</p>
        {detail && <p className="text-xs font-normal">{detail}</p>}
      </div>
      <p className="shrink-0">{valeur}</p>
    </div>
  );
}

export default function RecapitulatifFrais({ annonce, calcul }) {
  const { frais, distanceKm } = calcul;
  const prix = Number(annonce.prix_eur);

  // Répartition de la commission, déduite des montants calculés
  const commissionAcheteur =
    Math.round((frais.totalAcheteur - prix - frais.fraisAcheteur) * 100) / 100;
  const commissionVendeur =
    Math.round((frais.commission - commissionAcheteur) * 100) / 100;
  const tauxAffiche = Math.round(frais.tauxCommission * 1000) / 10;

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
      <h2 className="font-titre text-lg font-bold">Récapitulatif</h2>

      <div className="mt-2 divide-y divide-anthracite/10">
        <Ligne libelle="Marchandise" valeur={formatPrix(prix)} />
        <Ligne
          libelle="Votre part de la livraison"
          detail={`Livraison de ${formatPrix(frais.fraisLivraison)} pour ${distanceKm} km, partagée à 50/50 avec le vendeur`}
          valeur={formatPrix(frais.fraisAcheteur)}
        />
        {commissionAcheteur > 0 && (
          <Ligne
            libelle="Votre part de la commission"
            valeur={formatPrix(commissionAcheteur)}
          />
        )}
        <Ligne
          libelle="Total à payer"
          valeur={formatPrix(frais.totalAcheteur)}
          fort
        />
      </div>

      <p className="mt-4 text-xs">
        Grille tarifaire provisoire, utilisée pour ce test : les taux et les
        frais ne sont pas définitifs.
      </p>
    </div>
  );
}