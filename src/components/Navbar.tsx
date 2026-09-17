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
} from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const role = (session?.user as any)?.role;
  const userName = session?.user?.name || 'Utilisateur';

  // Navigation selon le rôle
  let navItems: { label: string; href: string; icon: React.ReactNode }[] = [];

  if (role === 'PASTOR_COUNCIL') {
    navItems = [
      { label: 'Tableau de bord', href: '/admin', icon: <Shield className="w-4 h-4" /> },
      { label: 'Membres & Familles', href: '/admin/membres', icon: <Users className="w-4 h-4" /> },
      { label: 'Cultes & Présences', href: '/admin/presences', icon: <CheckCircle className="w-4 h-4" /> },
      { label: 'Alertes d\'absence', href: '/admin/alertes', icon: <AlertTriangle className="w-4 h-4" /> },
      { label: 'Planning', href: '/admin/planning', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Anniversaires', href: '/admin/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: 'Import Dossiers', href: '/admin/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
    ];
  } else if (role === 'SECRETARY') {
    navItems = [
      { label: 'Dossiers Membres', href: '/secretariat/membres', icon: <Users className="w-4 h-4" /> },
      { label: 'Cultes & Présences', href: '/secretariat/presences', icon: <CheckCircle className="w-4 h-4" /> },
      { label: 'Planning', href: '/secretariat/planning', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Demandes & Cartes', href: '/secretariat/demandes', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Anniversaires', href: '/secretariat/anniversaires', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: 'Import Papier', href: '/secretariat/import', icon: <FileSpreadsheet className="w-4 h-4" /> },
    ];
  } else if (role === 'MINISTRY_LEADER') {
    navItems = [
      { label: 'Mon Ministère', href: '/ministere', icon: <Layers className="w-4 h-4" /> },
      { label: 'Membres & Présences', href: '/ministere/membres', icon: <Users className="w-4 h-4" /> },
      { label: 'Planning des Cultes', href: '/ministere/planning', icon: <Calendar className="w-4 h-4" /> },
    ];
  } else if (role === 'MEMBER') {
    navItems = [
      { label: 'Mon Espace', href: '/espace-membre', icon: <User className="w-4 h-4" /> },
      { label: 'Ma Carte de Membre', href: '/espace-membre/carte', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Demandes & Prières', href: '/espace-membre/prieres', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: 'Annuaire', href: '/espace-membre/annuaire', icon: <Users className="w-4 h-4" /> },
    ];
  }

  const getRoleBadge = (r: string) => {
    switch (r) {
      case 'PASTOR_COUNCIL':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2 py-0.5 rounded-full font-semibold">Pasteur / Comité</span>;
      case 'SECRETARY':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 text-xs px-2 py-0.5 rounded-full font-semibold">Secrétariat</span>;
      case 'MINISTRY_LEADER':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs px-2 py-0.5 rounded-full font-semibold">Resp. Ministère</span>;
      case 'MEMBER':
        return <span className="bg-slate-100 text-slate-800 border border-slate-300 text-xs px-2 py-0.5 rounded-full font-semibold">Membre</span>;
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
                  SIG-EBJP
                </span>
                <span className="text-[11px] text-church-200 hidden sm:inline leading-tight">
                  Église Baptiste Jérusalem de Pignon
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors ${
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

          {/* User Session & Logout */}
          <div className="hidden md:flex items-center space-x-3">
            {session ? (
              <div className="flex items-center space-x-3 bg-church-900/80 px-3 py-1.5 rounded-xl border border-church-800">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-white truncate max-w-[140px]">{userName}</span>
                  <div>{getRoleBadge(role)}</div>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/connexion' })}
                  title="Se déconnecter"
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
                Connexion
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {session && <div className="text-xs mr-1">{getRoleBadge(role)}</div>}
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="p-2 rounded-lg text-church-200 hover:text-white hover:bg-church-900 focus:outline-none"
              aria-label="Ouvrir le menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isOpen && (
        <div className="md:hidden bg-church-900 border-t border-church-800 px-4 pt-3 pb-5 space-y-2">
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
                <span>Quitter</span>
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
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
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
              Se connecter
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
