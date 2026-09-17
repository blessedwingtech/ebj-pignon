import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Heart,
  Cake,
  Gift,
  Award,
  Calendar,
  Phone,
  ChevronRight,
} from 'lucide-react';
import { getAnniversariesForMonth, getAnniversariesForDate } from '@/lib/anniversaries';
import { formatDateFrench } from '@/lib/member-utils';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default async function AdminAnniversariesPage({
  searchParams,
}: {
  searchParams: { month?: string; filter?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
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
          Calendrier des Anniversaires
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Naissances, mariages et baptêmes célébrés au sein de la communauté de l&apos;EBJP
        </p>
      </div>

      {/* Anniversaires d'aujourd'hui */}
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
                    Matricule: {ann.memberNumber} • {ann.currentYears} ans
                  </p>
                  {ann.phone && (
                    <a
                      href={`tel:${ann.phone}`}
                      className="text-[11px] font-semibold text-church-700 hover:underline mt-0.5 inline-block"
                    >
                      📞 {ann.phone}
                    </a>
                  )}
                </div>
                <Link
                  href={`/admin/membres/${ann.memberId}`}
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
              href={`/admin/anniversaires?month=${mNum}&filter=${typeFilter}`}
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

      {/* Filtres par type d'anniversaire */}
      <div className="flex items-center space-x-2 text-xs">
        <Link
          href={`/admin/anniversaires?month=${selectedMonth}&filter=ALL`}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            typeFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tous ({monthAnniversaries.length})
        </Link>
        <Link
          href={`/admin/anniversaires?month=${selectedMonth}&filter=BIRTHDAY`}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            typeFilter === 'BIRTHDAY'
              ? 'bg-amber-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          🎂 Naissances
        </Link>
        <Link
          href={`/admin/anniversaires?month=${selectedMonth}&filter=WEDDING`}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            typeFilter === 'WEDDING'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          💍 Mariages
        </Link>
        <Link
          href={`/admin/anniversaires?month=${selectedMonth}&filter=BAPTISM`}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            typeFilter === 'BAPTISM'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          🕊️ Baptêmes
        </Link>
      </div>

      {/* Grille des célébrations du mois */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-bold text-slate-900 text-sm mb-4">
          Célébrations pour le mois de {MONTH_NAMES[selectedMonth - 1]}
        </h3>

        {monthAnniversaries.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {monthAnniversaries.map((ann) => (
              <div
                key={ann.id}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex items-start justify-between bg-slate-50/50"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-black text-xs text-church-900 bg-church-100 px-2 py-0.5 rounded-md">
                      {ann.day} {MONTH_NAMES[selectedMonth - 1]}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {ann.typeLabel}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm">
                    {ann.firstName} {ann.lastName}
                  </h4>

                  <p className="text-xs text-slate-500">
                    {ann.currentYears} ans • {formatDateFrench(ann.originalDate)}
                  </p>

                  {ann.phone && (
                    <a
                      href={`tel:${ann.phone}`}
                      className="text-[11px] font-semibold text-church-700 hover:underline block pt-0.5"
                    >
                      📞 {ann.phone}
                    </a>
                  )}
                </div>

                <Link
                  href={`/admin/membres/${ann.memberId}`}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg"
                  title="Voir dossier"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic py-6 text-center">
            Aucun anniversaire enregistré pour le mois de {MONTH_NAMES[selectedMonth - 1]}.
          </p>
        )}
      </div>
    </div>
  );
}
