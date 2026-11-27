import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Role } from '@prisma/client';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
      return NextResponse.json({ error: 'Accès réservé à la direction' }, { status: 403 });
    }

    const delegations = await prisma.roleDelegation.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            role: true,
            member: {
              select: {
                firstName: true,
                lastName: true,
                memberNumber: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ delegations });
  } catch (error: any) {
    console.error('Erreur récupération délégations:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const granterRole = (session.user as any).role;
    const granterId = (session.user as any).id;
    if (granterRole !== 'ADMIN' && granterRole !== 'PASTOR_COUNCIL') {
      return NextResponse.json({ error: 'Seul le pasteur ou un administrateur peut déléguer un rôle temporaire.' }, { status: 403 });
    }

    const body = await req.json();
    const { userId, delegatedRole, startDate, endDate, reason } = body;

    if (!userId || !delegatedRole || !startDate || !endDate || !reason?.trim()) {
      return NextResponse.json(
        { error: 'Tous les champs sont obligatoires (utilisateur, rôle délégué, date de début, date de fin, motif).' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) {
      return NextResponse.json({ error: 'La date de fin doit être postérieure à la date de début.' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { member: true },
    });
    if (!targetUser) {
      return NextResponse.json({ error: 'Utilisateur cible introuvable.' }, { status: 404 });
    }

    const delegation = await prisma.roleDelegation.create({
      data: {
        userId,
        delegatedRole: delegatedRole as Role,
        grantedById: granterId,
        startDate: start,
        endDate: end,
        reason: reason.trim(),
        isActive: true,
      },
    });

    // Journal d'audit
    await prisma.auditLog.create({
      data: {
        userId: granterId,
        action: 'CREATE_ROLE_DELEGATION',
        targetType: 'ROLE_DELEGATION',
        targetId: delegation.id,
        details: JSON.stringify({
          beneficiary: `${targetUser.email || targetUser.phone} (${targetUser.member?.firstName || ''} ${targetUser.member?.lastName || ''})`,
          delegatedRole,
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          reason: reason.trim(),
        }),
      },
    });

    // Créer une notification interne pour l'utilisateur recevant la délégation
    await prisma.systemNotification.create({
      data: {
        title: `Délégation temporaire de rôle : ${delegatedRole}`,
        message: `Vous avez reçu une délégation temporaire pour le rôle ${delegatedRole} jusqu'au ${end.toLocaleDateString('fr-FR')}. Motif : ${reason.trim()}`,
        type: 'ROLE_DELEGATION',
        targetUserId: userId,
        linkUrl: '/admin',
      },
    });

    return NextResponse.json({ success: true, delegation });
  } catch (error: any) {
    console.error('Erreur création délégation:', error);
    return NextResponse.json({ error: 'Erreur lors de la création de la délégation.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
      return NextResponse.json({ error: 'Action non autorisée' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const delegationId = searchParams.get('id');
    if (!delegationId) {
      return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    }

    const delegation = await prisma.roleDelegation.update({
      where: { id: delegationId },
      data: { isActive: false },
    });

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'REVOKE_ROLE_DELEGATION',
        targetType: 'ROLE_DELEGATION',
        targetId: delegationId,
        details: JSON.stringify({ revokedAt: new Date().toISOString() }),
      },
    });

    return NextResponse.json({ success: true, delegation });
  } catch (error: any) {
    return NextResponse.json({ error: 'Erreur lors de la révocation.' }, { status: 500 });
  }
}
