import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { generateMemberNumber, isMinor } from '@/lib/member-utils';
import {
  Role,
  Gender,
  MemberStatus,
  MaritalStatus,
  FamilyRole,
  ChurchMembershipStatus,
  AgeCategory,
  ActivitySector,
} from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (
      role !== 'ADMIN' &&
      role !== 'PASTOR_COUNCIL' &&
      role !== 'SECRETARY' &&
      role !== 'CHILDREN_SECRETARY'
    ) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      firstName,
      lastName,
      maidenName,
      birthDate,
      gender,
      phone,
      secondaryPhone,
      email,
      address,
      neighborhoodId,
      neighborhood,
      maritalStatus,
      weddingDate,
      conversionDate,
      baptismDate,
      status,
      familyId,
      newFamilyName,
      familyRole,
      ministryIds,
      notes,
      // Nouveaux champs fiche papier
      churchMembershipStatus,
      ageCategory,
      activitySector,
      occupationDetails,
      churchRole,
      bloodGroup,
      nationalId,
    } = body;

    if (!firstName || !lastName || !birthDate) {
      return NextResponse.json(
        { error: 'Le nom, prénom et date de naissance sont obligatoires.' },
        { status: 400 }
      );
    }

    const parsedBirthDate = new Date(birthDate);

    // Si CHILDREN_SECRETARY, ne peut créer que des enfants (< 18 ans)
    if (role === 'CHILDREN_SECRETARY') {
      if (!isMinor(parsedBirthDate)) {
        return NextResponse.json(
          { error: 'Le Secrétaire des enfants ne peut inscrire que des mineurs (< 18 ans).' },
          { status: 403 }
        );
      }
    }

    // Gérer la création de famille à la volée si demandé
    let resolvedFamilyId = familyId || null;
    if (newFamilyName && newFamilyName.trim()) {
      const newFam = await prisma.family.create({
        data: {
          name: newFamilyName.trim(),
          address: address || null,
          phone: phone || null,
        },
      });
      resolvedFamilyId = newFam.id;
    }

    // Générer le matricule unique EBJP-YYYY-XXXX
    const memberNumber = await generateMemberNumber();

    // Résoudre le nom de quartier depuis l'ID si fourni
    let resolvedNeighborhoodName = neighborhood || null;
    if (neighborhoodId) {
      const nbh = await prisma.neighborhood.findUnique({
        where: { id: neighborhoodId },
        select: { name: true },
      });
      if (nbh) resolvedNeighborhoodName = nbh.name;
    }

    const member = await prisma.member.create({
      data: {
        memberNumber,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        maidenName: maidenName ? maidenName.trim() : null,
        birthDate: parsedBirthDate,
        gender: gender === 'FEMALE' ? Gender.FEMALE : Gender.MALE,
        phone: phone ? phone.trim() : null,
        secondaryPhone: secondaryPhone ? secondaryPhone.trim() : null,
        email: email ? email.trim() : null,
        address: address ? address.trim() : null,
        neighborhoodId: neighborhoodId || null,
        neighborhood: resolvedNeighborhoodName,
        maritalStatus: (maritalStatus as MaritalStatus) || MaritalStatus.SINGLE,
        weddingDate: weddingDate ? new Date(weddingDate) : null,
        conversionDate: conversionDate ? new Date(conversionDate) : null,
        baptismDate: baptismDate ? new Date(baptismDate) : null,
        status: (status as MemberStatus) || MemberStatus.ACTIVE,
        familyId: resolvedFamilyId,
        familyRole: (familyRole as FamilyRole) || FamilyRole.OTHER,
        notes: notes ? notes.trim() : null,
        // Nouveaux champs fiche papier
        churchMembershipStatus:
          (churchMembershipStatus as ChurchMembershipStatus) ||
          ChurchMembershipStatus.BAPTIZED_MEMBER,
        ageCategory: (ageCategory as AgeCategory) || AgeCategory.ADULT,
        activitySector: activitySector
          ? (activitySector as ActivitySector)
          : null,
        occupationDetails: occupationDetails ? occupationDetails.trim() : null,
        churchRole: churchRole ? churchRole.trim() : null,
        bloodGroup: bloodGroup ? bloodGroup.trim() : null,
        nationalId: nationalId ? nationalId.trim() : null,
      },
    });

    // Association aux ministères
    if (ministryIds && Array.isArray(ministryIds)) {
      for (const mId of ministryIds) {
        await prisma.membershipInMinistry.create({
          data: {
            memberId: member.id,
            ministryId: mId,
            roleInMinistry: 'Membre',
          },
        });
      }
    }

    // Générer automatiquement la carte de membre
    await prisma.membershipCard.create({
      data: {
        memberId: member.id,
        cardNumber: `CARD-${memberNumber}`,
        qrCodeData: JSON.stringify({
          id: member.id,
          num: memberNumber,
          name: `${member.firstName} ${member.lastName}`,
          church: 'EBJP-PIGNON',
        }),
      },
    });

    // Créer automatiquement le compte utilisateur membre (User) pour accès avec code / matricule
    const defaultMemberPasswordHash = await bcrypt.hash(memberNumber, 10);
    await prisma.user.create({
      data: {
        email: member.email || null,
        phone: member.phone || member.secondaryPhone || null,
        passwordHash: defaultMemberPasswordHash,
        role: Role.MEMBER,
        memberId: member.id,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, member });
  } catch (err: any) {
    console.error('Erreur création membre:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la création du membre.' },
      { status: 500 }
    );
  }
}
