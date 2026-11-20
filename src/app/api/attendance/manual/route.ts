import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AttendanceStatus } from '@prisma/client';
import { isAttendanceLocked } from '@/lib/services';
import { isMinor } from '@/lib/member-utils';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (
      role !== 'PASTOR_COUNCIL' &&
      role !== 'SECRETARY' &&
      role !== 'CHILDREN_SECRETARY' &&
      role !== 'MINISTRY_LEADER'
    ) {
      return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 403 });
    }

    const body = await req.json();
    const { memberId, serviceId, status, notes } = body;

    if (!memberId || !serviceId) {
      return NextResponse.json({ error: 'Données manquantes.' }, { status: 400 });
    }

    // Vérification pour le rôle CHILDREN_SECRETARY : ne peut pointer que les mineurs / EDD
    if (role === 'CHILDREN_SECRETARY') {
      const targetMember = await prisma.member.findUnique({
        where: { id: memberId },
        select: { birthDate: true },
      });
      if (targetMember && !isMinor(targetMember.birthDate)) {
        return NextResponse.json(
          { error: 'Le Secrétaire des enfants ne peut pointer que les membres mineurs (EDD).' },
          { status: 403 }
        );
      }
    }

    // Vérifier l'existence éventuelle pour appliquer la règle stricte des 6 heures
    const existing = await prisma.attendance.findUnique({
      where: {
        memberId_serviceId: {
          memberId,
          serviceId,
        },
      },
    });

    if (existing) {
      // Si déjà pointé, vérifier si la modification est verrouillée (6h après checkinTime)
      if (isAttendanceLocked(existing.checkinTime, role)) {
        return NextResponse.json(
          {
            error:
              'Modification verrouillée : plus de 6 heures se sont écoulées depuis le pointage. Seul le Pasteur peut modifier.',
          },
          { status: 403 }
        );
      }
    }

    // Upsert attendance
    const attendance = await prisma.attendance.upsert({
      where: {
        memberId_serviceId: {
          memberId,
          serviceId,
        },
      },
      create: {
        memberId,
        serviceId,
        status: status || AttendanceStatus.MANUAL_SECRETARY,
        notes: notes || null,
        recordedById: (session.user as any).id,
        checkinTime: new Date(),
      },
      update: {
        status: status || AttendanceStatus.MANUAL_SECRETARY,
        notes: notes || null,
        recordedById: (session.user as any).id,
      },
    });

    return NextResponse.json({ success: true, attendance });
  } catch (err: any) {
    console.error('Erreur enregistrement présence manuel:', err);
    return NextResponse.json({ error: "Erreur lors de l'enregistrement manuel." }, { status: 500 });
  }
}
