'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, Mail, MapPin, Loader2, Save, CheckCircle2 } from 'lucide-react';

interface MemberProfileEditorProps {
  initialPhone?: string | null;
  initialSecondaryPhone?: string | null;
  initialAddress?: string | null;
  initialEmail?: string | null;
}

export default function MemberProfileEditor({
  initialPhone,
  initialSecondaryPhone,
  initialAddress,
  initialEmail,
}: MemberProfileEditorProps) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialPhone || '');
  const [secondaryPhone, setSecondaryPhone] = useState(initialSecondaryPhone || '');
  const [address, setAddress] = useState(initialAddress || '');
  const [email, setEmail] = useState(initialEmail || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch('/api/member/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, secondaryPhone, address, email }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-bold text-slate-900 text-sm">
          Mettre à jour mes coordonnées
        </h3>
        {success && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Coordonnées enregistrées !
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block text-slate-700 font-bold mb-1">Téléphone d&apos;appel</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+509 ..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Numéro WhatsApp</label>
          <input
            type="text"
            value={secondaryPhone}
            onChange={(e) => setSecondaryPhone(e.target.value)}
            placeholder="+509 ..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre.email@..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Adresse de résidence</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Rue, quartier, repère..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={loading}
          className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>Enregistrer les modifications</span>
        </button>
      </div>
    </form>
  );
}
