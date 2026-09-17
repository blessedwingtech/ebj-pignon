import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateMemberNumber, isMinor } from '@/lib/member-utils';
import { Gender, MemberStatus, MaritalStatus, FamilyRole } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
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
    } = body;

    if (!firstName || !lastName || !birthDate) {
      return NextResponse.json({ error: 'Le nom, prénom et date de naissance sont obligatoires.' }, { status: 400 });
    }

    const parsedBirthDate = new Date(birthDate);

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
        neighborhood: neighborhood ? neighborhood.trim() : null,
        maritalStatus: maritalStatus || MaritalStatus.SINGLE,
        weddingDate: weddingDate ? new Date(weddingDate) : null,
        conversionDate: conversionDate ? new Date(conversionDate) : null,
        baptismDate: baptismDate ? new Date(baptismDate) : null,
        status: status || MemberStatus.ACTIVE,
        familyId: resolvedFamilyId,
        familyRole: familyRole || FamilyRole.OTHER,
        notes: notes ? notes.trim() : null,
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

    return NextResponse.json({ success: true, member });
  } catch (err: any) {
    console.error('Erreur création membre:', err);
    return NextResponse.json({ error: 'Erreur lors de la création du membre.' }, { status: 500 });
  }
}
