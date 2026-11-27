'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import {
  User, Phone, Mail, MapPin, Calendar, Home, CheckCircle,
  Briefcase, Layers, Loader2, Save, Heart, Shield, Droplets,
  CreditCard, MessageCircle,
} from 'lucide-react';

interface MemberEditFormProps {
  member: {
    id: string;
    firstName: string;
    lastName: string;
    maidenName: string | null;
    birthDate: string;
    gender: string;
    phone: string | null;
    secondaryPhone: string | null;
    email: string | null;
    address: string | null;
    neighborhoodId: string | null;
    neighborhood: string | null;
    maritalStatus: string;
    weddingDate: string | null;
    conversionDate: string | null;
    baptismDate: string | null;
    status: string;
    familyId: string | null;
    familyRole: string;
    notes: string | null;
    churchMembershipStatus: string;
    ageCategory: string;
    activitySector: string | null;
    occupationDetails: string | null;
    churchRole: string | null;
    bloodGroup: string | null;
    nationalId: string | null;
  };
  families: { id: string; name: string }[];
  ministries: { id: string; name: string }[];
  neighborhoods: { id: string; name: string }[];
  currentMinistryIds: string[];
  redirectPath: string;
}

export default function MemberEditForm({
  member, families, ministries, neighborhoods, currentMinistryIds, redirectPath,
}: MemberEditFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const formatDate = (d: string | null) => {
    if (!d) return '';
    return d.substring(0, 10);
  };

  const [formData, setFormData] = useState({
    firstName: member.firstName,
    lastName: member.lastName,
    maidenName: member.maidenName || '',
    birthDate: formatDate(member.birthDate),
    gender: member.gender,
    phone: member.phone || '',
    secondaryPhone: member.secondaryPhone || '',
    email: member.email || '',
    address: member.address || '',
    neighborhoodId: member.neighborhoodId || '',
    maritalStatus: member.maritalStatus,
    weddingDate: formatDate(member.weddingDate),
    conversionDate: formatDate(member.conversionDate),
    baptismDate: formatDate(member.baptismDate),
    status: member.status,
    familyId: member.familyId || '',
    familyRole: member.familyRole,
    notes: member.notes || '',
    churchMembershipStatus: member.churchMembershipStatus,
    ageCategory: member.ageCategory,
    activitySector: member.activitySector || '',
    occupationDetails: member.occupationDetails || '',
    churchRole: member.churchRole || '',
    bloodGroup: member.bloodGroup || '',
    nationalId: member.nationalId || '',
  });

  const [selectedMinistries, setSelectedMinistries] = useState<string[]>(currentMinistryIds);

  const handleMinistryToggle = (id: string) => {
    if (selectedMinistries.includes(id)) {
      setSelectedMinistries(selectedMinistries.filter((m) => m !== id));
    } else {
      setSelectedMinistries([...selectedMinistries, id]);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.birthDate) {
      setError('Nom, prénom et date de naissance sont obligatoires.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ministryIds: selectedMinistries,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la mise à jour');
      }

      setSuccess(true);
      setTimeout(() => router.push(redirectPath), 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const isChild = formData.ageCategory === 'CHILD';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-xl">
          ✅ Dossier mis à jour avec succès ! Redirection...
        </div>
      )}

      {/* Section 1 — Identité */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <User className="w-4 h-4 mr-2 text-church-700" />
          1. {t('firstName')} & {t('lastName')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('lastName')} *</label>
            <input type="text" value={formData.lastName} onChange={(e) => handleChange('lastName', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-church-500 focus:border-church-500" required />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('firstName')} *</label>
            <input type="text" value={formData.firstName} onChange={(e) => handleChange('firstName', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-church-500 focus:border-church-500" required />
          </div>
          {formData.gender === 'FEMALE' && !isChild && (
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('maidenName')}</label>
              <input type="text" value={formData.maidenName} onChange={(e) => handleChange('maidenName', e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-church-500 focus:border-church-500" />
            </div>
          )}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('birthDate')} *</label>
            <input type="date" value={formData.birthDate} onChange={(e) => handleChange('birthDate', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-church-500 focus:border-church-500" required />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('gender')}</label>
            <select value={formData.gender} onChange={(e) => handleChange('gender', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-church-500">
              <option value="MALE">{t('gender_MALE')}</option>
              <option value="FEMALE">{t('gender_FEMALE')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2 — Contact */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <Phone className="w-4 h-4 mr-2 text-church-700" />
          2. {isChild ? 'Contact & Parents' : 'Contact'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('phone')}</label>
            <input type="tel" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('whatsappPhone')}</label>
            <input type="tel" value={formData.secondaryPhone} onChange={(e) => handleChange('secondaryPhone', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('email')}</label>
            <input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('address')}</label>
            <input type="text" value={formData.address} onChange={(e) => handleChange('address', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('neighborhood')}</label>
            <select value={formData.neighborhoodId} onChange={(e) => handleChange('neighborhoodId', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="">— Sélectionner —</option>
              {neighborhoods.map((n) => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 3 — Statut Église */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <CheckCircle className="w-4 h-4 mr-2 text-church-700" />
          3. {t('churchStatus')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('churchStatus')}</label>
            <select value={formData.churchMembershipStatus} onChange={(e) => handleChange('churchMembershipStatus', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="BAPTIZED_MEMBER">{t('churchStatus_BAPTIZED_MEMBER')}</option>
              <option value="NON_BAPTIZED_MEMBER">{t('churchStatus_NON_BAPTIZED_MEMBER')}</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('ageCategory')}</label>
            <select value={formData.ageCategory} onChange={(e) => handleChange('ageCategory', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="ADULT">{t('age_ADULT')}</option>
              <option value="YOUTH">{t('age_YOUTH')}</option>
              <option value="CHILD">{t('age_CHILD')}</option>
            </select>
          </div>
          {!isChild ? (
            <>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('maritalStatus')}</label>
                <select value={formData.maritalStatus} onChange={(e) => handleChange('maritalStatus', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
                  <option value="SINGLE">{t('marital_SINGLE')}</option>
                  <option value="MARRIED">{t('marital_MARRIED')}</option>
                  <option value="WIDOWED">{t('marital_WIDOWED')}</option>
                  <option value="DIVORCED">{t('marital_DIVORCED')}</option>
                  <option value="COMMON_LAW">{t('marital_COMMON_LAW')}</option>
                  <option value="ENGAGED">{t('marital_ENGAGED')}</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('conversionDate')}</label>
                <input type="date" value={formData.conversionDate} onChange={(e) => handleChange('conversionDate', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('baptismDate')}</label>
                <input type="date" value={formData.baptismDate} onChange={(e) => handleChange('baptismDate', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('weddingDate')}</label>
                <input type="date" value={formData.weddingDate} onChange={(e) => handleChange('weddingDate', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('churchRole')}</label>
                <input type="text" value={formData.churchRole} onChange={(e) => handleChange('churchRole', e.target.value)}
                  placeholder="Diacre, Choriste, Moniteur..." className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
            </>
          ) : (
            <div>
              <label className="text-[11px] font-bold text-purple-900 uppercase block mb-1">Tranche d&apos;âge EDD</label>
              <select value={formData.churchRole} onChange={(e) => handleChange('churchRole', e.target.value)}
                className="w-full border border-purple-300 bg-purple-50/60 rounded-xl px-3 py-2.5 text-sm font-medium">
                <option value="Pouponnière (0 - 2 ans)">Pouponnière (0 - 2 ans)</option>
                <option value="Éveil (3 - 5 ans)">Éveil (3 - 5 ans)</option>
                <option value="Primaires (6 - 8 ans)">Primaires (6 - 8 ans)</option>
                <option value="Juniors (9 - 11 ans)">Juniors (9 - 11 ans)</option>
                <option value="Ados (12 - 14 ans)">Ados (12 - 14 ans)</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Section 4 — Situation Sociale ou Scolarité */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <Briefcase className="w-4 h-4 mr-2 text-church-700" />
          {isChild ? '4. Scolarité & Santé' : `4. ${t('activitySector')}`}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {!isChild ? (
            <>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('activitySector')}</label>
                <select value={formData.activitySector} onChange={(e) => handleChange('activitySector', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
                  <option value="">— Sélectionner —</option>
                  <option value="COMMERCE">{t('act_COMMERCE')}</option>
                  <option value="FARMER">{t('act_FARMER')}</option>
                  <option value="STUDENT_SCHOOL">{t('act_STUDENT_SCHOOL')}</option>
                  <option value="STUDENT_UNIVERSITY">{t('act_STUDENT_UNIVERSITY')}</option>
                  <option value="EMPLOYEE">{t('act_EMPLOYEE')}</option>
                  <option value="OTHER">{t('act_OTHER')}</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('occupationDetails')}</label>
                <input type="text" value={formData.occupationDetails} onChange={(e) => handleChange('occupationDetails', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('nationalId')}</label>
                <input type="text" value={formData.nationalId} onChange={(e) => handleChange('nationalId', e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
            </>
          ) : (
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">École ou garderie</label>
              <input type="text" value={formData.occupationDetails} onChange={(e) => handleChange('occupationDetails', e.target.value)}
                placeholder="ex: Collège Chrétien de Pignon, 3e AF" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
            </div>
          )}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">{t('bloodGroup')}</label>
            <select value={formData.bloodGroup} onChange={(e) => handleChange('bloodGroup', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="">— Sélectionner —</option>
              {bloodGroups.map((bg) => (<option key={bg} value={bg}>{bg}</option>))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Statut Membre</label>
            <select value={formData.status} onChange={(e) => handleChange('status', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="ACTIVE">Actif</option>
              <option value="STUDYING_WORKING_AWAY">Étude/Travail ailleurs</option>
              <option value="TRANSFERRED">Transféré</option>
              <option value="INACTIVE">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5 — Famille */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <Home className="w-4 h-4 mr-2 text-church-700" />
          5. Famille
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Foyer</label>
            <select value={formData.familyId} onChange={(e) => handleChange('familyId', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="">— Aucun —</option>
              {families.map((f) => (<option key={f.id} value={f.id}>{f.name}</option>))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Rôle familial</label>
            <select value={formData.familyRole} onChange={(e) => handleChange('familyRole', e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="HEAD">Chef de famille</option>
              <option value="SPOUSE">Conjoint(e)</option>
              <option value="CHILD">Enfant</option>
              <option value="OTHER">Autre</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
            {isChild ? 'Remarques de Santé & Allergies (Confidentiel)' : 'Notes / Remarques'}
          </label>
          <textarea value={formData.notes} onChange={(e) => handleChange('notes', e.target.value)}
            rows={2} placeholder={isChild ? "Allergies, traitement médical ou consignes particulières..." : ""}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
        </div>
      </div>

      {/* Section 6 — Ministères */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center border-b border-slate-100 pb-3">
          <Layers className="w-4 h-4 mr-2 text-church-700" />
          6. Ministères
        </h3>
        <div className="flex flex-wrap gap-2">
          {ministries.map((m) => (
            <button key={m.id} type="button" onClick={() => handleMinistryToggle(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                selectedMinistries.includes(m.id)
                  ? 'bg-church-900 text-white border-church-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}>
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* Bouton de soumission */}
      <div className="flex items-center justify-end space-x-3">
        <button type="button" onClick={() => router.back()}
          className="px-5 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
          {t('cancel')}
        </button>
        <button type="submit" disabled={loading}
          className="flex items-center space-x-2 px-6 py-2.5 bg-church-900 hover:bg-church-800 text-white font-bold rounded-xl text-xs shadow-sm transition-colors disabled:opacity-50">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{loading ? 'Mise à jour...' : t('save')}</span>
        </button>
      </div>
    </form>
  );
}
