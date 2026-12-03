'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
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
  Baby,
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
  const { data: session } = useSession();
  const isChildrenSecretary = (session?.user as any)?.role === 'CHILDREN_SECRETARY';
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [createdMember, setCreatedMember] = useState<{
    firstName: string;
    lastName: string;
    memberNumber: string;
    phone: string;
    email: string;
  } | null>(null);
  const [credentialsSent, setCredentialsSent] = useState(false);

  // Spécifique Enfants
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [childHealthNotes, setChildHealthNotes] = useState('');
  const [presentationDate, setPresentationDate] = useState('');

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

  const isChildForm = isChildrenSecretary || formData.ageCategory === 'CHILD';

  useEffect(() => {
    if (isChildrenSecretary) {
      setFormData((prev) => ({
        ...prev,
        ageCategory: 'CHILD',
        churchMembershipStatus: 'NON_BAPTIZED_MEMBER',
        familyRole: 'CHILD',
        churchRole: 'Primaires (6 - 8 ans)',
      }));
    }
  }, [isChildrenSecretary]);

  useEffect(() => {
    // Pré-remplissage suggéré de la famille si vide
    if (!formData.familyId && formData.lastName && !formData.newFamilyName) {
      setFormData((prev) => ({ ...prev, newFamilyName: `Famille ${formData.lastName.toUpperCase()}` }));
    }
  }, [formData.lastName, formData.familyId, formData.newFamilyName]);

  // Détection en temps réel de doublons potentiels (non-bloquant)
  useEffect(() => {
    if (formData.firstName.trim().length >= 2 && formData.lastName.trim().length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(
            `/api/members?q=${encodeURIComponent(formData.firstName.trim() + ' ' + formData.lastName.trim())}`
          );
          if (res.ok) {
            const data = await res.json();
            const membersList = data.members || (Array.isArray(data) ? data : []);
            const match = membersList.find(
              (m: any) =>
                m.firstName?.toLowerCase() === formData.firstName.trim().toLowerCase() &&
                m.lastName?.toLowerCase() === formData.lastName.trim().toLowerCase()
            );
            if (match) {
              setDuplicateWarning(
                `Attention : un fidèle portant le nom « ${match.firstName} ${match.lastName} » (${match.memberNumber}) existe déjà dans les registres.`
              );
            } else {
              setDuplicateWarning(null);
            }
          }
        } catch {
          // pas de blocage si hors ligne ou erreur réseau
        }
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setDuplicateWarning(null);
    }
  }, [formData.firstName, formData.lastName]);

  const [selectedMinistries, setSelectedMinistries] = useState<string[]>([]);

  useEffect(() => {
    if (isChildForm && ministries.length > 0) {
      const eddMinistry = ministries.find((m) =>
        m.name.toLowerCase().includes('dominicale') ||
        m.name.toLowerCase().includes('edd') ||
        m.name.toLowerCase().includes('enfant')
      );
      if (eddMinistry && !selectedMinistries.includes(eddMinistry.id)) {
        setSelectedMinistries((prev) => [...prev, eddMinistry.id]);
      }
    }
  }, [isChildForm, ministries]);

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

    if (!formData.familyId && !formData.newFamilyName.trim()) {
      setError(
        "L'appartenance à une famille est obligatoire pour tout membre. Veuillez sélectionner une famille existante ou en créer une nouvelle."
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const composedNotes = isChildForm
        ? [
            childHealthNotes ? `Santé/Allergies: ${childHealthNotes}` : '',
            fatherName ? `Père: ${fatherName}` : '',
            motherName ? `Mère: ${motherName}` : '',
            parentPhone ? `Tél. Parents: ${parentPhone}` : '',
            presentationDate ? `Présentation au temple: ${presentationDate}` : '',
            formData.notes,
          ]
            .filter(Boolean)
            .join(' | ')
        : formData.notes;

      const payload = {
        ...formData,
        phone: formData.phone || parentPhone,
        maritalStatus: isChildForm ? 'SINGLE' : formData.maritalStatus,
        weddingDate: isChildForm ? null : formData.weddingDate,
        activitySector: isChildForm ? null : formData.activitySector,
        nationalId: isChildForm ? null : formData.nationalId,
        familyRole: isChildForm ? 'CHILD' : formData.familyRole,
        churchMembershipStatus: isChildForm ? 'NON_BAPTIZED_MEMBER' : formData.churchMembershipStatus,
        ageCategory: isChildForm ? 'CHILD' : formData.ageCategory,
        notes: composedNotes,
        ministryIds: selectedMinistries,
      };

      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        // Afficher les identifiants au lieu de rediriger immédiatement
        setCreatedMember({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          memberNumber: data.member.memberNumber,
          phone: formData.phone || parentPhone || '',
          email: formData.email || '',
        });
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
    <>
      {/* Modal de succès avec identifiants à transmettre */}
      {createdMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-5">
            {/* En-tête */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">
                  Membre enregistré avec succès !
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {createdMember.firstName} {createdMember.lastName} — {createdMember.memberNumber}
                </p>
              </div>
            </div>

            {/* Identifiants de connexion */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Identifiants de connexion du membre
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Matricule / Identifiant</span>
                  <span className="font-mono font-bold text-church-900 text-sm">{createdMember.memberNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Mot de passe par défaut</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">{createdMember.memberNumber}</span>
                </div>
              </div>
              {createdMember.email && (
                <p className="text-[11px] text-slate-500">
                  Email : <span className="font-medium">{createdMember.email}</span> (peut aussi servir de login)
                </p>
              )}
              <p className="text-[11px] text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                ⚠️ Le mot de passe par défaut est le matricule. Le membre devrait le changer à sa première connexion.
              </p>
            </div>

            {/* Indicateur + boutons */}
            <div className="space-y-3">
              {credentialsSent && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span className="font-bold">Identifiants envoyés via WhatsApp ✓</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                {/* Bouton WhatsApp */}
                {(() => {
                  const phone = (createdMember.phone || '').replace(/[\s\-\+\(\)]/g, '');
                  const waMessage = encodeURIComponent(
                    `🏛️ *Église Baptiste Jérusalem de Pignon*\n\nBonjou ${createdMember.firstName}! Ou enskri nan sistèm jesyon legliz la (SIG-EBJP).\n\n📋 *Vos identifiants de connexion :*\n👤 Matricule : ${createdMember.memberNumber}\n🔑 Mot de passe : ${createdMember.memberNumber}\n\n🔗 Connectez-vous ici :\nhttps://eglisebaptistejerusalem.org/connexion\n\n⚠️ Changez votre mot de passe après la première connexion.\nBondye beni w! 🙏`
                  );
                  const waUrl = phone
                    ? `https://wa.me/${phone}?text=${waMessage}`
                    : `https://wa.me/?text=${waMessage}`;
                  return (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setCredentialsSent(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{phone ? 'Envoyer via WhatsApp' : 'Ouvrir WhatsApp (sans numéro)'}</span>
                    </a>
                  );
                })()}

                {/* Bouton copier */}
                <button
                  onClick={() => {
                    const text = `SIG-EBJP — Identifiants de ${createdMember.firstName} ${createdMember.lastName}\nMatricule : ${createdMember.memberNumber}\nMot de passe : ${createdMember.memberNumber}\nConnexion : https://eglisebaptistejerusalem.org/connexion`;
                    navigator.clipboard.writeText(text);
                    setCredentialsSent(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-church-900 hover:bg-church-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  📋 Copier
                </button>
              </div>

              {/* Bouton continuer */}
              <button
                onClick={() => {
                  router.push(redirectPath);
                  router.refresh();
                }}
                className="w-full px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all border border-slate-200"
              >
                {credentialsSent ? '✅ Continuer vers la liste des membres' : 'Continuer sans envoyer →'}
              </button>
            </div>
          </div>
        </div>
      )}

    <form onSubmit={handleSubmit} className="space-y-6">
      {isChildrenSecretary && (
        <div className="p-4 bg-purple-50 border border-purple-200 text-purple-900 rounded-2xl text-xs flex items-center space-x-3">
          <Baby className="w-5 h-5 text-purple-700 shrink-0" />
          <span>
            <strong>Département des Enfants</strong> : Enregistrement d&apos;un enfant ou élève. La catégorie « Enfant » et le statut « Non baptisé » ont été automatiquement configurés.
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}

      {duplicateWarning && (
        <div className="p-4 bg-amber-50 border border-amber-300 text-amber-800 text-xs rounded-xl flex items-start gap-2 shadow-sm">
          <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>{duplicateWarning}</div>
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

          {/* Nom de jeune fille : uniquement pour les femmes mariées, veuves, divorcées ou séparées */}
          {formData.gender === 'FEMALE' &&
            ['MARRIED', 'WIDOWED', 'DIVORCED', 'SEPARATED'].includes(formData.maritalStatus) && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t('maidenName')}</label>
                <input
                  type="text"
                  value={formData.maidenName}
                  onChange={(e) => handleChange('maidenName', e.target.value)}
                  placeholder="ex: Célestin"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
              </div>
            )}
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

          {!isChildForm ? (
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
                <option value="SEPARATED">Séparé(e)</option>
                <option value="COMMON_LAW">{t('marital_COMMON_LAW')}</option>
                <option value="ENGAGED">{t('marital_ENGAGED')}</option>
                <option value="WIDOWED">{t('marital_WIDOWED')}</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-purple-900 mb-1">
                <Baby className="w-3.5 h-3.5 inline mr-1 text-purple-700" />
                Tranche d&apos;âge EDD (Enfants)
              </label>
              <select
                value={formData.churchRole}
                onChange={(e) => handleChange('churchRole', e.target.value)}
                className="w-full text-xs px-3 py-2 bg-purple-50/70 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white font-medium text-purple-950"
              >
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

      {/* ═══════════════════════════════════════════════
          2. COORDONNÉES & CONTACT
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Phone className="w-4 h-4 mr-2 text-church-800" />
          2. {isChildForm ? 'Coordonnées & Parents' : `${t('phone')} / ${t('address')}`}
        </h3>

        {isChildForm && (
          <div className="bg-purple-50/70 p-4 rounded-xl border border-purple-200 space-y-3">
            <h4 className="text-xs font-bold text-purple-950 flex items-center">
              <User className="w-3.5 h-3.5 mr-1.5 text-purple-700" />
              Parents / Tuteur Légal de l&apos;Enfant
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nom du Père / Responsable</label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="ex: Jean Emmanuel"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nom de la Mère / Tutrice</label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="ex: Marie Rose"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tél. d&apos;urgence du Parent</label>
                <input
                  type="tel"
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  placeholder="+509 3700-0000"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <Phone className="w-3 h-3 inline mr-1" />
              {isChildForm ? 'Téléphone de contact' : t('phone')}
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

        {isChildForm ? (
          <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-purple-950 block">Élève de l&apos;École Dominicale (EDD)</span>
                <span className="text-[11px] text-purple-700">Non baptisé(e) • Enregistré au registre du Département des Enfants</span>
              </div>
              <span className="px-2.5 py-1 bg-purple-200 text-purple-900 rounded-full font-bold text-[10px]">
                Enfant EBJP
              </span>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <Calendar className="w-3 h-3 inline mr-1 text-purple-600" />
                Date de Présentation au Temple (si déjà célébrée)
              </label>
              <input
                type="date"
                value={presentationDate}
                onChange={(e) => setPresentationDate(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        ) : (
          <>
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

              {formData.churchMembershipStatus === 'BAPTIZED_MEMBER' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    <Calendar className="w-3 h-3 inline mr-1 text-church-600" />
                    {t('baptismDate')}
                  </label>
                  <input
                    type="date"
                    value={formData.baptismDate}
                    onChange={(e) => handleChange('baptismDate', e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                  />
                </div>
              )}

              {formData.maritalStatus === 'MARRIED' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    <Calendar className="w-3 h-3 inline mr-1 text-church-600" />
                    {t('weddingDate')}
                  </label>
                  <input
                    type="date"
                    value={formData.weddingDate}
                    onChange={(e) => handleChange('weddingDate', e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                  />
                </div>
              )}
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
          </>
        )}
      </div>

      {/* ═══════════════════════════════════════════════
          4. SITUATION SOCIALE / ACTIVITÉ
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Briefcase className="w-4 h-4 mr-2 text-church-800" />
          {isChildForm ? '4. Scolarité, Santé & Allergies de l\'Enfant' : `4. ${t('activitySector')}`}
        </h3>

        {isChildForm ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Établissement scolaire / Garderie (Optionnel)
                </label>
                <input
                  type="text"
                  value={formData.occupationDetails}
                  onChange={(e) => handleChange('occupationDetails', e.target.value)}
                  placeholder="ex: École Nationale de Pignon - Classe de 4e AF"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  <Droplets className="w-3 h-3 inline mr-1 text-red-500" />
                  {t('bloodGroup')} (Optionnel)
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
            </div>

            <div>
              <label className="block text-xs font-bold text-rose-800 mb-1">
                Remarques de Santé & Allergies (Donnée confidentielle protégée)
              </label>
              <textarea
                rows={2}
                value={childHealthNotes}
                onChange={(e) => setChildHealthNotes(e.target.value)}
                placeholder="ex: Allergie sévère aux arachides, asthme d'effort, intolérance au lactose... (visible uniquement par le responsable des enfants et le pasteur)"
                className="w-full text-xs px-3 py-2 bg-rose-50/50 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white text-slate-900"
              />
            </div>
          </div>
        ) : (
          <>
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
                  <CreditCard className="w-3 h-3 inline mr-1 text-slate-400" />
                  NIF / Pièce d&apos;Identité Nationale (Optionnel)
                </label>
                <input
                  type="text"
                  value={formData.nationalId}
                  onChange={(e) => handleChange('nationalId', e.target.value)}
                  placeholder="ex: 1070385398 (facultatif si non disponible)"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Optionnel : peut être complété ultérieurement par le secrétariat.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ═══════════════════════════════════════════════
          5. FAMILLE
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center uppercase tracking-wider">
            <Home className="w-4 h-4 mr-2 text-church-800" />
            5. Rattachement Familial (Obligatoire)
          </h3>
          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            Requis pour tout membre
          </span>
        </div>

        <p className="text-xs text-slate-500">
          Chaque fidèle doit être rattaché à une famille. En cas d&apos;homonymie (ex: plusieurs familles Jean), précisez un indice distinctif (ex: <em>Famille Jean Paul</em>, <em>Famille Jean (Bourg)</em>).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {families.length > 0 ? 'Famille existante' : 'Famille'}
            </label>
            <select
              value={formData.familyId}
              onChange={(e) => {
                handleChange('familyId', e.target.value);
                if (e.target.value) {
                  handleChange('newFamilyName', '');
                }
              }}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="">-- Sélectionner une famille existante --</option>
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
              onChange={(e) => {
                handleChange('newFamilyName', e.target.value);
                if (e.target.value) {
                  handleChange('familyId', '');
                }
              }}
              placeholder={`ex: Famille ${formData.lastName ? formData.lastName.toUpperCase() : 'Previlus'}`}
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
              <option value="HEAD">Chef de famille (Père / Mère responsable)</option>
              <option value="SPOUSE">Conjoint(e)</option>
              <option value="CHILD">Enfant</option>
              <option value="OTHER">Autre parent / Proche</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Statut ecclésial</label>
            <select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ACTIVE">Actif (Présent régulier)</option>
              <option value="STUDYING_WORKING_AWAY">Études / Travail en déplacement</option>
              <option value="TRANSFERRED">Transféré(e) dans une autre église</option>
              <option value="INACTIVE">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          6. AFFECTATION AUX MINISTÈRES & SERVICES
          ═══════════════════════════════════════════════ */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center uppercase tracking-wider">
            <Layers className="w-4 h-4 mr-2 text-church-800" />
            6. Affectation aux Ministères & Groupes de Service
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Indiquez le ou les départements, chorales ou groupes de service auxquels le fidèle est affecté.
          </p>
        </div>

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
    </>
  );
}
