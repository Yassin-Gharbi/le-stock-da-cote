import Link from "next/link";
import { formatPrix, formatPoids, libelleCategorie } from "@/lib/format";

export default function AnnonceCard({ annonce }) {
  const estBois = annonce.categorie === "bois";
  return (
    <Link
      href={`/annonces/${annonce.id}`}
      className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative flex h-40 items-center justify-center bg-anthracite/5 text-sm text-anthracite/60">
        {annonce.photo_url ? (
          <img
            src={annonce.photo_url}
            alt={annonce.type_matiere}
            className="h-full w-full object-cover"
          />
        ) : (
          "Photo à venir (démo)"
        )}
        <span
          className={`absolute left-3 top-3 rounded px-2 py-1 text-xs font-semibold ${
            estBois ? "bg-brand text-anthracite" : "bg-anthracite text-white"
          }`}
        >
          {libelleCategorie(annonce.categorie)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-titre font-bold">{annonce.type_matiere}</h3>
        <p className="text-sm">
          {annonce.ville} ({annonce.code_postal})
        </p>
        <p className="line-clamp-2 text-sm">
          {formatPoids(annonce.poids_kg)} · {annonce.dimensions}
        </p>
        <p className="mt-auto pt-3 font-titre text-xl font-bold">
          {formatPrix(annonce.prix_eur)}
        </p>
      </div>
    </Link>
  );
}