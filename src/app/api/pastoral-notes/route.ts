import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { canAccessPastoralNotes } from '@/lib/permissions';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Seul le pasteur / comité a accès aux notes pastorales
    if (!canAccessPastoralNotes(session.user as any)) {
      return NextResponse.json({ error: 'Accès strictement réservé au Pasteur et au Comité.' }, { status: 403 });
    }

    const body = await req.json();
    const { memberId, title, content, isConfidential } = body;

    if (!memberId || !title || !content) {
      return NextResponse.json({ error: 'Champs requis manquants.' }, { status: 400 });
    }

    const note = await prisma.pastoralNote.create({
      data: {
        memberId,
        authorId: (session.user as any).id,
        title,
        content,
        isConfidential: isConfidential ?? true,
      },
    });

    return NextResponse.json({ success: true, note });
  } catch (err: any) {
    console.error('Erreur création note pastorale:', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
