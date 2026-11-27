import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getAnniversariesForDate, getUpcomingAnniversaries7Days } from '@/lib/anniversaries';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const today = new Date();
    const in14Days = new Date();
    in14Days.setDate(in14Days.getDate() + 14);

    // 1. Anniversaires du jour + des 7 prochains jours
    const [todayAnniversaries, upcoming7Days] = await Promise.all([
      getAnniversariesForDate(today),
      getUpcomingAnniversaries7Days(),
    ]);

    const formattedToday = todayAnniversaries.map((a) => ({ ...a, daysUntil: 0 }));
    const allAnniversaries = [...formattedToday, ...upcoming7Days];

    // 2. Services, Grands Événements et Activités des 14 prochains jours
    const upcomingServices = await prisma.service.findMany({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(in14Days.setHours(23, 59, 59, 999)),
        },
      },
      include: {
        servicePlans: {
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'asc' },
      take: 12,
    });

    const nowTime = new Date().setHours(0, 0, 0, 0);
    const enrichedServices = upcomingServices.map((s) => {
      const sDate = new Date(s.date).setHours(0, 0, 0, 0);
      const diffDays = Math.round((sDate - nowTime) / (1000 * 60 * 60 * 24));
      
      let urgencyLabel = 'À venir';
      if (diffDays === 0) urgencyLabel = "Aujourd'hui";
      else if (diffDays === 1) urgencyLabel = 'J-1 (Demain)';
      else if (diffDays <= 3) urgencyLabel = `J-${diffDays} (Imminent)`;
      else if (diffDays <= 7) urgencyLabel = `J-${diffDays} (Sous 7 jours)`;

      const preacherPlan = s.servicePlans.find(
        (p) => p.roleName.toLowerCase().includes('prédicateur') || p.roleName.toLowerCase().includes('orateur')
      );
      const worshipPlan = s.servicePlans.find(
        (p) => p.roleName.toLowerCase().includes('dirigeant') || p.roleName.toLowerCase().includes('louange')
      );

      return {
        id: s.id,
        title: s.title,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        daysUntil: diffDays,
        urgencyLabel,
        assignedRolesCount: s.servicePlans.length,
        preacher: preacherPlan?.member ? `${preacherPlan.member.firstName} ${preacherPlan.member.lastName}` : (preacherPlan?.roleName || null),
        sermonTitle: preacherPlan?.sermonTitle || null,
        worshipLeader: worshipPlan?.member ? `${worshipPlan.member.firstName} ${worshipPlan.member.lastName}` : (worshipPlan?.roleName || null),
      };
    });

    // 3. Alertes d'absences en attente
    const pendingAlertsCount = await prisma.absenceAlert.count({
      where: { status: 'PENDING' },
    });

    // 4. Requêtes de prière récentes (status NEW)
    const newPrayersCount = await prisma.prayerRequest.count({
      where: { status: 'NEW' },
    });

    // 5. Notifications internes ciblées (Point 9)
    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;
    const systemNotifications = await prisma.systemNotification.findMany({
      where: {
        isRead: false,
        OR: [
          { targetUserId: userId },
          { targetRole: userRole },
          { targetRole: null, targetUserId: null },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 15,
    });

    // 6. Total des notifications non lues / imminentes
    const totalCount =
      allAnniversaries.length +
      enrichedServices.filter((s) => s.daysUntil <= 7).length +
      pendingAlertsCount +
      newPrayersCount +
      systemNotifications.length;

    return NextResponse.json({
      totalCount,
      anniversaries: allAnniversaries,
      services: enrichedServices,
      pendingAlertsCount,
      newPrayersCount,
      systemNotifications,
    });
  } catch (error) {
    console.error('Erreur notifications API:', error);
    return NextResponse.json({
      totalCount: 0,
      anniversaries: [],
      services: [],
      pendingAlertsCount: 0,
      newPrayersCount: 0,
    });
  }
}
