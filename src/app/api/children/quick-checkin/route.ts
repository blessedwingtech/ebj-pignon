import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateMemberNumber } from '@/lib/member-utils';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
      return NextResponse.json(
        { error: 'Permissions insuffisantes pour inscrire et pointer un enfant.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      firstName,
      lastName,
      gender = 'MALE',
      approxAge,
      birthDate: customBirthDate,
      parentName,
      parentPhone,
      serviceId,
      neighborhoodId,
      familyId,
      newFamilyName,
    } = body;

    if (!firstName?.trim() || !lastName?.trim() || !serviceId) {
      return NextResponse.json(
        { error: 'Prénom, nom et culte de référence sont obligatoires.' },
        { status: 400 }
      );
    }

    // Calcul de la date de naissance approximative si non fournie
    let birthDate: Date;
    if (customBirthDate) {
      birthDate = new Date(customBirthDate);
    } else {
      const ageNum = parseInt(approxAge, 10) || 6;
      birthDate = new Date();
      birthDate.setFullYear(birthDate.getFullYear() - ageNum);
      birthDate.setMonth(5); // Juin par défaut
      birthDate.setDate(15);
    }

    // Gestion du rattachement familial obligatoire
    let resolvedFamilyId = familyId || undefined;
    if (!resolvedFamilyId) {
      const familyNameToUse = (newFamilyName || `Famille ${lastName.trim().toUpperCase()}`).trim();
      let family = await prisma.family.findFirst({
        where: { name: { equals: familyNameToUse, mode: 'insensitive' } },
      });
      if (!family) {
        family = await prisma.family.create({
          data: {
            name: familyNameToUse,
            phone: parentPhone || undefined,
          },
        });
      }
      resolvedFamilyId = family.id;
    }

    // Génération du matricule EBJP
    const memberNumber = await generateMemberNumber();

    // Création du membre enfant avec marqueur isProfileIncomplete
    const child = await prisma.member.create({
      data: {
        memberNumber,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender: gender === 'FEMALE' ? 'FEMALE' : 'MALE',
        birthDate,
        phone: parentPhone?.trim() || null,
        fatherName: parentName?.trim() || null,
        familyId: resolvedFamilyId,
        familyRole: 'CHILD',
        neighborhoodId: neighborhoodId || undefined,
        ageCategory: 'CHILD',
        isProfileIncomplete: true,
        churchMembershipStatus: 'NON_BAPTIZED_MEMBER',
        status: 'ACTIVE',
      },
    });

    // Enregistrement immédiat de la présence pour le culte
    const now = new Date();
    const attendance = await prisma.attendance.upsert({
      where: {
        memberId_serviceId: {
          memberId: child.id,
          serviceId,
        },
      },
      update: {
        status: 'MANUAL_SECRETARY',
        checkinTime: now,
      },
      create: {
        memberId: child.id,
        serviceId,
        status: 'MANUAL_SECRETARY',
        checkinTime: now,
      },
    });

    // Trace dans le journal d'audit
    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'QUICK_CHECKIN_CHILD',
        targetType: 'MEMBER',
        targetId: child.id,
        details: JSON.stringify({
          memberNumber,
          childName: `${child.firstName} ${child.lastName}`,
          serviceId,
          isProfileIncomplete: true,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      child: {
        id: child.id,
        memberNumber: child.memberNumber,
        firstName: child.firstName,
        lastName: child.lastName,
        birthDate: child.birthDate.toISOString(),
        ageCategory: 'CHILD',
        isMinor: true,
        phone: child.phone,
        status: 'MANUAL_SECRETARY',
        checkinTime: now.toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Erreur pointage rapide enfant:', error);
    return NextResponse.json(
      { error: 'Erreur lors du pointage express: ' + (error?.message || 'Erreur inconnue') },
      { status: 500 }
    );
  }
}
