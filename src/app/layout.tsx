import type { Metadata } from "next";
import "./globals.css";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import Navbar from "@/components/Navbar";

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
      <body className="h-full flex flex-col bg-slate-50 text-slate-900">
        <SessionProviderWrapper>
          <LanguageProvider>
            <Navbar />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </main>
            <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs border-t border-slate-800 no-print mt-auto">
              <div className="max-w-7xl mx-auto px-4">
                <p className="font-semibold text-slate-300">
                  Église Baptiste Jérusalem de Pignon (EBJP) — Pignon, Haïti
                </p>
                <p className="mt-1 text-slate-500">
                  Système d&apos;Information et de Gestion Paroissiale (SIG-EBJP) • Déployé pour la gloire de Dieu
                </p>
              </div>
            </footer>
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
