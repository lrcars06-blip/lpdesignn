import "./globals.css";

export const metadata = {
  title: "Espace client · LP Design",
  description: "Pilotez votre site : demandes de modification, photos pour les réseaux, statistiques.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
