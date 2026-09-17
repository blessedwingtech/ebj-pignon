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
} from 'lucide-react';

export default function ImportManager() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    totalRows: number;
    importedCount: number;
    errorCount: number;
    errors: { row: number; name: string; message: string }[];
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setResult({
          success: false,
          totalRows: 0,
          importedCount: 0,
          errorCount: 1,
          errors: [{ row: 0, name: 'Erreur', message: data.error || 'Erreur lors de l\'import.' }],
        });
      }
    } catch (err) {
      setResult({
        success: false,
        totalRows: 0,
        importedCount: 0,
        errorCount: 1,
        errors: [{ row: 0, name: 'Réseau', message: 'Erreur de connexion au serveur.' }],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Téléchargement du modèle de reprise de données */}
      <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-amber-950 text-sm flex items-center">
            <FileSpreadsheet className="w-4 h-4 mr-2 text-amber-700" />
            1. Télécharger le modèle de saisie des dossiers existants
          </h3>
          <p className="text-xs text-amber-800 mt-1">
            Utilisez ce modèle pré-formaté pour saisir ou copier les fiches cartonnées et registres papier de l&apos;église.
          </p>
        </div>
        <a
          href="/api/export/template"
          download
          className="inline-flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Télécharger Modèle CSV</span>
        </a>
      </div>

      {/* Zone de téléchargement du fichier */}
      <form onSubmit={handleImport} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center border-b border-slate-100 pb-3">
          <Upload className="w-4 h-4 mr-2 text-church-800" />
          2. Importer le fichier complété (CSV ou Excel .xlsx)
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
              {file ? file.name : 'Cliquez pour sélectionner votre fichier CSV ou Excel'}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              Formats acceptés : .csv, .xlsx, .xls • Encodage UTF-8 recommandé
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!file || loading}
            className="flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Importation et vérification des doublons...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Lancer la migration des dossiers</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Rapport d'importation détaillé */}
      {result && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            Rapport d&apos;Importation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total lignes</span>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{result.totalRows}</p>
            </div>

            <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800">Dossiers créés avec succès</span>
              <p className="text-2xl font-black text-emerald-900 mt-0.5">{result.importedCount}</p>
            </div>

            <div className={`p-3.5 rounded-xl border ${result.errorCount > 0 ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
              <span className="text-[10px] uppercase font-bold">Erreurs / Doublons ignorés</span>
              <p className="text-2xl font-black mt-0.5">{result.errorCount}</p>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="mt-4 space-y-2">
              <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block">
                Détail des anomalies rencontrées :
              </span>
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-2 text-xs">
                {result.errors.map((err, idx) => (
                  <div key={idx} className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 text-rose-800 flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <span className="font-bold">Ligne {err.row} ({err.name}) : </span>
                      <span>{err.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
