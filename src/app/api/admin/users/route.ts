import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { logAudit } from '@/lib/audit';

// GET — Liste des comptes utilisateurs
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    return NextResponse.json({ error: 'Accès réservé à l\'administrateur et à la direction pastorale' }, { status: 403 });
  }

  try {
    const users = await prisma.user.findMany({
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
        managedMinistry: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: [
        { role: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    const safeUsers = users.map(u => ({
      id: u.id,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isLogisticsManager: u.isLogisticsManager,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      member: u.member,
      managedMinistry: u.managedMinistry,
    }));

    return NextResponse.json(safeUsers);
  } catch (err: any) {
    console.error('Erreur lecture comptes utilisateurs:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — Créer un nouveau compte utilisateur staff / responsable
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const currentRole = (session.user as any).role;
  if (currentRole !== 'ADMIN' && currentRole !== 'PASTOR_COUNCIL') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { email, phone, password, role, isLogisticsManager, managedMinistryId, memberId } = body;

    if (!password || password.length < 6) {
      return NextResponse.json({ error: 'Le mot de passe doit comporter au moins 6 caractères.' }, { status: 400 });
    }

    if (!email && !phone) {
      return NextResponse.json({ error: 'Un email ou un numéro de téléphone est obligatoire.' }, { status: 400 });
    }

    // Vérifier unicité email
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
      if (existingEmail) {
        return NextResponse.json({ error: 'Cette adresse email est déjà utilisée.' }, { status: 400 });
      }
    }

    // Vérifier unicité téléphone
    if (phone) {
      const existingPhone = await prisma.user.findUnique({ where: { phone: phone.trim() } });
      if (existingPhone) {
        return NextResponse.json({ error: 'Ce numéro de téléphone est déjà utilisé.' }, { status: 400 });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let resolvedRole: Role = role as Role;
    let resolvedIsLogistics = !!isLogisticsManager;
    if (role === 'LOGISTICS') {
      resolvedRole = Role.MINISTRY_LEADER;
      resolvedIsLogistics = true;
    }

    const newUser = await prisma.user.create({
      data: {
        email: email ? email.trim().toLowerCase() : null,
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: resolvedRole,
        isLogisticsManager: resolvedIsLogistics,
        managedMinistryId: managedMinistryId || null,
        memberId: memberId || null,
        isActive: true,
      },
    });

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: currentRole,
      action: 'USER_CREATED',
      targetType: 'User',
      targetId: newUser.id,
      details: `Création du compte utilisateur ${newUser.email || newUser.phone} avec le rôle ${newUser.role}`,
    });

    return NextResponse.json({ success: true, user: { id: newUser.id, email: newUser.email, role: newUser.role } });
  } catch (err: any) {
    console.error('Erreur création utilisateur:', err);
    return NextResponse.json({ error: err.message || 'Erreur lors de la création du compte.' }, { status: 500 });
  }
}

// PATCH — Activer/Désactiver, Changer rôle ou Réinitialiser mot de passe
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const currentRole = (session.user as any).role;
  if (currentRole !== 'ADMIN' && currentRole !== 'PASTOR_COUNCIL') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { userId, action, newPassword, newRole } = body;

    if (!userId) {
      return NextResponse.json({ error: 'ID utilisateur manquant' }, { status: 400 });
    }

    if (action === 'TOGGLE_STATUS') {
      const targetUser = await prisma.user.findUnique({ where: { id: userId } });
      if (!targetUser) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });

      const updated = await prisma.user.update({
        where: { id: userId },
        data: { isActive: !targetUser.isActive },
      });

      await logAudit({
        userId: (session.user as any).id,
        userEmail: session.user.email,
        userName: session.user.name,
        userRole: currentRole,
        action: 'STATUS_TOGGLED',
        targetType: 'User',
        targetId: userId,
        details: `Compte ${targetUser.email || targetUser.phone} : ${updated.isActive ? 'Activé' : 'Désactivé'}`,
      });

      return NextResponse.json({ success: true, isActive: updated.isActive });
    }

    if (action === 'CHANGE_ROLE') {
      if (!newRole) {
        return NextResponse.json({ error: 'Nouveau rôle manquant' }, { status: 400 });
      }
      const targetUser = await prisma.user.findUnique({ where: { id: userId } });
      if (!targetUser) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });

      let resolvedRole: Role = Role.MINISTRY_LEADER;
      let isLogistics = false;
      if (newRole === 'LOGISTICS') {
        resolvedRole = Role.MINISTRY_LEADER;
        isLogistics = true;
      } else {
        resolvedRole = newRole as Role;
        isLogistics = false;
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: { role: resolvedRole, isLogisticsManager: isLogistics },
      });

      await logAudit({
        userId: (session.user as any).id,
        userEmail: session.user.email,
        userName: session.user.name,
        userRole: currentRole,
        action: 'ROLE_CHANGED',
        targetType: 'User',
        targetId: userId,
        details: `Changement de rôle pour ${targetUser.email || targetUser.phone} : ${targetUser.role} (Logistique: ${targetUser.isLogisticsManager}) → ${updated.role} (Logistique: ${updated.isLogisticsManager})`,
      });

      return NextResponse.json({ success: true, role: updated.role, isLogisticsManager: updated.isLogisticsManager });
    }

    if (action === 'RESET_PASSWORD') {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json({ error: 'Le nouveau mot de passe doit comporter au moins 6 caractères.' }, { status: 400 });
      }
      const passwordHash = await bcrypt.hash(newPassword, 10);
      const targetUser = await prisma.user.update({
        where: { id: userId },
        data: {
          passwordHash,
          failedAttempts: 0,
          lockedUntil: null,
          mustChangePassword: true,
        },
      });

      await logAudit({
        userId: (session.user as any).id,
        userEmail: session.user.email,
        userName: session.user.name,
        userRole: currentRole,
        action: 'PASSWORD_RESET',
        targetType: 'User',
        targetId: userId,
        details: `Réinitialisation de mot de passe pour ${targetUser.email || targetUser.phone}`,
      });

      return NextResponse.json({ success: true, message: 'Mot de passe réinitialisé.' });
    }

    return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Erreur serveur' }, { status: 500 });
  }
}
