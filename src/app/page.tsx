import React from 'react';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  Church,
  Shield,
  Users,
  CheckCircle,
  CreditCard,
  HeartHandshake,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  BookOpen,
  Sparkles,
  Home,
  Layers,
  Baby,
} from 'lucide-react';
import { getActiveServiceForCheckin } from '@/lib/services';
import ServiceCheckinButton from '@/components/ServiceCheckinButton';
import prisma from '@/lib/prisma';
import BirthdayGreetingBanner from '@/components/BirthdayGreetingBanner';
import { isMemberBirthdayToday } from '@/lib/anniversaries';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const memberId = (session?.user as any)?.memberId;

  const activeService = await getActiveServiceForCheckin();
  let alreadyCheckedIn = false;
  let isBirthday = false;

  if (session && memberId) {
    if (activeService) {
      const existing = await prisma.attendance.findUnique({
        where: {
          memberId_serviceId: {
            memberId,
            serviceId: activeService.id,
          },
        },
      });
      alreadyCheckedIn = !!existing;
    }
    isBirthday = await isMemberBirthdayToday(memberId);
  }

  // Statistiques réelles pour enrichir la page d'accueil
  const [totalMembers, totalFamilies, totalNeighborhoods] = await Promise.all([
    prisma.member.count({ where: { status: 'ACTIVE' } }),
    prisma.family.count(),
    prisma.neighborhood.count(),
  ]);

  // Déterminer le lien vers l'espace principal
  let primaryPortalLink = '/connexion';
  let primaryPortalLabel = 'Se Connecter';

  if (role === 'PASTOR_COUNCIL') {
    primaryPortalLink = '/admin';
    primaryPortalLabel = 'Espace Pastoral & Direction';
  } else if (role === 'SECRETARY') {
    primaryPortalLink = '/secretariat/membres';
    primaryPortalLabel = 'Espace Secrétariat';
  } else if (role === 'CHILDREN_SECRETARY') {
    primaryPortalLink = '/secretariat/enfants/membres';
    primaryPortalLabel = 'Espace Enfants (EDD)';
  } else if (role === 'MINISTRY_LEADER') {
    primaryPortalLink = '/ministere';
    primaryPortalLabel = 'Espace Responsable de Ministère';
  } else if (role === 'MEMBER') {
    primaryPortalLink = '/espace-membre';
    primaryPortalLabel = 'Mon Espace Personnel';
  }

  return (
    <div className="space-y-8">
      {/* 1. Salutation d'anniversaire personnalisée si jour J */}
      {session && isBirthday && (
        <BirthdayGreetingBanner
          memberName={session.user?.name || 'Frère / Sœur'}
        />
      )}

      {/* 2. Hero Section moderne et prestigieuse */}
      <section className="relative overflow-hidden bg-gradient-to-br from-church-950 via-church-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl border border-church-700/60">
        {/* Cercles lumineux d'arrière-plan */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-gold-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-6">
          {/* Badge institutionnel */}
          <div className="inline-flex items-center space-x-2 bg-gold-500/20 border border-gold-400/40 text-gold-300 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide">
            <Church className="w-4 h-4 text-gold-400" />
            <span>Église Baptiste Jérusalem de Pignon</span>
            <span className="text-church-400">•</span>
            <span className="text-gold-200">Fondée sur la Parole</span>
          </div>

          {/* Titre principal */}
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
              Système d&apos;Information & de Gestion Paroissiale
            </h1>
            <p className="mt-3 text-sm sm:text-base text-church-200 leading-relaxed max-w-2xl font-normal">
              La plateforme numérique unifiée de l&apos;EBJP pour l&apos;encadrement pastoral, le recensement des familles, le pointage des cultes et la communion fraternelle au cœur de la ville de Pignon.
            </p>
          </div>

          {/* VERSET DE BASE DE L'ÉGLISE (DANIEL 2:21) MIS EN MAJESTÉ */}
          <div className="bg-white/10 backdrop-blur-md border border-gold-400/30 rounded-2xl p-4 sm:p-5 max-w-2xl relative shadow-inner">
            <div className="flex items-start space-x-3.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 flex items-center justify-center text-church-950 font-black shrink-0 mt-0.5 shadow">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-400 block">
                  Texte de Base de l&apos;Église
                </span>
                <p className="text-xs sm:text-sm text-gold-100 font-serif italic leading-relaxed">
                  « C&apos;est lui qui change les temps et les circonstances, qui renverse et qui établit les rois, qui donne la sagesse aux sages et la science à ceux qui ont de l&apos;intelligence. »
                </p>
                <span className="text-[11px] font-bold text-gold-300 block">
                  — Daniel 2:21
                </span>
              </div>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={primaryPortalLink}
              className="flex items-center space-x-2 bg-gradient-to-r from-gold-500 to-amber-400 hover:from-gold-400 hover:to-amber-300 text-church-950 px-6 py-3.5 rounded-xl font-extrabold text-sm sm:text-base shadow-lg transition-all hover:scale-[1.02]"
            >
              <span>{primaryPortalLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {session && role === 'MEMBER' && (
              <Link
                href="/espace-membre/carte"
                className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3.5 rounded-xl font-bold text-sm border border-white/20 transition-all"
              >
                <CreditCard className="w-4 h-4 text-gold-400" />
                <span>Ma Carte de Membre</span>
              </Link>
            )}

            {!session && (
              <Link
                href="/connexion"
                className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3.5 rounded-xl font-bold text-sm border border-white/20 transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Accès Membre & Staff</span>
              </Link>
            )}
          </div>
        </div>

        {/* Filigrane d'église en arrière plan */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12">
          <Church className="w-96 h-96 text-white" />
        </div>
      </section>

      {/* 3. Auto-pointage actif si culte en cours */}
      {session && memberId && activeService && (
        <section className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-emerald-900 font-bold mb-3">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="text-base">Pointage du Culte en Cours</span>
          </div>
          <ServiceCheckinButton
            memberId={memberId}
            activeService={activeService}
            initialCheckedIn={alreadyCheckedIn}
          />
        </section>
      )}

      {/* 4. Métriques vivantes de la paroisse */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-church-50 text-church-900 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block leading-tight">{totalMembers}</span>
            <span className="text-[11px] font-semibold text-slate-500">Membres Actifs</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block leading-tight">{totalFamilies}</span>
            <span className="text-[11px] font-semibold text-slate-500">Foyers & Familles</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block leading-tight">{totalNeighborhoods}</span>
            <span className="text-[11px] font-semibold text-slate-500">Quartiers de Pignon</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block leading-tight">100%</span>
            <span className="text-[11px] font-semibold text-slate-500">Bilingue FR / Kreyòl</span>
          </div>
        </div>
      </section>

      {/* 5. Accès direct selon le Rôle */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center">
          <Sparkles className="w-4 h-4 mr-2 text-gold-600" />
          Espaces Dédiés & Services
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-amber-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-3 border border-amber-200">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Pasteur & Comité</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Tableau de bord statistique, suivi des âmes, alertes d&apos;absence et notes pastorales confidentielles.
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center text-xs font-bold text-amber-800 mt-4 hover:underline"
            >
              Accéder à la direction →
            </Link>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center mb-3 border border-blue-200">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Secrétariat Général</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Recensement des membres, familles, gestion des quartiers, délivrance des certificats A4 officiels.
              </p>
            </div>
            <Link
              href="/secretariat/membres"
              className="inline-flex items-center text-xs font-bold text-blue-800 mt-4 hover:underline"
            >
              Ouvrir le secrétariat →
            </Link>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center mb-3 border border-purple-200">
                <Baby className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Département Enfants (EDD)</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Secrétariat dédié à l&apos;École du Dimanche : inscription des mineurs, suivi des présences et fête des enfants.
              </p>
            </div>
            <Link
              href="/secretariat/enfants/membres"
              className="inline-flex items-center text-xs font-bold text-purple-800 mt-4 hover:underline"
            >
              Espace École du Dimanche →
            </Link>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-3 border border-emerald-200">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Espace Membre</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Carte officielle avec QR code, confirmation des participations liturgiques, requêtes de prière et annuaire.
              </p>
            </div>
            <Link
              href="/espace-membre"
              className="inline-flex items-center text-xs font-bold text-emerald-800 mt-4 hover:underline"
            >
              Consulter mon dossier →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Horaires et Programmes Réguliers de l'EBJP */}
      <section className="bg-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-church-800" />
              Programme Hebdomadaire des Cultes
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Église Baptiste Jérusalem de Pignon • Sanctuaire Central, Pignon
            </p>
          </div>
          <div className="mt-2 sm:mt-0 flex items-center text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <MapPin className="w-4 h-4 mr-1 text-church-700" />
            Centre-ville, Pignon, Haïti
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-gold-600 uppercase tracking-wider block">Dimanche Matin</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Culte d&apos;Adoration & Louange</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2.5">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> 08h00 – 11h30
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-gold-600 uppercase tracking-wider block">Dimanche Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Culte d&apos;Édification & Témoignages</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2.5">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> 18h00 – 20h00
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-gold-600 uppercase tracking-wider block">Mercredi Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Réunion de Prière & Intercession</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2.5">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> 17h30 – 19h30
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-gold-600 uppercase tracking-wider block">Vendredi Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Étude Biblique & Enseignement</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2.5">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> 17h30 – 19h30
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
