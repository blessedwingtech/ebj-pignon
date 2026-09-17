import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ServicePlanManager from '@/components/ServicePlanManager';
import { Calendar } from 'lucide-react';

export default async function SecretaryPlanningPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const services = await prisma.service.findMany({
    where: {
      date: {
        gte: new Date(new Date().setDate(new Date().getDate() - 1)),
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
    take: 8,
  });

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
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    plans: s.servicePlans,
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Calendar className="w-6 h-6 mr-2 text-church-800" />
          Secrétariat — Planning Liturgique des Cultes
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Suivi des affectations pour les services à venir
        </p>
      </div>

      <ServicePlanManager services={formattedServices as any} members={members} />
    </div>
  );
}
