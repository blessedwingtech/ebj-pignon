import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (
      role !== 'PASTOR_COUNCIL' &&
      role !== 'SECRETARY' &&
      role !== 'CHILDREN_SECRETARY' &&
      role !== 'ADMIN'
    ) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const serviceId = params.id;
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return NextResponse.json({ error: 'Culte introuvable.' }, { status: 404 });
    }

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        isCheckinOpen: !service.isCheckinOpen,
        manualClosedAt: service.isCheckinOpen ? new Date() : null,
      },
    });

    return NextResponse.json({
      success: true,
      isCheckinOpen: updated.isCheckinOpen,
      service: updated,
    });
  } catch (err: any) {
    console.error('Erreur toggle pointage:', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
