'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Baby,
  ArrowRight,
  Sparkles,
  Calendar,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
  gender: string;
  birthDate: string;
  age: number;
  family?: { id: string; name: string } | null;
  fatherName?: string | null;
  motherName?: string | null;
  phone?: string | null;
  presentationsCount: number;
  isEligible: boolean;
  isApproaching: boolean;
}

export default function ChildTransitionsManager({
  candidates,
  childExitAge,
}: {
  candidates: Candidate[];
  childExitAge: number;
}) {
  const router = useRouter();
  const [selectedChild, setSelectedChild] = useState<Candidate | null>(null);
  const [personalPhone, setPersonalPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenModal = (child: Candidate) => {
    setSelectedChild(child);
    setPersonalPhone(child.phone || '');
    setNotes('');
    setErrorMsg(null);
  };

  const handleExecuteTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChild) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/children/transitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: selectedChild.id,
          personalPhone: personalPhone.trim(),
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors du transfert.');
      }

      setSuccessMsg(
        `Félicitations ! ${selectedChild.firstName} ${selectedChild.lastName} a été promu(e) avec succès vers le groupe de La Jeunesse.`
      );
      setSelectedChild(null);
      router.refresh();
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs rounded-2xl flex items-center space-x-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Bannière explicative */}
      <div className="bg-gradient-to-r from-purple-900 to-church-900 text-white p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
            Passerelle d&apos;Âge Ecclésiale (Seuil actuel : {childExitAge} ans)
          </span>
          <h2 className="text-xl font-black">
            Promotion des Enfants vers la Jeunesse
          </h2>
          <p className="text-xs text-purple-200 max-w-xl">
            Cette interface détecte les enfants arrivant à maturité ({childExitAge - 1} à {childExitAge}+ ans). Le transfert vers le registre général et le ministère de la Jeunesse s&apos;effectue sans ressaisie, en conservant tout l&apos;historique.
          </p>
        </div>
        <div className="bg-white/10 px-4 py-3 rounded-2xl text-center shrink-0 border border-white/20">
          <span className="text-2xl font-black block">{candidates.length}</span>
          <span className="text-[10px] text-purple-200">Enfant(s) éligible(s)</span>
        </div>
      </div>

      {/* Liste des candidats */}
      {candidates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((c) => (
            <div
              key={c.id}
              className={`p-5 bg-white rounded-3xl border shadow-sm flex flex-col justify-between space-y-4 ${
                c.isEligible ? 'border-purple-300 ring-1 ring-purple-200' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
                      {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {c.firstName} {c.lastName}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {c.memberNumber}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      c.isEligible
                        ? 'bg-purple-100 text-purple-900 border border-purple-300'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {c.age} ans {c.isEligible ? '(Éligible)' : '(Approche)'}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="text-slate-400">Date de naissance :</span>{' '}
                    <strong className="text-slate-800">{formatDateFrench(c.birthDate)}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">Famille :</span>{' '}
                    <span className="font-semibold text-church-900">
                      {c.family?.name || 'Non rattaché'}
                    </span>
                  </p>
                  {(c.fatherName || c.motherName) && (
                    <p className="text-[11px] text-slate-500">
                      Parents : {[c.fatherName, c.motherName].filter(Boolean).join(' & ')}
                    </p>
                  )}
                  {c.presentationsCount > 0 && (
                    <span className="inline-block mt-1 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                      ✓ Présenté au temple
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenModal(c)}
                className="w-full py-2.5 bg-purple-800 hover:bg-purple-900 text-white rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all"
              >
                <span>Promouvoir vers la Jeunesse</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-16 h-16 bg-purple-50 text-purple-700 rounded-2xl flex items-center justify-center mx-auto">
            <Baby className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Aucun Enfant en Fin de Cycle pour le Moment</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Tous les enfants inscrits au Département des Enfants ont moins de {childExitAge - 1} ans. Le système alertera automatiquement le secrétariat et les moniteurs dès qu&apos;un enfant atteindra l&apos;âge de transition.
          </p>
        </div>
      )}

      {/* MODAL DE CONFIRMATION DE TRANSITION */}
      {selectedChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center">
                  <Sparkles className="w-4 h-4 mr-2 text-purple-700" />
                  Valider le Transfert vers la Jeunesse
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedChild.firstName} {selectedChild.lastName} ({selectedChild.age} ans)
                </p>
              </div>
              <button
                onClick={() => setSelectedChild(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleExecuteTransition} className="space-y-3 text-xs">
              <div className="p-3.5 bg-purple-50/60 rounded-2xl border border-purple-200 text-purple-950 space-y-1">
                <span className="font-bold block">Conséquences de cette promotion :</span>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-purple-900">
                  <li>Catégorie modifiée : <strong>Enfant → Jeune</strong></li>
                  <li>Affiliation automatique au ministère <strong>« La Jeunesse »</strong></li>
                  <li>Conservation intégrale du matricule ({selectedChild.memberNumber}), des parents et de l&apos;historique de présence.</li>
                </ul>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Téléphone personnel de l&apos;adolescent (optionnel)
                </label>
                <input
                  type="text"
                  value={personalPhone}
                  onChange={(e) => setPersonalPhone(e.target.value)}
                  placeholder="ex: +509 3700-0000 (ou laisser le numéro des parents)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Notes pastorales de transition (optionnel)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ex: Promotion confirmée en culte spécial de rentrée. Rejoint la classe des jeunes."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedChild(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-purple-900 hover:bg-purple-800 text-white font-bold px-5 py-2.5 rounded-xl shadow-md flex items-center space-x-1.5"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Promotion en cours...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Confirmer la Promotion</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
