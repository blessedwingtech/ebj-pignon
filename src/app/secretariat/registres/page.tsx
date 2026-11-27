import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ParishRegistriesManager from '@/components/ParishRegistriesManager';

export default async function ParishRegistriesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (!['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(role)) {
    redirect('/connexion');
  }

  let presentations: any[] = [];
  let marriages: any[] = [];
  let funerals: any[] = [];
  let members: any[] = [];

  const isChildrenSecretary = role === 'CHILDREN_SECRETARY';

  try {
    const promises: Promise<any>[] = [
      (prisma as any).childPresentation
        ? (prisma as any).childPresentation.findMany({ orderBy: { presentationDate: 'desc' }, take: 100 })
        : Promise.resolve([]),
      !isChildrenSecretary && (prisma as any).marriageRecord
        ? (prisma as any).marriageRecord.findMany({ orderBy: { marriageDate: 'desc' }, take: 100 })
        : Promise.resolve([]),
      !isChildrenSecretary && (prisma as any).funeralRecord
        ? (prisma as any).funeralRecord.findMany({
            include: {
              member: {
                select: {
                  id: true,
                  memberNumber: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: { dateOfDeath: 'desc' },
            take: 100,
          })
        : Promise.resolve([]),
      prisma.member.findMany({
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          memberNumber: true,
          firstName: true,
          lastName: true,
        },
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      }),
    ];

    const results = await Promise.all(promises);
    presentations = results[0] || [];
    marriages = isChildrenSecretary ? [] : (results[1] || []);
    funerals = isChildrenSecretary ? [] : (results[2] || []);
    members = results[3] || [];
  } catch (err) {
    console.error('Erreur lecture registres:', err);
  }

  const safePresentations = presentations.map((p) => ({
    id: p.id,
    childFirstName: p.childFirstName,
    childLastName: p.childLastName,
    gender: p.gender,
    birthDate: p.birthDate.toISOString(),
    birthPlace: p.birthPlace,
    fatherName: p.fatherName,
    motherName: p.motherName,
    presentationDate: p.presentationDate.toISOString(),
    officiatingPastor: p.officiatingPastor,
    certificateNumber: p.certificateNumber,
    notes: p.notes,
  }));

  const safeMarriages = marriages.map((m) => ({
    id: m.id,
    marriageDate: m.marriageDate.toISOString(),
    groomName: m.groomName,
    brideName: m.brideName,
    officiatingPastor: m.officiatingPastor,
    witnesses: m.witnesses,
    certificateNumber: m.certificateNumber,
    notes: m.notes,
  }));

  const safeFunerals = funerals.map((f) => ({
    id: f.id,
    deceasedName: f.deceasedName,
    dateOfDeath: f.dateOfDeath.toISOString(),
    dateOfFuneral: f.dateOfFuneral ? f.dateOfFuneral.toISOString() : null,
    burialPlace: f.burialPlace,
    officiatingPastor: f.officiatingPastor,
    familyContactName: f.familyContactName,
    familyContactPhone: f.familyContactPhone,
    condolenceNotes: f.condolenceNotes,
    member: f.member,
  }));

  return (
    <ParishRegistriesManager
      initialPresentations={safePresentations}
      initialMarriages={safeMarriages}
      initialFunerals={safeFunerals}
      members={members}
      currentUserRole={role}
    />
  );
}
