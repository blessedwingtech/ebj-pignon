'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, User, Plus, Loader2, Clock, BookOpen, Mic, CheckCircle2, XCircle } from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

interface ServiceItem {
  id: string;
  title: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  plans: {
    id: string;
    roleName: string;
    notes?: string | null;
    scripturePassage?: string | null;
    sermonTitle?: string | null;
    status: string;
    member: {
      id: string;
      firstName: string;
      lastName: string;
      memberNumber: string;
    };
  }[];
}

interface MemberOption {
  id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
}

export default function ServicePlanManager({
  services,
  members,
}: {
  services: ServiceItem[];
  members: MemberOption[];
}) {
  const router = useRouter();
  const [openServiceId, setOpenServiceId] = useState<string | null>(null);
  const [roleName, setRoleName] = useState('Prédicateur');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [scripturePassage, setScripturePassage] = useState('');
  const [sermonTitle, setSermonTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const predefinedRoles = [
    'Prédicateur',
    'Dirigeant de culte',
    'Lecteur de la Bible',
    'Groupe de Louange & Musiciens',
    'Chorale',
    'Intercession Pastorale',
    'Technicien Son & Projection',
    'Comité d\'Accueil & Huissiers',
    'Moniteur École du Dimanche (EDD)',
  ];

  const handleAddPlan = async (e: React.FormEvent, serviceId: string) => {
    e.preventDefault();
    if (!selectedMemberId || !roleName) return;

    setLoading(true);
    try {
      const res = await fetch('/api/planning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          roleName,
          memberId: selectedMemberId,
          scripturePassage,
          sermonTitle,
          notes,
        }),
      });

      if (res.ok) {
        setOpenServiceId(null);
        setSelectedMemberId('');
        setScripturePassage('');
        setSermonTitle('');
        setNotes('');
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-church-800">
                    Culte programmé
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">{service.title}</h3>
                  <p className="text-xs text-slate-500 flex items-center mt-0.5">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {formatDateFrench(service.date)} • <Clock className="w-3.5 h-3.5 ml-2 mr-1 text-slate-400" /> {service.startTime} - {service.endTime}
                  </p>
                </div>
              </div>

              {/* Rôles assignés */}
              <div className="mt-4 space-y-2.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Intervenants & Équipe liturgique
                </span>

                {service.plans.length > 0 ? (
                  <div className="space-y-2">
                    {service.plans.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-church-950">{p.roleName}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              p.status === 'CONFIRMED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : p.status === 'DECLINED'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {p.status === 'CONFIRMED'
                              ? 'Confirmé'
                              : p.status === 'DECLINED'
                              ? 'Indisponible'
                              : 'En attente'}
                          </span>
                        </div>

                        <div className="text-slate-700 font-semibold flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>{p.member.firstName} {p.member.lastName}</span>
                          <span className="font-mono text-[10px] text-slate-400">({p.member.memberNumber})</span>
                        </div>

                        {p.scripturePassage && (
                          <div className="text-[11px] text-church-800 font-medium flex items-center gap-1 bg-church-50/60 px-2 py-0.5 rounded-md w-max">
                            <BookOpen className="w-3 h-3 text-church-700" />
                            <span>Lecture : {p.scripturePassage}</span>
                          </div>
                        )}

                        {p.sermonTitle && (
                          <div className="text-[11px] text-amber-900 font-medium flex items-center gap-1 bg-amber-50/60 px-2 py-0.5 rounded-md w-max">
                            <Mic className="w-3 h-3 text-amber-700" />
                            <span>Thème : « {p.sermonTitle} »</span>
                          </div>
                        )}

                        {p.notes && <p className="text-[11px] text-slate-500 italic">{p.notes}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic py-2">
                    Aucun intervenant assigné pour ce culte.
                  </p>
                )}
              </div>
            </div>

            {/* Formulaire d'assignation ou bouton */}
            <div className="pt-3 border-t border-slate-100">
              {openServiceId === service.id ? (
                <form onSubmit={(e) => handleAddPlan(e, service.id)} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-800 text-xs">Assigner un intervenant :</div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Rôle liturgique</label>
                      <select
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                      >
                        {predefinedRoles.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Membre</label>
                      <select
                        required
                        value={selectedMemberId}
                        onChange={(e) => setSelectedMemberId(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                      >
                        <option value="">-- Choisir un membre --</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.firstName} {m.lastName} ({m.memberNumber})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Passage biblique (optionnel)</label>
                      <input
                        type="text"
                        placeholder="ex: Romains 12:1-2"
                        value={scripturePassage}
                        onChange={(e) => setScripturePassage(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Titre du sermon / Thème (optionnel)</label>
                      <input
                        type="text"
                        placeholder="ex: Vivre par la foi"
                        value={sermonTitle}
                        onChange={(e) => setSermonTitle(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Consignes particulières</label>
                    <input
                      type="text"
                      placeholder="ex: Se présenter 15 minutes avant le début..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setOpenServiceId(null)}
                      className="text-slate-500 hover:text-slate-800 font-semibold px-2 py-1"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-church-800 hover:bg-church-900 text-white font-bold px-4 py-2 rounded-xl flex items-center space-x-1"
                    >
                      {loading && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
                      <span>Enregistrer</span>
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setOpenServiceId(service.id)}
                  className="w-full flex items-center justify-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 py-2.5 rounded-2xl text-xs font-bold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assigner un rôle</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
