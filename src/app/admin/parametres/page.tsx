import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import SettingsEditor from '@/components/SettingsEditor';

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    redirect('/connexion');
  }

  let settings: any = null;
  try {
    if ((prisma as any).churchSettings) {
      settings = await prisma.churchSettings.findUnique({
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
          },
        });
      }
    }
  } catch (e) {
    console.error('Erreur lecture churchSettings:', e);
  }

  // Valeurs par défaut si le modèle attend le rechargement du serveur
  if (!settings) {
    settings = {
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
    };
  }

  return (
    <SettingsEditor
      initialSettings={{
        id: settings.id,
        churchName: settings.churchName,
        churchShortName: settings.churchShortName,
        churchCity: settings.churchCity,
        churchAddress: settings.churchAddress,
        churchPhone: settings.churchPhone,
        churchEmail: settings.churchEmail,
        verseTheme: settings.verseTheme,
        verseRef: settings.verseRef,
        absenceAlertThreshold: settings.absenceAlertThreshold,
      }}
    />
  );
}
