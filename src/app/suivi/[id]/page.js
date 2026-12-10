import SuiviCommande from "@/components/SuiviCommande";

export const metadata = {
  title: "Suivi de commande | Le Stock D’à Côté",
  robots: { index: false },
};

export default async function SuiviPage({ params }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <SuiviCommande commandeId={id} />
    </div>
  );
}