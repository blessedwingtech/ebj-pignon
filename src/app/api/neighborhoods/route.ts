import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const neighborhoods = await prisma.neighborhood.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true, description: true },
    });
    return NextResponse.json(neighborhoods);
  } catch (err) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY'].includes(role)) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const { name, code, description } = await req.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Le nom du quartier est obligatoire.' }, { status: 400 });
    }

    const neighborhood = await prisma.neighborhood.create({
      data: {
        name: name.trim(),
        code: code ? code.trim().toUpperCase() : name.trim().toUpperCase().replace(/[\s-]+/g, '_'),
        description: description ? description.trim() : null,
      },
    });

    return NextResponse.json(neighborhood, { status: 201 });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Ce quartier existe déjà.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY'].includes(role)) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID du quartier manquant.' }, { status: 400 });
    }

    // Vérifier si des membres sont rattachés
    const membersCount = await prisma.member.count({ where: { neighborhoodId: id } });
    if (membersCount > 0) {
      return NextResponse.json(
        { error: `Impossible de supprimer : ${membersCount} membre(s) rattaché(s) à ce quartier.` },
        { status: 409 }
      );
    }

    await prisma.neighborhood.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
