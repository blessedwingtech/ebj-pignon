import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

// Si l'instance en mémoire dans Next.js dev est ancienne et n'a pas les nouveaux modèles, on force le renouvellement
if (
  globalForPrisma.prisma &&
  (!(globalForPrisma.prisma as any).churchSettings ||
    !(globalForPrisma.prisma as any).childPresentation ||
    !(globalForPrisma.prisma as any).marriageRecord ||
    !(globalForPrisma.prisma as any).funeralRecord)
) {
  try {
    delete (globalForPrisma as any).prisma;
  } catch {}
}

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
