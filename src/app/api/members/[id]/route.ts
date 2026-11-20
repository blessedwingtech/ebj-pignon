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

// GET — Récupérer un membre par ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const member = await prisma.member.findUnique({
    where: { id: params.id },
    include: {
      neighborhoodRel: true,
      family: true,
      memberships: { include: { ministry: true } },
    },
  });

  if (!member) {
    return NextResponse.json({ error: 'Membre introuvable' }, { status: 404 });
  }

  return NextResponse.json(member);
}

// PUT — Mettre à jour un membre
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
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
      // Supprimer les affiliations actuelles
      await prisma.membershipInMinistry.deleteMany({
        where: { memberId: params.id },
      });

      // Recréer les nouvelles affiliations
      if (body.ministryIds.length > 0) {
        await prisma.membershipInMinistry.createMany({
          data: body.ministryIds.map((ministryId: string) => ({
            memberId: params.id,
            ministryId,
          })),
        });
      }
    }

    return NextResponse.json(member);
  } catch (error: any) {
    console.error('Erreur mise à jour membre:', error);
    return NextResponse.json({ error: error.message || 'Erreur serveur' }, { status: 500 });
  }
}
