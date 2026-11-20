import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import MemberEditForm from '@/components/MemberEditForm';

export default async function SecretaryEditMemberPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const member = await prisma.member.findUnique({
    where: { id: params.id },
    include: {
      memberships: { select: { ministryId: true } },
    },
  });

  if (!member) {
    notFound();
  }

  const [families, ministries, neighborhoods] = await Promise.all([
    prisma.family.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.ministry.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.neighborhood.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);

  const memberForForm = {
    ...member,
    birthDate: member.birthDate.toISOString(),
    weddingDate: member.weddingDate?.toISOString() || null,
    conversionDate: member.conversionDate?.toISOString() || null,
    baptismDate: member.baptismDate?.toISOString() || null,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between no-print">
        <Link href={`/secretariat/membres/${params.id}`}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800">
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>Retour au dossier</span>
        </Link>
        <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-lg border border-slate-200">
          {member.memberNumber}
        </span>
      </div>

      <h1 className="text-xl font-black text-slate-900">
        Modifier : {member.firstName} {member.lastName}
      </h1>

      <MemberEditForm
        member={memberForForm}
        families={families}
        ministries={ministries}
        neighborhoods={neighborhoods}
        currentMinistryIds={member.memberships.map((m) => m.ministryId)}
        redirectPath={`/secretariat/membres/${params.id}`}
      />
    </div>
  );
}
