'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Phone,
  CheckCircle2,
  Clock,
  ChevronRight,
  MessageSquare,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

interface AlertItem {
  id: string;
  memberId: string;
  consecutiveAbsences: number;
  threshold: number;
  lastServiceDate: string | Date | null;
  status: 'PENDING' | 'CONTACTED' | 'RESOLVED';
  pastorNotes?: string | null;
  createdAt: string | Date;
  member: {
    firstName: string;
    lastName: string;
    memberNumber: string;
    phone?: string | null;
    neighborhood?: string | null;
  };
}

export default function AlertsManager({ initialAlerts }: { initialAlerts: AlertItem[] }) {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdateStatus = async (alertId: string, newStatus: 'PENDING' | 'CONTACTED' | 'RESOLVED') => {
    setUpdatingId(alertId);
    try {
      const res = await fetch('/api/alerts/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, status: newStatus }),
      });

      if (res.ok) {
        setAlerts((prev) =>
          prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingAlerts = alerts.filter((a) => a.status === 'PENDING');
  const contactedAlerts = alerts.filter((a) => a.status === 'CONTACTED');
  const resolvedAlerts = alerts.filter((a) => a.status === 'RESOLVED');

  return (
    <div className="space-y-6">
      {/* Résumé des statuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-900">
          <span className="text-xs font-bold uppercase tracking-wider">Nouvelles Alertes</span>
          <p className="text-2xl font-black mt-1">{pendingAlerts.length}</p>
          <span className="text-[11px] text-rose-700">À contacter en priorité</span>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-900">
          <span className="text-xs font-bold uppercase tracking-wider">Membres Contactés</span>
          <p className="text-2xl font-black mt-1">{contactedAlerts.length}</p>
          <span className="text-[11px] text-amber-700">En cours de suivi / visite diaconale</span>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-900">
          <span className="text-xs font-bold uppercase tracking-wider">Alertes Résolues</span>
          <p className="text-2xl font-black mt-1">{resolvedAlerts.length}</p>
          <span className="text-[11px] text-emerald-700">Membres de retour ou pris en charge</span>
        </div>
      </div>

      {/* Liste des alertes */}
      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map((alert) => {
            const isUpdating = updatingId === alert.id;

            return (
              <div
                key={alert.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm transition-all ${
                  alert.status === 'PENDING'
                    ? 'border-rose-200 ring-1 ring-rose-300/50'
                    : alert.status === 'CONTACTED'
                    ? 'border-amber-200'
                    : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3.5">
                    <div
                      className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                        alert.status === 'PENDING'
                          ? 'bg-rose-100 text-rose-800'
                          : alert.status === 'CONTACTED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      <AlertTriangle className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/membres/${alert.memberId}`}
                          className="text-base font-bold text-slate-900 hover:text-church-900 hover:underline"
                        >
                          {alert.member.firstName} {alert.member.lastName}
                        </Link>
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          ({alert.member.memberNumber})
                        </span>
                        {alert.status === 'PENDING' && (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Nouvelle alerte
                          </span>
                        )}
                        {alert.status === 'CONTACTED' && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Contacté / Visite
                          </span>
                        )}
                        {alert.status === 'RESOLVED' && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Résolue
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 mt-1">
                        <span className="font-bold text-rose-600">
                          {alert.consecutiveAbsences} cultes consécutifs manqués
                        </span>{' '}
                        • Quartier : {alert.member.neighborhood || 'Pignon'}
                      </p>

                      {alert.pastorNotes && (
                        <p className="text-xs bg-slate-50 border border-slate-200 text-slate-700 p-2.5 rounded-xl mt-2 italic">
                          « {alert.pastorNotes} »
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions de suivi pastoral */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 sm:self-center">
                    {alert.member.phone && (
                      <a
                        href={`tel:${alert.member.phone}`}
                        className="flex items-center space-x-1 bg-church-50 hover:bg-church-100 text-church-900 border border-church-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Appeler ({alert.member.phone})</span>
                      </a>
                    )}

                    {alert.status !== 'CONTACTED' && (
                      <button
                        onClick={() => handleUpdateStatus(alert.id, 'CONTACTED')}
                        disabled={isUpdating}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                      >
                        Marquer Contacté
                      </button>
                    )}

                    {alert.status !== 'RESOLVED' && (
                      <button
                        onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                        disabled={isUpdating}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Résoudre</span>
                      </button>
                    )}

                    <Link
                      href={`/admin/membres/${alert.memberId}`}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                      title="Voir dossier complet"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
            Toutes les alertes d&apos;absence sont traitées. Gloire à Dieu !
          </div>
        )}
      </div>
    </div>
  );
}
