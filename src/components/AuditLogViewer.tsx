'use client';

import React, { useState } from 'react';
import { ShieldAlert, Search, Filter, Calendar, User, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

interface AuditItem {
  id: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  userRole: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AuditLogViewer({ logs }: { logs: AuditItem[] }) {
  const [search, setSearch] = useState('');
  const [selectedAction, setSelectedAction] = useState('ALL');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      (log.userEmail || '').toLowerCase().includes(search.toLowerCase()) ||
      (log.userName || '').toLowerCase().includes(search.toLowerCase()) ||
      (log.action || '').toLowerCase().includes(search.toLowerCase()) ||
      (log.details || '').toLowerCase().includes(search.toLowerCase());

    const matchesAction = selectedAction === 'ALL' || log.action === selectedAction;
    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: string) => {
    if (action.includes('DELETE') || action.includes('DEATH')) {
      return <span className="bg-rose-100 text-rose-800 border border-rose-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{action}</span>;
    }
    if (action.includes('UPDATE') || action.includes('ROLE') || action.includes('SETTINGS')) {
      return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{action}</span>;
    }
    if (action.includes('CREATE') || action.includes('REGISTER')) {
      return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{action}</span>;
    }
    return <span className="bg-slate-100 text-slate-800 border border-slate-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{action}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-red-100 text-red-900 border border-red-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <ShieldAlert className="w-3.5 h-3.5 mr-1" />
              Sécurité & Traçabilité
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Journal d&apos;Audit Système
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Historique complet des actions sensibles, modifications de rôles, accès et registres officiels
          </p>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par utilisateur, email, action, mot-clé..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </div>

        <div className="w-full sm:w-60">
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          >
            <option value="ALL">Toutes les actions</option>
            <option value="SETTINGS_UPDATED">SETTINGS_UPDATED</option>
            <option value="USER_CREATED">USER_CREATED</option>
            <option value="ROLE_CHANGED">ROLE_CHANGED</option>
            <option value="PASSWORD_RESET">PASSWORD_RESET</option>
            <option value="MEMBER_DELETED">MEMBER_DELETED</option>
            <option value="DEATH_REGISTERED">DEATH_REGISTERED</option>
            <option value="PRESENTATION_REGISTERED">PRESENTATION_REGISTERED</option>
            <option value="MARRIAGE_REGISTERED">MARRIAGE_REGISTERED</option>
          </select>
        </div>
      </div>

      {/* Tableau des logs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Horodatage</th>
                <th className="py-3.5 px-4">Utilisateur / Auteur</th>
                <th className="py-3.5 px-4">Rôle</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Détails & Cible</th>
                <th className="py-3.5 px-4">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => {
                  const date = new Date(log.createdAt);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        <div className="flex items-center space-x-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{date.toLocaleDateString('fr-FR')} {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">{log.userName || 'Système'}</span>
                        <span className="text-[11px] text-slate-500">{log.userEmail || '-'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {log.userRole || 'ANONYMOUS'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-md">
                        <p className="line-clamp-2">{log.details || '-'}</p>
                        {log.targetType && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Cible: {log.targetType} {log.targetId ? `#${log.targetId}` : ''}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-slate-400">
                        {log.ipAddress || 'local'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 text-xs">
                    Aucun événement trouvé dans le journal d&apos;audit.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
