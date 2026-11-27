import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ChildCreateForm from '@/components/ChildCreateForm';
import { Baby, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function NewChildPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
    redirect('/connexion');
  }

  const families = await prisma.family.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  const neighborhoods = await prisma.neighborhood.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  const adultMembers = await prisma.member.findMany({
    where: {
      status: 'ACTIVE',
      deletedAt: null,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      memberNumber: true,
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    take: 300,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <Link
          href="/secretariat/enfants/membres"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>Retour au Département des Enfants</span>
        </Link>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Baby className="w-6 h-6 mr-2 text-purple-700" />
          Inscription au Registre des Enfants (EBJP)
        </h1>
        <p className="text-xs text-slate-500">
          Formulaire adapté : identité de l&apos;enfant, rattachement au foyer familial, parents et présentation au temple
        </p>
      </div>

      <ChildCreateForm
        families={families}
        adultMembers={adultMembers}
        neighborhoods={neighborhoods}
        redirectPath="/secretariat/enfants/membres"
      />
    </div>
  );
}
