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

    const role = (session.user as any).role;
    if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }

    const body = await req.json();
    const { serviceId, roleName, memberId, notes } = body;

    if (!serviceId || !roleName || !memberId) {
      return NextResponse.json({ error: 'Champs requis manquants.' }, { status: 400 });
    }

    const plan = await prisma.servicePlan.create({
      data: {
        serviceId,
        roleName: roleName.trim(),
        memberId,
        notes: notes ? notes.trim() : null,
      },
    });

    return NextResponse.json({ success: true, plan });
  } catch (err: any) {
    console.error('Erreur ajout assignation planning:', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
