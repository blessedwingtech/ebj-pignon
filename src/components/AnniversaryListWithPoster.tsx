'use client';

import React, { useState } from 'react';
import { Cake, Sparkles, MessageCircle, Image as ImageIcon, Calendar, Clock } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import CelebrationPosterModal from './CelebrationPosterModal';

interface AnniversaryData {
  id: string;
  memberId: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
  phone?: string | null;
  type: string;
  typeLabel: string;
  currentYears: number;
  day: number;
  month: number;
  daysUntil?: number;
}

interface AnniversaryListProps {
  todayList: AnniversaryData[];
  upcoming7DaysList: AnniversaryData[];
  monthList: AnniversaryData[];
  isLogisticsManager: boolean;
  selectedMonth: number;
}

export default function AnniversaryListWithPoster({
  todayList,
  upcoming7DaysList,
  monthList,
  isLogisticsManager,
  selectedMonth,
}: AnniversaryListProps) {
  const { language, t } = useTranslation();
  const [activeModalMember, setActiveModalMember] = useState<AnniversaryData | null>(null);

  const isCreole = language === 'ht';

  return (
    <div className="space-y-6">
      {/* 1. SECTION J-7 LOGISTIQUE (Réservée au responsable logistique / pasteur) */}
      {isLogisticsManager && upcoming7DaysList.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-amber-200/80 text-amber-900 rounded-2xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-amber-950 uppercase tracking-wider">
                  {t('upcoming7Days')}
                </h2>
                <p className="text-xs text-amber-800">
                  Préparez les affiches et messages à l&apos;avance pour les cultes et les réseaux
                </p>
              </div>
            </div>
            <span className="text-xs font-bold bg-amber-200 text-amber-900 px-3 py-1 rounded-full">
              {upcoming7DaysList.length} rappel(s)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcoming7DaysList.map((item) => {
              const whatsappMessage = encodeURIComponent(
                isCreole
                  ? `Bonjou ${item.firstName}, Legliz Batis Jerizalèm ap prepare pou fete anivèsè w nan ${item.daysUntil} jou ! Se pou Bondye beni w an abondans.`
                  : `Bonjour ${item.firstName}, l'Église Baptiste Jérusalem de Pignon pense déjà à votre anniversaire dans ${item.daysUntil} jour(s) ! Que Dieu vous comble de Ses grâces.`
              );

              return (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-2xl border border-amber-200/60 shadow-sm flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono text-slate-400 font-bold">{item.memberNumber}</span>
                      <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full text-[10px]">
                        Dans {item.daysUntil} jour(s) • {item.day}/{item.month}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      {item.firstName} {item.lastName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {item.currentYears > 0 ? `${item.currentYears} ans • ` : ''}
                      {item.typeLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    {/* Seul le responsable logistique (ou administrateur) peut générer et télécharger l'affiche HD */}
                    {isLogisticsManager && (
                      <button
                        onClick={() => setActiveModalMember(item)}
                        className="flex-1 py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-church-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                        title="Télécharger l'affiche commémorative officielle (Réservé Logistique)"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Affiche HD</span>
                      </button>
                    )}

                    {item.phone && (
                      <a
                        href={`https://wa.me/${item.phone.replace(/[\s\-\+\(\)]/g, '')}?text=${whatsappMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm flex-1"
                        title="Pré-alerte WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. CÉLÉBRATIONS D'AUJOURD'HUI */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-2xl">
            <Cake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {t('todayCelebrations')}
            </h2>
            <p className="text-xs text-slate-500">
              Membres à l&apos;honneur aujourd&apos;hui
            </p>
          </div>
        </div>

        {todayList.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Aucun anniversaire enregistré pour la date d&apos;aujourd&apos;hui.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayList.map((item) => {
              const whatsappMessage = encodeURIComponent(
                isCreole
                  ? `Tout kominote Legliz Batis Jerizalèm nan Piyon ap swete w yon bèl fèt ${item.firstName} anba favè ak gras Bondye ! (Sòm 90:12)`
                  : `Toute la communauté de l'Église Baptiste Jérusalem de Pignon vous souhaite un très heureux anniversaire ${item.firstName} sous la grâce abondante du Seigneur ! (Psaume 90:12)`
              );

              return (
                <div
                  key={item.id}
                  className="bg-gradient-to-br from-rose-50/40 to-amber-50/40 p-4 rounded-2xl border border-rose-200 shadow-sm flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono text-slate-400 font-bold">{item.memberNumber}</span>
                      <span className="font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-rose-600" />
                        Aujourd&apos;hui
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      {item.firstName} {item.lastName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {item.currentYears > 0 ? `${item.currentYears} ans • ` : ''}
                      {item.typeLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-rose-100">
                    {isLogisticsManager && (
                      <button
                        onClick={() => setActiveModalMember(item)}
                        className="flex-1 py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-church-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                        title="Télécharger l'affiche commémorative (Logistique)"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Affiche HD</span>
                      </button>
                    )}

                    {item.phone && (
                      <a
                        href={`https://wa.me/${item.phone.replace(/[\s\-\+\(\)]/g, '')}?text=${whatsappMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm flex-1"
                        title="Envoyer vœux sur WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. TOUS LES ANNIVERSAIRES DU MOIS */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Calendar className="w-4 h-4 text-church-800" />
          Calendrier complet du mois ({monthList.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Membre</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {monthList.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-bold text-church-900 font-mono">
                    {String(m.day).padStart(2, '0')}/{String(m.month).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{m.firstName} {m.lastName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{m.memberNumber}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {m.typeLabel} {m.currentYears > 0 ? `(${m.currentYears} ans)` : ''}
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <button
                      onClick={() => setActiveModalMember(m)}
                      className="px-2.5 py-1 bg-church-50 hover:bg-church-100 text-church-800 font-bold rounded-lg text-[11px] transition-colors"
                    >
                      Affiche
                    </button>
                    {m.phone && (
                      <a
                        href={`https://wa.me/${m.phone.replace(/[\s\-\+\(\)]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg text-[11px] transition-colors"
                      >
                        WhatsApp
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Affiche HD */}
      {activeModalMember && (
        <CelebrationPosterModal
          isOpen={!!activeModalMember}
          onClose={() => setActiveModalMember(null)}
          memberName={`${activeModalMember.firstName} ${activeModalMember.lastName}`}
          anniversaryType={activeModalMember.typeLabel}
          years={activeModalMember.currentYears}
          phone={activeModalMember.phone}
          canDownload={isLogisticsManager}
        />
      )}
    </div>
  );
}
