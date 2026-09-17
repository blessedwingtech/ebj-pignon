import prisma from './prisma';

/**
 * Calcule l'âge exact à partir de la date de naissance
 */
export function calculateAge(birthDate: Date | string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/**
 * Vérifie si un membre est strictement mineur (< 18 ans)
 */
export function isMinor(birthDate: Date | string): boolean {
  return calculateAge(birthDate) < 18;
}

/**
 * Formate une date en français (ex: 15 mai 2026)
 */
export function formatDateFrench(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Génère automatiquement le prochain matricule EBJP-YYYY-XXXX
 */
export async function generateMemberNumber(targetYear?: number): Promise<string> {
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
