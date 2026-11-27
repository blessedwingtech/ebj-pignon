import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== 'ADMIN' && userRole !== 'PASTOR_COUNCIL') {
      return NextResponse.json(
        { error: 'Seuls l\'Administrateur ou le Pasteur peuvent télécharger une sauvegarde globale.' },
        { status: 403 }
      );
    }

    const now = new Date();

    // Extraction exhaustive des tables ecclésiales
    const [
      churchSettings,
      neighborhoods,
      families,
      ministries,
      members,
      services,
      servicePlans,
      attendances,
      absenceAlerts,
      childPresentations,
      marriages,
      funerals,
      roleDelegations,
    ] = await Promise.all([
      prisma.churchSettings.findFirst(),
      prisma.neighborhood.findMany(),
      prisma.family.findMany(),
      prisma.ministry.findMany(),
      prisma.member.findMany({
        include: {
          memberships: true,
        },
      }),
      prisma.service.findMany(),
      prisma.servicePlan.findMany(),
      prisma.attendance.findMany(),
      prisma.absenceAlert.findMany(),
      prisma.childPresentation.findMany(),
      prisma.marriageRecord.findMany(),
      prisma.funeralRecord.findMany(),
      prisma.roleDelegation.findMany(),
    ]);

    const backupPayload = {
      app: 'SIG-EBJP',
      version: '2.0.0',
      exportedAt: now.toISOString(),
      exportedBy: {
        id: (session.user as any).id,
        email: session.user.email,
        role: userRole,
      },
      counts: {
        members: members.length,
        families: families.length,
        neighborhoods: neighborhoods.length,
        ministries: ministries.length,
        services: services.length,
        presentations: childPresentations.length,
        marriages: marriages.length,
        funerals: funerals.length,
      },
      data: {
        churchSettings,
        neighborhoods,
        families,
        ministries,
        members,
        services,
        servicePlans,
        attendances,
        absenceAlerts,
        childPresentations,
        marriages,
        funerals,
        roleDelegations,
      },
    };

    const jsonString = JSON.stringify(backupPayload, null, 2);
    const checksumSha256 = crypto.createHash('sha256').update(jsonString).digest('hex');

    // Journal d'audit
    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'DOWNLOAD_FULL_BACKUP',
        targetType: 'DATABASE',
        targetId: 'ALL',
        details: JSON.stringify({
          memberCount: members.length,
          checksumSha256,
          exportedAt: now.toISOString(),
        }),
      },
    });

    const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 16);
    const filename = `ebjp-backup-${timestamp}.json`;

    return new Response(jsonString, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'X-Checksum-SHA256': checksumSha256,
      },
    });
  } catch (error: any) {
    console.error('Erreur sauvegarde globale:', error);
    return NextResponse.json({ error: 'Erreur lors de la génération de la sauvegarde.' }, { status: 500 });
  }
}
