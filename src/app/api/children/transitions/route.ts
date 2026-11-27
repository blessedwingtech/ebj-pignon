import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AgeCategory, Role } from '@prisma/client';
import { calculateAge } from '@/lib/member-utils';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const settings = await prisma.churchSettings.findUnique({
      where: { id: 'default' },
    });
    const childExitAge = settings?.childExitAge ?? 12;

    // Récupérer tous les enfants actifs
    const children = await prisma.member.findMany({
      where: {
        ageCategory: AgeCategory.CHILD,
        status: 'ACTIVE',
        deletedAt: null,
      },
      include: {
        family: true,
        childPresentations: {
          select: { id: true, presentationDate: true, officiatingPastor: true },
        },
        memberships: {
          include: { ministry: true },
        },
      },
      orderBy: { birthDate: 'asc' },
    });

    const candidates = children
      .map((c) => {
        const age = calculateAge(c.birthDate);
        return {
          id: c.id,
          firstName: c.firstName,
          lastName: c.lastName,
          memberNumber: c.memberNumber,
          gender: c.gender,
          birthDate: c.birthDate,
          age,
          family: c.family ? { id: c.family.id, name: c.family.name } : null,
          fatherName: c.fatherName,
          motherName: c.motherName,
          phone: c.phone,
          presentationsCount: c.childPresentations.length,
          isEligible: age >= childExitAge,
          isApproaching: age >= childExitAge - 1,
        };
      })
      .filter((c) => c.isApproaching);

    return NextResponse.json({
      childExitAge,
      candidates,
    });
  } catch (error: any) {
    console.error('Erreur lecture candidats transition:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await req.json();
    const { childId, personalPhone, notes } = body;

    if (!childId) {
      return NextResponse.json({ error: 'Identifiant enfant requis.' }, { status: 400 });
    }

    const child = await prisma.member.findUnique({
      where: { id: childId },
      include: { family: true },
    });

    if (!child) {
      return NextResponse.json({ error: 'Dossier enfant introuvable.' }, { status: 404 });
    }

    // 1. Mise à jour de la catégorie vers YOUTH
    const updatedMember = await prisma.member.update({
      where: { id: childId },
      data: {
        ageCategory: AgeCategory.YOUTH,
        phone: personalPhone?.trim() || child.phone,
        notes: notes ? `${child.notes ? child.notes + '\n' : ''}[Transition Jeunesse] : ${notes.trim()}` : child.notes,
      },
    });

    // 2. Recherche ou association au ministère "La Jeunesse"
    const youthMinistry = await prisma.ministry.findFirst({
      where: {
        OR: [
          { name: { contains: 'Jeunesse', mode: 'insensitive' } },
          { code: { contains: 'JEUNESSE', mode: 'insensitive' } },
        ],
      },
    });

    if (youthMinistry) {
      await prisma.membershipInMinistry.upsert({
        where: {
          memberId_ministryId: {
            memberId: child.id,
            ministryId: youthMinistry.id,
          },
        },
        update: {},
        create: {
          memberId: child.id,
          ministryId: youthMinistry.id,
          roleInMinistry: 'Jeune Membre',
        },
      });
    }

    // 3. Journal d'audit
    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: (session.user as any).name,
      userRole: role,
      action: 'CHILD_TRANSITIONED_TO_YOUTH',
      targetType: 'Member',
      targetId: child.id,
      details: `Promotion ecclésiale : ${child.firstName} ${child.lastName} (${child.memberNumber}) passe du Département des Enfants vers la Jeunesse.`,
    });

    // 4. Notification interne
    await prisma.systemNotification.create({
      data: {
        targetRole: Role.SECRETARY,
        type: 'CHILD_TRANSITION',
        title: 'Promotion vers la Jeunesse validée',
        message: `${child.firstName} ${child.lastName} a été officiellement transféré(e) au groupe des jeunes sans ressaisie.`,
        linkUrl: `/secretariat/membres/${child.id}`,
      },
    });

    return NextResponse.json({ success: true, member: updatedMember });
  } catch (error: any) {
    console.error('Erreur transition enfant:', error);
    return NextResponse.json({ error: error.message || 'Erreur lors du transfert.' }, { status: 500 });
  }
}
