'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeartHandshake, FileText, Send, Loader2, CheckCircle2 } from 'lucide-react';

export default function MemberRequestsForms() {
  const router = useRouter();

  // Prière
  const [prayerSubject, setPrayerSubject] = useState('');
  const [prayerDescription, setPrayerDescription] = useState('');
  const [isPrayerConfidential, setIsPrayerConfidential] = useState(false);
  const [prayerLoading, setPrayerLoading] = useState(false);
  const [prayerSuccess, setPrayerSuccess] = useState(false);

  // Certificat
  const [certType, setCertType] = useState('MEMBERSHIP');
  const [certReason, setCertReason] = useState('');
  const [certLoading, setCertLoading] = useState(false);
  const [certSuccess, setCertSuccess] = useState(false);

  const handlePrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prayerSubject || !prayerDescription) return;

    setPrayerLoading(true);
    try {
      const res = await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: prayerSubject,
          description: prayerDescription,
          isConfidential: isPrayerConfidential,
        }),
      });

      if (res.ok) {
        setPrayerSuccess(true);
        setPrayerSubject('');
        setPrayerDescription('');
        setTimeout(() => setPrayerSuccess(false), 5000);
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPrayerLoading(false);
    }
  };

  const handleCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCertLoading(true);

    try {
      const res = await fetch('/api/certificates/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: certType,
          reason: certReason,
        }),
      });

      if (res.ok) {
        setCertSuccess(true);
        setCertReason('');
        setTimeout(() => setCertSuccess(false), 5000);
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCertLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 1. Demande de Prière */}
      <form onSubmit={handlePrayerSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-amber-50 text-amber-800 rounded-xl">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Déposer une Requête de Prière</h3>
              <p className="text-[11px] text-slate-500">Transmis au pasteur et au groupe d&apos;intercession</p>
            </div>
          </div>
        </div>

        {prayerSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center">
            <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
            Votre requête a été transmise aux serviteurs de Dieu. Nous prions avec vous !
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Sujet de prière *</label>
          <input
            type="text"
            required
            placeholder="ex: Guérison d'un proche, paix dans la famille, examen..."
            value={prayerSubject}
            onChange={(e) => setPrayerSubject(e.target.value)}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Détails de la requête *</label>
          <textarea
            required
            rows={4}
            placeholder="Partagez votre fardeau ou sujet d'action de grâce..."
            value={prayerDescription}
            onChange={(e) => setPrayerDescription(e.target.value)}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
          />
        </div>

        <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={isPrayerConfidential}
            onChange={(e) => setIsPrayerConfidential(e.target.checked)}
            className="rounded text-church-900 focus:ring-church-600"
          />
          <span>Confidentiel (uniquement pour le Pasteur titulaire)</span>
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={prayerLoading}
            className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            {prayerLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Envoyer la requête</span>
          </button>
        </div>
      </form>

      {/* 2. Demande d'Attestation / Certificat */}
      <form onSubmit={handleCertSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-church-50 text-church-800 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Demande d&apos;Attestation Paroissiale</h3>
              <p className="text-[11px] text-slate-500">Transmis au secrétariat pour établissement</p>
            </div>
          </div>
        </div>

        {certSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center">
            <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
            Demande enregistrée. Le secrétariat vous contactera dès que le document sera prêt.
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Type de document souhaité *</label>
          <select
            value={certType}
            onChange={(e) => setCertType(e.target.value)}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          >
            <option value="MEMBERSHIP">Attestation de membre actif</option>
            <option value="BAPTISM">Certificat de baptême par immersion</option>
            <option value="RECOMMENDATION">Lettre de transfert ou de recommandation</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Motif ou destination (optionnel)</label>
          <textarea
            rows={4}
            placeholder="ex: Démarches de visa, transfert vers une église soeur, employeur..."
            value={certReason}
            onChange={(e) => setCertReason(e.target.value)}
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={certLoading}
            className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            {certLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Soumettre la demande</span>
          </button>
        </div>
      </form>
    </div>
  );
}
