import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import MinistryManager from '@/components/MinistryManager';
import { Layers } from 'lucide-react';

export default async function AdminMinistriesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)) {
    redirect('/connexion');
  }

  const ministries = await prisma.ministry.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { memberships: true, leaders: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-church-100 text-church-900 border border-church-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Layers className="w-3.5 h-3.5 mr-1 text-church-800" />
              Organisation Ecclésiale — EBJP
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Gestion des Ministères & Groupes de Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Créez les départements, chorales et ministères auxquels les membres peuvent être affectés.
          </p>
        </div>
      </div>

      <MinistryManager initialMinistries={ministries} />
    </div>
  );
}
