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
  Settings,
  ShieldAlert,
  FileText,
  Truck,
  Cake,
  UserCheck,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import NotificationCenter from './NotificationCenter';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language, setLanguage, t } = useTranslation();

  const role = (session?.user as any)?.role;
  const originalRole = (session?.user as any)?.originalRole;
  const isDelegated = (session?.user as any)?.isDelegated;
  const delegationReason = (session?.user as any)?.delegationReason;
  const isLogistics = (session?.user as any)?.isLogisticsManager;
  const userEmail = session?.user?.email;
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

  if (isLogistics && role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    sections = [
      {
        title: language === 'ht' ? 'Espas Lojistik' : 'Espace Logistique & Événements',
        items: [
          { label: language === 'ht' ? 'Tablo Bò Lojistik' : 'Tableau de bord Logistique', href: '/logistique', icon: <Truck className="w-4 h-4" /> },
          { label: language === 'ht' ? 'Annivèsè & Afich HD' : 'Anniversaires & Affiches HD', href: '/logistique/anniversaires', icon: <Cake className="w-4 h-4" /> },
          { label: language === 'ht' ? 'Kalandriye Aktivite yo' : 'Calendrier & Activités', href: '/logistique/planning', icon: <Calendar className="w-4 h-4" /> },
          { label: language === 'ht' ? 'Kilt & Materyèl' : 'Cultes & Présences', href: '/logistique/presences', icon: <CheckCircle className="w-4 h-4" /> },
        ],
      },
      personalSection,
    ];
  } else if (role === 'ADMIN') {
    sections = [
      {
        title: t('navCategoryOverview'),
        items: [
          { label: t('dashboard'), href: '/admin', icon: <Shield className="w-4 h-4" /> },
          { label: t('usersManagement'), href: '/admin/utilisateurs', icon: <User className="w-4 h-4" /> },
          { label: language === 'ht' ? 'Delegasyon Wòl' : 'Délégations de Rôles', href: '/admin/delegations', icon: <UserCheck className="w-4 h-4" /> },
          { label: t('auditLog'), href: '/admin/audit', icon: <ShieldAlert className="w-4 h-4" /> },
          { label: t('settings'), href: '/admin/parametres', icon: <Settings className="w-4 h-4" /> },
        ],
      },
      {
        title: language === 'ht' ? 'Lojistik & Selebrasyon' : 'Logistique & Fêtes',
        items: [
          { label: language === 'ht' ? 'Espas Lojistik' : 'Espace Logistique & Affiches', href: '/logistique', icon: <Truck className="w-4 h-4" /> },
          { label: language === 'ht' ? 'Annivèsè & Afich HD' : 'Anniversaires & Affiches HD', href: '/logistique/anniversaires', icon: <Cake className="w-4 h-4" /> },
        ],
      },
      {
        title: t('registries'),
        items: [
          { label: t('registries'), href: '/secretariat/registres', icon: <FileText className="w-4 h-4" /> },
          { label: t('pastoralPrayers'), href: '/admin/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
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
          { label: t('anniversaries'), href: '/admin/anniversaires', icon: <Cake className="w-4 h-4" /> },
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
  } else if (role === 'PASTOR_COUNCIL') {
    sections = [
      {
        title: language === 'ht' ? 'Direksyon Pastoral' : 'Direction Pastorale',
        items: [
          { label: t('dashboard'), href: '/pasteur', icon: <Shield className="w-4 h-4" /> },
          { label: t('pastoralPrayers'), href: '/pasteur/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
          { label: t('registries'), href: '/pasteur/registres', icon: <FileText className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryMembers'),
        items: [
          { label: t('members'), href: '/pasteur/membres', icon: <Users className="w-4 h-4" /> },
          { label: t('neighborhoods'), href: '/pasteur/quartiers', icon: <MapPin className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryWorship'),
        items: [
          { label: t('services'), href: '/pasteur/presences', icon: <CheckCircle className="w-4 h-4" /> },
          { label: t('planning'), href: '/pasteur/planning', icon: <Calendar className="w-4 h-4" /> },
        ],
      },
      {
        title: t('navCategoryFellowship'),
        items: [
          { label: t('absenceAlerts'), href: '/pasteur/alertes', icon: <AlertTriangle className="w-4 h-4" /> },
          { label: t('anniversaries'), href: '/pasteur/anniversaires', icon: <Cake className="w-4 h-4" /> },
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
          { label: t('registries'), href: '/secretariat/registres', icon: <FileText className="w-4 h-4" /> },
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
        title: t('childrenDept'),
        items: [
          { label: language === 'ht' ? 'Timoun yo' : 'Enfants', href: '/secretariat/enfants/membres', icon: <Baby className="w-4 h-4" /> },
          { label: t('childPresentations'), href: '/secretariat/registres/presentations', icon: <FileText className="w-4 h-4" /> },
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
    if (isLogistics && r !== 'ADMIN' && r !== 'PASTOR_COUNCIL') {
      return (
        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-950 border border-amber-400 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
          🚚 Logistique
        </span>
      );
    }
    switch (r) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 bg-red-100 text-red-900 border border-red-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_ADMIN')}
          </span>
        );
      case 'PASTOR_COUNCIL':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_PASTOR_COUNCIL')}
          </span>
        );
      case 'SECRETARY':
        return (
          <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-900 border border-blue-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_SECRETARY')}
          </span>
        );
      case 'CHILDREN_SECRETARY':
        return (
          <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-900 border border-purple-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_CHILDREN_SECRETARY')}
          </span>
        );
      case 'MINISTRY_LEADER':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_MINISTRY_LEADER')}
          </span>
        );
      case 'MEMBER':
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 border border-slate-300 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
            {t('role_MEMBER')}
          </span>
        );
      default:
        return null;
    }
  };

  const isCurrentPage = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    if (href === '/pasteur') return pathname === '/pasteur';
    if (href === '/logistique') return pathname === '/logistique';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* =========================================================================
          1. SIDEBAR DESKTOP (Fixe à gauche, toujours claire, structurée)
      ========================================================================= */}
      {session && sections.length > 0 && (
        <aside className="hidden lg:flex flex-col w-72 bg-church-950 text-white shrink-0 border-r border-church-800/80 shadow-2xl no-print select-none">
          {/* Logo et Nom de l'Église */}
          <div className="p-5 border-b border-church-800/80 bg-church-900/60">
            <Link href="/" className="flex items-center space-x-3.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 shadow-md group-hover:scale-105 transition-transform shrink-0">
                <Church className="w-6 h-6" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-black text-white text-base tracking-tight leading-tight">
                  {t('appName')}
                </span>
                <span className="text-[11px] text-gold-300/90 font-medium truncate leading-tight mt-0.5">
                  EBJP • Pignon, Haïti
                </span>
              </div>
            </Link>
          </div>

          {/* Liens de navigation avec en-têtes de catégorie */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5 custom-scrollbar">
            {sections.map((section, idx) => (
              <div key={idx} className="space-y-1">
                {section.title && (
                  <span className="px-3 text-[10px] font-black uppercase tracking-wider text-church-300/70 block mb-1.5">
                    {section.title}
                  </span>
                )}
                {section.items.map((item) => {
                  const active = isCurrentPage(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-gold-500 to-amber-400 text-church-950 font-bold shadow-md translate-x-1'
                          : 'text-church-100/90 hover:bg-church-900/80 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3 truncate">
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
          <div className="p-4 border-t border-church-800/80 bg-church-900/60">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-church-800 to-church-900 border border-church-700/80 flex items-center justify-center font-bold text-xs text-gold-300 shrink-0 shadow-inner">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-white truncate max-w-[145px]" title={userName}>
                    {userName}
                  </span>
                  <div className="mt-1 flex items-center">{getRoleBadge(role)}</div>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/connexion' })}
                title={t('logout')}
                className="p-2 rounded-xl bg-church-800/80 hover:bg-rose-600 text-church-300 hover:text-white transition-colors shrink-0 shadow-xs"
              >
                <LogOut className="w-4 h-4" />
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
        {/* Topbar compact, épuré et spacieux */}
        <header className="min-h-[72px] shrink-0 bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between shadow-sm no-print">
          <div className="flex items-center space-x-3.5 min-w-0">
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
            <Link href="/" className="flex items-center space-x-2.5 min-w-0">
              <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 font-bold shrink-0">
                <Church className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight truncate">
                  {t('appName')}
                </span>
                <span className="text-[11px] text-slate-500 font-medium hidden sm:inline leading-tight truncate">
                  {t('churchName')}
                </span>
              </div>
            </Link>
          </div>

          {/* Contrôles à droite : Notifications, Langue & Profil (Aéré et non écrasé) */}
          <div className="flex items-center space-x-3.5 shrink-0">
            {session && (
              <NotificationCenter
                userRole={role}
                isLogistics={isLogistics}
              />
            )}

            {/* Sélecteur de Langue FR / KREYÒL */}
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  language === 'fr'
                    ? 'bg-church-900 text-white shadow-xs'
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
                    ? 'bg-church-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                KREYÒL
              </button>
            </div>

            {/* Session utilisateur desktop */}
            {session ? (
              <div className="hidden sm:flex items-center space-x-3 pl-3.5 border-l border-slate-200">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-700 shadow-2xs shrink-0">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-bold text-slate-900 truncate max-w-[180px]" title={userName}>
                      {userName}
                    </span>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {isDelegated && (
                        <span
                          title={`Rôle temporaire délégué (origine : ${originalRole || 'membre'})${delegationReason ? ` — ${delegationReason}` : ''}`}
                          className="bg-indigo-100 text-indigo-900 border border-indigo-300 text-[9px] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap"
                        >
                          Délégué
                        </span>
                      )}
                      {getRoleBadge(role)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/connexion' })}
                  title={t('logout')}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/connexion"
                className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs transition-colors"
              >
                {t('login')}
              </Link>
            )}
          </div>
        </header>

        {/* Contenu principal */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Bannière de délégation temporaire active */}
          {isDelegated && (
            <div className="mb-5 bg-indigo-50 border border-indigo-300 text-indigo-950 p-3.5 rounded-2xl flex items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-start sm:items-center space-x-3">
                <div className="p-2 bg-indigo-600 text-white rounded-xl shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-xs sm:text-sm text-indigo-950">
                    Mode Délégation Temporaire Actif — Rôle exercé : {role}
                  </p>
                  <p className="text-xs text-indigo-800 mt-0.5">
                    Votre rôle habituel ({originalRole || 'Membre'}) est temporairement étendu.
                    {delegationReason ? ` Motif : ${delegationReason}.` : ''} Toutes vos actions sont tracées dans le journal d&apos;audit.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Bannière de vigilance pour l'administrateur système lorsqu'il navigue hors de l'administration */}
          {role === 'ADMIN' && (pathname.startsWith('/secretariat') || pathname.startsWith('/ministere') || pathname.startsWith('/pasteur') || pathname.startsWith('/logistique')) && (
            <div className="mb-6 bg-gradient-to-r from-amber-500/15 via-amber-400/25 to-amber-500/15 border-2 border-amber-400 text-amber-950 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm select-none">
              <div className="flex items-start sm:items-center space-x-3">
                <div className="p-2 bg-amber-500 text-church-950 rounded-xl font-bold shrink-0">
                  <ShieldAlert className="w-5 h-5 text-church-950" />
                </div>
                <div>
                  <p className="font-black text-sm text-amber-950 flex items-center">
                    Rappel : Mode Supervision Administrateur
                  </p>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Vous êtes actuellement dans l&apos;espace {
                      pathname.startsWith('/pasteur')
                        ? 'Direction Pastorale'
                        : pathname.startsWith('/logistique')
                        ? 'Logistique'
                        : pathname.startsWith('/secretariat')
                        ? 'Secrétariat'
                        : 'Ministère'
                    }. En tant qu&apos;Administrateur, vos actions ici relèvent normalement du pasteur, des secrétaires ou du responsable logistique et sont tracées dans le journal d&apos;audit.
                  </p>
                </div>
              </div>
              <Link
                href="/admin"
                className="inline-flex items-center text-xs font-bold bg-amber-300 hover:bg-amber-400 text-amber-950 px-3.5 py-1.5 rounded-xl border border-amber-400 shrink-0 transition-colors w-fit"
              >
                Retour Admin
              </Link>
            </div>
          )}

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
              SIG-EBJP • Système d&apos;Information et de Gestion Pastorale & Ecclésiale • Tous droits réservés
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
