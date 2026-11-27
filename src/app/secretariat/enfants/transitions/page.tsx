import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ChildTransitionsManager from '@/components/ChildTransitionsManager';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { AgeCategory } from '@prisma/client';
import { calculateAge } from '@/lib/member-utils';

export default async function ChildTransitionsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
    redirect('/connexion');
  }

  const settings = await prisma.churchSettings.findUnique({
    where: { id: 'default' },
  });
  const childExitAge = settings?.childExitAge ?? 12;

  const children = await prisma.member.findMany({
    where: {
      ageCategory: AgeCategory.CHILD,
      status: 'ACTIVE',
      deletedAt: null,
    },
    include: {
      family: { select: { id: true, name: true } },
      childPresentations: { select: { id: true } },
    },
    orderBy: { birthDate: 'asc' },
  });

  const candidates = children
    .map((c) => {
      const age = calculateAge(c.birthDate);
      return {
        id: c.id,
        firstName: c.firstName,
        lastName: c.lastName,
        memberNumber: c.memberNumber,
        gender: c.gender,
        birthDate: c.birthDate.toISOString(),
        age,
        family: c.family,
        fatherName: c.fatherName,
        motherName: c.motherName,
        phone: c.phone,
        presentationsCount: c.childPresentations.length,
        isEligible: age >= childExitAge,
        isApproaching: age >= childExitAge - 1,
      };
    })
    .filter((c) => c.isApproaching);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <Link
          href="/secretariat/enfants/membres"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>Retour au Département des Enfants</span>
        </Link>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-purple-700" />
          Passerelle d&apos;Âge — Transition des Enfants vers la Jeunesse
        </h1>
        <p className="text-xs text-slate-500">
          Validation manuelle des promotions de groupe sans ressaisie : les dossiers passent dans la Jeunesse avec conservation de l&apos;historique
        </p>
      </div>

      <ChildTransitionsManager candidates={candidates} childExitAge={childExitAge} />
    </div>
  );
}
