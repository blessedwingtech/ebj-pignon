import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { Calendar, Clock, User } from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

export default async function MinistryPlanningPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'MINISTRY_LEADER') {
    redirect('/connexion');
  }

  const services = await prisma.service.findMany({
    where: {
      date: {
        gte: new Date(new Date().setDate(new Date().getDate() - 1)),
      },
    },
    include: {
      servicePlans: {
        include: {
          member: true,
        },
      },
    },
    orderBy: { date: 'asc' },
    take: 6,
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Calendar className="w-6 h-6 mr-2 text-church-800" />
          Planning des Prochains Cultes
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Consultez le déroulement et les affectations liturgiques pour mobiliser votre groupe
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase text-gold-600">Office programmé</span>
              <h3 className="font-bold text-slate-900 text-base">{s.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatDateFrench(s.date)} • {s.startTime} - {s.endTime}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase text-[10px] block">Intervenants :</span>
              {s.servicePlans.length > 0 ? (
                s.servicePlans.map((p) => (
                  <div key={p.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-church-950 block">{p.roleName}</span>
                      <span className="text-slate-600">
                        {p.member ? `${p.member.firstName} ${p.member.lastName}` : 'Groupe / Chorale assignée'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 italic">Aucune affectation enregistrée.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
