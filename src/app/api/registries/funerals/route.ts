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

  if (!canAccessRegistry(sessionUser, 'FUNERAL')) {
    return NextResponse.json({ error: 'Accès strictement interdit au registre funéraire.' }, { status: 403 });
  }

  try {
    const funerals = await prisma.funeralRecord.findMany({
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            neighborhood: true,
          },
        },
      },
      orderBy: { dateOfDeath: 'desc' },
    });
    return NextResponse.json(funerals);
  } catch (e: any) {
    console.error('Erreur lecture registre funéraire:', e);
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
      memberId,
      deceasedName,
      dateOfDeath,
      dateOfFuneral,
      burialPlace,
      officiatingPastor,
      familyContactName,
      familyContactPhone,
      condolenceNotes,
    } = body;

    if (!deceasedName || !dateOfDeath) {
      return NextResponse.json({ error: 'Nom du défunt et date de décès sont obligatoires.' }, { status: 400 });
    }

    const funeral = await prisma.funeralRecord.create({
      data: {
        memberId: memberId || null,
        deceasedName: deceasedName.trim(),
        dateOfDeath: new Date(dateOfDeath),
        dateOfFuneral: dateOfFuneral ? new Date(dateOfFuneral) : null,
        burialPlace: burialPlace?.trim() || null,
        officiatingPastor: officiatingPastor?.trim() || null,
        familyContactName: familyContactName?.trim() || null,
        familyContactPhone: familyContactPhone?.trim() || null,
        condolenceNotes: condolenceNotes?.trim() || null,
      },
    });

    // Si le défunt est un membre enregistré, mettre à jour son statut vers 'DECEASED' et résoudre ses alertes d'absence
    if (memberId) {
      await prisma.member.update({
        where: { id: memberId },
        data: { status: 'DECEASED' },
      });

      await prisma.absenceAlert.updateMany({
        where: { memberId, status: 'PENDING' },
        data: { status: 'RESOLVED', pastorNotes: 'Membre décédé — retiré avec dignité des listes actives.' },
      });
    }

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'DEATH_REGISTERED',
      targetType: 'FuneralRecord',
      targetId: funeral.id,
      details: `Enregistrement du décès de ${funeral.deceasedName} (Date décès : ${new Date(dateOfDeath).toLocaleDateString('fr-FR')})`,
    });

    return NextResponse.json({ success: true, funeral });
  } catch (e: any) {
    console.error('Erreur enregistrement funéraire:', e);
    return NextResponse.json({ error: e.message || 'Erreur serveur' }, { status: 500 });
  }
}
