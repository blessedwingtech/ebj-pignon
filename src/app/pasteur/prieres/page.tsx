import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import PastoralPrayersManager from '@/components/PastoralPrayersManager';

export default async function PastorPrayersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    redirect('/connexion');
  }

  const prayers = await prisma.prayerRequest.findMany({
    include: {
      member: {
        select: {
          id: true,
          memberNumber: true,
          firstName: true,
          lastName: true,
          phone: true,
          neighborhood: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const safePrayers = prayers.map((p) => ({
    id: p.id,
    subject: p.subject,
    description: p.description,
    isConfidential: p.isConfidential,
    status: p.status,
    pastorResponse: p.pastorResponse,
    createdAt: p.createdAt.toISOString(),
    member: p.member,
  }));

  return <PastoralPrayersManager initialPrayers={safePrayers} />;
}
