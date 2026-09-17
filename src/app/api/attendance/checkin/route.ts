import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { recordSelfCheckin } from '@/lib/services';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const body = await req.json();
    const { memberId, serviceId } = body;

    const userMemberId = (session.user as any).memberId;
    const userRole = (session.user as any).role;

    // Un membre ne peut pointer que pour lui-même, sauf si Pasteur ou Secrétariat
    if (userRole === 'MEMBER' && userMemberId !== memberId) {
      return NextResponse.json({ error: 'Vous ne pouvez pointer que pour vous-même.' }, { status: 403 });
    }

    if (!memberId || !serviceId) {
      return NextResponse.json({ error: 'Identifiant du membre et du culte requis.' }, { status: 400 });
    }

    const result = await recordSelfCheckin(memberId, serviceId);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Erreur auto-pointage:', err);
    return NextResponse.json({ error: 'Erreur lors du pointage.' }, { status: 500 });
  }
}
