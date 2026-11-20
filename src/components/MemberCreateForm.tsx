'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n/LanguageContext';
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
  Heart,
  Shield,
  Droplets,
  CreditCard,
  MessageCircle,
} from 'lucide-react';

interface MemberCreateFormProps {
  families: { id: string; name: string }[];
  ministries: { id: string; name: string }[];
  neighborhoods: { id: string; name: string }[];
  redirectPath: string;
}

export default function MemberCreateForm({
  families,
  ministries,
  neighborhoods,
  redirectPath,
}: MemberCreateFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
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
    neighborhoodId: '',
    maritalStatus: 'SINGLE',
    weddingDate: '',
    conversionDate: '',
    baptismDate: '',
    status: 'ACTIVE',
    familyId: '',
    newFamilyName: '',
    familyRole: 'HEAD',
    notes: '',
    // Nouveaux champs fiche papier
    churchMembershipStatus: 'BAPTIZED_MEMBER',
    ageCategory: 'ADULT',
    activitySector: '',
    occupationDetails: '',
    churchRole: '',
    bloodGroup: '',
    nationalId: '',
  });

  const [selectedMinistries, setSelectedMinistries] = useState<string[]>([]);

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
      setError(t('lastName') + ', ' + t('firstName') + ' ' + t('birthDate') + ' obligatoires.');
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

  // Helper pour les options de sélection
  const renderRadioGroup = (
    name: string,
    options: { value: string; label: string }[],
    currentValue: string
  ) => (
    <div className="flex flex-wrap gap-3">
      {options.map((opt) => (
        <label
          key={opt.value}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer text-xs font-medium transition-all ${
            currentValue === opt.value
              ? 'bg-church-50 border-church-500 text-church-800 ring-1 ring-church-500'
              : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={currentValue === opt.value}
            onChange={() => handleChange(name, opt.value)}
            className="sr-only"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          1. IDENTITÉ & ÉTAT CIVIL
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <User className="w-4 h-4 mr-2 text-church-800" />
          1. {t('lastName')} / {t('firstName')}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('lastName')} *</label>
            <input
              type="text"
              required
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="ex: Previlus"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('firstName')} *</label>
            <input
              type="text"
              required
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="ex: M. Sylvie"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('maidenName')}</label>
            <input
              type="text"
              value={formData.maidenName}
              onChange={(e) => handleChange('maidenName', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Calendar className="w-3 h-3 inline mr-1" />
              {t('birthDate')} *
            </label>
            <input
              type="date"
              required
              value={formData.birthDate}
              onChange={(e) => handleChange('birthDate', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('gender')} *</label>
            {renderRadioGroup('gender', [
              { value: 'FEMALE', label: t('gender_FEMALE') },
              { value: 'MALE', label: t('gender_MALE') },
            ], formData.gender)}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('maritalStatus') || 'État matrimonial'}</label>
            <select
              value={formData.maritalStatus}
              onChange={(e) => handleChange('maritalStatus', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="SINGLE">{t('marital_SINGLE')}</option>
              <option value="MARRIED">{t('marital_MARRIED')}</option>
              <option value="DIVORCED">{t('marital_DIVORCED')}</option>
              <option value="COMMON_LAW">{t('marital_COMMON_LAW')}</option>
              <option value="ENGAGED">{t('marital_ENGAGED')}</option>
              <option value="WIDOWED">{t('marital_WIDOWED')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          2. COORDONNÉES & CONTACT
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Phone className="w-4 h-4 mr-2 text-church-800" />
          2. {t('phone')} / {t('address')}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Phone className="w-3 h-3 inline mr-1" />
              {t('phone')}
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+509 3700-0000"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <MessageCircle className="w-3 h-3 inline mr-1 text-green-600" />
              {t('whatsappPhone')}
            </label>
            <input
              type="tel"
              value={formData.secondaryPhone}
              onChange={(e) => handleChange('secondaryPhone', e.target.value)}
              placeholder="+509 3700-0000"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Mail className="w-3 h-3 inline mr-1" />
              {t('email')}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <MapPin className="w-3 h-3 inline mr-1" />
              {t('neighborhood')}
            </label>
            <select
              value={formData.neighborhoodId}
              onChange={(e) => handleChange('neighborhoodId', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="">-- {t('neighborhood')} --</option>
              {neighborhoods.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <MapPin className="w-3 h-3 inline mr-1" />
              {t('address')}
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="ex: Rue principale, face école"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          3. STATUT DANS L'ÉGLISE / FOI
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Shield className="w-4 h-4 mr-2 text-church-800" />
          3. {t('churchStatus')}
        </h3>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">{t('churchStatus')}</label>
          {renderRadioGroup('churchMembershipStatus', [
            { value: 'BAPTIZED_MEMBER', label: t('churchStatus_BAPTIZED_MEMBER') },
            { value: 'NON_BAPTIZED_MEMBER', label: t('churchStatus_NON_BAPTIZED_MEMBER') },
          ], formData.churchMembershipStatus)}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">{t('ageCategory')}</label>
          {renderRadioGroup('ageCategory', [
            { value: 'ADULT', label: t('age_ADULT') },
            { value: 'YOUTH', label: t('age_YOUTH') },
            { value: 'CHILD', label: t('age_CHILD') },
          ], formData.ageCategory)}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Calendar className="w-3 h-3 inline mr-1" />
              {t('conversionDate')}
            </label>
            <input
              type="date"
              value={formData.conversionDate}
              onChange={(e) => handleChange('conversionDate', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Calendar className="w-3 h-3 inline mr-1" />
              {t('baptismDate')}
            </label>
            <input
              type="date"
              value={formData.baptismDate}
              onChange={(e) => handleChange('baptismDate', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Calendar className="w-3 h-3 inline mr-1" />
              {t('weddingDate')}
            </label>
            <input
              type="date"
              value={formData.weddingDate}
              onChange={(e) => handleChange('weddingDate', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            <Heart className="w-3 h-3 inline mr-1" />
            {t('churchRole')}
          </label>
          <input
            type="text"
            value={formData.churchRole}
            onChange={(e) => handleChange('churchRole', e.target.value)}
            placeholder="ex: membre, diacre, choriste, moniteur EDD..."
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          4. SITUATION SOCIALE / ACTIVITÉ
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Briefcase className="w-4 h-4 mr-2 text-church-800" />
          4. {t('activitySector')}
        </h3>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">{t('activitySector')}</label>
          {renderRadioGroup('activitySector', [
            { value: 'COMMERCE', label: t('act_COMMERCE') },
            { value: 'FARMER', label: t('act_FARMER') },
            { value: 'STUDENT_SCHOOL', label: t('act_STUDENT_SCHOOL') },
            { value: 'STUDENT_UNIVERSITY', label: t('act_STUDENT_UNIVERSITY') },
            { value: 'EMPLOYEE', label: t('act_EMPLOYEE') },
            { value: 'OTHER', label: t('act_OTHER') },
          ], formData.activitySector)}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">{t('occupationDetails')}</label>
          <input
            type="text"
            value={formData.occupationDetails}
            onChange={(e) => handleChange('occupationDetails', e.target.value)}
            placeholder="ex: institutrice, maçon, commerce de détail..."
            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Droplets className="w-3 h-3 inline mr-1 text-red-500" />
              {t('bloodGroup')}
            </label>
            <select
              value={formData.bloodGroup}
              onChange={(e) => handleChange('bloodGroup', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="">--</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <CreditCard className="w-3 h-3 inline mr-1" />
              {t('nationalId')}
            </label>
            <input
              type="text"
              value={formData.nationalId}
              onChange={(e) => handleChange('nationalId', e.target.value)}
              placeholder="ex: 1070385398"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          5. FAMILLE
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Home className="w-4 h-4 mr-2 text-church-800" />
          5. {t('members')}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {families.length > 0 ? 'Famille existante' : 'Famille'}
            </label>
            <select
              value={formData.familyId}
              onChange={(e) => handleChange('familyId', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="">-- Aucune --</option>
              {families.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ... ou créer une nouvelle famille
            </label>
            <input
              type="text"
              value={formData.newFamilyName}
              onChange={(e) => handleChange('newFamilyName', e.target.value)}
              placeholder="ex: Famille Previlus"
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Rôle dans la famille</label>
            <select
              value={formData.familyRole}
              onChange={(e) => handleChange('familyRole', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="HEAD">Chef de famille</option>
              <option value="SPOUSE">Conjoint(e)</option>
              <option value="CHILD">Enfant</option>
              <option value="OTHER">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Statut</label>
            <select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ACTIVE">Actif</option>
              <option value="STUDYING_WORKING_AWAY">Études / Travail en déplacement</option>
              <option value="TRANSFERRED">Transféré(e)</option>
              <option value="INACTIVE">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          6. MINISTÈRES
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Layers className="w-4 h-4 mr-2 text-church-800" />
          6. {t('planning')}
        </h3>

        <div className="flex flex-wrap gap-2">
          {ministries.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleMinistryToggle(m.id)}
              className={`px-3 py-2 text-xs rounded-xl border font-medium transition-all ${
                selectedMinistries.includes(m.id)
                  ? 'bg-church-100 border-church-500 text-church-800'
                  : 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-slate-100'
              }`}
            >
              <CheckCircle
                className={`w-3 h-3 inline mr-1 ${
                  selectedMinistries.includes(m.id) ? 'text-church-600' : 'text-slate-300'
                }`}
              />
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          NOTES & SOUMISSION
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <label className="block text-xs font-bold text-slate-700 mb-1">Notes internes</label>
        <textarea
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          rows={3}
          placeholder="Notes de secrétariat ou observations..."
          className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white resize-none"
        />
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-church-800 text-white text-sm font-bold rounded-2xl hover:bg-church-900 transition-all disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {t('save')}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 bg-slate-100 text-slate-700 text-sm font-bold rounded-2xl hover:bg-slate-200 transition-all"
        >
          {t('cancel')}
        </button>
      </div>
    </form>
  );
}
