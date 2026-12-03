import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import prisma from './prisma';
import { Role } from '@prisma/client';
import { ensureBootstrapAdmin } from './bootstrap-admin';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  pages: {
    signIn: '/connexion',
    error: '/connexion',
  },
  providers: [
    CredentialsProvider({
      name: 'Identifiant et Mot de passe',
      credentials: {
        identifier: { label: "Email ou Téléphone", type: "text", placeholder: "ex: pasteur@eglisebaptistejerusalem.org ou +509 3700-1111" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error('Veuillez renseigner votre email ou téléphone ainsi que votre mot de passe.');
        }

        await ensureBootstrapAdmin();

        const identifier = credentials.identifier.trim();

        // Recherche par email OU téléphone OU matricule (code d'accès membre)
        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: identifier, mode: 'insensitive' } },
              { phone: { equals: identifier } },
              { member: { memberNumber: { equals: identifier, mode: 'insensitive' } } },
            ],
            isActive: true,
          },
          select: {
            id: true,
            email: true,
            phone: true,
            passwordHash: true,
            role: true,
            isLogisticsManager: true,
            memberId: true,
            managedMinistryId: true,
            failedAttempts: true,
            lockedUntil: true,
            member: {
              select: {
                memberNumber: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        });

        if (!user) {
          throw new Error('Identifiant ou mot de passe incorrect.');
        }

        // Vérification de verrouillage anti-brute force (5 tentatives = 15 minutes)
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000));
          throw new Error(
            `Compte temporairement verrouillé suite à plusieurs échecs. Veuillez réessayer dans ${remainingMinutes} minute(s) ou réinitialiser votre mot de passe.`
          );
        }

        // Vérification du mot de passe (soit bcrypt standard, soit code d'accès / matricule pour membre simple)
        let isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash);

        // Si membre simple et premier accès avec son matricule / code d'accès
        if (!isValidPassword && user.member?.memberNumber) {
          const cleanInput = credentials.password.trim().toUpperCase();
          const cleanMatricule = user.member.memberNumber.trim().toUpperCase();
          if (cleanInput === cleanMatricule) {
            isValidPassword = true;
          }
        }

        if (!isValidPassword) {
          const newFailedAttempts = (user.failedAttempts || 0) + 1;
          const shouldLock = newFailedAttempts >= 5;
          const lockedUntil = shouldLock ? new Date(Date.now() + 15 * 60 * 1000) : null;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedAttempts: newFailedAttempts,
              lockedUntil,
            },
          });

          if (shouldLock) {
            throw new Error('Compte verrouillé pour 15 minutes suite à 5 tentatives infructueuses.');
          }

          throw new Error('Identifiant ou mot de passe incorrect.');
        }

        // Connexion réussie : réinitialiser les échecs et vérifier les délégations en parallèle
        const now = new Date();
        const [, activeDelegation] = await Promise.all([
          prisma.user.update({
            where: { id: user.id },
            data: {
              lastLoginAt: now,
              failedAttempts: 0,
              lockedUntil: null,
            },
          }),
          prisma.roleDelegation.findFirst({
            where: {
              userId: user.id,
              isActive: true,
              startDate: { lte: now },
              endDate: { gte: now },
            },
            orderBy: { createdAt: 'desc' },
          }),
        ]);

        const effectiveRole = activeDelegation ? activeDelegation.delegatedRole : user.role;

        return {
          id: user.id,
          email: user.email,
          phone: user.phone,
          role: effectiveRole,
          originalRole: user.role,
          isDelegated: !!activeDelegation,
          delegationReason: activeDelegation?.reason || null,
          isLogisticsManager: user.isLogisticsManager,
          memberId: user.memberId,
          managedMinistryId: user.managedMinistryId,
          name: user.member ? `${user.member.firstName} ${user.member.lastName}` : (user.email || user.phone || 'Utilisateur'),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.originalRole = (user as any).originalRole;
        token.isDelegated = (user as any).isDelegated;
        token.delegationReason = (user as any).delegationReason;
        token.memberId = (user as any).memberId;
        token.managedMinistryId = (user as any).managedMinistryId;
        token.isLogisticsManager = (user as any).isLogisticsManager;
        token.phone = (user as any).phone;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role as Role;
        (session.user as any).originalRole = token.originalRole;
        (session.user as any).isDelegated = token.isDelegated;
        (session.user as any).delegationReason = token.delegationReason;
        (session.user as any).memberId = token.memberId;
        (session.user as any).managedMinistryId = token.managedMinistryId;
        (session.user as any).isLogisticsManager = token.isLogisticsManager;
        (session.user as any).phone = token.phone;
        session.user.name = token.name;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'ebjp-secret-fallback-token-key-2026',
};
