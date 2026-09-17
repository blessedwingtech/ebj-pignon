import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import MembershipCardView from '@/components/MembershipCardView';
import { generateQrCodeDataUrl } from '@/lib/qr-generator';
import { CreditCard, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function MemberCardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const userMemberId = (session.user as any).memberId;
  if (!userMemberId) {
    redirect('/connexion');
  }

  const member = await prisma.member.findUnique({
    where: { id: userMemberId },
  });

  if (!member) {
    redirect('/connexion');
  }

  const qrData = {
    id: member.id,
    num: member.memberNumber,
    name: `${member.firstName} ${member.lastName}`,
    church: 'EBJP-PIGNON',
  };
  const qrCodeDataUrl = await generateQrCodeDataUrl(qrData);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between no-print border-b border-slate-200 pb-4">
        <div>
          <Link
            href="/espace-membre"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Retour à mon espace</span>
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
            <CreditCard className="w-6 h-6 mr-2 text-church-800" />
            Ma Carte Officielle de Membre
          </h1>
          <p className="text-xs text-slate-500">
            Carte d&apos;appartenance numérique avec code QR d&apos;identification certifié
          </p>
        </div>
      </div>

      <MembershipCardView member={member} qrCodeDataUrl={qrCodeDataUrl} />
    </div>
  );
}
