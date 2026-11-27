import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logAudit } from '@/lib/audit';
import { canAccessRegistry, SessionUser } from '@/lib/permissions';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const sessionUser: SessionUser = {
    id: (session.user as any).id,
    email: session.user.email,
    role: (session.user as any).role,
    isLogisticsManager: !!(session.user as any).isLogisticsManager,
  };

  if (!canAccessRegistry(sessionUser, 'MARRIAGE')) {
    return NextResponse.json({ error: 'Accès non autorisé au registre des mariages.' }, { status: 403 });
  }

  try {
    const marriages = await prisma.marriageRecord.findMany({
      include: {
        groomMember: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
        brideMember: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { marriageDate: 'desc' },
    });
    return NextResponse.json(marriages);
  } catch (e: any) {
    console.error('Erreur lecture mariages:', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY'].includes(role)) {
    return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      marriageDate,
      groomName,
      groomMemberId,
      brideName,
      brideMemberId,
      officiatingPastor,
      witnesses,
      notes,
    } = body;

    if (!marriageDate || !groomName || !brideName || !officiatingPastor) {
      return NextResponse.json({ error: 'Date, époux, épouse et pasteur officiant sont obligatoires.' }, { status: 400 });
    }

    const year = new Date(marriageDate).getFullYear();
    const count = await prisma.marriageRecord.count();
    const certificateNumber = `EBJP-MAR-${year}-${String(count + 1).padStart(4, '0')}`;

    const record = await prisma.marriageRecord.create({
      data: {
        marriageDate: new Date(marriageDate),
        groomName: groomName.trim(),
        groomMemberId: groomMemberId || null,
        brideName: brideName.trim(),
        brideMemberId: brideMemberId || null,
        officiatingPastor: officiatingPastor.trim(),
        witnesses: witnesses?.trim() || null,
        certificateNumber,
        notes: notes?.trim() || null,
      },
    });

    // Optionnel : mettre à jour le statut matrimonial des membres s'ils sont enregistrés
    if (groomMemberId) {
      await prisma.member.update({
        where: { id: groomMemberId },
        data: { maritalStatus: 'MARRIED', weddingDate: new Date(marriageDate) },
      });
    }
    if (brideMemberId) {
      await prisma.member.update({
        where: { id: brideMemberId },
        data: { maritalStatus: 'MARRIED', weddingDate: new Date(marriageDate) },
      });
    }

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'MARRIAGE_REGISTERED',
      targetType: 'MarriageRecord',
      targetId: record.id,
      details: `Enregistrement du mariage : ${record.groomName} & ${record.brideName} (Certificat: ${certificateNumber})`,
    });

    return NextResponse.json({ success: true, marriage: record });
  } catch (e: any) {
    console.error('Erreur enregistrement mariage:', e);
    return NextResponse.json({ error: e.message || 'Erreur serveur' }, { status: 500 });
  }
}
