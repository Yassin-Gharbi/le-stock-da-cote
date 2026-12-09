import FormulaireAnnonce from "@/components/FormulaireAnnonce";

export const metadata = { title: "Vendre mes chutes | Le Stock D’à Côté" };

export default function NouvelleAnnonce() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-titre text-3xl font-extrabold">Vendre mes chutes</h1>
      <p className="mt-2">
        Renseignez les informations de votre marchandise. Seules les matières
        brutes de bois et de métaux sont acceptées, dans notre zone
        d’intervention.
      </p>
      <div className="mt-8">
        <FormulaireAnnonce />
      </div>
    </div>
  );
}