// Localise une commune avec l'API Adresse (data.gouv.fr)
export async function trouverCommune(ville, codePostal) {
  const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(
    ville.trim()
  )}&postcode=${codePostal}&type=municipality&limit=1`;

  const rep = await fetch(url);
  if (!rep.ok) {
    throw new Error("Service de localisation indisponible. Réessayez dans un instant.");
  }
  const geo = await rep.json();
  const lieu = geo.features?.[0];
  if (!lieu) {
    throw new Error("Commune introuvable. Vérifiez la ville et le code postal.");
  }
  const [lng, lat] = lieu.geometry.coordinates;
  return { lat, lng };
}