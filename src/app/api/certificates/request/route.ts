import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { CertificateType, CertificateStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const userMemberId = (session.user as any).memberId;
    if (!userMemberId) {
      return NextResponse.json({ error: 'Fiche de membre requise.' }, { status: 400 });
    }

    const body = await req.json();
    const { type, reason } = body;

    if (!type) {
      return NextResponse.json({ error: 'Type de certificat requis.' }, { status: 400 });
    }

    const request = await prisma.certificateRequest.create({
      data: {
        memberId: userMemberId,
        type: type as CertificateType,
        reason: reason ? reason.trim() : null,
        status: CertificateStatus.PENDING,
      },
    });

    return NextResponse.json({ success: true, request });
  } catch (e) {
    console.error('Erreur demande certificat:', e);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
