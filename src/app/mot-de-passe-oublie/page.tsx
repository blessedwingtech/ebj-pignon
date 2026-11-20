'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, Loader2, CheckCircle, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resetLink, setResetLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setResetLink(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        if (data.resetLink) {
          setResetLink(data.resetLink);
        }
      } else {
        setError(data.error || 'Erreur lors de la demande.');
      }
    } catch (e) {
      setError('Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <div>
          <Link
            href="/connexion"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Retour à la connexion</span>
          </Link>

          <div className="w-12 h-12 bg-church-50 text-church-800 rounded-2xl flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Mot de passe oublié ?
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Saisissez l&apos;adresse email de votre compte pour réinitialiser votre accès.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
            {error}
          </div>
        )}

        {message && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-900">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Demande transmise</span>
            </div>
            <p>{message}</p>
            {resetLink && (
              <div className="mt-3 pt-3 border-t border-emerald-200">
                <p className="text-[11px] text-emerald-700 mb-1.5 font-bold">Lien direct de réinitialisation :</p>
                <Link
                  href={resetLink}
                  className="inline-block px-3 py-1.5 bg-emerald-700 text-white font-bold rounded-lg text-xs hover:bg-emerald-800 transition-colors"
                >
                  Définir un nouveau mot de passe &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Adresse email enregistrée *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex: pasteur@ebjpignon.org"
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-church-800 text-white text-xs font-bold rounded-xl hover:bg-church-900 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>Envoyer le lien de réinitialisation</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
