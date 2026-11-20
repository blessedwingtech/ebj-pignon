import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !email.trim()) {
      return NextResponse.json({ error: "L'adresse email est requise." }, { status: 400 });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findFirst({
      where: {
        email: { equals: trimmedEmail, mode: 'insensitive' },
        isActive: true,
      },
    });

    if (!user) {
      // Pour éviter l'énumération des comptes, on retourne un message neutre
      return NextResponse.json({
        success: true,
        message: "Si cette adresse email est enregistrée, les instructions de réinitialisation ont été générées.",
      });
    }

    // Générer un jeton unique valable 1 heure
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // Supprimer d'anciens jetons pour cette adresse
    await prisma.passwordResetToken.deleteMany({
      where: { email: trimmedEmail },
    });

    // Créer le nouveau jeton
    await prisma.passwordResetToken.create({
      data: {
        email: trimmedEmail,
        userId: user.id,
        token,
        expiresAt,
      },
    });

    const resetLink = `/reinitialisation-mot-de-passe?token=${token}`;

    return NextResponse.json({
      success: true,
      message: "Un lien de réinitialisation sécurisé a été généré.",
      resetLink, // Pratique en déploiement local/sans SMTP pour le secrétariat
    });
  } catch (err: any) {
    console.error('Erreur forgot-password:', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
