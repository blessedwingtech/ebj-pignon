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
    if (role !== 'PASTOR_COUNCIL' && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Seul le pasteur ou un administrateur peut mettre à jour les alertes d\'absence pastorales.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { alertId, status, pastorNotes, pauseTracking, pauseReason, pauseEndDate } = body;

    if (!alertId || !status) {
      return NextResponse.json({ error: 'Données manquantes (alertId et statut obligatoires).' }, { status: 400 });
    }

    // Si on résout l'alerte, une note pastorale est obligatoire
    if (status === 'RESOLVED' && (!pastorNotes || !pastorNotes.trim())) {
      return NextResponse.json(
        { error: 'Une note pastorale expliquant la résolution (ex: visite effectuée, appel, prière) est obligatoire pour clore l\'alerte.' },
        { status: 400 }
      );
    }

    const alert = await prisma.absenceAlert.findUnique({
      where: { id: alertId },
      include: { member: true },
    });

    if (!alert) {
      return NextResponse.json({ error: 'Alerte non trouvée.' }, { status: 404 });
    }

    const updatedAlert = await prisma.absenceAlert.update({
      where: { id: alertId },
      data: {
        status: status as AlertStatus,
        pastorNotes: pastorNotes !== undefined ? pastorNotes.trim() : alert.pastorNotes,
        resolvedAt: status === 'RESOLVED' ? new Date() : null,
      },
    });

    // Si l'utilisateur choisit également de mettre en pause le suivi du membre (ex: voyage, convalescence)
    if (pauseTracking && alert.memberId) {
      await prisma.member.update({
        where: { id: alert.memberId },
        data: {
          attendanceTrackingPaused: true,
          pauseReason: pauseReason || 'Suivi mis en pause lors de la résolution de l\'alerte',
          pauseEndDate: pauseEndDate ? new Date(pauseEndDate) : null,
        },
      });
    }

    // Journal d'audit
    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'UPDATE_ABSENCE_ALERT',
        targetType: 'ABSENCE_ALERT',
        targetId: alertId,
        details: JSON.stringify({
          previousStatus: alert.status,
          newStatus: status,
          pastorNotes: pastorNotes?.trim() || null,
          pauseTracking: !!pauseTracking,
        }),
      },
    });

    return NextResponse.json({ success: true, alert: updatedAlert });
  } catch (err: any) {
    console.error('Erreur mise à jour alerte:', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour de l\'alerte.' }, { status: 500 });
  }
}
