import { Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import BandeauPrototype from "@/components/BandeauPrototype";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Polices provisoires : Montserrat (titres) et Poppins (texte)
// Elles remplacent Lemon Milk et Century Gothic, indisponibles par défaut sur le web.
const titre = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--police-titre",
});
const texte = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--police-texte",
});

export const metadata = {
  title: "Le Stock D’à Côté : chutes de bois et de métaux entre professionnels",
  description:
    "Prototype de marketplace B2B pour valoriser les chutes et surplus de bois et de métaux en Essonne et dans le sud de la Seine-et-Marne.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable}`}>
      <body className="min-h-screen flex flex-col bg-fond text-anthracite font-texte antialiased">
        <BandeauPrototype />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}