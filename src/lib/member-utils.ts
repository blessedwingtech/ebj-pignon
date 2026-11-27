/**
 * Fonctions utilitaires ecclésiales (calcul d'âge, formatage de dates, matricules)
 * Sécurisé pour utilisation côté client et serveur (sans import direct de Prisma au niveau racine).
 */

/**
 * Calcule l'âge exact à partir de la date de naissance (sécurisé contre les décalages de fuseau)
 */
export function calculateAge(birthDate: Date | string): number {
  let birth: Date;
  if (typeof birthDate === 'string') {
    const match = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      birth = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10), 12, 0, 0);
    } else {
      birth = new Date(birthDate);
    }
  } else {
    birth = new Date(birthDate);
  }
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

/**
 * Vérifie si un membre est strictement mineur (< 18 ans)
 */
export function isMinor(birthDate: Date | string | null | undefined): boolean {
  if (!birthDate) return false;
  return calculateAge(birthDate) < 18;
}

/**
 * Formate une date en français (ex: 15 mai 2026) avec respect du fuseau horaire d'Haïti (America/Port-au-Prince)
 */
export function formatDateFrench(date: Date | string | null | undefined): string {
  if (!date) return '-';
  if (typeof date === 'string') {
    const cleanStr = date.trim();
    const dateMatch = cleanStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dateMatch) {
      const year = parseInt(dateMatch[1], 10);
      const monthIndex = parseInt(dateMatch[2], 10) - 1;
      const day = parseInt(dateMatch[3], 10);
      const localDate = new Date(year, monthIndex, day, 12, 0, 0);
      return localDate.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  }
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Port-au-Prince',
  });
}

/**
 * Formate date et heure (ex: 15 mai 2026 à 09:30) dans le fuseau d'Haïti
 */
export function formatDateTimeFrench(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Port-au-Prince',
  });
}

/**
 * Génère automatiquement le prochain matricule EBJP-YYYY-XXXX (serveur uniquement)
 */
export async function generateMemberNumber(targetYear?: number): Promise<string> {
  const { default: prisma } = await import('./prisma');
  const year = targetYear || new Date().getFullYear();
  const prefix = `EBJP-${year}-`;

  const lastMember = await prisma.member.findFirst({
    where: {
      memberNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      memberNumber: 'desc',
    },
    select: {
      memberNumber: true,
    },
  });

  let nextSeq = 1;
  if (lastMember && lastMember.memberNumber) {
    const parts = lastMember.memberNumber.split('-');
    if (parts.length === 3) {
      const parsedSeq = parseInt(parts[2], 10);
      if (!isNaN(parsedSeq)) {
        nextSeq = parsedSeq + 1;
      }
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

/**
 * Renvoie les initiales d'un membre
 */
export function getInitials(firstName: string, lastName: string): string {
  const f = firstName?.trim().charAt(0) || '';
  const l = lastName?.trim().charAt(0) || '';
  return `${f}${l}`.toUpperCase() || 'EB';
}

