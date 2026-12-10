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

export default function SectionFonctionnement() {
  return (
    <section id="fonctionnement" className="mx-auto max-w-6xl px-4 py-14">
      <div className="grid items-start gap-10 lg:grid-cols-2">
        {/* Colonne de gauche : comment ça marche */}
        <div>
          <h2 className="font-titre text-2xl font-bold sm:text-3xl">
            Comment ça marche
          </h2>
          <div className="mt-8 space-y-4">
            {etapes.map((e) => (
              <div key={e.titre} className="rounded-lg bg-white p-5 shadow-sm">
                <div className="mb-3 h-1.5 w-12 rounded bg-brand" />
                <h3 className="font-titre font-bold">{e.titre}</h3>
                <p className="mt-2 text-sm leading-relaxed">{e.texte}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Colonne de droite : la vidéo */}
        <div>
          <h2 className="font-titre text-2xl font-bold sm:text-3xl">
            Le projet en vidéo
          </h2>
          <video
            className="mt-8 aspect-video w-full rounded-lg bg-anthracite shadow-sm"
            controls
            preload="metadata"
            playsInline
            poster="/video-poster.png"
          >
            <source src="/le-stock-da-cote-video.mp4" type="video/mp4" />
            Votre navigateur ne peut pas lire cette vidéo.{" "}
            <a href="/le-stock-da-cote-video.mp4" className="underline">
              Télécharger la vidéo
            </a>
          </video>
        </div>
      </div>
    </section>
  );
}