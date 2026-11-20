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
  Globe,
  Baby,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage, t } = useTranslation();

  const role = (session?.user as any)?.role;
  const userName = session?.user?.name || (language === 'ht' ? 'Itilizatè' : 'Utilisateur');

  // Navigation selon le rôle
  let navItems: { label: string; href: string; icon: React.ReactNode }[] = [];

  if (role === 'PASTOR_COUNCIL') {
    navItems = [
      { label: t('dashboard'), href: '/admin', icon: <Shield className="w-4 h-4" /> },
      { label: t('members'), href: '/admin/membres', icon: <Users className="w-4 h-4" /> },
      { label: t('neighborhoods'), href: '/admin/quartiers', icon: <MapPin className="w-4 h-4" /> },
      { label: t('services'), href: '/admin/presences', icon: <CheckCircle className="w-4 h-4" /> },
      { label: t('absenceAlerts'), href: '/admin/alertes', icon: <AlertTriangle className="w-4 h-4" /> },
      { label: t('planning'), href: '/admin/planning', icon: <Calendar className="w-4 h-4" /> },
      { label: t('anniversaries'), href: '/admin/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: t('importData'), href: '/admin/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
    ];
  } else if (role === 'SECRETARY') {
    navItems = [
      { label: t('members'), href: '/secretariat/membres', icon: <Users className="w-4 h-4" /> },
      { label: t('neighborhoods'), href: '/secretariat/quartiers', icon: <MapPin className="w-4 h-4" /> },
      { label: t('services'), href: '/secretariat/presences', icon: <CheckCircle className="w-4 h-4" /> },
      { label: t('planning'), href: '/secretariat/planning', icon: <Calendar className="w-4 h-4" /> },
      { label: t('certificatesTitle'), href: '/secretariat/demandes', icon: <CreditCard className="w-4 h-4" /> },
      { label: t('anniversaries'), href: '/secretariat/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: t('importData'), href: '/secretariat/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
    ];
  } else if (role === 'CHILDREN_SECRETARY') {
    navItems = [
      { label: language === 'ht' ? 'Timoun yo (EDD)' : 'Enfants (EDD)', href: '/secretariat/enfants/membres', icon: <Baby className="w-4 h-4" /> },
      { label: t('childrenRoster'), href: '/secretariat/enfants/presences', icon: <CheckCircle className="w-4 h-4" /> },
      { label: t('anniversaries'), href: '/secretariat/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
    ];
  } else if (role === 'MINISTRY_LEADER') {
    navItems = [
      { label: language === 'ht' ? 'Ministè Mwen' : 'Mon Ministère', href: '/ministere', icon: <Layers className="w-4 h-4" /> },
      { label: t('members'), href: '/ministere/membres', icon: <Users className="w-4 h-4" /> },
      { label: t('planning'), href: '/ministere/planning', icon: <Calendar className="w-4 h-4" /> },
    ];
  } else if (role === 'MEMBER') {
    navItems = [
      { label: t('mySpace'), href: '/espace-membre', icon: <User className="w-4 h-4" /> },
      { label: t('myCard'), href: '/espace-membre/carte', icon: <CreditCard className="w-4 h-4" /> },
      { label: t('requestsAndPrayers'), href: '/espace-membre/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: t('directory'), href: '/espace-membre/annuaire', icon: <Users className="w-4 h-4" /> },
    ];
  }

  const getRoleBadge = (r: string) => {
    switch (r) {
      case 'PASTOR_COUNCIL':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2 py-0.5 rounded-full font-semibold">{t('role_PASTOR_COUNCIL')}</span>;
      case 'SECRETARY':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 text-xs px-2 py-0.5 rounded-full font-semibold">{t('role_SECRETARY')}</span>;
      case 'CHILDREN_SECRETARY':
        return <span className="bg-purple-100 text-purple-900 border border-purple-300 text-xs px-2 py-0.5 rounded-full font-semibold">{t('role_CHILDREN_SECRETARY')}</span>;
      case 'MINISTRY_LEADER':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs px-2 py-0.5 rounded-full font-semibold">{t('role_MINISTRY_LEADER')}</span>;
      case 'MEMBER':
        return <span className="bg-slate-100 text-slate-800 border border-slate-300 text-xs px-2 py-0.5 rounded-full font-semibold">{t('role_MEMBER')}</span>;
      default:
        return null;
    }
  };

  return (
    <nav className="bg-church-950 text-white shadow-lg sticky top-0 z-50 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Church Name */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 shadow-md group-hover:scale-105 transition-transform">
                <Church className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold tracking-tight text-white text-base sm:text-lg leading-tight">
                  {t('appName')}
                </span>
                <span className="text-[11px] text-church-200 hidden sm:inline leading-tight">
                  {t('churchName')}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-church-800 text-white shadow-inner font-semibold'
                      : 'text-church-100 hover:bg-church-900 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Sélecteur de langue & Session utilisateur */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Bouton de bascule de langue FR / Kreyòl */}
            <div className="flex items-center bg-church-900 rounded-lg p-0.5 border border-church-800">
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                  language === 'fr'
                    ? 'bg-gold-500 text-church-950 shadow-sm'
                    : 'text-church-200 hover:text-white'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ht')}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                  language === 'ht'
                    ? 'bg-gold-500 text-church-950 shadow-sm'
                    : 'text-church-200 hover:text-white'
                }`}
              >
                KREYÒL
              </button>
            </div>

            {session ? (
              <div className="flex items-center space-x-3 bg-church-900/80 px-3 py-1.5 rounded-xl border border-church-800">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-white truncate max-w-[130px]">{userName}</span>
                  <div>{getRoleBadge(role)}</div>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/connexion' })}
                  title={t('logout')}
                  className="p-1.5 rounded-lg bg-church-800 hover:bg-rose-600 text-church-200 hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/connexion"
                className="bg-gold-500 hover:bg-gold-400 text-church-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
              >
                {t('login')}
              </Link>
            )}
          </div>

          {/* Mobile menu button & langue */}
          <div className="lg:hidden flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'fr' ? 'ht' : 'fr')}
              className="bg-church-900 border border-church-800 text-gold-400 text-xs font-bold px-2 py-1 rounded-md"
            >
              {language === 'fr' ? 'KREYÒL' : 'FR'}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="p-2 rounded-lg text-church-200 hover:text-white hover:bg-church-900 focus:outline-none"
              aria-label="Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isOpen && (
        <div className="lg:hidden bg-church-900 border-t border-church-800 px-4 pt-3 pb-5 space-y-2">
          {session && (
            <div className="pb-3 mb-2 border-b border-church-800 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-white">{userName}</p>
                <div className="mt-1">{getRoleBadge(role)}</div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/connexion' })}
                className="flex items-center space-x-1.5 text-xs bg-rose-900/60 border border-rose-700 text-rose-200 px-3 py-1.5 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('logout')}</span>
              </button>
            </div>
          )}

          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-church-700 text-white font-semibold' : 'text-church-100 hover:bg-church-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}

          {!session && (
            <Link
              href="/connexion"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-gold-500 text-church-950 font-bold px-4 py-2.5 rounded-lg text-sm"
            >
              {t('login')}
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
