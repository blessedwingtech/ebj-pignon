import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { PrayerStatus } from '@prisma/client';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    const userMemberId = (session.user as any).memberId;

    if (role === 'ADMIN' || role === 'PASTOR_COUNCIL') {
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
      return NextResponse.json(prayers);
    }

    if (userMemberId) {
      const prayers = await prisma.prayerRequest.findMany({
        where: { memberId: userMemberId },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json(prayers);
    }

    return NextResponse.json([]);
  } catch (e: any) {
    console.error('Erreur lecture requêtes de prière:', e);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}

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
    const { subject, description, isConfidential } = body;

    if (!subject || !description) {
      return NextResponse.json({ error: 'Sujet et description requis.' }, { status: 400 });
    }

    const request = await prisma.prayerRequest.create({
      data: {
        memberId: userMemberId,
        subject: subject.trim(),
        description: description.trim(),
        isConfidential: isConfidential ?? false,
        status: PrayerStatus.NEW,
      },
    });

    return NextResponse.json({ success: true, request });
  } catch (e) {
    console.error('Erreur dépôt prière:', e);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
      return NextResponse.json({ error: 'Accès réservé à la direction pastorale.' }, { status: 403 });
    }

    const body = await req.json();
    const { id, status, pastorResponse } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID de requête manquant' }, { status: 400 });
    }

    const updated = await prisma.prayerRequest.update({
      where: { id },
      data: {
        ...(status ? { status: status as PrayerStatus } : {}),
        ...(pastorResponse !== undefined ? { pastorResponse } : {}),
      },
      include: {
        member: true,
      },
    });

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'PRAYER_UPDATED',
      targetType: 'PrayerRequest',
      targetId: id,
      details: `Suivi pastoral pour ${updated.member.firstName} ${updated.member.lastName} - Statut : ${updated.status}`,
    });

    return NextResponse.json({ success: true, request: updated });
  } catch (e: any) {
    console.error('Erreur mise à jour prière:', e);
    return NextResponse.json({ error: e.message || 'Erreur serveur.' }, { status: 500 });
  }
}
