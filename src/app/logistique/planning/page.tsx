import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ServicePlanManager from '@/components/ServicePlanManager';
import { Calendar, Truck } from 'lucide-react';

export default async function LogisticsPlanningPage() {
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
        <div className="flex items-center space-x-2">
          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
            <Truck className="w-3.5 h-3.5 mr-1 text-amber-800" />
            Espace Logistique — Calendrier Annuel & Planification
          </span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center mt-1">
          <Calendar className="w-6 h-6 mr-2 text-church-800" />
          Calendrier Annuel des Services & Activités
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Planifiez cultes, fêtes de moisson, réveils, retraites, baptêmes, concerts, missions, mariages et tous événements de l&apos;Église
        </p>
      </div>

      <ServicePlanManager services={formattedServices as any} members={members} />
    </div>
  );
}
