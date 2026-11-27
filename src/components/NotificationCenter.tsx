'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Bell,
  Cake,
  Calendar,
  AlertTriangle,
  HeartHandshake,
  MessageCircle,
  ExternalLink,
  Sparkles,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import { formatDateFrench } from '@/lib/member-utils';

interface NotificationData {
  totalCount: number;
  anniversaries: {
    id: string;
    memberId: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    typeLabel: string;
    currentYears: number;
    daysUntil: number;
  }[];
  services: {
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    daysUntil: number;
    urgencyLabel: string;
    assignedRolesCount: number;
    preacher?: string | null;
    sermonTitle?: string | null;
    worshipLeader?: string | null;
  }[];
  pendingAlertsCount: number;
  newPrayersCount: number;
  systemNotifications?: {
    id: string;
    title: string;
    message: string;
    type: string;
    linkUrl?: string | null;
    isRead: boolean;
    createdAt: string;
  }[];
}

export default function NotificationCenter({
  userRole,
  isLogistics,
}: {
  userRole?: string;
  isLogistics?: boolean;
}) {
  const { language } = useTranslation();
  const [data, setData] = useState<NotificationData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id?: string) => {
    try {
      await fetch('/api/notifications/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(id ? { id } : { markAllAsRead: true }),
      });
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Rafraîchir toutes les 60 secondes
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fermer le dropdown en cliquant à l'extérieur
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const count = data?.totalCount || 0;
  const isCreole = language === 'ht';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton Cloche avec badge */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={isCreole ? 'Notifikasyon yo' : 'Centre de Notifications'}
        className={`relative p-2.5 rounded-xl transition-all ${
          isOpen
            ? 'bg-church-900 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white shadow-sm ring-2 ring-white animate-pulse">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {/* Panneau déroulant des notifications */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="bg-gradient-to-r from-church-950 via-church-900 to-church-800 p-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-gold-400 text-church-950 flex items-center justify-center font-bold">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs tracking-tight">
                  {isCreole ? 'Sant Notifikasyon EBJP' : 'Centre de Notifications EBJP'}
                </h4>
                <p className="text-[10px] text-church-200">
                  {count === 0
                    ? isCreole ? 'Pa gen nouvo alèt' : 'Aucune alerte urgente'
                    : isCreole ? `${count} alèt k ap tann ou` : `${count} élément(s) requérant votre attention`}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-church-300 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 text-xs">
            {/* Section 0 : Alertes & Notifications Internes Système (Point 9) */}
            {data?.systemNotifications && data.systemNotifications.length > 0 && (
              <div className="p-3 bg-purple-50/50 space-y-2 border-b border-purple-100">
                <div className="flex items-center justify-between text-purple-900 font-bold text-[11px] uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    Messages & Alertes Internes
                  </span>
                  <button
                    onClick={() => handleMarkAsRead()}
                    className="text-[10px] text-purple-700 hover:text-purple-900 font-semibold hover:underline"
                  >
                    Tout marquer lu
                  </button>
                </div>

                <div className="space-y-1.5">
                  {data.systemNotifications.map((sn) => (
                    <div
                      key={sn.id}
                      className="p-2.5 rounded-xl border border-purple-200 bg-white text-slate-800 space-y-1 hover:border-purple-300 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={sn.linkUrl || '#'}
                          onClick={() => {
                            handleMarkAsRead(sn.id);
                            setIsOpen(false);
                          }}
                          className="font-bold text-xs text-purple-950 hover:underline flex-1"
                        >
                          {sn.title}
                        </Link>
                        <button
                          onClick={() => handleMarkAsRead(sn.id)}
                          title="Marquer comme lu"
                          className="text-slate-400 hover:text-purple-700 p-0.5 rounded"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug">
                        {sn.message}
                      </p>
                      {sn.linkUrl && (
                        <Link
                          href={sn.linkUrl}
                          onClick={() => {
                            handleMarkAsRead(sn.id);
                            setIsOpen(false);
                          }}
                          className="inline-flex items-center text-[10px] font-bold text-purple-700 hover:text-purple-900 pt-0.5"
                        >
                          <span>Accéder à la page</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-1" />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 1 : Anniversaires imminents (J-7) */}
            {data?.anniversaries && data.anniversaries.length > 0 && (
              <div className="p-3 bg-amber-50/40 space-y-2">
                <div className="flex items-center justify-between text-amber-900 font-bold text-[11px] uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Cake className="w-3.5 h-3.5 text-amber-600" />
                    {isCreole ? 'Annivèsè (Jodi a & 7 jou)' : 'Anniversaires (Aujourd\'hui & J-7)'}
                  </span>
                  <span className="bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full text-[10px]">
                    {data.anniversaries.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {data.anniversaries.map((ann) => {
                    const isToday = ann.daysUntil === 0;
                    const cleanPhone = ann.phone ? ann.phone.replace(/[\s\-\+\(\)]/g, '') : null;
                    const waText = encodeURIComponent(
                      isCreole
                        ? `Tout kominote Legliz Batis Jerizalèm nan Piyon ap swete w yon trè bèl fèt ${ann.firstName} ${ann.lastName} anba benediksyon Granmèt la ! (Sòm 90:12)`
                        : `Toute la communauté de l'Église Baptiste Jérusalem de Pignon vous souhaite un très heureux anniversaire ${ann.firstName} ${ann.lastName} sous la grâce abondante du Seigneur ! (Psaume 90:12)`
                    );

                    return (
                      <div
                        key={ann.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                          isToday
                            ? 'bg-amber-100/90 border-amber-300 text-amber-950 font-bold'
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-bold">
                              {ann.firstName} {ann.lastName}
                            </span>
                            {isToday ? (
                              <span className="bg-amber-500 text-church-950 text-[9px] px-1.5 py-0.2 rounded-full font-black uppercase">
                                {isCreole ? 'Jodi a !' : 'Aujourd\'hui !'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500">
                                {isCreole ? `Nan ${ann.daysUntil}j` : `Dans ${ann.daysUntil}j`}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {ann.typeLabel} {ann.currentYears > 0 ? `(${ann.currentYears} ans)` : ''}
                          </span>
                        </div>

                        {/* Actions : WhatsApp ou lien */}
                        <div className="flex items-center space-x-1 shrink-0">
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}?text=${waText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Envoyer vœux WhatsApp"
                              className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <Link
                            href={
                              isLogistics || userRole === 'ADMIN'
                                ? '/logistique/anniversaires'
                                : '/admin/anniversaires'
                            }
                            onClick={() => setIsOpen(false)}
                            title="Voir l'affiche & la fiche"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 2 : Cultes à venir (7 prochains jours) */}
            {data?.services && data.services.length > 0 && (
              <div className="p-3 bg-blue-50/30 space-y-2">
                <div className="flex items-center justify-between text-blue-900 font-bold text-[11px] uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    {isCreole ? 'Pwochen Kilt (7 jou)' : 'Prochains Cultes & Liturgie'}
                  </span>
                  <span className="bg-blue-200 text-blue-900 px-1.5 py-0.2 rounded-full text-[10px]">
                    {data.services.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {data.services.map((srv) => {
                    const isUrgent = srv.daysUntil <= 1;
                    return (
                      <div
                        key={srv.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                          isUrgent
                            ? 'bg-blue-50/90 border-blue-300'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-900 truncate text-xs">
                              {srv.title}
                            </span>
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                                srv.daysUntil === 0
                                  ? 'bg-rose-600 text-white animate-pulse'
                                  : srv.daysUntil === 1
                                  ? 'bg-amber-500 text-slate-950 font-black'
                                  : srv.daysUntil <= 3
                                  ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                  : 'bg-blue-100 text-blue-900'
                              }`}
                            >
                              {srv.urgencyLabel}
                            </span>
                          </div>

                          <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                            {formatDateFrench(srv.date)} • {srv.startTime} - {srv.endTime}
                          </span>

                          {srv.preacher ? (
                            <span className="text-[10px] text-church-900 font-semibold block mt-0.5 truncate">
                              Prédicateur : {srv.preacher} {srv.sermonTitle ? `(« ${srv.sermonTitle} »)` : ''}
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-700 font-medium block mt-0.5">
                              ⚠️ Prédicateur / Intervenants à confirmer
                            </span>
                          )}
                        </div>

                        <Link
                          href={
                            userRole === 'PASTOR_COUNCIL'
                              ? '/pasteur/planning'
                              : isLogistics
                              ? '/logistique/planning'
                              : '/admin/planning'
                          }
                          onClick={() => setIsOpen(false)}
                          className="px-2.5 py-1.5 bg-church-900 hover:bg-church-800 text-white rounded-lg font-bold text-[10px] shrink-0"
                        >
                          {isCreole ? 'Wè Plan' : 'Planifier'}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 3 : Alertes d'absences et Prières */}
            {((data?.pendingAlertsCount || 0) > 0 || (data?.newPrayersCount || 0) > 0) && (
              <div className="p-3 bg-slate-50 space-y-1.5">
                {(data?.pendingAlertsCount || 0) > 0 && (
                  <Link
                    href={userRole === 'PASTOR_COUNCIL' ? '/pasteur/alertes' : '/admin/alertes'}
                    onClick={() => setIsOpen(false)}
                    className="p-2.5 bg-white rounded-xl border border-rose-200 hover:border-rose-400 flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-rose-100 text-rose-700 rounded-lg">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-rose-900">
                        {data?.pendingAlertsCount} {isCreole ? 'alèt absans k ap tann vizit' : 'alerte(s) d\'absence en attente'}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                )}

                {(data?.newPrayersCount || 0) > 0 && (
                  <Link
                    href={userRole === 'PASTOR_COUNCIL' ? '/pasteur/prieres' : '/admin/prieres'}
                    onClick={() => setIsOpen(false)}
                    className="p-2.5 bg-white rounded-xl border border-indigo-200 hover:border-indigo-400 flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-indigo-100 text-indigo-700 rounded-lg">
                        <HeartHandshake className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-indigo-900">
                        {data?.newPrayersCount} {isCreole ? 'nouvo rekèt lapriyè' : 'nouvelle(s) requête(s) de prière'}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                )}
              </div>
            )}

            {count === 0 && (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-80" />
                <p className="font-bold text-xs text-slate-600">
                  {isCreole ? 'Tout bagay a jou !' : 'Tout est à jour !'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isCreole
                    ? 'Pa gen okenn alèt oswa kilt ijan pou moman an.'
                    : 'Aucun anniversaire urgent ni culte non-planifié dans les 7 prochains jours.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
