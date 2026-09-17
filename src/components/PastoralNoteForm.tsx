'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Plus, Loader2 } from 'lucide-react';

export default function PastoralNoteForm({ memberId }: { memberId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/pastoral-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, title, content, isConfidential: true }),
      });

      if (res.ok) {
        setTitle('');
        setContent('');
        setOpen(false);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || 'Erreur lors de l\'enregistrement.');
      }
    } catch (e) {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center space-x-1.5 text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-lg shadow-sm transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Nouvelle note de suivi</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 mt-3 space-y-3">
      <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-900">
        <Lock className="w-3.5 h-3.5 text-amber-700" />
        <span>Ajouter une note pastorale confidentielle</span>
      </div>

      {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

      <div>
        <input
          type="text"
          required
          placeholder="Objet de la visite / entretien / note"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      <div>
        <textarea
          required
          rows={3}
          placeholder="Détails du suivi spirituel ou pastoral..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      <div className="flex items-center justify-end space-x-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs font-semibold text-slate-500 hover:text-slate-700 px-3 py-1.5"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="text-xs font-bold bg-amber-700 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg shadow-sm disabled:opacity-50 flex items-center space-x-1"
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
          <span>Enregistrer la note</span>
        </button>
      </div>
    </form>
  );
}
