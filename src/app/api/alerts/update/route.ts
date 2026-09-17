import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AlertStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'PASTOR_COUNCIL') {
      return NextResponse.json({ error: 'Seul le pasteur peut mettre à jour les alertes d\'absence.' }, { status: 403 });
    }

    const body = await req.json();
    const { alertId, status, pastorNotes } = body;

    if (!alertId || !status) {
      return NextResponse.json({ error: 'Données manquantes.' }, { status: 400 });
    }

    const alert = await prisma.absenceAlert.update({
      where: { id: alertId },
      data: {
        status: status as AlertStatus,
        pastorNotes: pastorNotes !== undefined ? pastorNotes : undefined,
        resolvedAt: status === 'RESOLVED' ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true, alert });
  } catch (err: any) {
    console.error('Erreur mise à jour alerte:', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 500 });
  }
}
