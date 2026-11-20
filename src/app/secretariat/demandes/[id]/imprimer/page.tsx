import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import PrintableCertificate from '@/components/PrintableCertificate';

export default async function PrintCertificatePage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const request = await prisma.certificateRequest.findUnique({
    where: { id: params.id },
    include: {
      member: true,
    },
  });

  if (!request) {
    return <div className="p-8 text-center text-sm text-slate-500">Demande introuvable.</div>;
  }

  // Si pas encore de numéro de certificat attribué, on lui en attribue un
  let certNum = request.certificateNumber;
  if (!certNum) {
    certNum = `EBJP-CERT-${new Date().getFullYear()}-${request.id.slice(-4).toUpperCase()}`;
    await prisma.certificateRequest.update({
      where: { id: request.id },
      data: {
        certificateNumber: certNum,
        issuedAt: new Date(),
        status: 'READY',
      },
    });
  }

  return (
    <PrintableCertificate
      certificateNumber={certNum}
      request={request}
      member={request.member}
    />
  );
}
