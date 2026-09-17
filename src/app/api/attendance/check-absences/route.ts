import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkConsecutiveAbsences } from '@/lib/absence-checker';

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

    const result = await checkConsecutiveAbsences();
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Erreur vérification absences:', err);
    return NextResponse.json({ error: 'Erreur lors du calcul des alertes d\'absence.' }, { status: 500 });
  }
}
