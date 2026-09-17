import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AttendanceStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && role !== 'MINISTRY_LEADER') {
      return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 403 });
    }

    const body = await req.json();
    const { memberId, serviceId, status, notes } = body;

    if (!memberId || !serviceId) {
      return NextResponse.json({ error: 'Données manquantes.' }, { status: 400 });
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
    return NextResponse.json({ error: 'Erreur lors de l\'enregistrement manuel.' }, { status: 500 });
  }
}
