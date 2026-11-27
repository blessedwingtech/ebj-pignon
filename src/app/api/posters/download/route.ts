import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { canDownloadPoster, SessionUser } from '@/lib/permissions';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const sessionUser: SessionUser = {
    id: (session.user as any).id,
    email: session.user.email,
    role: (session.user as any).role,
    isLogisticsManager: !!(session.user as any).isLogisticsManager,
  };

  if (!canDownloadPoster(sessionUser)) {
    return NextResponse.json(
      {
        authorized: false,
        error: "Seul le Responsable Logistique et l'Administration sont habilités à exporter les affiches HD officielles.",
      },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => ({}));
  if (body.memberName) {
    await logAudit({
      userId: sessionUser.id,
      userEmail: sessionUser.email,
      userName: (session.user as any).name,
      userRole: String(sessionUser.role),
      action: 'POSTER_DOWNLOADED',
      targetType: 'Member',
      details: `Téléchargement de l'affiche HD d'anniversaire pour : ${body.memberName} (${body.anniversaryType || 'Anniversaire'})`,
    });
  }

  return NextResponse.json({ authorized: true });
}
