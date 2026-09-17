import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import prisma from './prisma';
import { Role } from '@prisma/client';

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
        identifier: { label: "Email ou Téléphone", type: "text", placeholder: "ex: pasteur@ebjpignon.org ou +509 3700-1111" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error('Veuillez renseigner votre email ou téléphone ainsi que votre mot de passe.');
        }

        const identifier = credentials.identifier.trim();

        // Recherche par email OU par numéro de téléphone
        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: identifier, mode: 'insensitive' } },
              { phone: { equals: identifier } },
            ],
            isActive: true,
          },
          include: {
            member: true,
          },
        });

        if (!user) {
          throw new Error('Identifiant ou mot de passe incorrect.');
        }

        const isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValidPassword) {
          throw new Error('Identifiant ou mot de passe incorrect.');
        }

        // Mettre à jour la date de dernière connexion
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          phone: user.phone,
          role: user.role,
          memberId: user.memberId,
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
        token.memberId = (user as any).memberId;
        token.phone = (user as any).phone;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role as Role;
        (session.user as any).memberId = token.memberId;
        (session.user as any).phone = token.phone;
        session.user.name = token.name;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'ebjp-secret-fallback-token-key-2026',
};
