'use client';

import React, { useState } from 'react';
import { Church, Save, AlertCircle, CheckCircle2, Shield, Settings2, Sliders, Baby, Users, Calendar, Download } from 'lucide-react';

interface SettingsData {
  id: string;
  churchName: string;
  churchShortName: string;
  churchCity: string;
  churchAddress: string | null;
  churchPhone: string;
  churchEmail: string;
  verseTheme: string;
  verseRef: string;
  absenceAlertThreshold: number;
  childExitAge?: number;
  childTransitionMode?: string;
  childTransitionMonth?: number;
  nurseryMaxAge?: number;
  earlyChildhoodMaxAge?: number;
  primaryMaxAge?: number;
  juniorMaxAge?: number;
  regularMemberMinMonths?: number;
  regularMemberMinAttendances?: number;
}

export default function SettingsEditor({ initialSettings }: { initialSettings: SettingsData }) {
  const [formData, setFormData] = useState<SettingsData>({
    ...initialSettings,
    childExitAge: initialSettings.childExitAge ?? 12,
    childTransitionMode: initialSettings.childTransitionMode ?? 'ON_BIRTHDAY',
    childTransitionMonth: initialSettings.childTransitionMonth ?? 6,
    nurseryMaxAge: initialSettings.nurseryMaxAge ?? 2,
    earlyChildhoodMaxAge: initialSettings.earlyChildhoodMaxAge ?? 5,
    primaryMaxAge: initialSettings.primaryMaxAge ?? 8,
    juniorMaxAge: initialSettings.juniorMaxAge ?? 12,
    regularMemberMinMonths: initialSettings.regularMemberMinMonths ?? 1,
    regularMemberMinAttendances: initialSettings.regularMemberMinAttendances ?? 1,
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la sauvegarde.');
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-red-100 text-red-900 border border-red-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1" />
              Configuration Globale
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Paramètres de l&apos;Église
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Identité officielle, tranches d&apos;âge du Département des Enfants, seuils pastoraux et gestion des transitions
          </p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center space-x-3 text-emerald-900 text-xs font-semibold animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Les paramètres de l&apos;église ont été mis à jour avec succès et enregistrés dans le journal d&apos;audit.</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl flex items-center space-x-3 text-rose-900 text-xs font-semibold shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1 : Identité de l'Église */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
            <Church className="w-4 h-4 mr-2 text-church-800" />
            Identité Ecclésiale Officielle
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nom complet de l&apos;Église
              </label>
              <input
                type="text"
                required
                value={formData.churchName}
                onChange={(e) => setFormData({ ...formData, churchName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Sigle / Nom court (ex: EBJP)
              </label>
              <input
                type="text"
                required
                value={formData.churchShortName}
                onChange={(e) => setFormData({ ...formData, churchShortName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Ville & Département
              </label>
              <input
                type="text"
                required
                value={formData.churchCity}
                onChange={(e) => setFormData({ ...formData, churchCity: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Adresse physique
              </label>
              <input
                type="text"
                value={formData.churchAddress || ''}
                onChange={(e) => setFormData({ ...formData, churchAddress: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 2 : Coordonnées de Contact & Notifications */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
            <Settings2 className="w-4 h-4 mr-2 text-church-800" />
            Coordonnées Officielles & Communication
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Téléphone principal / Ligne WhatsApp
              </label>
              <input
                type="text"
                required
                value={formData.churchPhone}
                onChange={(e) => setFormData({ ...formData, churchPhone: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email de l&apos;Église
              </label>
              <input
                type="email"
                required
                value={formData.churchEmail}
                onChange={(e) => setFormData({ ...formData, churchEmail: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 3 : Département des Enfants & Règles de Transition Configurable */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Baby className="w-4 h-4 mr-2 text-purple-700" />
              Département des Enfants — Seuils & Passage vers la Jeunesse
            </h2>
            <span className="text-[10px] font-bold text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded-full">
              Règle dynamique
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Âge de sortie des Enfants vers la Jeunesse (ans)
              </label>
              <input
                type="number"
                min={10}
                max={16}
                required
                value={formData.childExitAge}
                onChange={(e) => setFormData({ ...formData, childExitAge: parseInt(e.target.value, 10) || 12 })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">L&apos;âge exact auquel l&apos;enfant est proposé au transfert vers le groupe des jeunes.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mode de bascule
              </label>
              <select
                value={formData.childTransitionMode}
                onChange={(e) => setFormData({ ...formData, childTransitionMode: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
              >
                <option value="ON_BIRTHDAY">Au jour de l&apos;anniversaire</option>
                <option value="ANNUAL_DATE">À date annuelle fixe (Promotion d&apos;été)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mois de promotion annuelle
              </label>
              <select
                value={formData.childTransitionMonth}
                onChange={(e) => setFormData({ ...formData, childTransitionMonth: parseInt(e.target.value, 10) || 6 })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
              >
                <option value={6}>Juin (Fin d&apos;année)</option>
                <option value={7}>Juillet</option>
                <option value={8}>Août</option>
                <option value={9}>Septembre (Rentrée)</option>
                <option value={12}>Décembre</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-700 block mb-2">Tranches d&apos;âge pédagogiques de l&apos;enfance :</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <span className="font-bold text-purple-900 block">Pouponnière (0 à {formData.nurseryMaxAge} ans)</span>
                <span className="text-[10px] text-slate-500">Bébés & berceau</span>
              </div>
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <span className="font-bold text-purple-900 block">Petite Enfance ({Number(formData.nurseryMaxAge) + 1} à {formData.earlyChildhoodMaxAge} ans)</span>
                <span className="text-[10px] text-slate-500">Éveil à la foi</span>
              </div>
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <span className="font-bold text-purple-900 block">Primaires ({Number(formData.earlyChildhoodMaxAge) + 1} à {formData.primaryMaxAge} ans)</span>
                <span className="text-[10px] text-slate-500">Apprentissage biblique</span>
              </div>
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <span className="font-bold text-purple-900 block">Juniors ({Number(formData.primaryMaxAge) + 1} à {formData.childExitAge} ans)</span>
                <span className="text-[10px] text-slate-500">Pré-adolescence</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4 : Veille Pastorale & Critères Membres Réguliers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
            <Sliders className="w-4 h-4 mr-2 text-church-800" />
            Verset Thématique & Alertes d&apos;Absence
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Verset ou Thème Spirituel de l&apos;Année
              </label>
              <textarea
                rows={2}
                value={formData.verseTheme}
                onChange={(e) => setFormData({ ...formData, verseTheme: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Référence Biblique
                </label>
                <input
                  type="text"
                  value={formData.verseRef}
                  onChange={(e) => setFormData({ ...formData, verseRef: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Seuil d&apos;alertes (cultes consécutifs)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={formData.absenceAlertThreshold}
                  onChange={(e) => setFormData({ ...formData, absenceAlertThreshold: parseInt(e.target.value, 10) || 3 })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Ancienneté min. membre régulier
                </label>
                <select
                  value={formData.regularMemberMinMonths}
                  onChange={(e) => setFormData({ ...formData, regularMemberMinMonths: parseInt(e.target.value, 10) || 1 })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                >
                  <option value={1}>1 mois d&apos;inscription</option>
                  <option value={2}>2 mois d&apos;inscription</option>
                  <option value={3}>3 mois d&apos;inscription</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Sauvegarde Globale & Sécurité des Données */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-amber-50 text-amber-800 rounded-2xl border border-amber-200">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Sauvegarde Globale & Sécurité des Données (Point 7)</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Exportez l&apos;intégralité des membres, familles, présences et registres ecclésiaux avec empreinte SHA-256.
                </p>
              </div>
            </div>

            <a
              href="/api/admin/backup"
              download
              className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger Sauvegarde JSON</span>
            </a>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Enregistrement...' : 'Enregistrer les Modifications'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
