import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const ministries = await prisma.ministry.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { memberships: true, leaders: true },
        },
      },
    });
    return NextResponse.json(ministries);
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
    if (!['ADMIN', 'PASTOR_COUNCIL'].includes(role)) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const { name, code, description } = await req.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Le nom du ministère est obligatoire.' }, { status: 400 });
    }

    // Générer un code propre si non fourni
    const generatedCode = code && code.trim()
      ? code.trim().toUpperCase()
      : name.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '_').substring(0, 30);

    const ministry = await prisma.ministry.create({
      data: {
        name: name.trim(),
        code: generatedCode,
        description: description ? description.trim() : null,
      },
    });

    return NextResponse.json(ministry, { status: 201 });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Un ministère avec ce nom ou ce code existe déjà.' }, { status: 409 });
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
    if (!['ADMIN', 'PASTOR_COUNCIL'].includes(role)) {
      return NextResponse.json({ error: 'Action non autorisée.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID du ministère manquant.' }, { status: 400 });
    }

    // Vérifier si des membres sont rattachés
    const membersCount = await prisma.membershipInMinistry.count({ where: { ministryId: id } });
    if (membersCount > 0) {
      return NextResponse.json(
        { error: `Impossible de supprimer : ${membersCount} membre(s) affecté(s) à ce ministère.` },
        { status: 409 }
      );
    }

    await prisma.ministry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
