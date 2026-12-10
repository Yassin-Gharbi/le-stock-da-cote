import ConsoleLivraison from "@/components/ConsoleLivraison";

export const metadata = {
  title: "Console de démonstration | Le Stock D’à Côté",
  robots: { index: false },
};

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-titre text-3xl font-extrabold">
        Console de démonstration
      </h1>
      <p className="mt-2 rounded-md bg-brand/30 p-3 text-sm">
        Outil réservé à l’équipe du prototype : il joue le rôle de l’équipe de
        transport (collecte, livraison). Il n’existerait pas dans la version
        réelle. L’acheteur, lui, confirme la réception depuis sa page de suivi.
      </p>
      <div className="mt-6">
        <ConsoleLivraison />
      </div>
    </div>
  );
}