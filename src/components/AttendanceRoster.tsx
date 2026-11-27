'use client';

import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Search,
  Sparkles,
  AlertTriangle,
  Loader2,
  Users,
  Lock,
  Unlock,
  Power,
  Baby,
  UserPlus,
  X,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

export interface MemberAttendanceRow {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
  birthDate?: string | Date;
  ageCategory?: string; // 'ADULT' | 'YOUTH' | 'CHILD'
  isMinor?: boolean;
  phone?: string | null;
  neighborhood?: string | null;
  status?: string | null; // 'SELF_CHECKIN' | 'MANUAL_SECRETARY' | 'ABSENT' | null
  checkinTime?: string | Date | null;
}

interface AttendanceRosterProps {
  serviceId: string;
  serviceTitle: string;
  serviceDate: string;
  isCheckinOpenInitial?: boolean;
  currentUserRole?: string;
  initialMembers: MemberAttendanceRow[];
}

export default function AttendanceRoster({
  serviceId,
  serviceTitle,
  serviceDate,
  isCheckinOpenInitial = true,
  currentUserRole = 'SECRETARY',
  initialMembers,
}: AttendanceRosterProps) {
  const { t } = useTranslation();
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'CHILD' | 'ADULT_YOUTH'>('ALL');
  const [isCheckinOpen, setIsCheckinOpen] = useState(isCheckinOpenInitial);
  const [togglingCheckin, setTogglingCheckin] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [checkingAlerts, setCheckingAlerts] = useState(false);
  const [alertResult, setAlertResult] = useState<string | null>(null);

  // Formulaire Pointage Rapide Enfant Visiteur (Non encore inscrit)
  const [showQuickChildModal, setShowQuickChildModal] = useState(false);
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickForm, setQuickForm] = useState({
    firstName: '',
    lastName: '',
    gender: 'MALE',
    approxAge: '6',
    parentName: '',
    parentPhone: '',
    newFamilyName: '',
  });

  const handleQuickChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickForm.firstName.trim() || !quickForm.lastName.trim()) {
      setQuickError('Le prénom et le nom de famille de l\'enfant sont obligatoires.');
      return;
    }

    setQuickSubmitting(true);
    setQuickError(null);

    try {
      const res = await fetch('/api/children/quick-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...quickForm,
          serviceId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.child) {
        // Ajouter directement le nouvel enfant en tête de liste et déjà pointé
        setMembers((prev) => [data.child, ...prev]);
        setShowQuickChildModal(false);
        setQuickForm({
          firstName: '',
          lastName: '',
          gender: 'MALE',
          approxAge: '6',
          parentName: '',
          parentPhone: '',
          newFamilyName: '',
        });
        setAlertResult(`Enfant « ${data.child.firstName} ${data.child.lastName} » enregistré et pointé avec succès (Matricule: ${data.child.memberNumber}).`);
      } else {
        setQuickError(data.error || 'Erreur lors de l\'enregistrement express.');
      }
    } catch {
      setQuickError('Erreur de connexion au serveur.');
    } finally {
      setQuickSubmitting(false);
    }
  };

  // Vérifier la règle des 6 heures
  const isLocked = (checkinTime?: string | Date | null) => {
    if (currentUserRole === 'PASTOR_COUNCIL') return false; // Pasteur déverrouillé
    if (!checkinTime) return false;
    const date = new Date(checkinTime);
    const sixHoursMs = 6 * 60 * 60 * 1000;
    return Date.now() - date.getTime() > sixHoursMs;
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.firstName.toLowerCase().includes(search.toLowerCase()) ||
      m.lastName.toLowerCase().includes(search.toLowerCase()) ||
      m.memberNumber.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (categoryFilter === 'CHILD') {
      return m.ageCategory === 'CHILD' || m.isMinor;
    }
    if (categoryFilter === 'ADULT_YOUTH') {
      return m.ageCategory !== 'CHILD' && !m.isMinor;
    }
    return true;
  });

  const presentCount = members.filter(
    (m) => m.status === 'SELF_CHECKIN' || m.status === 'MANUAL_SECRETARY'
  ).length;

  const childrenCount = members.filter((m) => m.ageCategory === 'CHILD' || m.isMinor).length;
  const childrenPresentCount = members.filter(
    (m) => (m.ageCategory === 'CHILD' || m.isMinor) && (m.status === 'SELF_CHECKIN' || m.status === 'MANUAL_SECRETARY')
  ).length;

  // Interrupteur On/Off pour fermer/ouvrir le pointage
  const handleToggleCheckinState = async () => {
    const action = isCheckinOpen ? 'fermer' : 'ouvrir';
    const confirmToggle = confirm(
      `Confirmez-vous vouloir ${action} le pointage des présences pour cet office (« ${serviceTitle} ») ?`
    );
    if (!confirmToggle) return;

    setTogglingCheckin(true);
    try {
      const res = await fetch(`/api/services/${serviceId}/toggle-checkin`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setIsCheckinOpen(data.isCheckinOpen);
      } else {
        alert(data.error || 'Erreur lors du changement de statut de pointage.');
      }
    } catch (e) {
      alert('Erreur réseau.');
    } finally {
      setTogglingCheckin(false);
    }
  };

  const toggleAttendance = async (memberId: string, currentStatus?: string | null, checkinTime?: string | Date | null) => {
    if (isLocked(checkinTime)) {
      alert(t('lockAfter6Hours'));
      return;
    }

    if (!isCheckinOpen) {
      const confirmForce = confirm(
        "Le pointage est actuellement FERMÉ pour cet office.\n\nVoulez-vous tout de même forcer l'enregistrement ou la modification de cette présence ?"
      );
      if (!confirmForce) return;
    }

    const isCurrentlyPresent = currentStatus === 'SELF_CHECKIN' || currentStatus === 'MANUAL_SECRETARY';
    const nextStatus = isCurrentlyPresent ? 'ABSENT' : 'MANUAL_SECRETARY';

    setUpdatingId(memberId);

    try {
      const res = await fetch('/api/attendance/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          serviceId,
          status: nextStatus,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  status: nextStatus,
                  checkinTime: nextStatus === 'ABSENT' ? null : new Date().toISOString(),
                }
              : m
          )
        );
      } else {
        alert(data.error || 'Erreur');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRunAbsenceCheck = async () => {
    setCheckingAlerts(true);
    setAlertResult(null);

    try {
      const res = await fetch('/api/attendance/check-absences', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setAlertResult(data.message || 'Vérification des absences effectuée avec succès.');
      } else {
        setAlertResult(data.error || 'Erreur lors de la vérification.');
      }
    } catch (e) {
      setAlertResult('Erreur réseau.');
    } finally {
      setCheckingAlerts(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Bandeau de contrôle du culte et statut du pointage */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-church-50 text-church-800 rounded-xl border border-church-200">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm">
                {serviceTitle}
              </h3>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                  isCheckinOpen
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}
              >
                {isCheckinOpen ? (
                  <>
                    <Unlock className="w-3 h-3 text-emerald-600" />
                    {t('checkinOpen')}
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-rose-600" />
                    {t('checkinClosed')}
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {presentCount} / {members.length} présents ({members.length > 0 ? Math.round((presentCount / members.length) * 100) : 0}%) • Enfants EDD : {childrenPresentCount} / {childrenCount}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Interrupteur On/Off pour fermer/ouvrir le pointage */}
          {(currentUserRole === 'PASTOR_COUNCIL' ||
            currentUserRole === 'SECRETARY' ||
            currentUserRole === 'CHILDREN_SECRETARY' ||
            currentUserRole === 'ADMIN') && (
            <button
              onClick={handleToggleCheckinState}
              disabled={togglingCheckin}
              className={`flex items-center space-x-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border transition-all ${
                isCheckinOpen
                  ? 'bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-900'
                  : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
              }`}
            >
              {togglingCheckin ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Power className="w-3.5 h-3.5" />
              )}
              <span>{isCheckinOpen ? t('closeCheckin') : t('reopenCheckin')}</span>
            </button>
          )}

          <button
            onClick={handleRunAbsenceCheck}
            disabled={checkingAlerts}
            className="flex items-center space-x-1.5 text-xs font-bold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-3.5 py-2 rounded-xl transition-colors disabled:opacity-50"
          >
            {checkingAlerts ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            )}
            <span>Détecter alertes (3+)</span>
          </button>

          <button
            onClick={() => setShowQuickChildModal(true)}
            className="flex items-center space-x-1.5 text-xs font-bold bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-900 px-3.5 py-2 rounded-xl transition-colors shrink-0 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5 text-purple-700" />
            <span>+ Enfant Visiteur</span>
          </button>
        </div>
      </div>

      {alertResult && (
        <div className="p-3.5 rounded-xl text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-900 flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>{alertResult}</span>
        </div>
      )}

      {/* 2. Filtres par catégorie d'âge & barre de recherche */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              categoryFilter === 'ALL'
                ? 'bg-church-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t('generalRoster')} ({members.length})
          </button>
          <button
            onClick={() => setCategoryFilter('CHILD')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              categoryFilter === 'CHILD'
                ? 'bg-church-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Baby className="w-3.5 h-3.5" />
            {t('childrenRoster')} ({childrenCount})
          </button>
          <button
            onClick={() => setCategoryFilter('ADULT_YOUTH')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              categoryFilter === 'ADULT_YOUTH'
                ? 'bg-church-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Adultes & Jeunes ({members.length - childrenCount})
          </button>
        </div>

        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, prénom ou matricule..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-church-600"
          />
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
        </div>
      </div>

      {/* 3. Grille de pointage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider sticky top-0 z-10">
              <tr>
                <th className="py-2.5 px-4">Matricule</th>
                <th className="py-2.5 px-4">Nom & Prénom</th>
                <th className="py-2.5 px-4">Catégorie</th>
                <th className="py-2.5 px-4">Quartier</th>
                <th className="py-2.5 px-4">Pointage</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((m) => {
                const isPresent = m.status === 'SELF_CHECKIN' || m.status === 'MANUAL_SECRETARY';
                const isUpdating = updatingId === m.id;
                const locked = isLocked(m.checkinTime);

                return (
                  <tr
                    key={m.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isPresent ? 'bg-emerald-50/20' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-700">
                      {m.memberNumber}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="font-bold text-slate-900 text-sm block">
                        {m.firstName} {m.lastName}
                      </span>
                      {m.phone && <span className="text-[10px] text-slate-400">{m.phone}</span>}
                    </td>
                    <td className="py-2.5 px-4">
                      {m.ageCategory === 'CHILD' || m.isMinor ? (
                        <span className="inline-flex items-center text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <Baby className="w-3 h-3 mr-1" />
                          Enfant (EDD)
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          {m.ageCategory === 'YOUTH' ? 'Jeune' : 'Adulte'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {m.neighborhood || '-'}
                    </td>
                    <td className="py-2.5 px-4">
                      {m.status === 'SELF_CHECKIN' && (
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Auto-pointage
                        </span>
                      )}
                      {m.status === 'MANUAL_SECRETARY' && (
                        <span className="inline-flex items-center text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full border border-blue-300">
                          Secrétariat
                        </span>
                      )}
                      {(!m.status || m.status === 'ABSENT') && (
                        <span className="text-[10px] font-medium text-slate-400 italic">
                          Non pointé
                        </span>
                      )}
                      {locked && (
                        <span className="ml-1.5 inline-flex items-center text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" title="Verrouillé après 6 heures">
                          <Lock className="w-2.5 h-2.5 mr-0.5" /> 6h
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {locked ? (
                        <span className="inline-flex items-center text-[11px] font-semibold text-slate-400 px-2 py-1 bg-slate-100 rounded-lg">
                          <Lock className="w-3 h-3 mr-1" /> Verrouillé
                        </span>
                      ) : (
                        <button
                          onClick={() => toggleAttendance(m.id, m.status, m.checkinTime)}
                          disabled={isUpdating}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-sm ${
                            isPresent
                              ? 'bg-emerald-600 hover:bg-rose-600 text-white hover:text-white'
                              : 'bg-slate-100 hover:bg-emerald-500 hover:text-white text-slate-700 border border-slate-300'
                          }`}
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : isPresent ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>{t('present')}</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-slate-400" />
                              <span>{t('markPresent')}</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL : POINTAGE RAPIDE ENFANT VISITEUR */}
      {showQuickChildModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 bg-gradient-to-r from-purple-800 to-indigo-800 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Baby className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Pointage Express Enfant Visiteur</h3>
                  <p className="text-[11px] text-purple-200">
                    Ajout immédiat au registre et pointage au culte de ce jour
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowQuickChildModal(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickChildSubmit} className="p-6 space-y-4">
              {quickError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {quickError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prénom de l&apos;enfant *</label>
                  <input
                    type="text"
                    required
                    value={quickForm.firstName}
                    onChange={(e) => setQuickForm({ ...quickForm, firstName: e.target.value })}
                    placeholder="ex: Samuel"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nom de famille *</label>
                  <input
                    type="text"
                    required
                    value={quickForm.lastName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickForm((prev) => ({
                        ...prev,
                        lastName: val,
                        newFamilyName: prev.newFamilyName ? prev.newFamilyName : `Famille ${val.toUpperCase()}`,
                      }));
                    }}
                    placeholder="ex: Pierre"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Genre</label>
                  <select
                    value={quickForm.gender}
                    onChange={(e) => setQuickForm({ ...quickForm, gender: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                  >
                    <option value="MALE">Garçon</option>
                    <option value="FEMALE">Fille</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tranche d&apos;âge estimée</label>
                  <select
                    value={quickForm.approxAge}
                    onChange={(e) => setQuickForm({ ...quickForm, approxAge: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                  >
                    <option value="1">Pouponnière (0 - 2 ans)</option>
                    <option value="4">Petite Enfance (3 - 5 ans)</option>
                    <option value="7">Primaires (6 - 8 ans)</option>
                    <option value="10">Cadets / Juniors (9 - 12 ans)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Parent accompagnateur ou tuteur</label>
                <input
                  type="text"
                  value={quickForm.parentName}
                  onChange={(e) => setQuickForm({ ...quickForm, parentName: e.target.value })}
                  placeholder="ex: Jean-Claude Pierre"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone d&apos;urgence parent</label>
                <input
                  type="tel"
                  value={quickForm.parentPhone}
                  onChange={(e) => setQuickForm({ ...quickForm, parentPhone: e.target.value })}
                  placeholder="ex: +509 3700-0000"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-purple-50/70 border border-purple-200/70 rounded-xl text-[11px] text-purple-900 leading-relaxed">
                ℹ️ <strong>Fiche rapide :</strong> Cette saisie pointera immédiatement l&apos;enfant comme présent au culte d&apos;aujourd&apos;hui. Un profil marqué <em>« À compléter »</em> sera créé dans le Département des Enfants pour saisie complète ultérieure.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickChildModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={quickSubmitting}
                  className="flex-1 flex items-center justify-center space-x-1.5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-xl shadow-md transition-colors disabled:opacity-60"
                >
                  {quickSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  <span>Pointer l&apos;Enfant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
