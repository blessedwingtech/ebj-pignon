import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ExecutiveDashboard, { DashboardMember, DashboardService } from '@/components/ExecutiveDashboard';
import { getAnniversariesForDate, getUpcomingAnniversaries7Days } from '@/lib/anniversaries';
import { Truck } from 'lucide-react';

export default async function LogisticsDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const user = session.user as any;
  const isAuthorized =
    user.role === 'ADMIN' ||
    user.role === 'PASTOR_COUNCIL' ||
    user.role === 'SECRETARY' ||
    !!user.isLogisticsManager;

  if (!isAuthorized) {
    redirect('/connexion');
  }

  // 1. Récupération des membres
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

  // 2. Cultes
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

  const [neighborhoods, ministries] = await Promise.all([
    prisma.neighborhood.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.ministry.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: 'asc' } }),
  ]);

  const [todayAnniversaries, upcoming7DaysAnniversaries] = await Promise.all([
    getAnniversariesForDate(new Date()),
    getUpcomingAnniversaries7Days(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Truck className="w-3.5 h-3.5 mr-1 text-amber-800" />
              Direction Logistique & Événements
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Espace Responsable Logistique
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Gestion des anniversaires (J-7), vœux WhatsApp, affiches commémoratives HD et calendrier annuel des cultes
          </p>
        </div>
      </div>

      <ExecutiveDashboard
        initialTab="logistique"
        members={formattedMembers}
        services={formattedServices}
        neighborhoods={neighborhoods}
        ministries={ministries}
        todayAnniversaries={todayAnniversaries}
        upcoming7DaysAnniversaries={upcoming7DaysAnniversaries}
        pendingAlerts={[]}
        newPrayers={[]}
        childPresentationsCount={0}
        marriagesCount={0}
        funeralsCount={0}
        usersCount={0}
        auditLogsCount={0}
        isLogisticsUser={true}
      />
    </div>
  );
}
