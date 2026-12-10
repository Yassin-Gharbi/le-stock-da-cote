import Link from "next/link";
import { supabase } from "@/lib/supabase";
import AnnonceCard from "@/components/AnnonceCard";


export const dynamic = "force-dynamic";
export const metadata = { title: "Annonces | Le Stock D’à Côté" };

const un = (v) => (Array.isArray(v) ? v[0] : v) || "";

const champ =
  "w-full rounded-md border border-anthracite/20 bg-white px-3 py-2 text-sm";

export default async function AnnoncesPage({ searchParams }) {
  const params = await searchParams;
  const categorie = un(params.categorie);
  const q = un(params.q).trim();
  const poidsMax = un(params.poidsMax);
  const dept = un(params.dept);
  const tri = un(params.tri) || "recent";

  let requete = supabase
    .from("annonces")
    .select("*")
    .eq("statut", "disponible");

  if (categorie === "bois" || categorie === "metal")
    requete = requete.eq("categorie", categorie);
  if (q) requete = requete.ilike("type_matiere", `%${q}%`);
  if (Number(poidsMax) > 0) requete = requete.lte("poids_kg", Number(poidsMax));
  if (dept === "91" || dept === "77")
    requete = requete.like("code_postal", `${dept}%`);

  const tris = {
    recent: ["created_at", false],
    prix: ["prix_eur", true],
    prixDesc: ["prix_eur", false],
  };
  const [colonne, croissant] = tris[tri] || tris.recent;
  requete = requete.order(colonne, { ascending: croissant });

  const { data, error } = await requete;
  const annonces = data || [];

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-titre text-3xl font-extrabold">Annonces</h1>
        <p className="mt-2">
          Chutes et surplus de bois et de métaux bruts, en Essonne et dans le sud
          de la Seine-et-Marne.
        </p>

        <form
          method="get"
          className="mt-6 grid gap-4 rounded-lg bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label htmlFor="categorie" className="mb-1 block text-sm font-medium">
              Catégorie
            </label>
            <select id="categorie" name="categorie" defaultValue={categorie} className={champ}>
              <option value="">Toutes</option>
              <option value="bois">Bois</option>
              <option value="metal">Métal</option>
            </select>
          </div>
          <div>
            <label htmlFor="q" className="mb-1 block text-sm font-medium">
              Matière
            </label>
            <input id="q" name="q" defaultValue={q} placeholder="chêne, acier…" className={champ} />
          </div>
          <div>
            <label htmlFor="poidsMax" className="mb-1 block text-sm font-medium">
              Poids max (kg)
            </label>
            <input id="poidsMax" name="poidsMax" type="number" min="0" defaultValue={poidsMax} className={champ} />
          </div>
          <div>
            <label htmlFor="dept" className="mb-1 block text-sm font-medium">
              Département
            </label>
            <select id="dept" name="dept" defaultValue={dept} className={champ}>
              <option value="">Tous</option>
              <option value="91">Essonne (91)</option>
              <option value="77">Seine-et-Marne (77)</option>
            </select>
          </div>
          <div>
            <label htmlFor="tri" className="mb-1 block text-sm font-medium">
              Trier par
            </label>
            <select id="tri" name="tri" defaultValue={tri} className={champ}>
              <option value="recent">Plus récentes</option>
              <option value="prix">Prix croissant</option>
              <option value="prixDesc">Prix décroissant</option>
            </select>
          </div>
          <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-5">
            <button
              type="submit"
              className="rounded-md bg-brand px-5 py-2 font-semibold text-anthracite hover:brightness-95"
            >
              Filtrer
            </button>
            <Link href="/annonces" className="text-sm underline">
              Réinitialiser
            </Link>
          </div>
        </form>

        {error ? (
          <p className="mt-8">Erreur : {error.message}</p>
        ) : (
          <>
            <p className="mt-8 text-sm font-medium">
              {annonces.length} annonce{annonces.length > 1 ? "s" : ""}
            </p>
            {annonces.length === 0 ? (
              <p className="mt-4">Aucune annonce ne correspond à ces critères.</p>
            ) : (
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {annonces.map((a) => (
                  <AnnonceCard key={a.id} annonce={a} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}