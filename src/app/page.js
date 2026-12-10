import Link from "next/link";
import SectionFonctionnement from "@/components/SectionFonctionnement";

const etapes = [
  {
    titre: "1. Publiez ou cherchez",
    texte:
      "Un professionnel publie ses chutes de bois ou de métaux bruts. Un autre trouve la matière dont il a besoin, près de chez lui.",
  },
  {
    titre: "2. Commandez en ligne",
    texte:
      "L’acheteur commande sur la plateforme. Les frais de livraison sont partagés à parts égales entre le vendeur et l’acheteur.",
  },
  {
    titre: "3. Nous collectons et livrons",
    texte:
      "La marchandise est collectée chez le vendeur et livrée directement chez l’acheteur, sans entrepôt intermédiaire.",
  },
];

const points = [
  "Spécialisé dans le bois et les métaux bruts",
  "Réservé aux professionnels de l’Essonne et du sud de la Seine-et-Marne",
  "Livraison directe du vendeur vers l’acheteur",
  "Paiement sécurisé",
];

export default function Home() {
  return (
    <>
    
      <section className="bg-white" style={{
        backgroundImage: "url('/bois.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 text-white">
          <p className="text-sm font-semibold uppercase tracking-wide">
            Économie circulaire locale pour les professionnels
          </p>
          <h1 className="mt-3 max-w-3xl font-titre text-3xl font-extrabold sm:text-5xl">
            Les chutes d’une entreprise deviennent les ressources d’une autre.
          </h1>
          <p className="mt-5 max-w-2xl text-lg">
            Le Stock D’à Côté met en relation les entreprises du bois et de la
            métallurgie pour vendre et acheter des chutes et surplus de
            matières premières brutes, avec la logistique intégrée.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/annonces"
              className="rounded-md bg-brand px-6 py-3 font-semibold text-anthracite hover:brightness-95"
            >
              Trouver des matières
            </Link>
            <Link
              href="/annonces/nouvelle"
               className="rounded-md bg-anthracite px-6 py-3 font-semibold text-fond hover:brightness-95"
            >
              Vendre mes chutes
            </Link>
          </div>
        </div>
      </section>

      <SectionFonctionnement />

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-titre text-2xl font-bold sm:text-3xl">
          Comment ça marche
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {etapes.map((e) => (
            <div key={e.titre} className="rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-4 h-1.5 w-12 rounded bg-brand" />
              <h3 className="font-titre font-bold">{e.titre}</h3>
              <p className="mt-2 text-sm leading-relaxed">{e.texte}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-titre text-2xl font-bold">
            Ce qui nous distingue
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p} className="rounded-md bg-white/60 px-4 py-3 font-medium">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}