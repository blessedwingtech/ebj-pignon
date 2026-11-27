import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AlertsManager from '@/components/AlertsManager';
import { AlertTriangle } from 'lucide-react';

export default async function PastorAlertsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)) {
    redirect('/connexion');
  }

  const alerts = await prisma.absenceAlert.findMany({
    include: {
      member: {
        select: {
          firstName: true,
          lastName: true,
          memberNumber: true,
          phone: true,
          neighborhood: true,
        },
      },
    },
    orderBy: [
      { status: 'asc' }, // PENDING en premier
      { createdAt: 'desc' },
    ],
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <AlertTriangle className="w-6 h-6 mr-2 text-rose-600" />
          Alertes Pastorales d&apos;Absences & Soin Diaconal
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Suivi des membres absents à 3 cultes consécutifs pour visite diaconale ou appel d&apos;encouragement
        </p>
      </div>

      <AlertsManager initialAlerts={alerts as any} />
    </div>
  );
}
