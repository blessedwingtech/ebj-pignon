import type { Metadata } from "next";
import "./globals.css";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import AppLayout from "@/components/AppLayout";

export const metadata: Metadata = {
  title: "SIG-EBJP — Système de Gestion de l'Église Baptiste Jérusalem de Pignon",
  description: "Application complète de gestion des membres, présences, ministères et communication pour l'Église Baptiste Jérusalem de Pignon, Haïti.",
  manifest: "/manifest.json",
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full bg-slate-50 text-slate-900 antialiased font-sans">
        <SessionProviderWrapper>
          <LanguageProvider>
            <AppLayout>{children}</AppLayout>
          </LanguageProvider>
        </SessionProviderWrapper>
        {/* Enregistrement silencieux du Service Worker PWA */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
