import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Gender } from '@prisma/client';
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

  if (!canAccessRegistry(sessionUser, 'PRESENTATION')) {
    return NextResponse.json({ error: 'Accès non autorisé au registre des présentations.' }, { status: 403 });
  }

  try {
    const presentations = await prisma.childPresentation.findMany({
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { presentationDate: 'desc' },
    });
    return NextResponse.json(presentations);
  } catch (e: any) {
    console.error('Erreur lecture présentations:', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
    return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      childFirstName,
      childLastName,
      gender,
      birthDate,
      birthPlace,
      fatherName,
      motherName,
      presentationDate,
      officiatingPastor,
      notes,
      memberId,
    } = body;

    if (!childFirstName || !childLastName || !presentationDate || !officiatingPastor) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    const year = new Date(presentationDate).getFullYear();
    const count = await prisma.childPresentation.count();
    const certificateNumber = `EBJP-PREZ-${year}-${String(count + 1).padStart(4, '0')}`;

    const presentation = await prisma.childPresentation.create({
      data: {
        childFirstName: childFirstName.trim(),
        childLastName: childLastName.trim(),
        gender: (gender as Gender) || Gender.MALE,
        birthDate: birthDate ? new Date(birthDate) : new Date(),
        birthPlace: birthPlace?.trim() || null,
        fatherName: fatherName?.trim() || null,
        motherName: motherName?.trim() || null,
        presentationDate: new Date(presentationDate),
        officiatingPastor: officiatingPastor.trim(),
        certificateNumber,
        notes: notes?.trim() || null,
        memberId: memberId || null,
      },
    });

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'PRESENTATION_REGISTERED',
      targetType: 'ChildPresentation',
      targetId: presentation.id,
      details: `Enregistrement de la présentation au temple de l'enfant ${presentation.childFirstName} ${presentation.childLastName} (Certificat: ${certificateNumber})`,
    });

    return NextResponse.json({ success: true, presentation });
  } catch (e: any) {
    console.error('Erreur enregistrement présentation:', e);
    return NextResponse.json({ error: e.message || 'Erreur serveur' }, { status: 500 });
  }
}
