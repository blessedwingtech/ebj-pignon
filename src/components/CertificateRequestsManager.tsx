'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CreditCard, CheckCircle, XCircle, Clock, FileText, Loader2, Printer } from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

interface CertRequest {
  id: string;
  type: string;
  reason?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'READY';
  createdAt: string | Date;
  member: {
    id: string;
    firstName: string;
    lastName: string;
    memberNumber: string;
    phone?: string | null;
  };
}

export default function CertificateRequestsManager({ initialRequests }: { initialRequests: CertRequest[] }) {
  const [requests, setRequests] = useState(initialRequests);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdate = async (requestId: string, status: string) => {
    setUpdatingId(requestId);
    try {
      const res = await fetch('/api/certificates/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, status }),
      });

      if (res.ok) {
        setRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, status: status as any } : r))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'PENDING':
        return <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">En attente</span>;
      case 'APPROVED':
        return <span className="bg-blue-100 text-blue-900 text-[10px] font-bold px-2 py-0.5 rounded-full">Approuvée</span>;
      case 'READY':
        return <span className="bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded-full">Prêt pour remise</span>;
      case 'REJECTED':
        return <span className="bg-rose-100 text-rose-900 text-[10px] font-bold px-2 py-0.5 rounded-full">Rejetée</span>;
      default:
        return null;
    }
  };

  const getTypeLabel = (t: string) => {
    switch (t) {
      case 'BAPTISM': return 'Certificat de Baptême';
      case 'MEMBERSHIP': return 'Attestation d\'Appartenance';
      case 'RECOMMENDATION': return 'Lettre de Recommandation / Transfert';
      default: return t;
    }
  };

  return (
    <div className="space-y-4">
      {requests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((r) => {
            const isUpdating = updatingId === r.id;

            return (
              <div key={r.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900">
                        {r.member.firstName} {r.member.lastName}
                      </span>
                      <span className="font-mono text-xs text-slate-400">({r.member.memberNumber})</span>
                    </div>
                    <span className="text-xs font-semibold text-church-800 block mt-0.5">
                      {getTypeLabel(r.type)}
                    </span>
                  </div>
                  <div>{getStatusBadge(r.status)}</div>
                </div>

                {r.reason && (
                  <p className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600">
                    Motif : {r.reason}
                  </p>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span>Demandé le {formatDateFrench(r.createdAt)}</span>

                  <div className="flex items-center space-x-1.5">
                    <Link
                      href={`/secretariat/demandes/${r.id}/imprimer`}
                      className="bg-slate-100 hover:bg-church-50 text-church-800 border border-slate-200 font-bold px-2.5 py-1 rounded-lg text-xs transition-colors flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Imprimer A4</span>
                    </Link>

                    {r.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdate(r.id, 'APPROVED')}
                        disabled={isUpdating}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition-colors"
                      >
                        Approuver
                      </button>
                    )}
                    {r.status === 'APPROVED' && (
                      <button
                        onClick={() => handleUpdate(r.id, 'READY')}
                        disabled={isUpdating}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition-colors"
                      >
                        Prêt à retirer
                      </button>
                    )}
                    {r.status !== 'REJECTED' && r.status !== 'READY' && (
                      <button
                        onClick={() => handleUpdate(r.id, 'REJECTED')}
                        disabled={isUpdating}
                        className="bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold px-2.5 py-1 rounded-lg text-xs transition-colors"
                      >
                        Rejeter
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
          Aucune demande d&apos;attestation en cours.
        </div>
      )}
    </div>
  );
}
