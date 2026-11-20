import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AttendanceRoster from '@/components/AttendanceRoster';
import { CheckCircle, Calendar, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatDateFrench } from '@/lib/member-utils';

export default async function AdminAttendancesPage({
  searchParams,
}: {
  searchParams: { serviceId?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'PASTOR_COUNCIL') {
    redirect('/connexion');
  }

  // Liste des cultes récents et à venir
  const services = await prisma.service.findMany({
    orderBy: { date: 'desc' },
    take: 12,
  });

  // Culte sélectionné (par défaut le plus récent ou celui en paramètre)
  const selectedServiceId = searchParams.serviceId || services[0]?.id;
  const currentService = services.find((s) => s.id === selectedServiceId) || services[0];

  // Tous les membres actifs
  const activeMembers = await prisma.member.findMany({
    where: {
      status: 'ACTIVE',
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
    orderBy: [
      { lastName: 'asc' },
      { firstName: 'asc' },
    ],
  });

  // Présences existantes pour ce culte
  const attendances = currentService
    ? await prisma.attendance.findMany({
        where: { serviceId: currentService.id },
        select: { memberId: true, status: true, checkinTime: true },
      })
    : [];

  const attendanceMap = new Map(attendances.map((a) => [a.memberId, a]));

  const rosterRows = activeMembers.map((m) => {
    const att = attendanceMap.get(m.id);
    return {
      id: m.id,
      memberNumber: m.memberNumber,
      firstName: m.firstName,
      lastName: m.lastName,
      birthDate: m.birthDate,
      ageCategory: m.ageCategory,
      phone: m.phone,
      neighborhood: m.neighborhood,
      status: att?.status || null,
      checkinTime: att?.checkinTime || null,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
            <CheckCircle className="w-6 h-6 mr-2 text-church-800" />
            Cultes & Suivi des Présences
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Auto-pointage en direct des fidèles et appel rapide du secrétariat sans carte ni scanner
          </p>
        </div>
      </div>

      {/* Sélecteur de culte (onglets défilants) */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin">
        {services.map((s) => {
          const isSelected = s.id === currentService?.id;
          return (
            <Link
              key={s.id}
              href={`/admin/presences?serviceId=${s.id}`}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-church-900 text-white border-church-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{s.title}</span>
                <span className="text-[10px] opacity-75 font-normal">({formatDateFrench(s.date)})</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Roster de présence */}
      {currentService ? (
        <AttendanceRoster
          serviceId={currentService.id}
          serviceTitle={currentService.title}
          serviceDate={formatDateFrench(currentService.date)}
          isCheckinOpenInitial={currentService.isCheckinOpen}
          currentUserRole={(session.user as any).role}
          initialMembers={rosterRows}
        />
      ) : (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
          Aucun culte programmé.
        </div>
      )}
    </div>
  );
}
