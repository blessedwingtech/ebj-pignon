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
} from 'lucide-react';

interface MemberAttendanceRow {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  neighborhood?: string | null;
  status?: string | null; // 'SELF_CHECKIN' | 'MANUAL_SECRETARY' | 'ABSENT' | null
}

interface AttendanceRosterProps {
  serviceId: string;
  serviceTitle: string;
  serviceDate: string;
  initialMembers: MemberAttendanceRow[];
}

export default function AttendanceRoster({
  serviceId,
  serviceTitle,
  serviceDate,
  initialMembers,
}: AttendanceRosterProps) {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [checkingAlerts, setCheckingAlerts] = useState(false);
  const [alertResult, setAlertResult] = useState<string | null>(null);

  const filteredMembers = members.filter(
    (m) =>
      m.firstName.toLowerCase().includes(search.toLowerCase()) ||
      m.lastName.toLowerCase().includes(search.toLowerCase()) ||
      m.memberNumber.toLowerCase().includes(search.toLowerCase())
  );

  const presentCount = members.filter(
    (m) => m.status === 'SELF_CHECKIN' || m.status === 'MANUAL_SECRETARY'
  ).length;

  const toggleAttendance = async (memberId: string, currentStatus?: string | null) => {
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

      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? { ...m, status: nextStatus } : m))
        );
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
      {/* Barre d'action supérieure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Pointage : {serviceTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {presentCount} présent(s) sur {members.length} membres actifs ({members.length > 0 ? Math.round((presentCount / members.length) * 100) : 0}%)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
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
            <span>Détecter alertes d&apos;absence (3+)</span>
          </button>
        </div>
      </div>

      {alertResult && (
        <div className="p-3.5 rounded-xl text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-900 flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>{alertResult}</span>
        </div>
      )}

      {/* Barre de recherche dans l'assemblée */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher rapidement un membre pour marquer sa présence..."
          className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-church-600"
        />
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
      </div>

      {/* Grille d'appel rapide */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider sticky top-0 z-10">
              <tr>
                <th className="py-2.5 px-4">Matricule</th>
                <th className="py-2.5 px-4">Nom & Prénom</th>
                <th className="py-2.5 px-4">Quartier</th>
                <th className="py-2.5 px-4">Mode de pointage</th>
                <th className="py-2.5 px-4 text-right">Statut / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((m) => {
                const isPresent = m.status === 'SELF_CHECKIN' || m.status === 'MANUAL_SECRETARY';
                const isUpdating = updatingId === m.id;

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
                    <td className="py-2.5 px-4 text-slate-600">
                      {m.neighborhood || '-'}
                    </td>
                    <td className="py-2.5 px-4">
                      {m.status === 'SELF_CHECKIN' && (
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Auto-pointage en ligne
                        </span>
                      )}
                      {m.status === 'MANUAL_SECRETARY' && (
                        <span className="inline-flex items-center text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full border border-blue-300">
                          Saisi au secrétariat
                        </span>
                      )}
                      {(!m.status || m.status === 'ABSENT') && (
                        <span className="text-[10px] font-medium text-slate-400 italic">
                          Non pointé
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => toggleAttendance(m.id, m.status)}
                        disabled={isUpdating}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-sm ${
                          isPresent
                            ? 'bg-emerald-600 hover:bg-rose-600 text-white hover:text-white'
                            : 'bg-slate-100 hover:bg-emerald-500 hover:text-church-950 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {isUpdating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isPresent ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Présent(e)</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-slate-400" />
                            <span>Marquer Présent</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
