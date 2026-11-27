import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { ServiceType } from '@prisma/client';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';

    const where: any = {};
    if (!all) {
      const past30Days = new Date();
      past30Days.setDate(past30Days.getDate() - 30);
      where.date = { gte: past30Days };
    }

    const services = await prisma.service.findMany({
      where,
      include: {
        servicePlans: {
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                memberNumber: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(services);
  } catch (e: any) {
    console.error('Erreur lecture services/événements:', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    const isLogistics = !!(session.user as any).isLogisticsManager;

    if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY'].includes(role) && !isLogistics) {
      return NextResponse.json(
        { error: 'Accès non autorisé pour planifier un service ou événement ecclésial.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      category,
      date,
      startTime,
      endTime,
      type,
      notes,
      requiresAttendance,
      // Assignations immédiates
      preacherMemberId,
      sermonTitle,
      scripturePassage,
      worshipLeaderMemberId,
      choirRole,
      choirRoles,
      ministryOrganizer,
    } = body;

    if (!title || !date) {
      return NextResponse.json({ error: 'Titre et date sont obligatoires.' }, { status: 400 });
    }

    // Déterminer intelligemment si le pointage est requis (les concerts, veillées, etc. ne nécessitent pas de pointage)
    const isAttendanceReq =
      requiresAttendance !== undefined
        ? Boolean(requiresAttendance)
        : !title.toLowerCase().includes('concert') &&
          !title.toLowerCase().includes('mariage') &&
          !title.toLowerCase().includes('baptême') &&
          !category?.toLowerCase().includes('concert') &&
          !category?.toLowerCase().includes('mariage');

    // Construire des notes détaillées avec le ministère et la logistique
    const metaParts = [];
    if (category) metaParts.push(`[Catégorie : ${category}]`);
    if (ministryOrganizer) metaParts.push(`[Ministère organisateur : ${ministryOrganizer}]`);
    if (choirRole) metaParts.push(`[Chœur/Chorale : ${choirRole}]`);
    if (notes) metaParts.push(notes.trim());
    const enrichedNotes = metaParts.join(' • ');

    const service = await prisma.service.create({
      data: {
        title: title.trim(),
        date: new Date(date),
        startTime: startTime?.trim() || '08:00',
        endTime: endTime?.trim() || '11:30',
        type: (type as ServiceType) || ServiceType.SUNDAY_MORNING,
        notes: enrichedNotes || null,
        isCheckinOpen: false,
        requiresAttendance: isAttendanceReq,
      },
    });

    // 1. Assignation automatique du prédicateur / orateur si sélectionné
    if (preacherMemberId) {
      await prisma.servicePlan.create({
        data: {
          serviceId: service.id,
          memberId: preacherMemberId,
          roleName: 'Prédicateur / Orateur principal',
          sermonTitle: sermonTitle?.trim() || null,
          scripturePassage: scripturePassage?.trim() || null,
          status: 'CONFIRMED',
          notes: category ? `Intervenant principal pour : ${category}` : null,
        },
      });
    }

    // 2. Assignation automatique du conducteur de louange / modérateur
    if (worshipLeaderMemberId) {
      await prisma.servicePlan.create({
        data: {
          serviceId: service.id,
          memberId: worshipLeaderMemberId,
          roleName: 'Dirigeant(e) de Service & Modérateur',
          status: 'CONFIRMED',
          notes: 'Coordination du programme et liturgie',
        },
      });
    }

    // 3. Assignation des chorales ou groupes d'adoration
    const allChoirs: string[] = [];
    if (Array.isArray(choirRoles)) {
      allChoirs.push(...choirRoles.filter(Boolean));
    }
    if (choirRole && typeof choirRole === 'string' && !allChoirs.includes(choirRole)) {
      allChoirs.push(choirRole);
    }

    for (const choir of allChoirs) {
      if (choir.trim()) {
        await prisma.servicePlan.create({
          data: {
            serviceId: service.id,
            roleName: choir.trim(),
            status: 'CONFIRMED',
            notes: 'Groupe / Chorale d\'Adoration participante',
          },
        });
      }
    }

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'SERVICE_CREATED',
      targetType: 'Service',
      targetId: service.id,
      details: `Planification de "${service.title}" le ${new Date(date).toLocaleDateString('fr-FR')} (${service.startTime} - ${service.endTime}). Prédicateur : ${preacherMemberId ? 'Assigné' : 'Non assigné'}.`,
    });

    return NextResponse.json({ success: true, service });
  } catch (e: any) {
    console.error('Erreur création service/événement:', e);
    return NextResponse.json({ error: e.message || 'Erreur serveur' }, { status: 500 });
  }
}
