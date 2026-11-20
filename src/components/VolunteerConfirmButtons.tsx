'use client';

import React, { useState } from 'react';
import { Check, X, Loader2 } from 'lucide-react';

interface VolunteerConfirmButtonsProps {
  planId: string;
  currentStatus: string;
}

export default function VolunteerConfirmButtons({ planId, currentStatus }: VolunteerConfirmButtonsProps) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (newStatus: 'CONFIRMED' | 'DECLINED') => {
    setLoading(true);
    try {
      const res = await fetch('/api/planning', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader2 className="w-4 h-4 animate-spin text-gold-300" />;
  }

  if (status === 'CONFIRMED') {
    return (
      <span className="flex items-center space-x-1 bg-emerald-500/30 text-emerald-200 px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0">
        <Check className="w-3.5 h-3.5" />
        <span>Confirmé</span>
      </span>
    );
  }

  if (status === 'DECLINED') {
    return (
      <span className="flex items-center space-x-1 bg-rose-500/30 text-rose-200 px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0">
        <X className="w-3.5 h-3.5" />
        <span>Indisponible</span>
      </span>
    );
  }

  return (
    <div className="flex items-center space-x-1.5 shrink-0">
      <button
        onClick={() => handleConfirm('CONFIRMED')}
        className="flex items-center space-x-1 bg-emerald-500 hover:bg-emerald-400 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors"
      >
        <Check className="w-3.5 h-3.5" />
        <span>Je confirme</span>
      </button>
      <button
        onClick={() => handleConfirm('DECLINED')}
        className="flex items-center space-x-1 bg-rose-500/70 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors"
      >
        <X className="w-3.5 h-3.5" />
        <span>Indisponible</span>
      </button>
    </div>
  );
}
