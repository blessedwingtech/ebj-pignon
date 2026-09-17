import { Role, Member, FamilyRole } from '@prisma/client';
import { isMinor } from './member-utils';
import prisma from './prisma';

export interface SessionUser {
  id: string;
  email?: string | null;
  phone?: string | null;
  role: Role;
  memberId?: string | null;
}

/**
 * Vérifie si l'utilisateur connecté est autorisé à voir le dossier d'un membre
 */
export async function canViewMember(currentUser: SessionUser, targetMemberId: string): Promise<boolean> {
  // 1. Pasteur / Comité : accès total
  if (currentUser.role === Role.PASTOR_COUNCIL) {
    return true;
  }

  const targetMember = await prisma.member.findUnique({
    where: { id: targetMemberId },
    include: {
      family: {
        include: {
          members: true,
        },
      },
      memberships: true,
    },
  });

  if (!targetMember) return false;

  // 2. Règle stricte des mineurs (< 18 ans)
  if (isMinor(targetMember.birthDate)) {
    // Seul le Pasteur OU ses parents/tuteurs déclarés dans la famille peuvent consulter
    if (!currentUser.memberId || !targetMember.family) {
      return false;
    }
    // Vérifier si le currentUser est un parent déclaré dans cette famille
    const isParentInFamily = targetMember.family.members.some(
      (m) => m.id === currentUser.memberId && (m.familyRole === FamilyRole.HEAD || m.familyRole === FamilyRole.SPOUSE)
    );
    return isParentInFamily;
  }

  // 3. Secrétariat : accès à tous les dossiers non-mineurs
  if (currentUser.role === Role.SECRETARY) {
    return true;
  }

  // 4. Responsable de ministère : accès UNIQUEMENT si le membre est dans un de ses ministères
  if (currentUser.role === Role.MINISTRY_LEADER) {
    if (!currentUser.memberId) return false;
    const ledMinistries = await prisma.ministryLeader.findMany({
      where: { memberId: currentUser.memberId },
      select: { ministryId: true },
    });
    const ledMinistryIds = ledMinistries.map((lm) => lm.ministryId);
    
    // Le membre cible est-il membre d'un de ces ministères ?
    const isMemberInLedMinistry = targetMember.memberships.some((m) =>
      ledMinistryIds.includes(m.ministryId)
    );
    return isMemberInLedMinistry;
  }

  // 5. Membre : accès uniquement à son propre dossier
  if (currentUser.role === Role.MEMBER) {
    return currentUser.memberId === targetMemberId;
  }

  return false;
}

/**
 * Vérifie si l'utilisateur peut modifier le dossier d'un membre
 */
export async function canEditMember(currentUser: SessionUser, targetMemberId: string): Promise<boolean> {
  // Pasteur / Comité et Secrétariat peuvent modifier les dossiers
  if (currentUser.role === Role.PASTOR_COUNCIL) return true;

  if (currentUser.role === Role.SECRETARY) {
    const targetMember = await prisma.member.findUnique({
      where: { id: targetMemberId },
      select: { birthDate: true },
    });
    // Le secrétariat ne peut pas modifier les dossiers protégés de mineurs sans supervision
    if (targetMember && isMinor(targetMember.birthDate)) {
      return false;
    }
    return true;
  }

  // Un membre ne peut modifier que ses propres coordonnées
  if (currentUser.role === Role.MEMBER) {
    return currentUser.memberId === targetMemberId;
  }

  return false;
}

/**
 * Vérifie si l'utilisateur a accès aux notes pastorales confidentielles
 */
export function canAccessPastoralNotes(currentUser: SessionUser): boolean {
  return currentUser.role === Role.PASTOR_COUNCIL;
}

/**
 * Vérifie si un compte utilisateur autonome peut être créé pour un membre
 * Règle stricte : aucun compte personnel autonome avant 18 ans
 */
export function canHaveUserAccount(birthDate: Date | string): boolean {
  return !isMinor(birthDate);
}
