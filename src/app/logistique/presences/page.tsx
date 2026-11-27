import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AttendanceRoster from '@/components/AttendanceRoster';
import { CheckCircle, Calendar, Truck } from 'lucide-react';
import Link from 'next/link';
import { formatDateFrench } from '@/lib/member-utils';

export default async function LogisticsAttendancesPage({
  searchParams,
}: {
  searchParams: { serviceId?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const user = session.user as any;
  const isAuthorized =
    user.role === 'ADMIN' ||
    user.role === 'PASTOR_COUNCIL' ||
    user.role === 'SECRETARY' ||
    !!user.isLogisticsManager;

  if (!isAuthorized) {
    redirect('/connexion');
  }

  const services = await prisma.service.findMany({
    orderBy: { date: 'desc' },
    take: 12,
  });

  const selectedServiceId = searchParams.serviceId || services[0]?.id;
  const currentService = services.find((s) => s.id === selectedServiceId) || services[0];

  const activeMembers = await prisma.member.findMany({
    where: { status: 'ACTIVE' },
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
          <div className="flex items-center space-x-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Truck className="w-3.5 h-3.5 mr-1 text-amber-800" />
              Logistique — Suivi des Cultes
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center mt-1">
            <CheckCircle className="w-6 h-6 mr-2 text-church-800" />
            Cultes & Présences des Fidèles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Effectif présent au culte pour calibrage du matériel, accueil et besoins d&apos;assistance
          </p>
        </div>
      </div>

      {/* Panneau explicatif & Sélecteur d'office */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-church-50 text-church-800 rounded-xl">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Office sélectionné :{' '}
                <span className="text-church-900 font-black">
                  {currentService?.title} ({formatDateFrench(currentService?.date)})
                </span>
              </span>
              <span className="text-[11px] text-slate-500">
                Sélectionnez ci-dessous la date du culte pour voir l&apos;affluence et les présences
              </span>
            </div>
          </div>
        </div>

        {/* Liste des cultes disponibles */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {services.map((s) => {
            const isSelected = s.id === currentService?.id;
            return (
              <Link
                key={s.id}
                href={`/logistique/presences?serviceId=${s.id}`}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-church-900 text-white border-church-900 shadow-sm ring-2 ring-church-300'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 opacity-70" />
                <span>{formatDateFrench(s.date)}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${
                    isSelected ? 'bg-church-800 text-church-100' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {s.title.split(' ')[0]}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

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
