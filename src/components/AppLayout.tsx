'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Menu,
  X,
  Church,
  Users,
  Calendar,
  CheckCircle,
  AlertTriangle,
  FileSpreadsheet,
  LogOut,
  User,
  Shield,
  CreditCard,
  HeartHandshake,
  Layers,
  MapPin,
  Baby,
  ChevronRight,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language, setLanguage, t } = useTranslation();

  const role = (session?.user as any)?.role;
  const userName = session?.user?.name || (language === 'ht' ? 'Itilizatè' : 'Utilisateur');

  // Définition des groupes de navigation selon le rôle
  type NavSection = {
    title?: string;
    items: { label: string; href: string; icon: React.ReactNode; badge?: string }[];
  };

  let sections: NavSection[] = [];

  const personalSection: NavSection = {
    title: t('personalSpace'),
    items: [
      { label: t('mySpace'), href: '/espace-membre', icon: <User className="w-4 h-4" /> },
      { label: t('myCard'), href: '/espace-membre/carte', icon: <CreditCard className="w-4 h-4" /> },
      { label: t('requestsAndPrayers'), href: '/espace-membre/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
    ],
  };

  if (role === 'ADMIN' || role === 'PASTOR_COUNCIL') {
    sections = [
      {
        title: t('navCategoryOverview'),
        items: [
          { label: t('dashboard'), href: '/admin', icon: <Shield className="w-4 h-4" /> },
          { label: t('usersManagement'), href: '/admin/utilisateurs', icon: <User className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryMembers'),
        items: [
          { label: t('members'), href: '/admin/membres', icon: <Users className="w-4 h-4" /> },
          { label: t('neighborhoods'), href: '/admin/quartiers', icon: <MapPin className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryWorship'),
        items: [
          { label: t('services'), href: '/admin/presences', icon: <CheckCircle className="w-4 h-4" /> },
          { label: t('planning'), href: '/admin/planning', icon: <Calendar className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryFellowship'),
        items: [
          { label: t('absenceAlerts'), href: '/admin/alertes', icon: <AlertTriangle className="w-4 h-4" /> },
          { label: t('anniversaries'), href: '/admin/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryAdmin'),
        items: [
          { label: t('importData'), href: '/admin/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
        ],
      },
      personalSection,
    ];
  } else if (role === 'SECRETARY') {
    sections = [
      {
        title: t('navCategoryMembers'),
        items: [
          { label: t('members'), href: '/secretariat/membres', icon: <Users className="w-4 h-4" /> },
          { label: t('neighborhoods'), href: '/secretariat/quartiers', icon: <MapPin className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryWorship'),
        items: [
          { label: t('services'), href: '/secretariat/presences', icon: <CheckCircle className="w-4 h-4" /> },
          { label: t('planning'), href: '/secretariat/planning', icon: <Calendar className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryFellowship'),
        items: [
          { label: t('certificatesTitle'), href: '/secretariat/demandes', icon: <CreditCard className="w-4 h-4" /> },
          { label: t('anniversaries'), href: '/secretariat/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryAdmin'),
        items: [
          { label: t('importData'), href: '/secretariat/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
        ],
      },
      personalSection,
    ];
  } else if (role === 'CHILDREN_SECRETARY') {
    sections = [
      {
        title: language === 'ht' ? 'Lekòl Dimanch (EDD)' : 'École du Dimanche (EDD)',
        items: [
          { label: language === 'ht' ? 'Timoun yo' : 'Enfants (EDD)', href: '/secretariat/enfants/membres', icon: <Baby className="w-4 h-4" /> },
          { label: t('childrenRoster'), href: '/secretariat/enfants/presences', icon: <CheckCircle className="w-4 h-4" /> },
          { label: t('anniversaries'), href: '/secretariat/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
        ],
      },
      personalSection,
    ];
  } else if (role === 'MINISTRY_LEADER') {
    sections = [
      {
        title: language === 'ht' ? 'Ministè Mwen' : 'Mon Ministère',
        items: [
          { label: language === 'ht' ? 'Tablo Bò' : 'Tableau de bord', href: '/ministere', icon: <Layers className="w-4 h-4" /> },
          { label: t('members'), href: '/ministere/membres', icon: <Users className="w-4 h-4" /> },
          { label: t('planning'), href: '/ministere/planning', icon: <Calendar className="w-4 h-4" /> },
        ],
      },
      personalSection,
    ];
  } else if (role === 'MEMBER') {
    sections = [
      {
        title: t('mySpace'),
        items: [
          { label: t('mySpace'), href: '/espace-membre', icon: <User className="w-4 h-4" /> },
          { label: t('myCard'), href: '/espace-membre/carte', icon: <CreditCard className="w-4 h-4" /> },
          { label: t('requestsAndPrayers'), href: '/espace-membre/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
          { label: t('directory'), href: '/espace-membre/annuaire', icon: <Users className="w-4 h-4" /> },
        ],
      },
    ];
  }

  const getRoleBadge = (r: string) => {
    switch (r) {
      case 'ADMIN':
        return <span className="bg-red-100 text-red-900 border border-red-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_ADMIN')}</span>;
      case 'PASTOR_COUNCIL':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_PASTOR_COUNCIL')}</span>;
      case 'SECRETARY':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_SECRETARY')}</span>;
      case 'CHILDREN_SECRETARY':
        return <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_CHILDREN_SECRETARY')}</span>;
      case 'MINISTRY_LEADER':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_MINISTRY_LEADER')}</span>;
      case 'MEMBER':
        return <span className="bg-slate-100 text-slate-800 border border-slate-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{t('role_MEMBER')}</span>;
      default:
        return null;
    }
  };

  const isCurrentPage = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* =========================================================================
          1. SIDEBAR DESKTOP (Fixe à gauche, toujours claire, structurée)
      ========================================================================= */}
      {session && sections.length > 0 && (
        <aside className="hidden lg:flex flex-col w-64 bg-church-950 text-white shrink-0 border-r border-church-800 shadow-xl no-print select-none">
          {/* Logo et Nom de l'Église */}
          <div className="p-5 border-b border-church-800/80 bg-church-900/60">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 shadow-md group-hover:scale-105 transition-transform shrink-0">
                <Church className="w-6 h-6" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-black text-white text-base tracking-tight leading-tight">
                  {t('appName')}
                </span>
                <span className="text-[10px] text-gold-300 font-semibold truncate leading-tight mt-0.5">
                  EBJP • Pignon, Haïti
                </span>
              </div>
            </Link>

            {/* Verset de base EBJP (Daniel 2:21) en bas du logo */}
            <div className="mt-3.5 pt-2.5 border-t border-church-800/60">
              <p className="text-[10px] text-church-200/90 italic leading-snug font-serif">
                {language === 'ht'
                  ? '« Se Bondye ki chanje sezon yo ak tan yo... »'
                  : '« C\'est Dieu qui change les temps et les circonstances... »'}
              </p>
              <span className="text-[9px] font-bold text-gold-400 block mt-0.5 uppercase tracking-wider">
                {t('churchVerseRef')}
              </span>
            </div>
          </div>

          {/* Liens de navigation avec en-têtes de catégorie */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
            {sections.map((section, idx) => (
              <div key={idx} className="space-y-1">
                {section.title && (
                  <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-church-300/80 block mb-1">
                    {section.title}
                  </span>
                )}
                {section.items.map((item) => {
                  const active = isCurrentPage(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-gold-500 to-amber-400 text-church-950 font-bold shadow-md translate-x-1'
                          : 'text-church-100 hover:bg-church-900/80 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        <span className={active ? 'text-church-950' : 'text-church-300'}>{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {active && <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Footer de Sidebar : Utilisateur & Rôle */}
          <div className="p-3.5 border-t border-church-800/80 bg-church-900/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5 truncate">
                <div className="w-8 h-8 rounded-lg bg-church-800 border border-church-700 flex items-center justify-center font-bold text-xs text-gold-300 shrink-0">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col truncate">
                  <span className="text-xs font-bold text-white truncate max-w-[120px]">{userName}</span>
                  <div className="mt-0.5">{getRoleBadge(role)}</div>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/connexion' })}
                title={t('logout')}
                className="p-1.5 rounded-lg bg-church-800 hover:bg-rose-600 text-church-200 hover:text-white transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* =========================================================================
          2. DRAWER MOBILE (Tiroir coulissant pour petits écrans)
      ========================================================================= */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex flex-col w-72 max-w-[85vw] bg-church-950 text-white z-10 shadow-2xl">
            {/* Header mobile drawer */}
            <div className="p-4 border-b border-church-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 font-black">
                  <Church className="w-5 h-5" />
                </div>
                <span className="font-bold text-white text-sm">SIG-EBJP Pignon</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-lg text-church-300 hover:text-white hover:bg-church-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Verset court */}
            <div className="px-4 py-2.5 bg-church-900/50 border-b border-church-800 text-[10px] text-church-200 italic font-serif">
              {t('churchVerseShort')}
              <span className="font-bold text-gold-400 block not-italic mt-0.5">{t('churchVerseRef')}</span>
            </div>

            {/* Liens drawer */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
              {sections.map((section, idx) => (
                <div key={idx} className="space-y-1">
                  {section.title && (
                    <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-church-400 block mb-1">
                      {section.title}
                    </span>
                  )}
                  {section.items.map((item) => {
                    const active = isCurrentPage(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                          active
                            ? 'bg-gold-500 text-church-950 font-bold'
                            : 'text-church-100 hover:bg-church-900'
                        }`}
                      >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer drawer */}
            {session && (
              <div className="p-4 border-t border-church-800 bg-church-900/70 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white truncate max-w-[150px]">{userName}</p>
                  <div className="mt-1">{getRoleBadge(role)}</div>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/connexion' })}
                  className="flex items-center space-x-1 text-xs bg-rose-900/60 text-rose-200 border border-rose-700 px-2.5 py-1.5 rounded-lg"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          3. ZONE PRINCIPALE : TOPBAR ÉPURÉ + CONTENU + FOOTER
      ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar compact et moderne */}
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-sm no-print">
          <div className="flex items-center space-x-3">
            {/* Bouton burger sur mobile (ou desktop non connecté) */}
            {session && sections.length > 0 && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Ouvrir le menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}

            {/* Nom de l'église (visible surtout sur mobile ou si déconnecté) */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 font-bold">
                <Church className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                  {t('appName')}
                </span>
                <span className="text-[10px] text-slate-500 font-medium hidden sm:inline leading-tight">
                  {t('churchName')}
                </span>
              </div>
            </Link>
          </div>

          {/* Verset central d'en-tête (Desktop) */}
          <div className="hidden xl:flex items-center space-x-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full">
            <BookOpen className="w-3.5 h-3.5 text-gold-600 shrink-0" />
            <span className="italic font-serif truncate max-w-md">
              {language === 'ht'
                ? '« Se Bondye ki chanje sezon yo ak tan yo... »'
                : '« C\'est Dieu qui change les temps et les circonstances... »'}
            </span>
            <span className="font-bold text-slate-800 text-[10px] bg-slate-200 px-1.5 py-0.5 rounded">
              {t('churchVerseRef')}
            </span>
          </div>

          {/* Contrôles à droite : Langue & Profil */}
          <div className="flex items-center space-x-3">
            {/* Sélecteur de Langue FR / KREYÒL */}
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  language === 'fr'
                    ? 'bg-church-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ht')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  language === 'ht'
                    ? 'bg-church-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                KREYÒL
              </button>
            </div>

            {/* Session utilisateur desktop */}
            {session ? (
              <div className="hidden sm:flex items-center space-x-2 pl-2 border-l border-slate-200">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[130px]">{userName}</span>
                  <div>{getRoleBadge(role)}</div>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/connexion' })}
                  title={t('logout')}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/connexion"
                className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors"
              >
                {t('login')}
              </Link>
            )}
          </div>
        </header>

        {/* Contenu principal */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Footer officiel */}
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 no-print mt-auto">
          <div className="max-w-7xl mx-auto px-4 space-y-1">
            <p className="font-bold text-slate-800">
              Église Baptiste Jérusalem de Pignon (EBJP) • Pignon, Département du Nord, Haïti
            </p>
            <p className="text-[11px] text-slate-500 font-serif italic">
              {t('churchThemeVerse')} — <strong className="font-sans not-italic text-slate-700">{t('churchVerseRef')}</strong>
            </p>
            <p className="text-[10px] text-slate-400 pt-1">
              SIG-EBJP • Système d&apos;Information et de Gestion Paroissiale • Tous droits réservés
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
