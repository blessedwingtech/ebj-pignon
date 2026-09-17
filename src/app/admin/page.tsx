import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  Users,
  AlertTriangle,
  Heart,
  TrendingUp,
  MapPin,
  Calendar,
  CheckCircle,
  Briefcase,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { getAnniversariesForDate } from '@/lib/anniversaries';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';

export default async function PastorDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'PASTOR_COUNCIL') {
    redirect('/connexion');
  }

  // 1. Statistiques globales
  const totalMembers = await prisma.member.count();
  const activeMembers = await prisma.member.count({ where: { status: 'ACTIVE' } });
  const awayMembers = await prisma.member.count({ where: { status: 'STUDYING_WORKING_AWAY' } });
  const transferredMembers = await prisma.member.count({ where: { status: 'TRANSFERRED' } });

  // 2. Anniversaires du jour (Priorité 1 au chargement selon CDC)
  const todayAnniversaries = await getAnniversariesForDate(new Date());

  // 3. Alertes d'absences en attente
  const pendingAlerts = await prisma.absenceAlert.findMany({
    where: { status: 'PENDING' },
    include: {
      member: true,
    },
    take: 5,
    orderBy: { createdAt: 'desc' },
  });

  // 4. Données démographiques pour graphiques / répartition
  const allMembers = await prisma.member.findMany({
    select: {
      birthDate: true,
      gender: true,
      neighborhood: true,
      baptismDate: true,
    },
  });

  let maleCount = 0;
  let femaleCount = 0;
  let under18 = 0;
  let youth18to35 = 0;
  let adult36to60 = 0;
  let senior60Plus = 0;

  const neighborhoodMap: Record<string, number> = {};

  for (const m of allMembers) {
    if (m.gender === 'MALE') maleCount++;
    else femaleCount++;

    const age = calculateAge(m.birthDate);
    if (age < 18) under18++;
    else if (age <= 35) youth18to35++;
    else if (age <= 60) adult36to60++;
    else senior60Plus++;

    const n = m.neighborhood || 'Non précisé';
    neighborhoodMap[n] = (neighborhoodMap[n] || 0) + 1;
  }

  // 5. Dernier culte et taux de présence
  const lastService = await prisma.service.findFirst({
    where: { date: { lte: new Date() } },
    orderBy: { date: 'desc' },
    include: {
      attendances: true,
    },
  });

  const lastAttendanceCount = lastService?.attendances.length || 0;

  return (
    <div className="space-y-8">
      {/* En-tête Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1 text-amber-800" />
              Direction Pastorale & Comité
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Tableau de Bord Exécutif
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Vue d&apos;ensemble de la congrégation, des présences et du suivi spirituel
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/membres/nouveau"
            className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <Users className="w-4 h-4" />
            <span>Nouveau Membre</span>
          </Link>
          <Link
            href="/admin/alertes"
            className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-all flex items-center space-x-1.5"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Alertes ({pendingAlerts.length})</span>
          </Link>
        </div>
      </div>

      {/* WIDGET PRIORITAIRE : Anniversaires du Jour */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/20 to-gold-500/10 border-2 border-gold-300/80 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-gold-500 text-church-950 rounded-xl shadow-sm">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Anniversaires du Jour ({todayAnniversaries.length})
              </h2>
              <p className="text-xs text-slate-600">
                Célébrations à souligner aujourd&apos;hui (contact fraternel recommandé)
              </p>
            </div>
          </div>
          <Link
            href="/admin/anniversaires"
            className="text-xs font-bold text-church-800 hover:text-church-900 hover:underline flex items-center"
          >
            Voir le calendrier complet →
          </Link>
        </div>

        {todayAnniversaries.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todayAnniversaries.map((ann) => (
              <div
                key={ann.id}
                className="bg-white p-3.5 rounded-xl border border-gold-200 shadow-sm flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    {ann.typeLabel}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">
                    {ann.firstName} {ann.lastName}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Matricule: <span className="font-mono">{ann.memberNumber}</span> • {ann.currentYears} ans
                  </p>
                  {ann.phone && (
                    <a
                      href={`tel:${ann.phone}`}
                      className="text-[11px] font-semibold text-church-700 hover:underline mt-0.5 inline-block"
                    >
                      📞 {ann.phone}
                    </a>
                  )}
                </div>
                <Link
                  href={`/admin/membres/${ann.memberId}`}
                  className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg"
                  title="Voir le dossier"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic py-1">
            Aucun anniversaire de naissance, mariage ou baptême enregistré pour aujourd&apos;hui.
          </p>
        )}
      </div>

      {/* Cartes KPI clés */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Membres Actifs</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{activeMembers}</span>
            <span className="text-xs text-slate-500 ml-1.5">sur {totalMembers} inscrits</span>
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
            Résidents actifs à Pignon
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Mobilité (Ailleurs)</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{awayMembers}</span>
            <span className="text-xs text-slate-500 ml-1.5">membres</span>
          </div>
          <p className="text-[11px] text-blue-700 font-semibold mt-1">
            Étudiants / Travailleurs hors Pignon
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Dernier Culte</span>
            <div className="p-2 bg-church-50 text-church-700 rounded-xl">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{lastAttendanceCount}</span>
            <span className="text-xs text-slate-500 ml-1.5">présents</span>
          </div>
          <p className="text-[11px] text-church-700 font-semibold mt-1 truncate">
            {lastService ? formatDateFrench(lastService.date) : 'Aucun culte'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Alertes Pastorales</span>
            <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-rose-600">{pendingAlerts.length}</span>
            <span className="text-xs text-slate-500 ml-1.5">à contacter</span>
          </div>
          <p className="text-[11px] text-rose-700 font-semibold mt-1">
            3+ absences consécutives
          </p>
        </div>
      </div>

      {/* Démographie & Quartiers (Graphiques & Répartitions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pyramide des âges et Genres */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-church-700" />
            Démographie : Tranches d&apos;âge & Genre
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
              <span className="text-xs font-bold text-blue-900 uppercase">Hommes</span>
              <p className="text-2xl font-black text-blue-950 mt-0.5">{maleCount}</p>
              <span className="text-[11px] text-blue-700">
                {totalMembers > 0 ? Math.round((maleCount / totalMembers) * 100) : 0}%
              </span>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-center">
              <span className="text-xs font-bold text-rose-900 uppercase">Femmes</span>
              <p className="text-2xl font-black text-rose-950 mt-0.5">{femaleCount}</p>
              <span className="text-[11px] text-rose-700">
                {totalMembers > 0 ? Math.round((femaleCount / totalMembers) * 100) : 0}%
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Enfants & Mineurs (&lt; 18 ans)</span>
              <span className="font-bold text-slate-900">{under18} ({totalMembers > 0 ? Math.round((under18 / totalMembers) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-amber-500 h-2.5 rounded-full"
                style={{ width: `${totalMembers > 0 ? (under18 / totalMembers) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-semibold text-slate-700">Jeunes adultes (18 - 35 ans)</span>
              <span className="font-bold text-slate-900">{youth18to35} ({totalMembers > 0 ? Math.round((youth18to35 / totalMembers) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-church-600 h-2.5 rounded-full"
                style={{ width: `${totalMembers > 0 ? (youth18to35 / totalMembers) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-semibold text-slate-700">Adultes (36 - 60 ans)</span>
              <span className="font-bold text-slate-900">{adult36to60} ({totalMembers > 0 ? Math.round((adult36to60 / totalMembers) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-2.5 rounded-full"
                style={{ width: `${totalMembers > 0 ? (adult36to60 / totalMembers) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-semibold text-slate-700">Aînés (60+ ans)</span>
              <span className="font-bold text-slate-900">{senior60Plus} ({totalMembers > 0 ? Math.round((senior60Plus / totalMembers) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-purple-600 h-2.5 rounded-full"
                style={{ width: `${totalMembers > 0 ? (senior60Plus / totalMembers) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Répartition géographique par quartier de Pignon */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center">
            <MapPin className="w-4 h-4 mr-2 text-church-700" />
            Répartition Géographique (Quartiers de Pignon)
          </h3>

          <div className="space-y-3 pt-1">
            {Object.entries(neighborhoodMap).map(([name, count]) => {
              const pct = totalMembers > 0 ? Math.round((count / totalMembers) * 100) : 0;
              return (
                <div key={name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-800">{name}</span>
                    <span className="font-semibold text-slate-500">{count} membres ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-church-800 h-2 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
