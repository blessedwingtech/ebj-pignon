import prisma from './prisma';
import { MemberStatus, AttendanceStatus, AlertStatus, Role } from '@prisma/client';

/**
 * Analyse les cultes récents et génère des alertes ciblées pour les membres réguliers
 * ayant N absences consécutives, en évitant strictement les faux positifs (pauses, voyages, nouveaux inscrits).
 */
export async function checkConsecutiveAbsences(customThreshold?: number) {
  // 1. Charger les paramètres ecclésiaux configurables
  const settings = await prisma.churchSettings.findFirst();
  const threshold = customThreshold || settings?.absenceAlertThreshold || 3;
  const regularMinMonths = settings?.regularMemberMinMonths || 1;
  const regularMinAttendances = settings?.regularMemberMinAttendances || 1;

  // 2. Récupérer les N derniers cultes passés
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
  const now = new Date();

  // Date limite d'inscription pour être considéré comme membre établi (évite d'alerter les membres inscrits hier)
  const registrationCutoff = new Date();
  registrationCutoff.setMonth(registrationCutoff.getMonth() - regularMinMonths);

  // Date de début d'historique de régularité (90 jours)
  const regularityWindowStart = new Date();
  regularityWindowStart.setDate(regularityWindowStart.getDate() - 90);

  // 3. Récupérer les membres actifs éligibles au suivi (hors pause, hors suppression)
  const activeMembers = await prisma.member.findMany({
    where: {
      status: MemberStatus.ACTIVE,
      deletedAt: null,
      isProfileIncomplete: false,
      createdAt: {
        lte: registrationCutoff, // Membre depuis au moins regularMinMonths
      },
      OR: [
        { attendanceTrackingPaused: false },
        {
          attendanceTrackingPaused: true,
          pauseEndDate: {
            lt: now, // La pause est expirée
          },
        },
      ],
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      memberNumber: true,
      phone: true,
      createdAt: true,
      attendanceTrackingPaused: true,
      pauseReason: true,
      pauseEndDate: true,
      // Présences lors des N derniers cultes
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
      // Total de présences sur les 90 derniers jours pour confirmer la régularité passée
      _count: {
        select: {
          attendances: {
            where: {
              service: {
                date: {
                  gte: regularityWindowStart,
                },
              },
              status: {
                in: [AttendanceStatus.SELF_CHECKIN, AttendanceStatus.MANUAL_SECRETARY, AttendanceStatus.EXCUSED],
              },
            },
          },
        },
      },
    },
  });

  let alertsCreated = 0;

  for (const member of activeMembers) {
    // Si la pause a expiré, réactiver automatiquement le suivi normal
    if (member.attendanceTrackingPaused && member.pauseEndDate && member.pauseEndDate < now) {
      await prisma.member.update({
        where: { id: member.id },
        data: {
          attendanceTrackingPaused: false,
          pauseReason: null,
          pauseEndDate: null,
        },
      });
    }

    // Critère de membre régulier : avoir été présent au moins regularMinAttendances fois ces 90 derniers jours
    // (pour ne pas déclencher d'alerte sur un membre déjà inactif ou absent depuis 6 mois)
    const isRegular = member._count.attendances >= regularMinAttendances;
    if (!isRegular) {
      continue;
    }

    // Si 0 présence parmi les N derniers cultes consécutifs
    if (member.attendances.length === 0) {
      // Vérifier si une alerte active existe déjà
      const existingAlert = await prisma.absenceAlert.findFirst({
        where: {
          memberId: member.id,
          status: {
            in: [AlertStatus.PENDING, AlertStatus.CONTACTED],
          },
        },
      });

      if (!existingAlert) {
        const alert = await prisma.absenceAlert.create({
          data: {
            memberId: member.id,
            consecutiveAbsences: threshold,
            threshold: threshold,
            lastServiceDate: recentServices[0].date,
            status: AlertStatus.PENDING,
            pastorNotes: `Alerte automatique : ${threshold} absences consécutives constatées pour le fidèle régulier ${member.firstName} ${member.lastName}.`,
          },
        });

        // Créer une notification interne ciblée pour le Pasteur et le Secrétariat
        await prisma.systemNotification.create({
          data: {
            title: `Alerte d'absence (${threshold} dimanches) : ${member.firstName} ${member.lastName}`,
            message: `Le fidèle régulier ${member.firstName} ${member.lastName} (${member.memberNumber}) est absent depuis ${threshold} cultes consécutifs. Une visite ou un appel pastoral est recommandé.`,
            type: 'ABSENCE_ALERT',
            linkUrl: `/pasteur/alertes`,
            targetRole: Role.PASTOR_COUNCIL,
          },
        });

        alertsCreated++;
      }
    }
  }

  return {
    success: true,
    message: `${alertsCreated} nouvelle(s) alerte(s) d'absence générée(s) pour les membres réguliers (seuil: ${threshold} dimanches).`,
    alertsCreated,
  };
}
