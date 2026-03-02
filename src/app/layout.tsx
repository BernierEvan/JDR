import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

// ═══════════════════════════════════════════════════════════
// LAYOUT GLOBAL — Beyonder's Path : RPG Engine
// Charge les polices Google Fonts et applique le thème parchemin.
// ═══════════════════════════════════════════════════════════

export const metadata: Metadata = {
  title: "Beyonder's Path — RPG Engine",
  description:
    "Plateforme de jeu de rôle en ligne dans l'univers de Lord of the Mysteries. Un Virtual Tabletop immersif pour les Beyonders.",
  keywords: [
    "LOTM",
    "Lord of the Mysteries",
    "RPG",
    "VTT",
    "Beyonder",
    "jeu de rôle",
  ],
  authors: [{ name: "Beyonder's Path Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Google Fonts — Typographie thématique LOTM */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=IM+Fell+English:ital@0;1&family=Spectral:ital,wght@0,300;0,400;0,600;0,700;1,400&family=MedievalSharp&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="parchment-texture min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
