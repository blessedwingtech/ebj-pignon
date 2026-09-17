import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Heart, Cake, ChevronRight } from 'lucide-react';
import { getAnniversariesForMonth, getAnniversariesForDate } from '@/lib/anniversaries';
import { formatDateFrench } from '@/lib/member-utils';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default async function SecretaryAnniversariesPage({
  searchParams,
}: {
  searchParams: { month?: string; filter?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  const currentMonthIndex = new Date().getMonth() + 1;
  const selectedMonth = parseInt(searchParams.month || String(currentMonthIndex), 10);
  const typeFilter = searchParams.filter || 'ALL';

  const todayAnniversaries = await getAnniversariesForDate(new Date());
  let monthAnniversaries = await getAnniversariesForMonth(selectedMonth);

  if (typeFilter !== 'ALL') {
    monthAnniversaries = monthAnniversaries.filter((a) => a.type === typeFilter);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Heart className="w-6 h-6 mr-2 text-rose-500" />
          Secrétariat — Anniversaires
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Suivi des célébrations pour les annonces du dimanche et encouragements fraternels
        </p>
      </div>

      {todayAnniversaries.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/20 to-gold-500/10 border-2 border-gold-300 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-bold text-amber-950 uppercase tracking-wider flex items-center mb-3">
            <Cake className="w-4 h-4 mr-1.5 text-gold-600" />
            Célébrations du jour ({formatDateFrench(new Date())})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todayAnniversaries.map((ann) => (
              <div
                key={ann.id}
                className="bg-white p-3.5 rounded-xl border border-gold-200 shadow-sm flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    {ann.typeLabel}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">
                    {ann.firstName} {ann.lastName}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {ann.memberNumber} • {ann.currentYears} ans
                  </p>
                  {ann.phone && (
                    <a href={`tel:${ann.phone}`} className="text-[11px] font-semibold text-church-700 hover:underline">
                      📞 {ann.phone}
                    </a>
                  )}
                </div>
                <Link
                  href={`/secretariat/membres/${ann.memberId}`}
                  className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sélecteur de mois */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin">
        {MONTH_NAMES.map((name, idx) => {
          const mNum = idx + 1;
          const isSelected = mNum === selectedMonth;
          return (
            <Link
              key={name}
              href={`/secretariat/anniversaires?month=${mNum}&filter=${typeFilter}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                isSelected
                  ? 'bg-church-900 text-white border-church-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {name}
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-bold text-slate-900 text-sm mb-4">
          Mois de {MONTH_NAMES[selectedMonth - 1]}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {monthAnniversaries.map((ann) => (
            <div
              key={ann.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start justify-between"
            >
              <div>
                <span className="font-black text-xs text-church-900 bg-church-100 px-2 py-0.5 rounded-md">
                  {ann.day} {MONTH_NAMES[selectedMonth - 1]}
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-1">
                  {ann.firstName} {ann.lastName}
                </h4>
                <p className="text-xs text-slate-500">{ann.typeLabel} • {ann.currentYears} ans</p>
              </div>
              <Link
                href={`/secretariat/membres/${ann.memberId}`}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
