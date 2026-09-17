import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const userMemberId = (session.user as any).memberId;
    if (!userMemberId) {
      return NextResponse.json({ error: 'Compte non associé à une fiche de membre.' }, { status: 400 });
    }

    const body = await req.json();
    const { phone, secondaryPhone, address, email } = body;

    const updated = await prisma.member.update({
      where: { id: userMemberId },
      data: {
        phone: phone ? phone.trim() : undefined,
        secondaryPhone: secondaryPhone ? secondaryPhone.trim() : undefined,
        address: address ? address.trim() : undefined,
        email: email ? email.trim() : undefined,
      },
    });

    return NextResponse.json({ success: true, member: updated });
  } catch (err: any) {
    console.error('Erreur mise à jour profil:', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 500 });
  }
}
