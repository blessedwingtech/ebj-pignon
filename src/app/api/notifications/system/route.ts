import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Récupérer les notifications ciblées selon le rôle ou l'ID de l'utilisateur
    const notifications = await prisma.systemNotification.findMany({
      where: {
        OR: [
          { targetUserId: userId },
          { targetRole: userRole },
          { targetRole: null, targetUserId: null },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (error: any) {
    console.error('Erreur récupération notifications système:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;
    const body = await req.json();
    const { id, markAllAsRead } = body;

    if (markAllAsRead) {
      await prisma.systemNotification.updateMany({
        where: {
          isRead: false,
          OR: [
            { targetUserId: userId },
            { targetRole: userRole },
            { targetRole: null, targetUserId: null },
          ],
        },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true, message: 'Toutes les notifications ont été marquées comme lues.' });
    }

    if (id) {
      await prisma.systemNotification.update({
        where: { id },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Action non spécifiée' }, { status: 400 });
  } catch (error: any) {
    console.error('Erreur mise à jour notification:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
