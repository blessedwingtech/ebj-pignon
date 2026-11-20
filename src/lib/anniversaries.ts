import prisma from './prisma';

export interface AnniversaryItem {
  id: string;
  memberId: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
  phone?: string | null;
  photoUrl?: string | null;
  type: 'BIRTHDAY' | 'WEDDING' | 'BAPTISM';
  typeLabel: string;
  originalDate: Date;
  currentYears: number;
  day: number;
  month: number;
}

/**
 * Récupère les anniversaires pour une date donnée (par défaut aujourd'hui)
 */
export async function getAnniversariesForDate(targetDate: Date = new Date()): Promise<AnniversaryItem[]> {
  const targetDay = targetDate.getDate();
  const targetMonth = targetDate.getMonth() + 1; // 1-12
  const targetYear = targetDate.getFullYear();

  const members = await prisma.member.findMany({
    where: {
      status: {
        in: ['ACTIVE', 'STUDYING_WORKING_AWAY'],
      },
    },
    select: {
      id: true,
      memberNumber: true,
      firstName: true,
      lastName: true,
      phone: true,
      photoUrl: true,
      birthDate: true,
      weddingDate: true,
      baptismDate: true,
    },
  });

  const results: AnniversaryItem[] = [];

  for (const m of members) {
    // 1. Anniversaire de Naissance
    if (m.birthDate) {
      const bDate = new Date(m.birthDate);
      if (bDate.getDate() === targetDay && bDate.getMonth() + 1 === targetMonth) {
        results.push({
          id: `${m.id}-birth`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'BIRTHDAY',
          typeLabel: 'Anniversaire de naissance',
          originalDate: bDate,
          currentYears: targetYear - bDate.getFullYear(),
          day: bDate.getDate(),
          month: bDate.getMonth() + 1,
        });
      }
    }

    // 2. Anniversaire de Mariage
    if (m.weddingDate) {
      const wDate = new Date(m.weddingDate);
      if (wDate.getDate() === targetDay && wDate.getMonth() + 1 === targetMonth) {
        results.push({
          id: `${m.id}-wedding`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'WEDDING',
          typeLabel: 'Anniversaire de mariage',
          originalDate: wDate,
          currentYears: targetYear - wDate.getFullYear(),
          day: wDate.getDate(),
          month: wDate.getMonth() + 1,
        });
      }
    }

    // 3. Anniversaire de Baptême
    if (m.baptismDate) {
      const bpDate = new Date(m.baptismDate);
      if (bpDate.getDate() === targetDay && bpDate.getMonth() + 1 === targetMonth) {
        results.push({
          id: `${m.id}-baptism`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'BAPTISM',
          typeLabel: 'Anniversaire de baptême',
          originalDate: bpDate,
          currentYears: targetYear - bpDate.getFullYear(),
          day: bpDate.getDate(),
          month: bpDate.getMonth() + 1,
        });
      }
    }
  }

  return results;
}

/**
 * Récupère tous les anniversaires du mois sélectionné (1 - 12)
 */
export async function getAnniversariesForMonth(monthNumber: number = new Date().getMonth() + 1): Promise<AnniversaryItem[]> {
  const targetYear = new Date().getFullYear();

  const members = await prisma.member.findMany({
    where: {
      status: {
        in: ['ACTIVE', 'STUDYING_WORKING_AWAY'],
      },
    },
    select: {
      id: true,
      memberNumber: true,
      firstName: true,
      lastName: true,
      phone: true,
      photoUrl: true,
      birthDate: true,
      weddingDate: true,
      baptismDate: true,
    },
  });

  const results: AnniversaryItem[] = [];

  for (const m of members) {
    if (m.birthDate) {
      const bDate = new Date(m.birthDate);
      if (bDate.getMonth() + 1 === monthNumber) {
        results.push({
          id: `${m.id}-birth`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'BIRTHDAY',
          typeLabel: 'Anniversaire de naissance',
          originalDate: bDate,
          currentYears: targetYear - bDate.getFullYear(),
          day: bDate.getDate(),
          month: bDate.getMonth() + 1,
        });
      }
    }

    if (m.weddingDate) {
      const wDate = new Date(m.weddingDate);
      if (wDate.getMonth() + 1 === monthNumber) {
        results.push({
          id: `${m.id}-wedding`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'WEDDING',
          typeLabel: 'Anniversaire de mariage',
          originalDate: wDate,
          currentYears: targetYear - wDate.getFullYear(),
          day: wDate.getDate(),
          month: wDate.getMonth() + 1,
        });
      }
    }

    if (m.baptismDate) {
      const bpDate = new Date(m.baptismDate);
      if (bpDate.getMonth() + 1 === monthNumber) {
        results.push({
          id: `${m.id}-baptism`,
          memberId: m.id,
          firstName: m.firstName,
          lastName: m.lastName,
          memberNumber: m.memberNumber,
          phone: m.phone,
          photoUrl: m.photoUrl,
          type: 'BAPTISM',
          typeLabel: 'Anniversaire de baptême',
          originalDate: bpDate,
          currentYears: targetYear - bpDate.getFullYear(),
          day: bpDate.getDate(),
          month: bpDate.getMonth() + 1,
        });
      }
    }
  }

  // Trier par jour du mois croissant
  return results.sort((a, b) => a.day - b.day);
}

/**
 * Récupère les anniversaires à venir dans les 7 prochains jours (pour l'équipe logistique & communication)
 */
export async function getUpcomingAnniversaries7Days(): Promise<(AnniversaryItem & { daysUntil: number })[]> {
  const today = new Date();
  const currentYear = today.getFullYear();

  const members = await prisma.member.findMany({
    where: {
      status: {
        in: ['ACTIVE', 'STUDYING_WORKING_AWAY'],
      },
    },
    select: {
      id: true,
      memberNumber: true,
      firstName: true,
      lastName: true,
      phone: true,
      photoUrl: true,
      birthDate: true,
      weddingDate: true,
      baptismDate: true,
    },
  });

  const results: (AnniversaryItem & { daysUntil: number })[] = [];

  for (let d = 1; d <= 7; d++) {
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + d);
    const fDay = futureDate.getDate();
    const fMonth = futureDate.getMonth() + 1;

    for (const m of members) {
      if (m.birthDate) {
        const bDate = new Date(m.birthDate);
        if (bDate.getDate() === fDay && bDate.getMonth() + 1 === fMonth) {
          results.push({
            id: `${m.id}-birth-j${d}`,
            memberId: m.id,
            firstName: m.firstName,
            lastName: m.lastName,
            memberNumber: m.memberNumber,
            phone: m.phone,
            photoUrl: m.photoUrl,
            type: 'BIRTHDAY',
            typeLabel: 'Anniversaire de naissance',
            originalDate: bDate,
            currentYears: currentYear - bDate.getFullYear(),
            day: fDay,
            month: fMonth,
            daysUntil: d,
          });
        }
      }
    }
  }

  return results.sort((a, b) => a.daysUntil - b.daysUntil);
}

/**
 * Vérifie si c'est l'anniversaire d'un membre spécifique aujourd'hui
 */
export async function isMemberBirthdayToday(memberId: string): Promise<boolean> {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    select: { birthDate: true },
  });

  if (!member || !member.birthDate) return false;
  const today = new Date();
  const b = new Date(member.birthDate);
  return b.getDate() === today.getDate() && b.getMonth() === today.getMonth();
}
