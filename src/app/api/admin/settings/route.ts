import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    let settings = await prisma.churchSettings.findUnique({
      where: { id: 'default' },
    });

    if (!settings) {
      settings = await prisma.churchSettings.create({
        data: {
          id: 'default',
          churchName: process.env.CHURCH_NAME || 'Église Baptiste Jérusalem de Pignon',
          churchShortName: process.env.CHURCH_SHORT_NAME || 'EBJP',
          churchCity: process.env.CHURCH_CITY || 'Pignon, Haïti',
          churchAddress: 'Rue Principale, Pignon, Dép. du Nord, Haïti',
          churchPhone: process.env.CHURCH_PHONE || '+509 3700-0000',
          churchEmail: process.env.CHURCH_EMAIL || 'contact@ebjpignon.org',
          verseTheme: "« C'est Dieu qui change les temps et les circonstances... »",
          verseRef: 'Daniel 2:21',
          absenceAlertThreshold: parseInt(process.env.ABSENCE_ALERT_THRESHOLD || '3', 10),
          childExitAge: 12,
          childTransitionMode: 'ON_BIRTHDAY',
          childTransitionMonth: 6,
          nurseryMaxAge: 2,
          earlyChildhoodMaxAge: 5,
          primaryMaxAge: 8,
          juniorMaxAge: 12,
          regularMemberMinMonths: 1,
          regularMemberMinAttendances: 1,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error: any) {
    console.error('Erreur lecture paramètres:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: 'Seul l\'administrateur global peut modifier les paramètres.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      churchName,
      churchShortName,
      churchCity,
      churchAddress,
      churchPhone,
      churchEmail,
      verseTheme,
      verseRef,
      absenceAlertThreshold,
      childExitAge,
      childTransitionMode,
      childTransitionMonth,
      nurseryMaxAge,
      earlyChildhoodMaxAge,
      primaryMaxAge,
      juniorMaxAge,
      regularMemberMinMonths,
      regularMemberMinAttendances,
    } = body;

    const dataToSave = {
      churchName: churchName?.trim() || 'Église Baptiste Jérusalem de Pignon',
      churchShortName: churchShortName?.trim() || 'EBJP',
      churchCity: churchCity?.trim() || 'Pignon, Haïti',
      churchAddress: churchAddress?.trim() || null,
      churchPhone: churchPhone?.trim() || '+509 3700-0000',
      churchEmail: churchEmail?.trim() || 'contact@ebjpignon.org',
      verseTheme: verseTheme?.trim() || "« C'est Dieu qui change les temps et les circonstances... »",
      verseRef: verseRef?.trim() || 'Daniel 2:21',
      absenceAlertThreshold: parseInt(String(absenceAlertThreshold || '3'), 10),
      childExitAge: parseInt(String(childExitAge || '12'), 10),
      childTransitionMode: childTransitionMode === 'ANNUAL_DATE' ? 'ANNUAL_DATE' : 'ON_BIRTHDAY',
      childTransitionMonth: parseInt(String(childTransitionMonth || '6'), 10),
      nurseryMaxAge: parseInt(String(nurseryMaxAge || '2'), 10),
      earlyChildhoodMaxAge: parseInt(String(earlyChildhoodMaxAge || '5'), 10),
      primaryMaxAge: parseInt(String(primaryMaxAge || '8'), 10),
      juniorMaxAge: parseInt(String(juniorMaxAge || '12'), 10),
      regularMemberMinMonths: parseInt(String(regularMemberMinMonths || '1'), 10),
      regularMemberMinAttendances: parseInt(String(regularMemberMinAttendances || '1'), 10),
    };

    const updated = await prisma.churchSettings.upsert({
      where: { id: 'default' },
      update: dataToSave,
      create: {
        id: 'default',
        ...dataToSave,
      },
    });

    await logAudit({
      userId: (session.user as any).id,
      userEmail: session.user.email,
      userName: session.user.name,
      userRole: role,
      action: 'SETTINGS_UPDATED',
      targetType: 'ChurchSettings',
      targetId: 'default',
      details: `Paramètres mis à jour : Âge sortie enfants = ${updated.childExitAge} ans, Seuil alertes = ${updated.absenceAlertThreshold}`,
    });

    return NextResponse.json({ success: true, settings: updated });
  } catch (error: any) {
    console.error('Erreur mise à jour paramètres:', error);
    return NextResponse.json({ error: error.message || 'Erreur lors de la sauvegarde.' }, { status: 500 });
  }
}
