import bcrypt from 'bcryptjs';
import prisma from './prisma';

let bootstrapChecked = false;

/**
 * En production (ou sur base vierge), crée automatiquement le compte
 * Administrateur Global défini dans .env (ADMIN_EMAIL / ADMIN_PASSWORD)
 * s'il n'existe encore aucun administrateur dans la base de données.
 */
export async function ensureBootstrapAdmin(): Promise<void> {
  if (bootstrapChecked) return;

  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ebjpignon.org').trim().toLowerCase();

  if (!adminPassword) {
    bootstrapChecked = true;
    return;
  }

  try {
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN', isActive: true },
      select: { id: true },
    });

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await prisma.user.upsert({
        where: { email: adminEmail },
        update: {
          passwordHash,
          role: 'ADMIN',
          isActive: true,
        },
        create: {
          email: adminEmail,
          passwordHash,
          role: 'ADMIN',
          isActive: true,
        },
      });
    }

    bootstrapChecked = true;
  } catch (err) {
    console.error('Erreur bootstrap admin:', err);
  }
}
