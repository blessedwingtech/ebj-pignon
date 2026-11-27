import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import CertificateRequestsManager from '@/components/CertificateRequestsManager';
import { CreditCard } from 'lucide-react';

export default async function SecretaryDemandesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const requests = await prisma.certificateRequest.findMany({
    include: {
      member: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          memberNumber: true,
          phone: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <CreditCard className="w-6 h-6 mr-2 text-church-800" />
          Demandes d&apos;Attestations & Certificats
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Traitement des demandes formulées par les membres (baptême, affiliation, recommandation)
        </p>
      </div>

      <CertificateRequestsManager initialRequests={requests as any} />
    </div>
  );
}
