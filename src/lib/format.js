const eur = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const nombre = new Intl.NumberFormat("fr-FR");

export const formatPrix = (n) => eur.format(n);
export const formatPoids = (kg) => `${nombre.format(kg)} kg`;
export const libelleCategorie = (c) => (c === "bois" ? "Bois" : "Métal");

const dateHeure = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
});

export const formatDate = (iso) => dateHeure.format(new Date(iso));