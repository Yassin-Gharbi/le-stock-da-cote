"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { StatutCommande } from "@/lib/services/StatutCommande";
import { formatPrix, formatPoids, formatDate } from "@/lib/format";


export default function SuiviCommande({ commandeId }) {
  const [commande, setCommande] = useState(null);
  const [etat, setEtat] = useState("chargement"); // chargement | ok | introuvable | erreur
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    const { data, error } = await supabase.rpc("lire_commande", {
      p_id: commandeId,
    });
    if (error) {
      // 22P02 : identifiant invalide
      setEtat(error.code === "22P02" ? "introuvable" : "erreur");
      return;
    }
    if (!data) {
      setEtat("introuvable");
      return;
    }
    setCommande(data);
    setEtat("ok");
  }, [commandeId]);

  // Chargement initial, puis actualisation toutes les 5 secondes
  useEffect(() => {
    charger();
    const minuterie = setInterval(charger, 5000);
    return () => clearInterval(minuterie);
  }, [charger]);

  async function confirmer() {
    setErreur("");
    setEnvoi(true);
    const { error } = await supabase.rpc("confirmer_reception", {
      p_id: commandeId,
    });
    if (error) setErreur("Confirmation impossible pour le moment. Réessayez.");
    await charger();
    setEnvoi(false);
  }

  if (etat === "chargement") return <p>Chargement du suivi…</p>;

  if (etat === "introuvable") {
    return (
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <p className="font-titre text-lg font-bold">Commande introuvable</p>
        <p className="mt-2 text-sm">
          Vérifiez le lien reçu lors de votre commande.{" "}
          <Link href="/annonces" className="underline">
            Retour aux annonces
          </Link>
        </p>
      </div>
    );
  }

  if (etat === "erreur") {
    return (
      <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
        Impossible de charger le suivi pour le moment. Réessayez dans un instant.
      </p>
    );
  }

  const indiceActuel = StatutCommande.indice(commande.statut);
  const terminee = commande.statut === "reversee";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-titre text-3xl font-extrabold">Suivi de commande</h1>
        <p className="mt-1 text-sm">
          Commande n° <span className="font-mono">{commande.id.slice(0, 8)}</span>{" "}
          · passée le {formatDate(commande.created_at)}
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow-sm">
        <p className="font-titre text-lg font-bold">{commande.matiere}</p>
        <p className="mt-1 text-sm">
          {formatPoids(commande.poids_kg)} · vendeur : {commande.vendeur_nom}
        </p>
        <p className="mt-1 text-sm">
          Trajet : {commande.vendeur_ville} → {commande.acheteur_ville} ·{" "}
          {commande.distance_km} km
        </p>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <p>
            Total payé par l’acheteur :{" "}
            <strong>{formatPrix(commande.total_acheteur_eur)}</strong>
          </p>
          <p>
            Le vendeur recevra :{" "}
            <strong>{formatPrix(commande.net_vendeur_eur)}</strong>
          </p>
        </div>
      </div>

      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h2 className="font-titre text-lg font-bold">Avancement</h2>
        <ol className="mt-4 space-y-5">
          {StatutCommande.ETAPES.map((e, i) => {
            const suivi = commande.suivis.find((s) => s.statut === e.statut);
            const fait = i <= indiceActuel;
            const courant = i === indiceActuel;
            return (
              <li key={e.statut} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    fait
                      ? "border-brand bg-brand text-anthracite"
                      : "border-anthracite/30 text-anthracite/40"
                  }`}
                >
                  {fait ? "✓" : ""}
                </span>
                <div className={fait ? "" : "text-anthracite/50"}>
                  <p className={courant ? "font-bold" : "font-medium"}>
                    {e.libelle}
                    {courant && !terminee && (
                      <span className="ml-2 rounded bg-brand px-2 py-0.5 text-xs font-semibold text-anthracite">
                        En cours
                      </span>
                    )}
                  </p>
                  {suivi && (
                    <p className="text-xs">{formatDate(suivi.date)}</p>
                  )}
                  {e.detail && <p className="text-xs">{e.detail}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {commande.statut === "livree" && (
        <div className="rounded-lg bg-brand/30 p-6">
          <p className="font-titre text-lg font-bold">Votre commande est arrivée</p>
          <p className="mt-2 text-sm">
            Vérifiez la marchandise, puis confirmez la réception. Le paiement
            sera alors reversé au vendeur.
          </p>
          <button
            type="button"
            onClick={confirmer}
            disabled={envoi}
            className="mt-4 rounded-md bg-brand px-6 py-3 font-semibold text-anthracite hover:brightness-95 disabled:opacity-60"
          >
            {envoi ? "Confirmation…" : "Confirmer la réception"}
          </button>
        </div>
      )}

      {terminee && (
        <div role="status" className="rounded-lg bg-white p-6 shadow-sm">
          <p className="font-titre text-lg font-bold">Transaction terminée</p>
          <p className="mt-2 text-sm">
            La réception a été confirmée et le paiement reversé au vendeur.
          </p>
        </div>
      )}

      {erreur && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {erreur}
        </p>
      )}
    <div>
      <Link href="/demo" className="rounded-md bg-brand px-4 py-2 font-semibold text-anthracite hover:brightness-95 disabled:opacity-60">
          Simuler le suivi de commande
        </Link>
    </div>
      <p className="text-xs">
        Prototype : la collecte et la livraison sont simulées depuis la console de démonstration. La page s’actualise automatiquement.
      </p>
    </div>
  );
}