import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import DelegationsManager from '@/components/DelegationsManager';
import { UserCheck } from 'lucide-react';

export default async function AdminDelegationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    redirect('/connexion?error=unauthorized');
  }

  const [delegations, users] = await Promise.all([
    prisma.roleDelegation.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            role: true,
            member: {
              select: {
                firstName: true,
                lastName: true,
                memberNumber: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        member: {
          select: {
            firstName: true,
            lastName: true,
            memberNumber: true,
          },
        },
      },
      orderBy: { email: 'asc' },
    }),
  ]);

  const serializedDelegations = delegations.map((d) => ({
    ...d,
    startDate: d.startDate.toISOString(),
    endDate: d.endDate.toISOString(),
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <UserCheck className="w-6 h-6 mr-2 text-church-800" />
          Délégations Temporaires de Rôles
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Confiez temporairement des responsabilités à un remplaçant (secrétariat, ministère, etc.) avec date d&apos;expiration et traçabilité complète.
        </p>
      </div>

      <DelegationsManager initialDelegations={serializedDelegations} users={users} />
    </div>
  );
}
