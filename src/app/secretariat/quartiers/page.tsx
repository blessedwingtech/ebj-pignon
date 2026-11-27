import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import NeighborhoodManager from '@/components/NeighborhoodManager';
import { MapPin } from 'lucide-react';

export default async function SecretariatNeighborhoodsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const neighborhoods = await prisma.neighborhood.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { members: true },
      },
    },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <MapPin className="w-6 h-6 mr-2 text-church-800" />
          Secrétariat — Gestion des Quartiers de Pignon
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Ajout et gestion des quartiers pour l&apos;affectation géographique des membres (ex: Lacoste, Centre-ville, Savane Plate)
        </p>
      </div>

      <NeighborhoodManager initialNeighborhoods={neighborhoods} />
    </div>
  );
}
