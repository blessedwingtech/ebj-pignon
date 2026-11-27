import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Cake, Sparkles } from 'lucide-react';
import {
  getAnniversariesForMonth,
  getAnniversariesForDate,
  getUpcomingAnniversaries7Days,
} from '@/lib/anniversaries';
import AnniversaryListWithPoster from '@/components/AnniversaryListWithPoster';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default async function LogisticsAnniversariesPage({
  searchParams,
}: {
  searchParams: { month?: string };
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

  const currentMonthIndex = new Date().getMonth() + 1;
  const selectedMonth = parseInt(searchParams.month || String(currentMonthIndex), 10);

  const todayAnniversaries = await getAnniversariesForDate(new Date());
  const upcoming7Days = await getUpcomingAnniversaries7Days();
  const monthAnniversaries = await getAnniversariesForMonth(selectedMonth);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-700" />
              Droits Exclusifs Logistique : Téléchargement Affiches HD Autorisé
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center mt-1">
            <Cake className="w-6 h-6 mr-2 text-rose-500" />
            Célébrations & Gestion des Affiches d&apos;Anniversaire
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Téléchargement des affiches commémoratives HD, notifications préventives J-7 et envoi de vœux WhatsApp
          </p>
        </div>

        {/* Sélecteur de mois */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 overflow-x-auto">
          {MONTH_NAMES.map((name, idx) => {
            const m = idx + 1;
            const isSelected = m === selectedMonth;
            return (
              <Link
                key={m}
                href={`/logistique/anniversaires?month=${m}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-church-800 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {name.slice(0, 4)}
              </Link>
            );
          })}
        </div>
      </div>

      <AnniversaryListWithPoster
        todayList={todayAnniversaries}
        upcoming7DaysList={upcoming7Days}
        monthList={monthAnniversaries}
        isLogisticsManager={true}
        selectedMonth={selectedMonth}
      />
    </div>
  );
}
