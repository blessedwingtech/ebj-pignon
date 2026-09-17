'use client';

import React, { useState } from 'react';
import { Cake, Sparkles, X, Heart } from 'lucide-react';

interface BirthdayGreetingBannerProps {
  memberName: string;
  age?: number;
}

export default function BirthdayGreetingBanner({ memberName, age }: BirthdayGreetingBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-gold-500 to-amber-600 text-church-950 p-5 rounded-2xl shadow-xl border-2 border-gold-300 mb-6 animate-fade-in">
      <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
      <div className="absolute top-2 right-12 text-white/30">
        <Sparkles className="w-12 h-12" />
      </div>

      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-white text-gold-600 rounded-xl shadow-md shrink-0">
            <Cake className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-church-950 text-gold-300 text-xs uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full">
                Joyeux Anniversaire !
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-church-950 mt-1">
              Bonne fête, {memberName} !
            </h3>
            <p className="text-sm text-church-900 mt-1 max-w-2xl font-medium leading-relaxed">
              Toute la communauté pastorale et les frères et sœurs de l&apos;Église Baptiste Jérusalem de Pignon rendent grâce à Dieu avec vous en ce jour béni {age ? `marquant vos ${age} ans` : ''}. Que la paix du Christ et Sa faveur abondent sur vous tout au long de cette nouvelle année de vie !
            </p>
            <p className="text-xs font-bold text-church-950/80 italic mt-2 flex items-center">
              <Heart className="w-3.5 h-3.5 mr-1 text-church-950" /> « Enseigne-nous à bien compter nos jours, afin que notre cœur acquière de la sagesse. » — Psaume 90:12
            </p>
          </div>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="text-church-950/70 hover:text-church-950 p-1.5 rounded-lg hover:bg-white/30 transition-colors shrink-0 ml-2"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
