import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AttendanceRoster from '@/components/AttendanceRoster';
import { Baby, Calendar, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatDateFrench } from '@/lib/member-utils';

export default async function ChildrenAttendancesPage({
  searchParams,
}: {
  searchParams: { serviceId?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && role !== 'CHILDREN_SECRETARY') {
    redirect('/connexion');
  }

  // Liste des cultes et rassemblements nécessitant un pointage
  const services = await prisma.service.findMany({
    where: {
      requiresAttendance: true,
    },
    orderBy: { date: 'desc' },
    take: 12,
  });

  const selectedServiceId = searchParams.serviceId || services[0]?.id;
  const currentService = services.find((s) => s.id === selectedServiceId) || services[0];

  // Dix-huit ans en arrière pour mineurs
  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);

  const childrenMembers = await prisma.member.findMany({
    where: {
      status: 'ACTIVE',
      OR: [
        { ageCategory: 'CHILD' },
        { birthDate: { gte: eighteenYearsAgo } },
      ],
    },
    select: {
      id: true,
      memberNumber: true,
      firstName: true,
      lastName: true,
      birthDate: true,
      ageCategory: true,
      phone: true,
      neighborhood: true,
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });

  const attendances = currentService
    ? await prisma.attendance.findMany({
        where: { serviceId: currentService.id },
        select: { memberId: true, status: true, checkinTime: true },
      })
    : [];

  const attendanceMap = new Map(attendances.map((a) => [a.memberId, a]));

  const rosterRows = childrenMembers.map((m) => {
    const att = attendanceMap.get(m.id);
    return {
      id: m.id,
      memberNumber: m.memberNumber,
      firstName: m.firstName,
      lastName: m.lastName,
      birthDate: m.birthDate.toISOString(),
      ageCategory: 'CHILD',
      isMinor: true,
      neighborhood: m.neighborhood,
      status: att?.status || 'ABSENT',
      checkinTime: att?.checkinTime ? att.checkinTime.toISOString() : null,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <Baby className="w-7 h-7 mr-2 text-purple-700" />
            Présences — Département des Enfants
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pointage nominatif et garderie des enfants lors des cultes et rassemblements de l&apos;EBJP
          </p>
        </div>

        {services.length > 0 && currentService && (
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-purple-700" />
            <span className="text-xs font-semibold text-slate-700">
              {currentService.title} — {formatDateFrench(currentService.date)}
            </span>
          </div>
        )}
      </div>

      {currentService ? (
        <AttendanceRoster
          serviceId={currentService.id}
          serviceTitle={`Enfants — ${currentService.title}`}
          serviceDate={formatDateFrench(currentService.date)}
          initialMembers={rosterRows}
          isCheckinOpenInitial={currentService.isCheckinOpen}
          currentUserRole={role}
        />
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs">
          Aucun culte enregistré pour l&apos;appel de l&apos;École du Dimanche.
        </div>
      )}
    </div>
  );
}
