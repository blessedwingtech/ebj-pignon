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
  Sparkles,
  X,
  Shield,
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

  // Modal de clôture et suivi pastoral
  const [resolvingAlert, setResolvingAlert] = useState<AlertItem | null>(null);
  const [resolveNote, setResolveNote] = useState('');
  const [pauseTracking, setPauseTracking] = useState(false);
  const [pauseReason, setPauseReason] = useState('Voyage temporaire');
  const [pauseMonths, setPauseMonths] = useState('2');
  const [modalError, setModalError] = useState<string | null>(null);

  const handleUpdateStatus = async (alertId: string, newStatus: 'PENDING' | 'CONTACTED' | 'RESOLVED', customNote?: string) => {
    setUpdatingId(alertId);
    try {
      const res = await fetch('/api/alerts/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId,
          status: newStatus,
          pastorNotes: customNote,
        }),
      });

      if (res.ok) {
        setAlerts((prev) =>
          prev.map((a) => (a.id === alertId ? { ...a, status: newStatus, pastorNotes: customNote || a.pastorNotes } : a))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingAlert) return;

    if (!resolveNote.trim()) {
      setModalError('La note de suivi pastoral est requise pour clôturer l\'alerte.');
      return;
    }

    setUpdatingId(resolvingAlert.id);
    setModalError(null);

    let pauseEndDate: string | undefined;
    if (pauseTracking) {
      const d = new Date();
      d.setMonth(d.getMonth() + parseInt(pauseMonths, 10));
      pauseEndDate = d.toISOString();
    }

    try {
      const res = await fetch('/api/alerts/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId: resolvingAlert.id,
          status: 'RESOLVED',
          pastorNotes: resolveNote.trim(),
          pauseTracking,
          pauseReason: pauseTracking ? pauseReason : undefined,
          pauseEndDate,
        }),
      });

      if (res.ok) {
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === resolvingAlert.id
              ? { ...a, status: 'RESOLVED', pastorNotes: resolveNote.trim() }
              : a
          )
        );
        setResolvingAlert(null);
        setResolveNote('');
        setPauseTracking(false);
      } else {
        const d = await res.json();
        setModalError(d.error || 'Erreur lors de la résolution.');
      }
    } catch {
      setModalError('Erreur réseau.');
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
                        onClick={() => {
                          setResolvingAlert(alert);
                          setResolveNote(alert.pastorNotes || '');
                          setModalError(null);
                        }}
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

      {/* MODAL : CLÔTURE & SUIVI PASTORAL AVEC OPTION DE PAUSE */}
      {resolvingAlert && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 bg-gradient-to-r from-emerald-800 to-teal-800 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-white/10 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Clôture Pastorale de l&apos;Alerte</h3>
                  <p className="text-[11px] text-emerald-200">
                    Fidèle : {resolvingAlert.member.firstName} {resolvingAlert.member.lastName} ({resolvingAlert.member.memberNumber})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setResolvingAlert(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmResolve} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {modalError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Note d&apos;intervention pastorale (Obligatoire) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                  placeholder="ex: Visite à domicile effectuée le 22/11. Le membre était en convalescence suite à un épisode grippal. Il sera de retour ce dimanche."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Cette trace est consignée dans le dossier de suivi pastoral du fidèle.
                </p>
              </div>

              {/* Option de mise en pause du suivi */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pauseTracking}
                    onChange={(e) => setPauseTracking(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Mettre en pause le suivi d&apos;absence pour ce membre
                  </span>
                </label>

                {pauseTracking && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Motif de la pause</label>
                      <select
                        value={pauseReason}
                        onChange={(e) => setPauseReason(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600"
                      >
                        <option value="Voyage / Déplacement temporaire">Voyage / Déplacement</option>
                        <option value="Maladie / Convalescence prolongée">Maladie / Convalescence</option>
                        <option value="Études universitaires en dehors de Pignon">Études hors Pignon</option>
                        <option value="Hospitalisation">Hospitalisation</option>
                        <option value="Autre motif pastoral justifié">Autre motif justifié</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Durée de la pause</label>
                      <select
                        value={pauseMonths}
                        onChange={(e) => setPauseMonths(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600"
                      >
                        <option value="1">1 mois (4 dimanches)</option>
                        <option value="2">2 mois</option>
                        <option value="3">3 mois</option>
                        <option value="6">6 mois</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolvingAlert(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updatingId === resolvingAlert.id}
                  className="flex-1 flex items-center justify-center space-x-1.5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition-colors disabled:opacity-60"
                >
                  {updatingId === resolvingAlert.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Confirmer la Clôture</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
