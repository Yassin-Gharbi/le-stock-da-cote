import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatPrix, formatPoids } from "@/lib/format";
import FormulaireCommande from "@/components/FormulaireCommande";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commander | Le Stock D’à Côté" };

export default async function CommanderPage({ params }) {
  const { id } = await params;
  const { data: a } = await supabase
    .from("annonces")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!a) notFound();

  return (
    <>
        <TraceurPage type="commande_ouverte" details={{ annonce_id: a.id }} />
        <div className="mx-auto max-w-3xl px-4 py-10">
        <Link href={`/annonces/${a.id}`} className="text-sm underline">
            ← Retour à l’annonce
        </Link>

        <h1 className="mt-4 font-titre text-3xl font-extrabold">Commander</h1>

        <div className="mt-6 rounded-lg bg-white p-6 shadow-sm">
            <p className="font-titre text-lg font-bold">{a.type_matiere}</p>
            <p className="mt-1 text-sm">
            {formatPoids(a.poids_kg)} · {a.dimensions} · {a.ville} ({a.code_postal})
            </p>
            <p className="mt-1 text-sm">Vendeur : {a.vendeur_nom}</p>
            <p className="mt-3 font-titre text-2xl font-bold">{formatPrix(a.prix_eur)}</p>
        </div>

        <div className="mt-6">
            {a.statut === "disponible" ? (
            <FormulaireCommande annonce={a} />
            ) : (
            <p className="rounded-lg bg-white p-6 shadow-sm">
                Cette annonce n’est plus disponible.{" "}
                <Link href="/annonces" className="underline">
                Voir les autres annonces
                </Link>
            </p>
            )}
        </div>
        </div>
    </>
  );
}