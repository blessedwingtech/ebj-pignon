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

  // Déterminer le lien vers l'espace principal de l'utilisateur
  let primaryPortalLink = '/connexion';
  let primaryPortalLabel = 'Se Connecter';

  if (role === 'PASTOR_COUNCIL') {
    primaryPortalLink = '/admin';
    primaryPortalLabel = 'Espace Pastoral & Direction';
  } else if (role === 'SECRETARY') {
    primaryPortalLink = '/secretariat/membres';
    primaryPortalLabel = 'Espace Secrétariat';
  } else if (role === 'MINISTRY_LEADER') {
    primaryPortalLink = '/ministere';
    primaryPortalLabel = 'Espace Responsable de Ministère';
  } else if (role === 'MEMBER') {
    primaryPortalLink = '/espace-membre';
    primaryPortalLabel = 'Mon Espace Personnel';
  }

  return (
    <div className="space-y-8">
      {/* Salutation anniversaire personnalisée le jour J */}
      {session && isBirthday && (
        <BirthdayGreetingBanner
          memberName={session.user?.name || 'Frère / Sœur'}
        />
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-church-950 via-church-900 to-church-800 text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-church-700/50">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center space-x-2 bg-gold-500/20 border border-gold-400/40 text-gold-300 px-3 py-1 rounded-full text-xs font-semibold">
            <Church className="w-3.5 h-3.5" />
            <span>Portail Paroissial Officiel</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Église Baptiste Jérusalem de Pignon
          </h1>

          <p className="text-sm sm:text-base text-church-200 leading-relaxed max-w-2xl">
            Bienvenue sur le Système d&apos;Information et de Gestion (SIG-EBJP). Cette plateforme unifiée permet de suivre la vie spirituelle et communautaire de l&apos;église : gestion des membres, familles, présence aux cultes, ministères et communication fraternelle.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={primaryPortalLink}
              className="flex items-center space-x-2 bg-gold-500 hover:bg-gold-400 text-church-950 px-6 py-3.5 rounded-xl font-extrabold text-sm sm:text-base shadow-lg transition-all"
            >
              <span>{primaryPortalLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {session && role === 'MEMBER' && (
              <Link
                href="/espace-membre/carte"
                className="flex items-center space-x-2 bg-church-800/90 hover:bg-church-700 text-white px-5 py-3.5 rounded-xl font-bold text-sm border border-church-700 transition-all"
              >
                <CreditCard className="w-4 h-4 text-gold-400" />
                <span>Ma Carte de Membre</span>
              </Link>
            )}
          </div>
        </div>

        {/* Motif d'arrière plan */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12">
          <Church className="w-96 h-96 text-white" />
        </div>
      </section>

      {/* Auto-pointage actif si culte en cours */}
      {session && memberId && activeService && (
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center">
            <CheckCircle className="w-5 h-5 mr-2 text-emerald-600" />
            Pointage du Culte en Cours
          </h2>
          <ServiceCheckinButton
            memberId={memberId}
            activeService={activeService}
            initialCheckedIn={alreadyCheckedIn}
          />
        </section>
      )}

      {/* Raccourcis et Accès par Rôle */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-4 border border-amber-200">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Pasteur & Comité</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Tableau de bord statistique, dossiers complets, suivi des absences et notes pastorales confidentielles.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center text-xs font-bold text-amber-800 mt-4 hover:underline"
          >
            Accéder à la direction →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center mb-4 border border-blue-200">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Secrétariat</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Gestion courante des membres, familles, appel manuel des cultes, attestations et cartes de membres.
          </p>
          <Link
            href="/secretariat/membres"
            className="inline-flex items-center text-xs font-bold text-blue-800 mt-4 hover:underline"
          >
            Ouvrir le secrétariat →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 border border-emerald-200">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Ministères</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Encadrement de la jeunesse, de la chorale, de l&apos;école du dimanche, du diaconat et des groupes de service.
          </p>
          <Link
            href="/ministere"
            className="inline-flex items-center text-xs font-bold text-emerald-800 mt-4 hover:underline"
          >
            Gérer mon ministère →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center mb-4 border border-purple-200">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Espace Membre</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Carte avec QR code, auto-pointage de présence, demandes de prière, attestations et annuaire paroissial.
          </p>
          <Link
            href="/espace-membre"
            className="inline-flex items-center text-xs font-bold text-purple-800 mt-4 hover:underline"
          >
            Consulter mon dossier →
          </Link>
        </div>
      </section>

      {/* Horaires et Informations Pratiques de l'EBJP */}
      <section className="bg-slate-100 rounded-2xl p-6 sm:p-8 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-church-700" />
              Programme Hebdomadaire des Cultes
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Église Baptiste Jérusalem de Pignon • Pignon, Département du Nord, Haïti
            </p>
          </div>
          <div className="mt-2 sm:mt-0 flex items-center text-xs font-semibold text-slate-600">
            <MapPin className="w-4 h-4 mr-1 text-church-700" />
            Centre-ville, Pignon
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-gold-600 uppercase tracking-wider">Dimanche Matin</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Culte d&apos;Adoration & Louange</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2">
              <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" /> 08h00 – 11h30
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-gold-600 uppercase tracking-wider">Dimanche Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Culte d&apos;Édification & Témoignages</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2">
              <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" /> 18h00 – 20h00
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-gold-600 uppercase tracking-wider">Mercredi Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Réunion de Prière & Intercession</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2">
              <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" /> 17h30 – 19h30
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-bold text-gold-600 uppercase tracking-wider">Vendredi Soir</span>
            <h4 className="font-bold text-slate-900 text-sm mt-1">Étude Biblique & Enseignement</h4>
            <p className="text-xs text-slate-500 flex items-center mt-2">
              <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" /> 17h30 – 19h30
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
