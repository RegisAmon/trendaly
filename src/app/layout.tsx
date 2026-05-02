import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trendaly — Trouve ton style",
  description: "Analyse une photo et découvre les articles similaires sur Vinted",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
