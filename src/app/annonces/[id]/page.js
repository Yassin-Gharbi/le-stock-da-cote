import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatPrix, formatPoids, libelleCategorie } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FicheAnnonce({ params }) {
  const { id } = await params;
  const { data: a } = await supabase
    .from("annonces")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!a) notFound();

  const lignes = [
    ["Catégorie", libelleCategorie(a.categorie)],
    ["Matière", a.type_matiere],
    ["Quantité", a.quantite],
    ["Poids", formatPoids(a.poids_kg)],
    ["Dimensions", a.dimensions],
    ["État", a.etat],
    ["Localisation", `${a.ville} (${a.code_postal})`],
    ["Conditions de collecte", a.conditions_collecte || "Non précisées"],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/annonces" className="text-sm underline">
        ← Retour aux annonces
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex h-64 items-center justify-center rounded-lg bg-anthracite/5 text-anthracite/60">
            {a.photo_url ? (
              <img src={a.photo_url} alt={a.type_matiere} className="h-full w-full rounded-lg object-cover" />
            ) : (
              "Photo à venir (démo)"
            )}
          </div>

          <h1 className="mt-6 font-titre text-3xl font-extrabold">{a.type_matiere}</h1>
          {a.description && <p className="mt-3">{a.description}</p>}

          <dl className="mt-6 divide-y divide-anthracite/10 rounded-lg bg-white shadow-sm">
            {lignes.map(([label, valeur]) => (
              <div key={label} className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                <dt className="font-medium">{label}</dt>
                <dd className="col-span-2">{valeur}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="h-fit rounded-lg bg-white p-6 shadow-sm">
          <p className="text-sm">Prix demandé par le vendeur</p>
          <p className="font-titre text-3xl font-extrabold">{formatPrix(a.prix_eur)}</p>
          <p className="mt-4 text-sm">
            Vendeur : <span className="font-medium">{a.vendeur_nom}</span>
          </p>
          <Link
            href={`/commande/${a.id}`}
            className="mt-6 block rounded-md bg-brand px-4 py-3 text-center font-semibold text-anthracite hover:brightness-95"
          >
            Commander (simulation)
          </Link>
          <p className="mt-3 text-xs">
            Les frais de livraison et la commission seront détaillés à l’étape
            suivante. Annonce fictive de démonstration.
          </p>
        </aside>
      </div>
    </div>
  );
}