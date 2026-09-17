import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { CertificateStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }

    const body = await req.json();
    const { requestId, status, notes } = body;

    if (!requestId || !status) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    const updated = await prisma.certificateRequest.update({
      where: { id: requestId },
      data: {
        status: status as CertificateStatus,
        notes: notes || undefined,
        processedById: (session.user as any).id,
      },
    });

    return NextResponse.json({ success: true, request: updated });
  } catch (e: any) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
