import { Role, Member, FamilyRole, AgeCategory } from '@prisma/client';
import { isMinor } from './member-utils';
import prisma from './prisma';

export interface SessionUser {
  id: string;
  email?: string | null;
  name?: string | null;
  phone?: string | null;
  role: Role | string;
  isLogisticsManager?: boolean;
  memberId?: string | null;
}

/**
 * Vérifie si l'utilisateur connecté est autorisé à voir le dossier d'un membre
 */
export async function canViewMember(currentUser: SessionUser, targetMemberId: string): Promise<boolean> {
  // 1. Admin et Pasteur / Conseil Pastoral : accès complet
  if (currentUser.role === Role.ADMIN || currentUser.role === Role.PASTOR_COUNCIL) {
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

  const targetIsChild = targetMember.ageCategory === AgeCategory.CHILD || isMinor(targetMember.birthDate);

  // 2. Responsable Département des Enfants : accès aux enfants uniquement
  if (currentUser.role === Role.CHILDREN_SECRETARY) {
    return targetIsChild;
  }

  // 3. Secrétariat Général : accès à tous les dossiers de l'église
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

    return targetMember.memberships.some((m) => ledMinistryIds.includes(m.ministryId));
  }

  // 5. Responsable Logistique : accès uniquement aux données de contact/anniversaire nécessaires
  if (currentUser.isLogisticsManager) {
    return true; // Les champs sensibles seront masqués par sanitizeMemberForUser
  }

  // 6. Membre ordinaire : accès à son propre dossier OU aux enfants de son foyer
  if (currentUser.role === Role.MEMBER) {
    if (currentUser.memberId === targetMemberId) {
      return true;
    }
    // Si c'est un enfant de sa famille dont il est le parent/tuteur
    if (targetIsChild && targetMember.family && currentUser.memberId) {
      const isParent = targetMember.family.members.some(
        (m) =>
          m.id === currentUser.memberId &&
          (m.familyRole === FamilyRole.HEAD || m.familyRole === FamilyRole.SPOUSE)
      );
      return isParent;
    }
  }

  return false;
}

/**
 * Vérifie si l'utilisateur peut modifier le dossier d'un membre
 */
export async function canEditMember(currentUser: SessionUser, targetMemberId: string): Promise<boolean> {
  // Admin et Pasteur : modification autorisée
  if (currentUser.role === Role.ADMIN || currentUser.role === Role.PASTOR_COUNCIL) {
    return true;
  }

  // Secrétariat Général : modification autorisée
  if (currentUser.role === Role.SECRETARY) {
    return true;
  }

  const targetMember = await prisma.member.findUnique({
    where: { id: targetMemberId },
    select: { birthDate: true, ageCategory: true },
  });

  if (!targetMember) return false;

  const targetIsChild = targetMember.ageCategory === AgeCategory.CHILD || isMinor(targetMember.birthDate);

  // Responsable des Enfants : modification autorisée uniquement pour les enfants
  if (currentUser.role === Role.CHILDREN_SECRETARY) {
    return targetIsChild;
  }

  // Un membre ne peut modifier que ses propres coordonnées de contact
  if (currentUser.role === Role.MEMBER) {
    return currentUser.memberId === targetMemberId;
  }

  return false;
}

/**
 * Vérifie si l'utilisateur a le droit de supprimer un membre (suppression douce uniquement)
 */
export function canDeleteMember(currentUser: SessionUser): boolean {
  return currentUser.role === Role.ADMIN || currentUser.role === Role.PASTOR_COUNCIL;
}

/**
 * Vérifie si l'utilisateur a accès à un registre d'actes spécifique
 */
export function canAccessRegistry(
  currentUser: SessionUser,
  registryType: 'FUNERAL' | 'MARRIAGE' | 'PRESENTATION' | 'BAPTISM'
): boolean {
  const role = currentUser.role;

  // Responsable Logistique : aucun accès aux registres ecclésiaux
  if (currentUser.isLogisticsManager && role !== Role.ADMIN && role !== Role.PASTOR_COUNCIL) {
    return false;
  }

  // Admin et Pasteur : accès à tous les registres
  if (role === Role.ADMIN || role === Role.PASTOR_COUNCIL) {
    return true;
  }

  // Secrétaire Général : accès à tous les registres
  if (role === Role.SECRETARY) {
    return true;
  }

  // Responsable Département des Enfants : accès exclusif aux présentations d'enfants
  if (role === Role.CHILDREN_SECRETARY) {
    return registryType === 'PRESENTATION';
  }

  // Tous les autres rôles (Membre, Logistique, Responsable ministère) : INTERDIT
  return false;
}

/**
 * Vérifie si l'utilisateur a le droit de télécharger les affiches HD de célébration
 */
export function canDownloadPoster(currentUser: SessionUser): boolean {
  return (
    currentUser.role === Role.ADMIN ||
    currentUser.role === Role.PASTOR_COUNCIL ||
    !!currentUser.isLogisticsManager
  );
}

/**
 * Filtrage et masquage strict côté serveur des données sensibles (santé, groupe sanguin, NIF, notes)
 */
export function sanitizeMemberForUser(member: any, currentUser: SessionUser): any {
  if (!member) return null;

  const copy = { ...member };
  const role = currentUser.role;
  const isSelf = currentUser.memberId === member.id;
  const isLogisticsOnly = !!currentUser.isLogisticsManager && role !== Role.ADMIN && role !== Role.PASTOR_COUNCIL;
  const isPrivileged = !isLogisticsOnly && (role === Role.ADMIN || role === Role.PASTOR_COUNCIL || role === Role.SECRETARY);
  const isChild = member.ageCategory === AgeCategory.CHILD || isMinor(member.birthDate);
  const isChildOfficer = role === Role.CHILDREN_SECRETARY && isChild;

  // 1. Si utilisateur hautement autorisé ou officier des enfants sur un enfant, accès complet
  if (isPrivileged || isChildOfficer) {
    return copy;
  }

  // 2. Si le membre consulte son propre dossier, il voit ses données personnelles sauf notes pastorales
  if (isSelf) {
    delete copy.pastoralNotes;
    return copy;
  }

  // 3. Pour le Responsable Logistique et autres rôles : masquage strict des données sensibles
  delete copy.bloodGroup;
  delete copy.nationalId;
  delete copy.notes; // Contient les allergies, santé et antécédents médicaux
  delete copy.pastoralNotes;
  if (isLogisticsOnly) {
    delete copy.maritalStatus;
    delete copy.spouseName;
    delete copy.weddingDate;
  }

  // 4. Si membre ordinaire consultant l'annuaire public, masquer également les dates précises et adresses
  if (role === Role.MEMBER) {
    delete copy.birthDate;
    delete copy.weddingDate;
    delete copy.address;
    delete copy.maritalStatus;
  }

  return copy;
}

/**
 * Vérifie si l'utilisateur a accès aux notes pastorales confidentielles
 */
export function canAccessPastoralNotes(currentUser: SessionUser): boolean {
  return currentUser.role === Role.PASTOR_COUNCIL;
}

/**
 * Vérifie si un compte utilisateur autonome peut être créé pour un membre
 */
export function canHaveUserAccount(birthDate: Date | string): boolean {
  return !isMinor(birthDate);
}
