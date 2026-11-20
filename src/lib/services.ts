import prisma from './prisma';
import { AttendanceStatus } from '@prisma/client';

/**
 * Détermine si un culte est actuellement éligible à l'auto-pointage en ligne
 * Fenêtre active : date du jour, entre startTime (- 30 min) et endTime (+ 45 min)
 */
export async function getActiveServiceForCheckin() {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

  // Recherche des cultes programmés pour la journée courante
  const servicesToday = await prisma.service.findMany({
    where: {
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    orderBy: {
      startTime: 'asc', 
    },
  });

  if (servicesToday.length === 0) {
    return null;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  for (const service of servicesToday) {
    const [startHour, startMin] = service.startTime.split(':').map(Number);
    const [endHour, endMin] = service.endTime.split(':').map(Number);

    const serviceStartMinutes = (startHour || 0) * 60 + (startMin || 0) - 30; // 30 min avant le début
    const serviceEndMinutes = (endHour || 23) * 60 + (endMin || 59) + 45; // 45 min après la fin

    if (currentMinutes >= serviceStartMinutes && currentMinutes <= serviceEndMinutes) {
      return service;
    }
  }

  // Si on est dans la journée du culte mais en dehors des créneaux précis, on renvoie le culte du jour si disponible
  return servicesToday[0] || null;
}

/**
 * Enregistre l'auto-pointage d'un membre
 * Vérifie que le pointage est ouvert (isCheckinOpen === true)
 */
export async function recordSelfCheckin(memberId: string, serviceId: string) {
  // Vérifier que le pointage est ouvert
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) {
    throw new Error('Culte introuvable.');
  }
  if (!service.isCheckinOpen) {
    throw new Error('Le pointage est actuellement fermé pour ce culte.');
  }

  // Vérifie si déjà pointé
  const existing = await prisma.attendance.findUnique({
    where: {
      memberId_serviceId: {
        memberId,
        serviceId,
      },
    },
  });

  if (existing) {
    return { success: true, alreadyCheckedIn: true, attendance: existing };
  }

  const attendance = await prisma.attendance.create({
    data: {
      memberId,
      serviceId,
      status: AttendanceStatus.SELF_CHECKIN,
      checkinTime: new Date(),
    },
  });

  return { success: true, alreadyCheckedIn: false, attendance };
}

/**
 * Vérifie si la modification manuelle est verrouillée (règle 6 heures)
 * Le secrétaire ne peut plus modifier un pointage 6 heures après l'enregistrement.
 * Le pasteur peut toujours modifier (exception pastorale).
 */
export function isAttendanceLocked(checkinTime: Date | null, role: string): boolean {
  if (role === 'PASTOR_COUNCIL') return false; // Le pasteur n'est jamais verrouillé
  if (!checkinTime) return false;

  const sixHoursMs = 6 * 60 * 60 * 1000;
  const elapsed = Date.now() - checkinTime.getTime();
  return elapsed > sixHoursMs;
}
