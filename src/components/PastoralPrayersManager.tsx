'use client';

import React, { useState } from 'react';
import { HeartHandshake, Search, Phone, MessageSquare, CheckCircle, Clock, ShieldCheck, Lock, Send } from 'lucide-react';

interface PrayerItem {
  id: string;
  subject: string;
  description: string;
  isConfidential: boolean;
  status: 'NEW' | 'IN_PRAYER' | 'ANSWERED';
  pastorResponse: string | null;
  createdAt: string;
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    neighborhood: string | null;
  };
}

export default function PastoralPrayersManager({ initialPrayers }: { initialPrayers: PrayerItem[] }) {
  const [prayers, setPrayers] = useState<PrayerItem[]>(initialPrayers);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = prayers.filter((p) => {
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchesSearch =
      p.subject.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      `${p.member.firstName} ${p.member.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      p.member.memberNumber.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/prayers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setPrayers(prayers.map((p) => (p.id === id ? { ...p, status: newStatus as any } : p)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveResponse = async (id: string) => {
    if (!responseText.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/prayers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, pastorResponse: responseText.trim(), status: 'IN_PRAYER' }),
      });
      if (res.ok) {
        setPrayers(prayers.map((p) => (p.id === id ? { ...p, pastorResponse: responseText.trim(), status: 'IN_PRAYER' } : p)));
        setRespondingId(null);
        setResponseText('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'NEW':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">Nouvelle</span>;
      case 'IN_PRAYER':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 text-[10px] px-2 py-0.5 rounded-full font-bold">En Prière</span>;
      case 'ANSWERED':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">Exaucée / Clôturée</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-church-100 text-church-900 border border-church-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <HeartHandshake className="w-3.5 h-3.5 mr-1 text-church-800" />
              Soin Pastoral & Intercession
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Requêtes de Prière & Demandes Pastorales
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Écoute, accompagnement spirituel et intercession confidentielle pour les membres de l&apos;EBJP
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
            placeholder="Rechercher par fidèle, matricule, sujet..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </div>

        <div className="flex items-center space-x-2">
          {['ALL', 'NEW', 'IN_PRAYER', 'ANSWERED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-church-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' && 'Toutes'}
              {st === 'NEW' && 'Nouvelles'}
              {st === 'IN_PRAYER' && 'En Prière'}
              {st === 'ANSWERED' && 'Exaucées'}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des requêtes */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((item) => {
            const date = new Date(item.createdAt);
            const isResponding = respondingId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-base text-slate-900">{item.subject}</h3>
                      {item.isConfidential && (
                        <span className="bg-red-50 text-red-800 border border-red-200 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center">
                          <Lock className="w-3 h-3 mr-1" /> Confidentiel
                        </span>
                      )}
                      {getStatusBadge(item.status)}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Déposé par <strong className="text-slate-800">{item.member.firstName} {item.member.lastName}</strong> ({item.member.memberNumber}) • Quartier : {item.member.neighborhood || 'Non précisé'} • {date.toLocaleDateString('fr-FR')}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {item.member.phone && (
                      <a
                        href={`https://wa.me/${item.member.phone.replace(/[\s\-\+\(\)]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-xs font-bold text-green-700 hover:text-green-900 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-xl border border-green-200 transition-colors"
                      >
                        WhatsApp
                      </a>
                    )}
                    {item.member.phone && (
                      <a
                        href={`tel:${item.member.phone}`}
                        className="inline-flex items-center text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-xl border border-blue-200 transition-colors"
                      >
                        <Phone className="w-3 h-3 mr-1" /> Appel
                      </a>
                    )}
                  </div>
                </div>

                {/* Description de la requête */}
                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed font-sans">
                  {item.description}
                </div>

                {/* Réponse pastorale existante */}
                {item.pastorResponse && (
                  <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-950 space-y-1">
                    <span className="font-bold text-[11px] text-amber-900 flex items-center">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-amber-800" />
                      Parole d&apos;encouragement / Réponse pastorale :
                    </span>
                    <p className="italic font-serif">{item.pastorResponse}</p>
                  </div>
                )}

                {/* Formulaire de réponse pastorale */}
                {isResponding ? (
                  <div className="p-4 bg-church-50 rounded-xl border border-church-200 space-y-3">
                    <label className="block text-xs font-bold text-church-900">
                      Rédiger une réponse pastorale / verset d&apos;encouragement :
                    </label>
                    <textarea
                      rows={3}
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder="Écrivez un mot de réconfort, un verset biblique ou confirmez l'intercession de l'équipe pastorale..."
                      className="w-full p-2.5 text-xs bg-white border border-church-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600"
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => { setRespondingId(null); setResponseText(''); }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={() => handleSaveResponse(item.id)}
                        disabled={saving}
                        className="inline-flex items-center space-x-1.5 bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-1.5 rounded-lg text-xs shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{saving ? 'Envoi...' : 'Transmettre au fidèle'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => { setRespondingId(item.id); setResponseText(item.pastorResponse || ''); }}
                      className="inline-flex items-center text-xs font-bold text-church-800 hover:text-church-950 hover:underline"
                    >
                      <MessageSquare className="w-3.5 h-3.5 mr-1" />
                      {item.pastorResponse ? 'Modifier la réponse pastorale' : 'Répondre pastoralement'}
                    </button>

                    <div className="flex items-center space-x-1.5">
                      {item.status !== 'IN_PRAYER' && (
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'IN_PRAYER')}
                          className="px-2.5 py-1 text-[11px] font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                        >
                          Marquer en Prière
                        </button>
                      )}
                      {item.status !== 'ANSWERED' && (
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'ANSWERED')}
                          className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors"
                        >
                          Marquer Exaucée
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
            Aucune requête de prière ne correspond à vos filtres.
          </div>
        )}
      </div>
    </div>
  );
}
