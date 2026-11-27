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
    const { serviceId, roleName, memberId, notes, scripturePassage, sermonTitle } = body;

    if (!serviceId || !roleName?.trim()) {
      return NextResponse.json({ error: 'Champs requis manquants (serviceId et roleName).' }, { status: 400 });
    }

    const plan = await prisma.servicePlan.create({
      data: {
        serviceId,
        roleName: roleName.trim(),
        memberId: memberId || null,
        notes: notes ? notes.trim() : null,
        scripturePassage: scripturePassage ? scripturePassage.trim() : null,
        sermonTitle: sermonTitle ? sermonTitle.trim() : null,
        status: memberId ? 'PENDING' : 'CONFIRMED',
      },
    });

    return NextResponse.json({ success: true, plan });
  } catch (err: any) {
    console.error('Erreur ajout assignation planning:', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}

// Mise à jour du statut par le membre ("CONFIRMED" ou "DECLINED")
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { planId, status } = await req.json();
    if (!planId || !status) {
      return NextResponse.json({ error: 'Données manquantes.' }, { status: 400 });
    }

    const plan = await prisma.servicePlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Planification introuvable.' }, { status: 404 });
    }

    const memberId = (session.user as any).memberId;
    const role = (session.user as any).role;

    // Seul le membre concerné ou le Pasteur/Secrétaire peut modifier le statut
    if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && plan.memberId !== memberId) {
      return NextResponse.json({ error: 'Non autorisé.' }, { status: 403 });
    }

    const updated = await prisma.servicePlan.update({
      where: { id: planId },
      data: {
        status,
        confirmedAt: status === 'CONFIRMED' ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true, plan: updated });
  } catch (err) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
