'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Plus,
  Calendar,
  ShieldAlert,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
} from 'lucide-react';

interface UserOption {
  id: string;
  email: string | null;
  phone: string | null;
  role: string;
  member?: {
    firstName: string;
    lastName: string;
    memberNumber: string;
  } | null;
}

interface DelegationItem {
  id: string;
  userId: string;
  delegatedRole: string;
  startDate: string;
  endDate: string;
  reason: string;
  isActive: boolean;
  createdAt: string;
  user: UserOption;
}

const ROLE_LABELS: Record<string, string> = {
  SECRETARY: 'Secrétaire Général(e)',
  CHILDREN_SECRETARY: 'Secrétaire Dépt. Enfants',
  MINISTRY_LEADER: 'Responsable de Ministère',
  PASTOR_COUNCIL: 'Conseil Pastoral',
  ADMIN: 'Administrateur Système',
};

export default function DelegationsManager({
  initialDelegations,
  users,
}: {
  initialDelegations: DelegationItem[];
  users: UserOption[];
}) {
  const router = useRouter();
  const [delegations, setDelegations] = useState<DelegationItem[]>(initialDelegations);
  const [userId, setUserId] = useState('');
  const [delegatedRole, setDelegatedRole] = useState('SECRETARY');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!userId || !delegatedRole || !startDate || !endDate || !reason.trim()) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/delegations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          delegatedRole,
          startDate: new Date(`${startDate}T00:00:00`).toISOString(),
          endDate: new Date(`${endDate}T23:59:59`).toISOString(),
          reason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la création.');
      } else {
        setSuccess('Délégation temporaire créée et enregistrée dans le journal d\'audit.');
        setReason('');
        setUserId('');
        const listRes = await fetch('/api/admin/delegations');
        const listData = await listRes.json();
        if (listRes.ok && listData.delegations) {
          setDelegations(listData.delegations);
        }
        router.refresh();
      }
    } catch {
      setError('Erreur réseau.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setError(null);
    setSuccess(null);
    setRevokingId(id);
    try {
      const res = await fetch(`/api/admin/delegations?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la révocation.');
      } else {
        setDelegations((prev) =>
          prev.map((d) => (d.id === id ? { ...d, isActive: false } : d))
        );
        setSuccess('Délégation révoquée avec succès.');
        router.refresh();
      }
    } catch {
      setError('Erreur réseau.');
    } finally {
      setRevokingId(null);
    }
  };

  const getUserDisplay = (u: UserOption) => {
    const name = u.member ? `${u.member.firstName} ${u.member.lastName}` : '';
    const contact = u.email || u.phone || u.id;
    return name ? `${name} (${contact})` : contact;
  };

  const getStatusBadge = (d: DelegationItem) => {
    const now = new Date();
    const start = new Date(d.startDate);
    const end = new Date(d.endDate);

    if (!d.isActive) {
      return (
        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 border border-slate-300 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
          <XCircle className="w-3 h-3" /> Révoquée
        </span>
      );
    }
    if (now > end) {
      return (
        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
          <Clock className="w-3 h-3" /> Expirée
        </span>
      );
    }
    if (now < start) {
      return (
        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 border border-blue-200 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
          <Calendar className="w-3 h-3" /> Planifiée
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
        <CheckCircle2 className="w-3 h-3" /> Active
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm p-3.5 rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm p-3.5 rounded-xl flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {/* Formulaire de nouvelle délégation */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-church-800" />
            Accorder une Délégation Temporaire
          </h2>
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            Action tracée dans le journal d&apos;audit
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Bénéficiaire (Compte utilisateur) *
            </label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="">— Sélectionner un utilisateur —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {getUserDisplay(u)} [{u.role}]
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Rôle temporaire délégué *
            </label>
            <select
              value={delegatedRole}
              onChange={(e) => setDelegatedRole(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              {Object.entries(ROLE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label} ({key})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Date de début *
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-church-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Date de fin *
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-church-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Motif de la délégation (ex: remplacement congé du secrétaire) *
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            placeholder="Ex: Remplacement temporaire du Secrétariat durant le voyage pastoral..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-church-600"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-church-900 hover:bg-church-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enregistrement...</span>
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4" />
                <span>Activer la Délégation</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Liste des délégations */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            Historique & Délégations en cours ({delegations.length})
          </h2>
        </div>

        {delegations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Aucune délégation temporaire enregistrée pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {delegations.map((d) => (
              <div
                key={d.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {getUserDisplay(d.user)}
                    </span>
                    <span className="text-xs text-slate-400">→</span>
                    <span className="bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                      {ROLE_LABELS[d.delegatedRole] || d.delegatedRole}
                    </span>
                    {getStatusBadge(d)}
                  </div>
                  <p className="text-xs text-slate-600">{d.reason}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Du {new Date(d.startDate).toLocaleDateString('fr-FR')} au{' '}
                    {new Date(d.endDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>

                {d.isActive && (
                  <button
                    type="button"
                    onClick={() => handleRevoke(d.id)}
                    disabled={revokingId === d.id}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl transition-colors shrink-0 self-start sm:self-center disabled:opacity-50"
                  >
                    {revokingId === d.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Révoquer</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
