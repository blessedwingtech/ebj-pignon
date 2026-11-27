import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ServicePlanManager from '@/components/ServicePlanManager';
import { Calendar } from 'lucide-react';

export default async function AdminPlanningPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)) {
    redirect('/connexion');
  }

  const past30Days = new Date();
  past30Days.setDate(past30Days.getDate() - 30);

  let services = await prisma.service.findMany({
    where: {
      date: {
        gte: past30Days,
      },
    },
    include: {
      servicePlans: {
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              memberNumber: true,
            },
          },
        },
      },
    },
    orderBy: { date: 'asc' },
    take: 20,
  });

  // Si aucun culte dans les 30 derniers jours, afficher les cultes les plus récents de la base
  if (services.length === 0) {
    services = await prisma.service.findMany({
      include: {
        servicePlans: {
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                memberNumber: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
      take: 10,
    });
  }

  const members = await prisma.member.findMany({
    where: { status: 'ACTIVE' },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      memberNumber: true,
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });

  const formattedServices = services.map((s) => ({
    id: s.id,
    title: s.title,
    date: s.date instanceof Date ? s.date.toISOString() : String(s.date),
    startTime: s.startTime,
    endTime: s.endTime,
    notes: s.notes,
    plans: s.servicePlans,
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Calendar className="w-6 h-6 mr-2 text-church-800" />
          Calendrier des Services &amp; Activités
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Planifiez cultes, prédicateurs, conducteurs de louange, et tous les événements et programmes de l&apos;Église
        </p>
      </div>

      <ServicePlanManager services={formattedServices as any} members={members} />
    </div>
  );
}
