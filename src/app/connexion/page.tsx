'use client';

import React, { useState, Suspense, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Church, Lock, Phone, Mail, AlertCircle, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');
  const { data: session, status } = useSession();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getDestinationUrl = (role?: string, isLogistics?: boolean, email?: string | null) => {
    if (callbackUrl && callbackUrl !== '/' && callbackUrl !== '/connexion') {
      return callbackUrl;
    }
    if (role === 'PASTOR_COUNCIL') return '/pasteur';
    if (role === 'ADMIN') return '/admin';
    if (isLogistics) return '/logistique';
    if (role === 'SECRETARY') return '/secretariat/membres';
    if (role === 'CHILDREN_SECRETARY') return '/secretariat/enfants/membres';
    if (role === 'MINISTRY_LEADER') return '/ministere';
    return '/espace-membre';
  };

  // Redirection immédiate si déjà connecté
  useEffect(() => {
    if (status === 'authenticated' && session?.user && !isSuccess) {
      setIsSuccess(true);
      const role = (session.user as any)?.role;
      const isLogistics = (session.user as any)?.isLogisticsManager;
      const email = session.user?.email;
      const dest = getDestinationUrl(role, isLogistics, email);
      router.replace(dest);
    }
  }, [status, session, isSuccess, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError('Veuillez renseigner votre identifiant et mot de passe.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await signIn('credentials', {
        identifier,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Identifiant ou mot de passe incorrect.');
        setLoading(false);
      } else {
        // Succès immédiat : afficher l'état de redirection et naviguer sans rechargement complet
        setIsSuccess(true);
        try {
          const sessionRes = await fetch('/api/auth/session');
          const sessionData = await sessionRes.json();
          const userRole = sessionData?.user?.role;
          const isLogistics = sessionData?.user?.isLogisticsManager;
          const userEmail = sessionData?.user?.email;
          const dest = getDestinationUrl(userRole, isLogistics, userEmail);
          router.replace(dest);
          router.refresh();
        } catch {
          router.replace('/espace-membre');
          router.refresh();
        }
      }
    } catch (err) {
      setError('Erreur réseau. Veuillez réessayer.');
      setLoading(false);
    }
  };

  const handleQuickFill = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
  };

  if (isSuccess || status === 'authenticated') {
    return (
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-8 sm:p-10 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          Connexion Réussie
        </h2>
        <p className="text-xs text-slate-500 mt-2 font-medium">
          Bienvenue sur le SIG-EBJP. Chargement de votre espace de travail...
        </p>
        <div className="flex items-center justify-center gap-2.5 mt-6 text-church-900 font-bold text-xs bg-church-50 py-2.5 px-4 rounded-xl border border-church-200">
          <Loader2 className="w-4 h-4 animate-spin text-church-800" />
          <span>Accès sécurisé en cours...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 p-7 sm:p-9 relative overflow-hidden">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-gold-500 to-amber-300 text-church-950 flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Church className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Portail SIG-EBJP
        </h1>
        <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto">
          Église Baptiste Jérusalem de Pignon • Connectez-vous avec votre email, téléphone ou matricule (code d&apos;accès)
        </p>
      </div>

      {error && (
        <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-xl flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Identifiant (Email, Téléphone ou Matricule)
          </label>
          <div className="relative">
            <input
              type="text"
              required
              autoComplete="off"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="ex: admin@ebjpignon.org"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white transition-all text-slate-900"
            />
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Mot de passe ou Code d&apos;accès
            </label>
            <Link
              href="/mot-de-passe-oublie"
              className="text-[11px] font-bold text-church-800 hover:text-church-950 transition-colors"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative">
            <input
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white transition-all text-slate-900"
            />
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex items-center justify-center space-x-2 bg-church-900 hover:bg-church-800 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl shadow-lg transition-all text-sm disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connexion en cours...</span>
            </>
          ) : (
            <>
              <span>Accéder à mon espace</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Comptes de test pour démonstration (uniquement en développement) */}
      {process.env.NODE_ENV !== 'production' && (
      <div className="mt-8 pt-5 border-t border-slate-100">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
          Accès Rapides de Démonstration (Seed)
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleQuickFill('admin@ebjpignon.org', 'Admin2026!')}
            className="col-span-2 p-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-900 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">⚡ 0. Administrateur Global</span>
            <span className="text-[10px] text-red-700">Gestion globale, création des comptes staff & membres de l&apos;Église</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('pasteur@ebjpignon.org', 'Pasteur2026!')}
            className="p-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">1. Pasteur</span>
            <span className="text-[10px] text-amber-700">Comité & Direction Ecclésiale</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('secretariat@ebjpignon.org', 'Secretariat2026!')}
            className="p-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">2. Secrétariat</span>
            <span className="text-[10px] text-blue-700">Dossiers & Registres</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('edd.secretaire@ebjpignon.org', 'Secretariat2026!')}
            className="p-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">3. Département des Enfants</span>
            <span className="text-[10px] text-purple-700">Direction & Fiches Enfants</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('jeunesse@ebjpignon.org', 'Jeunesse2026!')}
            className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">4. Resp. Ministère</span>
            <span className="text-[10px] text-emerald-700">La Jeunesse / JEP</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('logistique@ebjpignon.org', 'Secretariat2026!')}
            className="col-span-2 p-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400 text-amber-950 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">🚚 5. Responsable Logistique</span>
            <span className="text-[10px] text-amber-800">Anniversaires, vœux WhatsApp, affiches HD & calendrier annuel</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('EBJP-2019-0030', 'EBJP-2019-0030')}
            className="col-span-2 p-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 rounded-lg text-left transition-colors"
          >
            <span className="font-bold block">6. Accès Membre (Code d&apos;accès / Matricule)</span>
            <span className="text-[10px] text-slate-600">Jean Desrosiers • Connexion directe par Matricule</span>
          </button>
        </div>
      </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-6 px-4">
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement du formulaire...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
