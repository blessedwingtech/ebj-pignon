import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import {
  Gender,
  MemberStatus,
  MaritalStatus,
  FamilyRole,
  ChurchMembershipStatus,
  AgeCategory,
  ActivitySector,
} from '@prisma/client';
import { canViewMember, canEditMember, canDeleteMember, sanitizeMemberForUser, SessionUser } from '@/lib/permissions';
import { logAudit } from '@/lib/audit';

// GET — Récupérer un membre par ID avec filtrage strict des données sensibles
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const sessionUser: SessionUser = {
    id: (session.user as any).id,
    email: session.user.email,
    role: (session.user as any).role,
    isLogisticsManager: !!(session.user as any).isLogisticsManager,
    memberId: (session.user as any).memberId,
  };

  const isAuthorized = await canViewMember(sessionUser, params.id);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Accès non autorisé à cette fiche membre.' }, { status: 403 });
  }

  const member = await prisma.member.findUnique({
    where: { id: params.id },
    include: {
      neighborhoodRel: true,
      family: {
        include: {
          members: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              familyRole: true,
              memberNumber: true,
              birthDate: true,
            },
          },
        },
      },
      memberships: { include: { ministry: true } },
    },
  });

  if (!member) {
    return NextResponse.json({ error: 'Membre introuvable' }, { status: 404 });
  }

  const sanitized = sanitizeMemberForUser(member, sessionUser);
  return NextResponse.json(sanitized);
}

// PUT — Mettre à jour un membre
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const sessionUser: SessionUser = {
    id: (session.user as any).id,
    email: session.user.email,
    role: (session.user as any).role,
    isLogisticsManager: !!(session.user as any).isLogisticsManager,
    memberId: (session.user as any).memberId,
  };

  const isAuthorized = await canEditMember(sessionUser, params.id);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Accès refusé pour modifier ce membre.' }, { status: 403 });
  }

  const body = await req.json();

  try {
    const updateData: any = {
      firstName: body.firstName,
      lastName: body.lastName,
      maidenName: body.maidenName || null,
      birthDate: body.birthDate ? new Date(body.birthDate) : undefined,
      gender: body.gender as Gender,
      phone: body.phone || null,
      secondaryPhone: body.secondaryPhone || null,
      email: body.email || null,
      address: body.address || null,
      neighborhoodId: body.neighborhoodId || null,
      maritalStatus: body.maritalStatus as MaritalStatus,
      weddingDate: body.weddingDate ? new Date(body.weddingDate) : null,
      conversionDate: body.conversionDate ? new Date(body.conversionDate) : null,
      baptismDate: body.baptismDate ? new Date(body.baptismDate) : null,
      status: body.status as MemberStatus,
      familyId: body.familyId || null,
      familyRole: body.familyRole as FamilyRole,
      notes: body.notes || null,
      churchMembershipStatus: body.churchMembershipStatus as ChurchMembershipStatus,
      ageCategory: body.ageCategory as AgeCategory,
      activitySector: body.activitySector ? (body.activitySector as ActivitySector) : null,
      occupationDetails: body.occupationDetails || null,
      churchRole: body.churchRole || null,
      bloodGroup: body.bloodGroup || null,
      nationalId: body.nationalId || null,
    };

    const member = await prisma.member.update({
      where: { id: params.id },
      data: updateData,
    });

    // Mise à jour des ministères
    if (body.ministryIds && Array.isArray(body.ministryIds)) {
      await prisma.membershipInMinistry.deleteMany({
        where: { memberId: params.id },
      });

      if (body.ministryIds.length > 0) {
        await prisma.membershipInMinistry.createMany({
          data: body.ministryIds.map((ministryId: string) => ({
            memberId: params.id,
            ministryId,
          })),
        });
      }
    }

    await logAudit({
      userId: sessionUser.id,
      userEmail: sessionUser.email,
      userName: (session.user as any).name,
      userRole: String(sessionUser.role),
      action: 'MEMBER_UPDATED',
      targetType: 'Member',
      targetId: member.id,
      details: `Mise à jour de la fiche de ${member.firstName} ${member.lastName} (${member.memberNumber})`,
    });

    const sanitized = sanitizeMemberForUser(member, sessionUser);
    return NextResponse.json(sanitized);
  } catch (error: any) {
    console.error('Erreur mise à jour membre:', error);
    return NextResponse.json({ error: error.message || 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE — Suppression douce (Soft Delete) avec conservation d'historique et trace d'audit (Point 7)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const sessionUser: SessionUser = {
      id: (session.user as any).id,
      email: session.user.email,
      role: (session.user as any).role,
      isLogisticsManager: !!(session.user as any).isLogisticsManager,
      memberId: (session.user as any).memberId,
    };

    if (!canDeleteMember(sessionUser)) {
      return NextResponse.json(
        { error: 'Seuls l\'Administrateur ou le Pasteur peuvent supprimer ou archiver une fiche de fidèle.' },
        { status: 403 }
      );
    }

    let reason = 'Suppression administrative archivée';
    try {
      const body = await req.json();
      if (body?.reason?.trim()) {
        reason = body.reason.trim();
      }
    } catch {
      // json facultatif
    }

    const existing = await prisma.member.findUnique({
      where: { id: params.id },
      select: { id: true, firstName: true, lastName: true, memberNumber: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Membre introuvable' }, { status: 404 });
    }

    // Exécution de la suppression douce
    const softDeleted = await prisma.member.update({
      where: { id: params.id },
      data: {
        deletedAt: new Date(),
        deletedById: sessionUser.id,
        deletionReason: reason,
        status: MemberStatus.INACTIVE,
      },
    });

    // Journal d'audit obligatoire
    await logAudit({
      userId: sessionUser.id,
      userEmail: sessionUser.email,
      userName: (session.user as any).name,
      userRole: String(sessionUser.role),
      action: 'MEMBER_SOFT_DELETED',
      targetType: 'Member',
      targetId: params.id,
      details: `Suppression douce de la fiche de ${existing.firstName} ${existing.lastName} (${existing.memberNumber}). Motif : ${reason}`,
    });

    return NextResponse.json({
      success: true,
      message: `La fiche de ${existing.firstName} ${existing.lastName} a été archivée avec succès (suppression réversible conservée en base).`,
    });
  } catch (error: any) {
    console.error('Erreur suppression membre:', error);
    return NextResponse.json({ error: error.message || 'Erreur serveur' }, { status: 500 });
  }
}
