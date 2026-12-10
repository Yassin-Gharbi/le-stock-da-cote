"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ZoneValidator } from "@/lib/services/ZoneValidator";
import { FeeCalculator } from "@/lib/services/FeeCalculator";
import { trouverCommune } from "@/lib/geocodage";
import RecapitulatifFrais from "@/components/RecapitulatifFrais";

const champ =
  "w-full rounded-md border border-anthracite/20 bg-white px-3 py-2 text-sm";

export default function FormulaireCommande({ annonce }) {
  const [f, setF] = useState({ nom: "", email: "", ville: "", cp: "" });
  const [calcul, setCalcul] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const [commandeId, setCommandeId] = useState(null);

  const maj = (e) => {
    setF({ ...f, [e.target.name]: e.target.value });
    setCalcul(null); // toute modification invalide le récapitulatif
  };

  async function calculer(e) {
    e.preventDefault();
    setErreur("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
      return setErreur("Adresse e-mail invalide.");
    }
    if (!/^\d{5}$/.test(f.cp)) {
      return setErreur("Le code postal doit contenir 5 chiffres.");
    }
    if (annonce.latitude == null || annonce.longitude == null) {
      return setErreur("La localisation du vendeur est incomplète : calcul impossible.");
    }

    setChargement(true);
    try {
      const lieu = await trouverCommune(f.ville, f.cp);

      if (!ZoneValidator.estDansLaZone(lieu.lat, lieu.lng, f.cp)) {
        throw new Error(
          "Cette commune est hors de notre zone d’intervention (Essonne, ou moins de 30 km autour de Melun)."
        );
      }

      const distanceKm =
        Math.round(
          ZoneValidator.distanceKm(
            annonce.latitude,
            annonce.longitude,
            lieu.lat,
            lieu.lng
          ) * 10
        ) / 10;

      const frais = FeeCalculator.calculer({
        prixEur: Number(annonce.prix_eur),
        poidsKg: Number(annonce.poids_kg),
        distanceKm,
      });

      setCalcul({ lieu, distanceKm, frais });
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  async function payer() {
    setErreur("");
    setChargement(true);
    const { lieu, distanceKm, frais } = calcul;

    try {
      // Simulation du temps de traitement d'un paiement
      await new Promise((r) => setTimeout(r, 1200));

      const { data, error } = await supabase.rpc("passer_commande", {
        p_annonce_id: annonce.id,
        p_acheteur_nom: f.nom.trim(),
        p_acheteur_email: f.email.trim().toLowerCase(),
        p_ville: f.ville.trim(),
        p_code_postal: f.cp,
        p_latitude: lieu.lat,
        p_longitude: lieu.lng,
        p_distance_km: distanceKm,
        p_taux: frais.tauxCommission,
        p_commission: frais.commission,
        p_frais_livraison: frais.fraisLivraison,
        p_frais_vendeur: frais.fraisVendeur,
        p_frais_acheteur: frais.fraisAcheteur,
        p_total_acheteur: frais.totalAcheteur,
        p_net_vendeur: frais.netVendeur,
        p_version_grille: FeeCalculator.VERSION_GRILLE,
      });

      if (error) {
        throw new Error(
          error.message.includes("indisponible")
            ? "Cette annonce vient d’être réservée par un autre acheteur."
            : "Commande impossible pour le moment. Réessayez dans un instant."
        );
      }
      setCommandeId(data);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  if (commandeId) {
    return (
      <div role="status" className="rounded-lg bg-white p-6 text-center shadow-sm">
        <p className="font-titre text-xl font-bold">Commande enregistrée (simulation)</p>
        <p className="mt-2 text-sm">
          Numéro de commande : <span className="font-mono">{commandeId.slice(0, 8)}</span>
        </p>
        <p className="mt-2 text-sm">
          Aucun paiement réel n’a été effectué. Dans la version réelle, les
          fonds seraient bloqués chez un prestataire de paiement jusqu’à la
          confirmation de réception.
        </p>
        <Link
          href={`/suivi/${commandeId}`}
          className="mt-5 inline-block rounded-md bg-brand px-6 py-3 font-semibold text-anthracite hover:brightness-95"
        >
          Suivre ma commande
        </Link>
        <p className="mt-3 text-xs">Conservez ce lien : il vous permettra de retrouver votre commande.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={calculer} className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
        <h2 className="font-titre text-lg font-bold">Votre entreprise</h2>
        <p className="text-xs">
          Prototype : vous pouvez saisir une entreprise et une adresse
          fictives.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nom" className="mb-1 block text-sm font-medium">
              Nom de l’entreprise
            </label>
            <input id="nom" name="nom" required value={f.nom} onChange={maj} className={champ} />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              E-mail
            </label>
            <input id="email" name="email" type="email" required value={f.email} onChange={maj} className={champ} />
          </div>
          <div>
            <label htmlFor="ville" className="mb-1 block text-sm font-medium">
              Commune de livraison
            </label>
            <input id="ville" name="ville" required value={f.ville} onChange={maj} className={champ} />
          </div>
          <div>
            <label htmlFor="cp" className="mb-1 block text-sm font-medium">
              Code postal
            </label>
            <input id="cp" name="cp" required inputMode="numeric" maxLength={5} value={f.cp} onChange={maj} className={champ} />
          </div>
        </div>

        <button
          type="submit"
          disabled={chargement}
          className="rounded-md border-2 border-anthracite px-5 py-2 font-semibold hover:bg-anthracite hover:text-white disabled:opacity-60"
        >
          {chargement && !calcul ? "Calcul en cours…" : "Calculer mes frais"}
        </button>
      </form>

      {calcul && (
        <>
          <RecapitulatifFrais annonce={annonce} calcul={calcul} />

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="font-titre text-lg font-bold">Paiement</h2>
            <p className="mt-2 text-sm">
              <strong>Paiement simulé :</strong> aucune donnée bancaire n’est
              demandée et aucun débit n’est effectué. Dans la version réelle,
              les fonds seraient conservés par un prestataire de paiement
              jusqu’à la confirmation de réception, puis reversés au vendeur.
            </p>
            <button
              type="button"
              onClick={payer}
              disabled={chargement}
              className="mt-4 rounded-md bg-brand px-6 py-3 font-semibold text-anthracite hover:brightness-95 disabled:opacity-60"
            >
              {chargement ? "Traitement du paiement…" : "Payer"}
            </button>
          </div>
        </>
      )}

      {erreur && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {erreur}
        </p>
      )}
    </div>
  );
}