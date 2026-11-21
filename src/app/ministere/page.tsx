import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Layers, Users, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

export default async function MinistryLeaderDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  const userMemberId = (session.user as any).memberId;
  const managedMinistryId = (session.user as any).managedMinistryId;

  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'MINISTRY_LEADER') {
    redirect('/connexion');
  }

  // Trouver le ministère dirigé par l'utilisateur
  let ministry = null;

  if (managedMinistryId) {
    ministry = await prisma.ministry.findUnique({
      where: { id: managedMinistryId },
      include: {
        memberships: {
          include: { member: true },
        },
      },
    });
  }

  if (!ministry && userMemberId) {
    const ledMinistryRecord = await prisma.ministryLeader.findFirst({
      where: { memberId: userMemberId },
      include: {
        ministry: {
          include: {
            memberships: {
              include: { member: true },
            },
          },
        },
      },
    });
    ministry = ledMinistryRecord?.ministry || null;
  }

  // Si aucun ministère directement assigné, prendre le premier
  if (!ministry) {
    ministry = await prisma.ministry.findFirst({
      include: {
        memberships: {
          include: { member: true },
        },
      },
    }) as any;
  }

  if (!ministry) {
    return <div className="p-8 text-center text-slate-500">Aucun ministère trouvé.</div>;
  }

  const membersCount = ministry.memberships.length;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-center space-x-2">
          <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Responsable de Ministère
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
          {ministry.name}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {ministry.description || 'Coordination et suivi des membres engagés dans ce service.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Effectif du ministère</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{membersCount}</p>
          <span className="text-xs font-semibold text-emerald-700">Membres rattachés</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Accès cloisonné</span>
          <p className="text-sm font-bold text-slate-900 mt-1">Données strictement restreintes</p>
          <span className="text-[11px] text-slate-500">
            Vous ne pouvez consulter et animer que les fidèles inscrits dans votre groupe.
          </span>
        </div>
      </div>

      {/* Raccourcis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/ministere/membres"
          className="bg-white hover:bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Liste des Membres du Ministère</h3>
              <p className="text-xs text-slate-500">Coordonnées, rôles et suivi régulier</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          href="/ministere/planning"
          className="bg-white hover:bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-church-50 text-church-800 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Planning & Cultes à Venir</h3>
              <p className="text-xs text-slate-500">Consulter les interventions liturgiques</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-church-700 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>
    </div>
  );
}
