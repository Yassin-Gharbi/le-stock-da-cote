"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ZoneValidator } from "@/lib/services/ZoneValidator";
import { PriceRecommender } from "@/lib/services/PriceRecommender";
import { formatPrix } from "@/lib/format";

const TYPES = {
  bois: ["Chêne", "Hêtre", "Sapin", "Pin", "Autre bois brut"],
  metal: ["Acier", "Aluminium", "Inox", "Cuivre", "Autre métal brut"],
};
const ETATS = ["Neuf", "Bon état", "État moyen"];

const champ =
  "w-full rounded-md border border-anthracite/20 bg-white px-3 py-2 text-sm";
const section = "space-y-4 rounded-lg bg-white p-6 shadow-sm";

function Champ({ label, htmlFor, aide, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {aide && <p className="mt-1 text-xs">{aide}</p>}
    </div>
  );
}

export default function FormulaireAnnonce() {
  const router = useRouter();
  const [f, setF] = useState({
    vendeur_nom: "",
    categorie: "bois",
    type_matiere: "Chêne",
    etat: "Bon état",
    provenance: "",
    description: "",
    quantite: "",
    poids_kg: "",
    dimensions: "",
    ville: "",
    code_postal: "",
    conditions_collecte: "",
    prix_eur: "",
  });
  const [photo, setPhoto] = useState(null);
  const [brut, setBrut] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const maj = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const changerCategorie = (e) => {
    const categorie = e.target.value;
    setF({ ...f, categorie, type_matiere: TYPES[categorie][0] });
  };

  const estimation = useMemo(() => {
    const poids = Number(f.poids_kg);
    if (!(poids > 0)) return null;
    return PriceRecommender.estimer({
      typeMatiere: f.type_matiere,
      poidsKg: poids,
      etat: f.etat,
    });
  }, [f.type_matiere, f.poids_kg, f.etat]);

  async function soumettre(e) {
    e.preventDefault();
    setErreur("");

    const poids = Number(f.poids_kg);
    const quantite = Number(f.quantite);
    const prix = Number(f.prix_eur);

    if (!(poids > 0) || !(quantite > 0) || f.prix_eur === "" || !(prix >= 0)) {
      return setErreur("Vérifiez la quantité, le poids et le prix : ils doivent être des nombres valides.");
    }
    if (!/^\d{5}$/.test(f.code_postal)) {
      return setErreur("Le code postal doit contenir 5 chiffres.");
    }
    if (!photo) {
      return setErreur("Une photo de la marchandise est obligatoire.");
    }
    if (photo.size > 10 * 1024 * 1024) {
      return setErreur("La photo ne doit pas dépasser 10 Mo.");
    }
    if (!brut) {
      return setErreur("Vous devez certifier que la matière est brute.");
    }

    setEnvoi(true);
    try {
      // 1. Localisation de la commune (API Adresse, data.gouv.fr)
      const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(
        f.ville.trim()
      )}&postcode=${f.code_postal}&type=municipality&limit=1`;
      const rep = await fetch(url);
      const geo = await rep.json();
      const lieu = geo.features?.[0];
      if (!lieu) {
        throw new Error("Commune introuvable. Vérifiez la ville et le code postal.");
      }
      const [lng, lat] = lieu.geometry.coordinates;

      // 2. Contrôle de la zone d'intervention
      if (!ZoneValidator.estDansLaZone(lat, lng, f.code_postal)) {
        throw new Error(
          "Cette localisation est hors de notre zone d’intervention (Essonne, ou moins de 30 km autour de Melun)."
        );
      }

      // 3. Envoi de la photo
      const ext = photo.name.split(".").pop().toLowerCase();
      const chemin = `${crypto.randomUUID()}.${ext}`;
      const { error: errPhoto } = await supabase.storage
        .from("annonces-photos")
        .upload(chemin, photo, { contentType: photo.type });
      if (errPhoto) {
        throw new Error(`Envoi de la photo impossible : ${errPhoto.message}`);
      }
      const { data: pub } = supabase.storage
        .from("annonces-photos")
        .getPublicUrl(chemin);

      // 4. Enregistrement de l'annonce
      const { data, error } = await supabase
        .from("annonces")
        .insert({
          categorie: f.categorie,
          type_matiere: f.type_matiere,
          description: f.description.trim(),
          quantite,
          poids_kg: poids,
          dimensions: f.dimensions.trim(),
          etat: f.etat,
          photo_url: pub.publicUrl,
          ville: f.ville.trim(),
          code_postal: f.code_postal,
          latitude: lat,
          longitude: lng,
          conditions_collecte: f.conditions_collecte.trim(),
          prix_eur: prix,
          vendeur_nom: f.vendeur_nom.trim(),
          provenance: f.provenance.trim(),
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);

      router.push(`/annonces/${data.id}`);
    } catch (err) {
      setErreur(err.message);
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={soumettre} className="space-y-6">
      <div className={section}>
        <h2 className="font-titre text-lg font-bold">Votre entreprise</h2>
        <Champ
          label="Nom de l’entreprise"
          htmlFor="vendeur_nom"
          aide="Prototype : vous pouvez saisir une entreprise fictive."
        >
          <input id="vendeur_nom" name="vendeur_nom" value={f.vendeur_nom} onChange={maj} required className={champ} />
        </Champ>
      </div>

      <div className={section}>
        <h2 className="font-titre text-lg font-bold">La matière</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Champ label="Catégorie" htmlFor="categorie">
            <select id="categorie" name="categorie" value={f.categorie} onChange={changerCategorie} className={champ}>
              <option value="bois">Bois</option>
              <option value="metal">Métal</option>
            </select>
          </Champ>
          <Champ label="Type de matière" htmlFor="type_matiere">
            <select id="type_matiere" name="type_matiere" value={f.type_matiere} onChange={maj} className={champ}>
              {TYPES[f.categorie].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Champ>
          <Champ label="État" htmlFor="etat">
            <select id="etat" name="etat" value={f.etat} onChange={maj} className={champ}>
              {ETATS.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </Champ>
        </div>
        <Champ
          label="Caractéristiques techniques"
          htmlFor="description"
          aide="Essence ou nuance, épaisseur, séchage, particularités…"
        >
          <textarea id="description" name="description" value={f.description} onChange={maj} required rows={3} className={champ} />
        </Champ>
        <Champ
          label="Provenance"
          htmlFor="provenance"
          aide="D’où viennent ces matières ? Exemple : chutes de découpe d’atelier."
        >
          <input id="provenance" name="provenance" value={f.provenance} onChange={maj} required className={champ} />
        </Champ>
      </div>

      <div className={section}>
        <h2 className="font-titre text-lg font-bold">Quantité et dimensions</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Champ label="Quantité (pièces)" htmlFor="quantite">
            <input id="quantite" name="quantite" type="number" min="1" step="any" value={f.quantite} onChange={maj} required className={champ} />
          </Champ>
          <Champ label="Poids total (kg)" htmlFor="poids_kg">
            <input id="poids_kg" name="poids_kg" type="number" min="0.1" step="any" value={f.poids_kg} onChange={maj} required className={champ} />
          </Champ>
          <Champ label="Dimensions" htmlFor="dimensions" aide="Exemple : 45 x 45 mm, longueur 2,4 m">
            <input id="dimensions" name="dimensions" value={f.dimensions} onChange={maj} required className={champ} />
          </Champ>
        </div>
      </div>

      <div className={section}>
        <h2 className="font-titre text-lg font-bold">Localisation et collecte</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label="Ville" htmlFor="ville">
            <input id="ville" name="ville" value={f.ville} onChange={maj} required className={champ} />
          </Champ>
          <Champ label="Code postal" htmlFor="code_postal">
            <input id="code_postal" name="code_postal" inputMode="numeric" maxLength={5} value={f.code_postal} onChange={maj} required className={champ} />
          </Champ>
        </div>
        <Champ
          label="Conditions de collecte"
          htmlFor="conditions_collecte"
          aide="Horaires, quai de chargement, chariot élévateur, rendez-vous…"
        >
          <textarea id="conditions_collecte" name="conditions_collecte" value={f.conditions_collecte} onChange={maj} required rows={2} className={champ} />
        </Champ>
      </div>

      <div className={section}>
        <h2 className="font-titre text-lg font-bold">Prix</h2>
        {estimation && (
          <div className="rounded-md bg-brand/30 p-4 text-sm">
            <p className="font-semibold">
              Prix recommandé : {formatPrix(estimation.recommande)}
              <span className="font-normal">
                {" "}
                (entre {formatPrix(estimation.min)} et {formatPrix(estimation.max)})
              </span>
            </p>
            <p className="mt-1 text-xs">
              Estimation indicative issue d’une simulation, calculée à partir de
              valeurs de démonstration. Vous restez libre de fixer votre prix.
            </p>
            <button
              type="button"
              onClick={() => setF({ ...f, prix_eur: String(estimation.recommande) })}
              className="mt-3 rounded-md border-2 border-anthracite px-3 py-1 text-xs font-semibold hover:bg-anthracite hover:text-white"
            >
              Utiliser ce prix
            </button>
          </div>
        )}
        <Champ label="Votre prix de vente (€)" htmlFor="prix_eur">
          <input id="prix_eur" name="prix_eur" type="number" min="0" step="any" value={f.prix_eur} onChange={maj} required className={champ} />
        </Champ>
      </div>

      <div className={section}>
        <h2 className="font-titre text-lg font-bold">Photo</h2>
        <Champ label="Photo de la marchandise" htmlFor="photo" aide="Obligatoire. Image de 10 Mo maximum.">
          <input id="photo" type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} className="text-sm" />
        </Champ>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={brut} onChange={(e) => setBrut(e.target.checked)} className="mt-1" />
          <span>
            Je certifie que la matière est brute : non peinte, non vernie, non
            traitée, non contaminée et non assemblée.
          </span>
        </label>
      </div>

      {erreur && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {erreur}
        </p>
      )}

      <button
        type="submit"
        disabled={envoi}
        className="rounded-md bg-brand px-6 py-3 font-semibold text-anthracite hover:brightness-95 disabled:opacity-60"
      >
        {envoi ? "Publication en cours…" : "Publier l’annonce"}
      </button>
    </form>
  );
}