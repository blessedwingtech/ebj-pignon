import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import MemberCreateForm from '@/components/MemberCreateForm';
import { UserPlus, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function SecretaryNewMemberPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (
    role !== 'ADMIN' &&
    role !== 'PASTOR_COUNCIL' &&
    role !== 'SECRETARY' &&
    role !== 'CHILDREN_SECRETARY'
  ) {
    redirect('/connexion');
  }

  const families = await prisma.family.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  const ministries = await prisma.ministry.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  const neighborhoods = await prisma.neighborhood.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <Link
          href="/secretariat/membres"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>Retour aux membres</span>
        </Link>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <UserPlus className="w-6 h-6 mr-2 text-church-800" />
          Secrétariat — Enregistrement d&apos;un Nouveau Membre
        </h1>
        <p className="text-xs text-slate-500">
          Création du dossier administratif et attribution du matricule ecclésial officiel
        </p>
      </div>

      <MemberCreateForm
        families={families}
        ministries={ministries}
        neighborhoods={neighborhoods}
        redirectPath="/secretariat/membres"
      />
    </div>
  );
}
