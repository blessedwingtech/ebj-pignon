'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Home,
  CheckCircle,
  Briefcase,
  Layers,
  Loader2,
  Save,
} from 'lucide-react';

interface MemberCreateFormProps {
  families: { id: string; name: string }[];
  ministries: { id: string; name: string }[];
  redirectPath: string;
}

export default function MemberCreateForm({
  families,
  ministries,
  redirectPath,
}: MemberCreateFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    maidenName: '',
    birthDate: '',
    gender: 'MALE',
    phone: '',
    secondaryPhone: '',
    email: '',
    address: '',
    neighborhood: 'Centre-ville',
    maritalStatus: 'SINGLE',
    weddingDate: '',
    conversionDate: '',
    baptismDate: '',
    status: 'ACTIVE',
    familyId: '',
    newFamilyName: '',
    familyRole: 'HEAD',
    notes: '',
  });

  const [selectedMinistries, setSelectedMinistries] = useState<string[]>([]);

  const handleMinistryToggle = (id: string) => {
    if (selectedMinistries.includes(id)) {
      setSelectedMinistries(selectedMinistries.filter((m) => m !== id));
    } else {
      setSelectedMinistries([...selectedMinistries, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.birthDate) {
      setError('Nom, prénom et date de naissance obligatoires.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ministryIds: selectedMinistries,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push(redirectPath);
        router.refresh();
      } else {
        setError(data.error || 'Erreur lors de la création.');
      }
    } catch (err) {
      setError('Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* 1. État Civil & Identité */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <User className="w-4 h-4 mr-2 text-church-800" />
          1. Identité & État Civil
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Prénom *</label>
            <input
              type="text"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              placeholder="ex: Jean"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nom de famille *</label>
            <input
              type="text"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              placeholder="ex: Desrosiers"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nom de jeune fille (si mariée)</label>
            <input
              type="text"
              value={formData.maidenName}
              onChange={(e) => setFormData({ ...formData, maidenName: e.target.value })}
              placeholder="Optionnel"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Date de naissance *</label>
            <input
              type="date"
              required
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Sexe *</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="MALE">Homme (Masculin)</option>
              <option value="FEMALE">Femme (Féminin)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Statut matrimonial</label>
            <select
              value={formData.maritalStatus}
              onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="SINGLE">Célibataire</option>
              <option value="MARRIED">Marié(e)</option>
              <option value="WIDOWED">Veuf / Veuve</option>
              <option value="DIVORCED">Divorcé(e)</option>
            </select>
          </div>
        </div>

        {formData.maritalStatus === 'MARRIED' && (
          <div className="sm:w-1/3">
            <label className="block text-xs font-bold text-slate-700 mb-1">Date de mariage</label>
            <input
              type="date"
              value={formData.weddingDate}
              onChange={(e) => setFormData({ ...formData, weddingDate: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        )}
      </div>

      {/* 2. Coordonnées & Quartier de Pignon */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <MapPin className="w-4 h-4 mr-2 text-church-800" />
          2. Coordonnées & Quartier
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone principal</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="ex: +509 3700-0000"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone secondaire (WhatsApp)</label>
            <input
              type="text"
              value={formData.secondaryPhone}
              onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
              placeholder="Optionnel"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Optionnel"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Quartier (Pignon)</label>
            <select
              value={formData.neighborhood}
              onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="Centre-ville">Centre-ville</option>
              <option value="Savane Plate">Savane Plate</option>
              <option value="Guichard">Guichard</option>
              <option value="Barrière Battant">Barrière Battant</option>
              <option value="Pignon Haut">Pignon Haut</option>
              <option value="La Belle Mère">La Belle Mère</option>
              <option value="Autre commune / Extérieur">Autre commune / Extérieur</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Adresse précise / Repère</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="ex: Rue Principale, en face du dispensaire"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* 3. Parcours Spirituel & Statut de Mobilité */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <CheckCircle className="w-4 h-4 mr-2 text-church-800" />
          3. Parcours Spirituel & Statut
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Date de conversion</label>
            <input
              type="date"
              value={formData.conversionDate}
              onChange={(e) => setFormData({ ...formData, conversionDate: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Date de baptême par immersion</label>
            <input
              type="date"
              value={formData.baptismDate}
              onChange={(e) => setFormData({ ...formData, baptismDate: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Statut dans l&apos;Église</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ACTIVE">Actif (sur place à Pignon)</option>
              <option value="STUDYING_WORKING_AWAY">En études ou travail ailleurs (Mobilité)</option>
              <option value="TRANSFERRED">Transféré vers une autre église</option>
              <option value="INACTIVE">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Rattachement Familial */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Home className="w-4 h-4 mr-2 text-church-800" />
          4. Foyer & Famille
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Choisir une famille existante</label>
            <select
              value={formData.familyId}
              onChange={(e) => setFormData({ ...formData, familyId: e.target.value, newFamilyName: '' })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="">-- Aucune / Créer nouvelle ci-contre --</option>
              {families.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">OU Nouvelle Famille (Nom du foyer)</label>
            <input
              type="text"
              disabled={!!formData.familyId}
              value={formData.newFamilyName}
              onChange={(e) => setFormData({ ...formData, newFamilyName: e.target.value })}
              placeholder="ex: Famille Desrosiers"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Rôle dans la famille</label>
            <select
              value={formData.familyRole}
              onChange={(e) => setFormData({ ...formData, familyRole: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="HEAD">Chef de famille</option>
              <option value="SPOUSE">Conjoint(e)</option>
              <option value="CHILD">Enfant</option>
              <option value="OTHER">Autre parent rattaché</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Inscription aux Ministères */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Layers className="w-4 h-4 mr-2 text-church-800" />
          5. Participation aux Ministères
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ministries.map((m) => {
            const isChecked = selectedMinistries.includes(m.id);
            return (
              <label
                key={m.id}
                className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                  isChecked ? 'bg-church-50 border-church-400 font-bold text-church-950' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleMinistryToggle(m.id)}
                  className="rounded text-church-900 focus:ring-church-600"
                />
                <span>{m.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Bouton de validation */}
      <div className="flex items-center justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Création du dossier en cours...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Créer le dossier & Générer la carte</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
