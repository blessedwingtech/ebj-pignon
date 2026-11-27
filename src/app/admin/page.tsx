import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ExecutiveDashboard, { DashboardMember, DashboardService } from '@/components/ExecutiveDashboard';
import { getAnniversariesForDate, getUpcomingAnniversaries7Days } from '@/lib/anniversaries';
import { Shield } from 'lucide-react';

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)) {
    redirect('/connexion');
  }

  // 1. Récupération de tous les membres avec leurs ministères
  const rawMembers = await prisma.member.findMany({
    select: {
      id: true,
      memberNumber: true,
      firstName: true,
      lastName: true,
      gender: true,
      birthDate: true,
      ageCategory: true,
      maritalStatus: true,
      churchMembershipStatus: true,
      status: true,
      neighborhood: true,
      phone: true,
      baptismDate: true,
      conversionDate: true,
      createdAt: true,
      memberships: {
        include: {
          ministry: {
            select: { id: true, name: true, code: true },
          },
        },
      },
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });

  const formattedMembers: DashboardMember[] = rawMembers.map((m) => ({
    id: m.id,
    memberNumber: m.memberNumber,
    firstName: m.firstName,
    lastName: m.lastName,
    gender: m.gender,
    birthDate: m.birthDate.toISOString(),
    ageCategory: m.ageCategory,
    maritalStatus: m.maritalStatus,
    churchMembershipStatus: m.churchMembershipStatus,
    status: m.status,
    neighborhood: m.neighborhood,
    phone: m.phone,
    baptismDate: m.baptismDate ? m.baptismDate.toISOString() : null,
    conversionDate: m.conversionDate ? m.conversionDate.toISOString() : null,
    createdAt: m.createdAt.toISOString(),
    ministries: m.memberships.map((ms) => ({
      id: ms.ministry.id,
      name: ms.ministry.name,
      code: ms.ministry.code,
    })),
  }));

  // 2. Cultes et statistiques d'offices
  const rawServices = await prisma.service.findMany({
    include: {
      attendances: { select: { id: true } },
      servicePlans: { select: { id: true } },
    },
    orderBy: { date: 'desc' },
    take: 10,
  });

  const formattedServices: DashboardService[] = rawServices.map((s) => ({
    id: s.id,
    title: s.title,
    date: s.date.toISOString(),
    startTime: s.startTime,
    endTime: s.endTime,
    attendancesCount: s.attendances.length,
    assignedRolesCount: s.servicePlans.length,
  }));

  // 3. Quartiers & Ministères
  const [neighborhoods, ministries] = await Promise.all([
    prisma.neighborhood.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.ministry.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: 'asc' } }),
  ]);

  // 4. Anniversaires du jour & J-7
  const [todayAnniversaries, upcoming7DaysAnniversaries] = await Promise.all([
    getAnniversariesForDate(new Date()),
    getUpcomingAnniversaries7Days(),
  ]);

  // 5. Alertes d'absences en attente
  const pendingAlerts = await prisma.absenceAlert.findMany({
    where: { status: 'PENDING' },
    include: {
      member: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          neighborhood: true,
        },
      },
    },
    take: 6,
    orderBy: { createdAt: 'desc' },
  });

  // 6. Requêtes de prière
  const newPrayers = await prisma.prayerRequest.findMany({
    where: { status: 'NEW' },
    include: {
      member: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
    take: 6,
    orderBy: { createdAt: 'desc' },
  });

  // 7. Compteurs registres & système
  const [childPresentationsCount, marriagesCount, funeralsCount, usersCount, auditLogsCount] =
    await Promise.all([
      (prisma as any).childPresentation?.count ? (prisma as any).childPresentation.count() : 0,
      (prisma as any).marriageRecord?.count ? (prisma as any).marriageRecord.count() : 0,
      (prisma as any).funeralRecord?.count ? (prisma as any).funeralRecord.count() : 0,
      prisma.user.count({ where: { isActive: true } }),
      (prisma as any).auditLog?.count ? (prisma as any).auditLog.count() : 0,
    ]);

  const userRole = (session.user as any).role;
  const isLogistics = !!(session.user as any).isLogisticsManager;

  return (
    <div className="space-y-6">
      {/* En-tête exécutif */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-church-100 text-church-900 border border-church-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1 text-church-800" />
              Direction & Gouvernance — SIG-EBJP
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Tableau de Bord Exécutif Multi-Rôles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Vues spécialisées pour Pasteur, Secrétariat, Logistique, Administration et Département des Enfants
          </p>
        </div>
      </div>

      <ExecutiveDashboard
        initialTab={userRole === 'ADMIN' ? 'admin' : 'pasteur'}
        members={formattedMembers}
        services={formattedServices}
        neighborhoods={neighborhoods}
        ministries={ministries}
        todayAnniversaries={todayAnniversaries}
        upcoming7DaysAnniversaries={upcoming7DaysAnniversaries}
        pendingAlerts={pendingAlerts}
        newPrayers={newPrayers}
        childPresentationsCount={childPresentationsCount}
        marriagesCount={marriagesCount}
        funeralsCount={funeralsCount}
        usersCount={usersCount}
        auditLogsCount={auditLogsCount}
        isLogisticsUser={isLogistics}
      />
    </div>
  );
}
