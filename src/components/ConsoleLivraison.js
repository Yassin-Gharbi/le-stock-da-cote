"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { StatutCommande } from "@/lib/services/StatutCommande";
import { formatDate } from "@/lib/format";

export default function ConsoleLivraison() {
  const [commandes, setCommandes] = useState(null);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(null);

  const charger = useCallback(async () => {
    const { data, error } = await supabase.rpc("lister_commandes_demo");
    if (error) {
      setErreur("Impossible de charger les commandes.");
      return;
    }
    setCommandes(data || []);
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  async function avancer(id) {
    setErreur("");
    setEnCours(id);
    const { error } = await supabase.rpc("avancer_commande", { p_id: id });
    if (error) setErreur("Cette étape ne peut pas être simulée.");
    await charger();
    setEnCours(null);
  }

  if (commandes === null && !erreur) return <p>Chargement…</p>;

  return (
    <div className="space-y-4">
      {erreur && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {erreur}
        </p>
      )}

      <button
        type="button"
        onClick={charger}
        className="rounded-md border-2 border-anthracite px-4 py-1 text-sm font-semibold hover:bg-anthracite hover:text-white"
      >
        Actualiser la liste
      </button>

      {commandes && commandes.length === 0 && (
        <p>Aucune commande pour le moment. Passez une commande de test.</p>
      )}

      {commandes?.map((c) => (
        <div
          key={c.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm"
        >
          <div className="text-sm">
            <p className="font-titre font-bold">
              {c.matiere} · n° <span className="font-mono">{c.id.slice(0, 8)}</span>
            </p>
            <p>
              Livraison à {c.acheteur_ville} · {formatDate(c.created_at)}
            </p>
            <p>
              Statut : <strong>{StatutCommande.libelle(c.statut)}</strong>
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 text-sm">
            {StatutCommande.peutEtreSimule(c.statut) ? (
              <button
                type="button"
                disabled={enCours === c.id}
                onClick={() => avancer(c.id)}
                className="rounded-md bg-brand px-4 py-2 font-semibold text-anthracite hover:brightness-95 disabled:opacity-60"
              >
                Simuler : {StatutCommande.libelleSuivant(c.statut)}
              </button>
            ) : c.statut === "livree" ? (
              <span>En attente de la confirmation de l’acheteur</span>
            ) : (
              <span>Terminée</span>
            )}
            <Link href={`/suivi/${c.id}`} className="underline">
              Voir le suivi
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}