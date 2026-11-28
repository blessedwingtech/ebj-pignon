'use client';

import React, { useState } from 'react';
import { Layers, Plus, Trash2, Users, Loader2, Sparkles, BookOpen } from 'lucide-react';

interface MinistryItem {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  _count?: {
    memberships: number;
    leaders: number;
  };
}

export default function MinistryManager({
  initialMinistries,
}: {
  initialMinistries: MinistryItem[];
}) {
  const [ministries, setMinistries] = useState(initialMinistries);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ministries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim() || undefined,
          description: description.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMinistries((prev) =>
          [...prev, { ...data, _count: { memberships: 0, leaders: 0 } }].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );
        setName('');
        setCode('');
        setDescription('');
      } else {
        setError(data.error || 'Erreur lors de la création du ministère.');
      }
    } catch (e) {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce ministère ?')) return;

    setDeletingId(id);
    setError(null);

    try {
      const res = await fetch(`/api/ministries?id=${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok) {
        setMinistries((prev) => prev.filter((m) => m.id !== id));
      } else {
        setError(data.error || 'Erreur lors de la suppression.');
      }
    } catch (e) {
      setError('Erreur réseau.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulaire d'ajout */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-church-800" />
          Ajouter un nouveau ministère ou groupe de service
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nom du ministère *
            </label>
            <input
              type="text"
              placeholder="ex: Chorale des Jeunes, Diaconat..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-church-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Code identifiant (optionnel)
            </label>
            <input
              type="text"
              placeholder="ex: CHORALE_JEUNES"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-church-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description / Missions
            </label>
            <input
              type="text"
              placeholder="Description des activités..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-church-600 outline-none"
            />
          </div>

          <div className="md:col-span-3 flex justify-end pt-1">
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-church-900 hover:bg-church-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Enregistrer le ministère</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Liste des ministères */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-church-50 text-church-900 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                Ministères & Groupes de Service ({ministries.length})
              </h4>
              <p className="text-xs text-slate-500">
                Ces ministères apparaissent directement dans le formulaire d&apos;inscription des membres
              </p>
            </div>
          </div>
        </div>

        {ministries.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            <Layers className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="font-medium text-slate-600">Aucun ministère créé pour le moment.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Utilisez le formulaire ci-dessus pour ajouter votre premier groupe ou département.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ministries.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-church-400 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{m.name}</span>
                    <span className="text-[10px] bg-church-100 text-church-900 px-2 py-0.5 rounded font-mono font-bold">
                      {m.code}
                    </span>
                  </div>
                  {m.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-200 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                    <Users className="w-3.5 h-3.5 text-church-700" />
                    <span>{m._count?.memberships || 0} membre(s) affecté(s)</span>
                  </span>

                  <button
                    onClick={() => handleDelete(m.id)}
                    disabled={deletingId === m.id}
                    className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Supprimer ce ministère"
                  >
                    {deletingId === m.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
