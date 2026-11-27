'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle,
  AlertTriangle,
  Loader2,
  FileText,
  Eye,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

interface PreviewData {
  preview: boolean;
  totalRows: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
  sampleValidRows: {
    name: string;
    gender: string;
    birthDate: string;
    phone?: string | null;
    familyName: string;
  }[];
  duplicates: {
    row: number;
    name: string;
    reason: string;
    existingMatricule?: string;
  }[];
  errors: {
    row: number;
    name: string;
    message: string;
  }[];
}

interface FinalResult {
  success: boolean;
  totalRows: number;
  importedCount: number;
  duplicateCount: number;
  errorCount: number;
  duplicates: { row: number; name: string; reason: string; existingMatricule?: string }[];
  errors: { row: number; name: string; message: string }[];
}

export default function ImportManager() {
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1 = Fichier, 2 = Prévisualisation, 3 = Confirmé
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [finalResult, setFinalResult] = useState<FinalResult | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreviewData(null);
      setFinalResult(null);
      setStep(1);
      setGeneralError(null);
    }
  };

  // Étape 2 : Prévisualisation interactive sans écriture en base
  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setGeneralError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('preview', 'true');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.preview) {
        setPreviewData(data);
        setStep(2);
      } else {
        setGeneralError(data.error || 'Erreur lors de l\'analyse du fichier.');
      }
    } catch {
      setGeneralError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  // Étape 3 : Confirmation et exécution réelle de l'importation
  const handleConfirmImport = async () => {
    if (!file) return;

    setLoading(true);
    setGeneralError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('preview', 'false');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFinalResult(data);
        setStep(3);
      } else {
        setGeneralError(data.error || 'Erreur lors de l\'enregistrement définitif.');
      }
    } catch {
      setGeneralError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewData(null);
    setFinalResult(null);
    setStep(1);
    setGeneralError(null);
  };

  return (
    <div className="space-y-6">
      {/* Fil d'Ariane des 3 étapes */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl text-xs font-bold text-center">
        <div
          className={`py-2 px-3 rounded-xl transition-all ${
            step === 1 ? 'bg-church-900 text-white shadow-sm' : 'text-slate-500'
          }`}
        >
          1. Fichier & Modèle
        </div>
        <div
          className={`py-2 px-3 rounded-xl transition-all ${
            step === 2 ? 'bg-church-900 text-white shadow-sm' : 'text-slate-500'
          }`}
        >
          2. Aperçu & Doublons
        </div>
        <div
          className={`py-2 px-3 rounded-xl transition-all ${
            step === 3 ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-500'
          }`}
        >
          3. Enregistrement Validé
        </div>
      </div>

      {generalError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{generalError}</span>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          ÉTAPE 1 : FICHIER & MODÈLE
          ═══════════════════════════════════════════════ */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-amber-950 text-sm flex items-center">
                <FileSpreadsheet className="w-4 h-4 mr-2 text-amber-700" />
                Modèle officiel de saisie (Excel / CSV)
              </h3>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                Téléchargez ce modèle pré-formaté pour transcrire les fiches cartonnées ou cahiers de l&apos;Église. L&apos;import gère l&apos;attribution automatique des matricules et le rattachement aux familles.
              </p>
            </div>
            <a
              href="/api/export/template"
              download
              className="inline-flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-colors shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger Modèle CSV</span>
            </a>
          </div>

          <form onSubmit={handlePreview} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center border-b border-slate-100 pb-3">
              <Upload className="w-4 h-4 mr-2 text-church-800" />
              Sélectionnez votre fichier complété
            </h3>

            <div className="border-2 border-dashed border-slate-300 hover:border-church-500 rounded-2xl p-8 text-center transition-colors">
              <input
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleFileChange}
                id="file-upload"
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <FileText className="w-12 h-12 text-slate-400 mb-2" />
                <span className="text-sm font-bold text-church-900">
                  {file ? file.name : 'Cliquez pour choisir le fichier CSV ou Excel'}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Formats supportés : .csv, .xlsx, .xls • Encodage UTF-8 recommandé
                </span>
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!file || loading}
                className="flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Vérification et analyse en cours...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Étape suivante : Analyser et Prévisualiser</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          ÉTAPE 2 : PRÉVISUALISATION & DÉTECTION DOUBLONS
          ═══════════════════════════════════════════════ */}
      {step === 2 && previewData && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center">
                <Eye className="w-5 h-5 mr-2 text-church-800" />
                Rapport d&apos;Analyse Préalable (Simulation)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Vérifiez les données avant d&apos;insérer dans la base officielle de l&apos;Église.
              </p>
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Changer de fichier</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Lignes analysées</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">{previewData.totalRows}</span>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Prêts à être importés</span>
              <span className="text-2xl font-black text-emerald-900 mt-1 block">{previewData.validCount}</span>
            </div>

            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
              <span className="text-[10px] font-bold uppercase text-amber-800 block">Doublons détectés</span>
              <span className="text-2xl font-black text-amber-900 mt-1 block">{previewData.duplicateCount}</span>
              <span className="text-[10px] text-amber-700">Seront ignorés</span>
            </div>

            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
              <span className="text-[10px] font-bold uppercase text-rose-800 block">Lignes en erreur</span>
              <span className="text-2xl font-black text-rose-900 mt-1 block">{previewData.errorCount}</span>
            </div>
          </div>

          {/* Échantillon des lignes prêtes */}
          {previewData.sampleValidRows.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Aperçu des 10 premiers fidèles valides :
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Nom & Prénom</th>
                      <th className="p-2.5">Genre</th>
                      <th className="p-2.5">Date Naissance</th>
                      <th className="p-2.5">Téléphone</th>
                      <th className="p-2.5">Famille assignée</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewData.sampleValidRows.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-900">{r.name}</td>
                        <td className="p-2.5 text-slate-600">{r.gender === 'FEMALE' ? 'Féminin' : 'Masculin'}</td>
                        <td className="p-2.5 text-slate-600">{r.birthDate}</td>
                        <td className="p-2.5 text-slate-600">{r.phone || '-'}</td>
                        <td className="p-2.5 text-church-800 font-semibold">{r.familyName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Alertes de doublons */}
          {previewData.duplicates.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                Doublons détectés ({previewData.duplicates.length}) — Non réimportés :
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-1 rounded-xl bg-amber-50/50 p-2 border border-amber-200 text-xs">
                {previewData.duplicates.map((dup, idx) => (
                  <div key={idx} className="p-2 bg-white rounded-lg border border-amber-200 text-amber-900 flex items-center justify-between">
                    <span>
                      <strong>Ligne {dup.row} ({dup.name}) :</strong> {dup.reason}
                    </span>
                    {dup.existingMatricule && (
                      <span className="font-mono text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                        {dup.existingMatricule}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Erreurs de format */}
          {previewData.errors.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                Lignes rejetées ({previewData.errors.length}) :
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-1 rounded-xl bg-rose-50/50 p-2 border border-rose-200 text-xs text-rose-800">
                {previewData.errors.map((err, idx) => (
                  <div key={idx} className="p-2 bg-white rounded-lg border border-rose-200">
                    <strong>Ligne {err.row} ({err.name}) :</strong> {err.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Boutons d'action */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={loading || previewData.validCount === 0}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enregistrement en cours...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirmer et Insérer ({previewData.validCount} fiches)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          ÉTAPE 3 : RÉSULTAT FINAL
          ═══════════════════════════════════════════════ */}
      {step === 3 && finalResult && (
        <div className="bg-white p-8 rounded-3xl border border-emerald-200 shadow-sm text-center space-y-6 animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900">Importation Réussie !</h3>
            <p className="text-xs text-slate-500">
              {finalResult.importedCount} fiches de membres ont été insérées et rattachées aux familles avec succès.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto text-xs text-left">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total traité</span>
              <p className="text-xl font-bold text-slate-900">{finalResult.totalRows}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800">Insérés avec matricule</span>
              <p className="text-xl font-bold text-emerald-900">{finalResult.importedCount}</p>
            </div>
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-800">Doublons ignorés</span>
              <p className="text-xl font-bold text-amber-900">{finalResult.duplicateCount}</p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleReset}
              className="inline-flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-colors"
            >
              <span>Importer un autre fichier</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
