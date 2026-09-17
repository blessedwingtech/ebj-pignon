import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { PrayerStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const userMemberId = (session.user as any).memberId;
    if (!userMemberId) {
      return NextResponse.json({ error: 'Fiche de membre requise.' }, { status: 400 });
    }

    const body = await req.json();
    const { subject, description, isConfidential } = body;

    if (!subject || !description) {
      return NextResponse.json({ error: 'Sujet et description requis.' }, { status: 400 });
    }

    const request = await prisma.prayerRequest.create({
      data: {
        memberId: userMemberId,
        subject: subject.trim(),
        description: description.trim(),
        isConfidential: isConfidential ?? false,
        status: PrayerStatus.NEW,
      },
    });

    return NextResponse.json({ success: true, request });
  } catch (e) {
    console.error('Erreur dépôt prière:', e);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
