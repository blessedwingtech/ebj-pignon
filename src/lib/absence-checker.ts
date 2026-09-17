import prisma from './prisma';
import { MemberStatus, AttendanceStatus, AlertStatus } from '@prisma/client';

/**
 * Analyse les cultes récents et génère des alertes pour les membres ayant N absences consécutives
 */
export async function checkConsecutiveAbsences(thresholdCount?: number) {
  const threshold = thresholdCount || parseInt(process.env.ABSENCE_ALERT_THRESHOLD || '3', 10);

  // 1. Récupérer les N derniers cultes passés
  const recentServices = await prisma.service.findMany({
    where: {
      date: {
        lte: new Date(),
      },
    },
    orderBy: {
      date: 'desc',
    },
    take: threshold,
    select: {
      id: true,
      date: true,
      title: true,
    },
  });

  if (recentServices.length < threshold) {
    return {
      success: false,
      message: `Pas assez de cultes enregistrés (${recentServices.length}/${threshold}) pour calculer les absences consécutives.`,
      alertsCreated: 0,
    };
  }

  const recentServiceIds = recentServices.map((s) => s.id);

  // 2. Récupérer tous les membres actifs sur place (hors mobilité ou transférés)
  const activeMembers = await prisma.member.findMany({
    where: {
      status: MemberStatus.ACTIVE,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      memberNumber: true,
      phone: true,
      attendances: {
        where: {
          serviceId: {
            in: recentServiceIds,
          },
          status: {
            in: [AttendanceStatus.SELF_CHECKIN, AttendanceStatus.MANUAL_SECRETARY, AttendanceStatus.EXCUSED],
          },
        },
        select: {
          serviceId: true,
        },
      },
    },
  });

  let alertsCreated = 0;

  for (const member of activeMembers) {
    // Si le nombre de présences parmi les N derniers cultes est de 0
    if (member.attendances.length === 0) {
      // Vérifier si une alerte active existe déjà pour ce membre
      const existingAlert = await prisma.absenceAlert.findFirst({
        where: {
          memberId: member.id,
          status: {
            in: [AlertStatus.PENDING, AlertStatus.CONTACTED],
          },
        },
      });

      if (!existingAlert) {
        await prisma.absenceAlert.create({
          data: {
            memberId: member.id,
            consecutiveAbsences: threshold,
            threshold: threshold,
            lastServiceDate: recentServices[0].date,
            status: AlertStatus.PENDING,
            pastorNotes: `Alerte automatique : aucune présence enregistrée lors des ${threshold} derniers cultes consécutifs.`,
          },
        });
        alertsCreated++;
      }
    }
  }

  return {
    success: true,
    message: `${alertsCreated} nouvelle(s) alerte(s) d'absence pastorale générée(s).`,
    alertsCreated,
  };
}
