import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  User,
  CreditCard,
  HeartHandshake,
  Users,
  Calendar,
  Clock,
  Sparkles,
  Bell,
  CheckCircle,
} from 'lucide-react';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';
import { getActiveServiceForCheckin } from '@/lib/services';
import ServiceCheckinButton from '@/components/ServiceCheckinButton';
import BirthdayGreetingBanner from '@/components/BirthdayGreetingBanner';
import { isMemberBirthdayToday } from '@/lib/anniversaries';
import MemberProfileEditor from '@/components/MemberProfileEditor';
import VolunteerConfirmButtons from '@/components/VolunteerConfirmButtons';

export default async function MemberPersonalDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const userMemberId = (session.user as any).memberId;
  if (!userMemberId) {
    return (
      <div className="p-8 text-center text-slate-500">
        Votre compte n&apos;est pas encore lié à une fiche de membre active. Veuillez contacter le secrétariat.
      </div>
    );
  }

  const member = await prisma.member.findUnique({
    where: { id: userMemberId },
    include: {
      memberships: {
        include: {
          ministry: true,
        },
      },
      family: true,
    },
  });

  if (!member) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Fiche de fidèle non trouvée</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Votre compte est bien actif, mais votre profil ecclésial n&apos;est pas encore rattaché au grand registre de l&apos;Église. Veuillez vous rapprocher du secrétariat général.
        </p>
        <Link
          href="/"
          className="inline-flex items-center px-4 py-2 bg-church-900 text-white rounded-xl text-xs font-bold hover:bg-church-800 transition-colors"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  // 1. Détection de l'anniversaire du membre aujourd'hui
  const isBirthday = await isMemberBirthdayToday(member.id);

  // 2. Culte actif pour l'auto-pointage
  const activeService = await getActiveServiceForCheckin();
  let alreadyCheckedIn = false;
  if (activeService) {
    const existing = await prisma.attendance.findUnique({
      where: {
        memberId_serviceId: {
          memberId: member.id,
          serviceId: activeService.id,
        },
      },
    });
    alreadyCheckedIn = !!existing;
  }

  // 3. Rappel d'assignation liturgique à venir
  const upcomingAssignments = await prisma.servicePlan.findMany({
    where: {
      memberId: member.id,
      service: {
        date: {
          gte: new Date(new Date().setDate(new Date().getDate() - 1)),
        },
      },
    },
    include: {
      service: true,
    },
    orderBy: {
      service: { date: 'asc' },
    },
    take: 3,
  });

  return (
    <div className="space-y-6">
      {/* Félicitations d'anniversaire personnalisées */}
      {isBirthday && (
        <BirthdayGreetingBanner
          memberName={`${member.firstName} ${member.lastName}`}
          age={calculateAge(member.birthDate)}
        />
      )}

      {/* RAPPEL AUTOMATIQUE D'ASSIGNATION LITURGIQUE DÈS LA CONNEXION (CDC) */}
      {upcomingAssignments.length > 0 && (
        <div className="bg-gradient-to-r from-church-900 to-church-800 text-white p-5 rounded-2xl shadow-md border-2 border-gold-400">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-gold-500 text-church-950 rounded-xl shrink-0 mt-0.5">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gold-300">
                Rappel de Service Liturgique
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                Vous êtes planifié(e) pour le culte à venir !
              </h3>
              <div className="mt-2 space-y-1.5 text-xs text-church-100">
                {upcomingAssignments.map((a) => (
                  <div key={a.id} className="bg-white/10 p-2.5 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-gold-300">{a.roleName}</span> • {a.service.title} ({formatDateFrench(a.service.date)})
                      {a.notes && <span className="text-[11px] text-church-200 italic block sm:inline sm:ml-2">« {a.notes} »</span>}
                    </div>
                    <VolunteerConfirmButtons planId={a.id} currentStatus={a.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pointage du culte actif sans matériel */}
      {activeService && (
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
            Auto-Pointage de Présence
          </h2>
          <ServiceCheckinButton
            memberId={member.id}
            activeService={activeService}
            initialCheckedIn={alreadyCheckedIn}
          />
        </div>
      )}

      {/* Carte d'identité ecclésiale synthétique & Raccourcis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
            <div className="w-14 h-14 rounded-2xl bg-church-900 text-gold-400 font-black text-xl flex items-center justify-center">
              {member.firstName.charAt(0)}{member.lastName.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base leading-tight">
                {member.firstName} {member.lastName}
              </h2>
              <span className="font-mono text-xs font-semibold text-gold-600 block mt-0.5">
                {member.memberNumber}
              </span>
              <span className="text-[10px] text-slate-400">
                {member.neighborhood || 'Pignon, Haïti'}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div>
              <span className="font-bold text-slate-400 block text-[10px] uppercase">Baptême</span>
              <span className="font-semibold text-slate-800">{formatDateFrench(member.baptismDate)}</span>
            </div>
            <div>
              <span className="font-bold text-slate-400 block text-[10px] uppercase">Foyer</span>
              <span className="font-semibold text-slate-800">{member.family?.name || 'Non rattaché'}</span>
            </div>
            <div>
              <span className="font-bold text-slate-400 block text-[10px] uppercase">Ministères</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {member.memberships.map((m) => (
                  <span key={m.id} className="bg-church-50 text-church-900 px-2 py-0.5 rounded text-[10px] font-bold">
                    {m.ministry.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <Link
              href="/espace-membre/carte"
              className="w-full flex items-center justify-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold py-2.5 rounded-xl text-xs shadow-sm transition-colors"
            >
              <CreditCard className="w-4 h-4 text-gold-400" />
              <span>Afficher ma Carte & QR Code</span>
            </Link>
          </div>
        </div>

        {/* Mise à jour des coordonnées personnelles */}
        <div className="md:col-span-2 space-y-6">
          <MemberProfileEditor
            initialPhone={member.phone}
            initialSecondaryPhone={member.secondaryPhone}
            initialAddress={member.address}
            initialEmail={member.email}
            initialPhotoUrl={member.photoUrl}
            initialIsPhotoPublic={member.isPhotoPublic}
          />

          {/* Raccourcis vers les services de l'église */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/espace-membre/prieres"
              className="bg-white hover:bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3 transition-colors"
            >
              <div className="p-3 bg-amber-50 text-amber-800 rounded-xl">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Demandes de Prière & Certificats</h4>
                <p className="text-xs text-slate-500">Transmettre une requête ou une attestation</p>
              </div>
            </Link>

            <Link
              href="/espace-membre/annuaire"
              className="bg-white hover:bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3 transition-colors"
            >
              <div className="p-3 bg-blue-50 text-blue-800 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Annuaire de la Communauté</h4>
                <p className="text-xs text-slate-500">Consulter les membres de l&apos;assemblée</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
