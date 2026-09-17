'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Sparkles, Loader2 } from 'lucide-react';

interface ServiceCheckinButtonProps {
  memberId: string;
  activeService: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: string | Date;
  } | null;
  initialCheckedIn: boolean;
}

export default function ServiceCheckinButton({
  memberId,
  activeService,
  initialCheckedIn,
}: ServiceCheckinButtonProps) {
  const [isCheckedIn, setIsCheckedIn] = useState(initialCheckedIn);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!activeService) {
    return (
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-5 text-slate-600 flex items-center space-x-3">
        <Clock className="w-6 h-6 text-slate-400 shrink-0" />
        <div>
          <h4 className="text-sm font-semibold text-slate-800">Aucun culte en cours de pointage</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Le bouton d&apos;auto-pointage de présence s&apos;activera automatiquement pendant les heures de culte (dimanche et réunions de semaine).
          </p>
        </div>
      </div>
    );
  }

  const handleCheckin = async () => {
    if (isCheckedIn || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          serviceId: activeService.id,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setIsCheckedIn(true);
        setMessage('Votre présence a été enregistrée avec succès ! Merci de votre fidélité.');
      } else {
        setMessage(data.error || 'Une erreur est survenue lors de l\'enregistrement.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-church-900 to-church-950 text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-church-800 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
              Culte en cours / Pointage ouvert
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold mt-1 text-white">
            {activeService.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-church-200 mt-1.5">
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1 text-gold-400" />
              {activeService.startTime} - {activeService.endTime}
            </span>
            <span className="flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1 text-gold-400" />
              Sanctuaire EBJP, Pignon
            </span>
          </div>
        </div>

        <div>
          {isCheckedIn ? (
            <div className="flex items-center space-x-2 bg-emerald-600/90 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md border border-emerald-400">
              <CheckCircle2 className="w-5 h-5 text-emerald-100" />
              <span>Présence confirmée ✓</span>
            </div>
          ) : (
            <button
              onClick={handleCheckin}
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-church-950 px-6 py-3.5 rounded-xl font-extrabold text-sm sm:text-base shadow-lg shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-church-950" />
                  <span>Je suis présent(e)</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className={`mt-3 text-xs p-3 rounded-xl border ${isCheckedIn ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200' : 'bg-rose-950/60 border-rose-700 text-rose-200'}`}>
          {message}
        </div>
      )}
    </div>
  );
}
