import React from 'react';
import { Church, Loader2 } from 'lucide-react';

export default function GlobalLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 space-y-4 animate-pulse">
      <div className="relative">
        <div className="w-16 h-16 rounded-3xl bg-church-900 text-gold-300 flex items-center justify-center shadow-lg border-2 border-gold-400/40">
          <Church className="w-9 h-9" />
        </div>
        <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-md">
          <Loader2 className="w-4 h-4 text-church-800 animate-spin" />
        </div>
      </div>
      <div className="text-center space-y-1">
        <h3 className="text-sm font-bold text-slate-800">
          Chargement des données ecclésiales...
        </h3>
        <p className="text-xs text-slate-400">
          SIG-EBJP • Église Baptiste Jérusalem de Pignon
        </p>
      </div>

      {/* Squelette de cartes */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        <div className="h-28 bg-slate-200/70 rounded-2xl"></div>
        <div className="h-28 bg-slate-200/70 rounded-2xl"></div>
        <div className="h-28 bg-slate-200/70 rounded-2xl"></div>
      </div>
    </div>
  );
}
