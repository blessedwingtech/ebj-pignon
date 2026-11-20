'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Users, Loader2 } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

interface NeighborhoodItem {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  _count?: {
    members: number;
  };
}

export default function NeighborhoodManager({
  initialNeighborhoods,
}: {
  initialNeighborhoods: NeighborhoodItem[];
}) {
  const { t } = useTranslation();
  const [neighborhoods, setNeighborhoods] = useState(initialNeighborhoods);
  const [name, setName] = useState('');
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
      const res = await fetch('/api/neighborhoods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        setNeighborhoods((prev) => [...prev, { ...data, _count: { members: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
        setName('');
        setDescription('');
      } else {
        setError(data.error || 'Erreur lors de la création du quartier.');
      }
    } catch (e) {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce quartier ?')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/neighborhoods?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        setNeighborhoods((prev) => prev.filter((n) => n.id !== id));
      } else {
        alert(data.error || 'Erreur lors de la suppression.');
      }
    } catch (e) {
      alert('Erreur réseau.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulaire d'ajout rapide */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center">
          <Plus className="w-4 h-4 mr-2 text-church-800" />
          Ajouter un nouveau quartier de Pignon
        </h3>

        {error && (
          <div className="mb-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nom du quartier *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex: Lacoste, Savane Plate..."
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description / repère</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ex: Zone nord, après le pont..."
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2 bg-church-800 text-white text-xs font-bold rounded-xl hover:bg-church-900 transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{t('save')}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Liste des quartiers */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center">
            <MapPin className="w-4 h-4 mr-2 text-church-800" />
            {t('neighborhoods')} ({neighborhoods.length})
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {neighborhoods.map((n) => {
            const memberCount = n._count?.members ?? 0;
            const isDeleting = deletingId === n.id;

            return (
              <div
                key={n.id}
                className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/80 transition-colors"
              >
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{n.name}</h4>
                  {n.description && (
                    <p className="text-xs text-slate-500">{n.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                    <Users className="w-3 h-3 text-slate-400" />
                    <span>{memberCount} membre(s)</span>
                  </span>

                  <button
                    onClick={() => handleDelete(n.id)}
                    disabled={isDeleting || memberCount > 0}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                    title={memberCount > 0 ? "Impossible de supprimer : des membres y sont rattachés" : "Supprimer le quartier"}
                  >
                    {isDeleting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
