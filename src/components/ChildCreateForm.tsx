'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Baby,
  User,
  Calendar,
  Home,
  MapPin,
  Phone,
  Heart,
  Save,
  Loader2,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { calculateAge } from '@/lib/member-utils';

interface FamilyOption {
  id: string;
  name: string;
}

interface AdultMemberOption {
  id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
}

interface NeighborhoodOption {
  id: string;
  name: string;
}

export default function ChildCreateForm({
  families,
  adultMembers,
  neighborhoods,
  redirectPath = '/secretariat/enfants/membres',
}: {
  families: FamilyOption[];
  adultMembers: AdultMemberOption[];
  neighborhoods: NeighborhoodOption[];
  redirectPath?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Données de l'enfant
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>('MALE');
  const [birthDate, setBirthDate] = useState('');
  const [neighborhoodId, setNeighborhoodId] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(''); // Tél parent / urgence
  const [notes, setNotes] = useState(''); // Santé, allergies

  // Famille (Obligatoire — avec possibilité de création à la volée)
  const [familyId, setFamilyId] = useState('');
  const [showNewFamilyInput, setShowNewFamilyInput] = useState(false);
  const [newFamilyName, setNewFamilyName] = useState('');

  // Parents / Tuteurs
  const [fatherMemberId, setFatherMemberId] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherMemberId, setMotherMemberId] = useState('');
  const [motherName, setMotherName] = useState('');

  // Présentation au temple
  const [isPresented, setIsPresented] = useState(false);
  const [presentationDate, setPresentationDate] = useState('');
  const [officiatingPastor, setOfficiatingPastor] = useState('Pasteur Emmanuel Jean-Baptiste');
  const [certificateNumber, setCertificateNumber] = useState('');

  // Détection de doublons en temps réel
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  // Calcul dynamique de l'âge et tranche
  const age = birthDate ? calculateAge(birthDate) : null;
  const getAgeBracketLabel = (a: number) => {
    if (a <= 2) return 'Pouponnière (0 - 2 ans)';
    if (a <= 5) return 'Petite Enfance (3 - 5 ans)';
    if (a <= 8) return 'Primaires (6 - 8 ans)';
    return 'Cadets / Juniors (9 - 12 ans)';
  };

  // Pré-remplissage automatique du nom de famille à partir du nom de l'enfant ou du père
  useEffect(() => {
    if (!familyId && lastName && !newFamilyName) {
      setNewFamilyName(`Famille ${lastName.toUpperCase()}`);
    }
  }, [lastName, familyId, newFamilyName]);

  // Détection non bloquante de doublon potentiel
  useEffect(() => {
    if (firstName.trim().length >= 2 && lastName.trim().length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(
            `/api/members?q=${encodeURIComponent(firstName.trim() + ' ' + lastName.trim())}`
          );
          if (res.ok) {
            const data = await res.json();
            const membersList = data.members || (Array.isArray(data) ? data : []);
            const match = membersList.find(
              (m: any) =>
                m.firstName?.toLowerCase() === firstName.trim().toLowerCase() &&
                m.lastName?.toLowerCase() === lastName.trim().toLowerCase()
            );
            if (match) {
              setDuplicateWarning(
                `Un enfant ou fidèle portant le nom « ${match.firstName} ${match.lastName} » (${match.memberNumber}) existe déjà dans les registres.`
              );
            } else {
              setDuplicateWarning(null);
            }
          }
        } catch (e) {
          // Erreur réseau silencieuse
        }
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setDuplicateWarning(null);
    }
  }, [firstName, lastName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !birthDate) {
      setError('Prénom, nom et date de naissance sont obligatoires.');
      return;
    }

    if (!familyId && !newFamilyName) {
      setError('Chaque personne dans l\'église doit appartenir à une famille. Sélectionnez une famille existante ou saisissez le nom de la nouvelle famille.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload: any = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender,
        birthDate,
        ageCategory: 'CHILD',
        churchMembershipStatus: 'NON_BAPTIZED_MEMBER',
        status: 'ACTIVE',
        phone: phone.trim() || null,
        neighborhoodId: neighborhoodId || null,
        address: address.trim() || null,
        notes: notes.trim() || null,
        familyRole: 'CHILD',
        fatherName: fatherName.trim() || null,
        motherName: motherName.trim() || null,
        fatherMemberId: fatherMemberId || null,
        motherMemberId: motherMemberId || null,
      };

      if (familyId) {
        payload.familyId = familyId;
      } else if (newFamilyName) {
        payload.newFamilyName = newFamilyName.trim();
      }

      if (isPresented && presentationDate) {
        payload.childPresentation = {
          presentationDate,
          officiatingPastor: officiatingPastor.trim(),
          certificateNumber: certificateNumber.trim() || null,
        };
      }

      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de l\'enregistrement de l\'enfant.');
      }

      router.push(redirectPath);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl font-semibold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {duplicateWarning && (
        <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 text-xs rounded-2xl flex items-start space-x-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Avertissement Homonyme :</span> {duplicateWarning}
            <p className="text-[11px] text-amber-700 mt-0.5">
              Si c&apos;est un homonyme vérifié, vous pouvez continuer l&apos;enregistrement en toute sécurité.
            </p>
          </div>
        </div>
      )}

      {/* 1. IDENTITÉ DE L'ENFANT */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Baby className="w-4 h-4 mr-2 text-purple-700" />
          1. Identité Civile de l&apos;Enfant
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Prénom de l&apos;enfant *</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="ex: Samuel"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nom de famille *</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="ex: PIERRE"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600 uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Sexe *</label>
            <div className="flex gap-3">
              <label className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                gender === 'MALE' ? 'bg-purple-900 text-white border-purple-900' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <input
                  type="radio"
                  name="gender"
                  value="MALE"
                  checked={gender === 'MALE'}
                  onChange={() => setGender('MALE')}
                  className="sr-only"
                />
                Garçon
              </label>

              <label className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                gender === 'FEMALE' ? 'bg-purple-900 text-white border-purple-900' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <input
                  type="radio"
                  name="gender"
                  value="FEMALE"
                  checked={gender === 'FEMALE'}
                  onChange={() => setGender('FEMALE')}
                  className="sr-only"
                />
                Fille
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Date de Naissance *</label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600"
            />
            {age !== null && (
              <span className="text-[11px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full inline-block mt-1">
                Âge : {age} an(s) — {getAgeBracketLabel(age)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. RATTACHEMENT FAMILIAL (RÈGLE ECCLÉSIALE EBJP) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center uppercase tracking-wider">
            <Home className="w-4 h-4 mr-2 text-church-800" />
            2. Foyer & Famille Chrétienne de Rattachement
          </h3>
          <span className="text-[10px] text-slate-500 font-medium">Chaque fidèle appartient à une famille</span>
        </div>

        <div className="space-y-3">
          {!showNewFamilyInput ? (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Sélectionner la Famille existante</label>
              <div className="flex gap-2">
                <select
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
                >
                  <option value="">— Choisir une famille enregistrée —</option>
                  {families.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setFamilyId('');
                    setShowNewFamilyInput(true);
                  }}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs shrink-0 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nouvelle famille</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Créer une nouvelle famille à la volée :</span>
                <button
                  type="button"
                  onClick={() => setShowNewFamilyInput(false)}
                  className="text-xs text-church-800 hover:underline font-semibold"
                >
                  Choisir une famille existante
                </button>
              </div>
              <input
                type="text"
                value={newFamilyName}
                onChange={(e) => setNewFamilyName(e.target.value)}
                placeholder="ex: Famille PIERRE (ou Famille Jean Paul si homonymes)"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-church-600"
              />
              <p className="text-[10px] text-slate-400">
                La famille portera le nom du chef de foyer. En cas d&apos;homonymie, précisez le prénom ou le quartier pour les distinguer.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. PARENTS & CONTACT D'URGENCE */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center uppercase tracking-wider">
          <Users className="w-4 h-4 mr-2 text-church-800" />
          3. Parents, Tuteurs & Coordonnées
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Père */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-800 block">Père de l&apos;enfant :</span>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Membre de l&apos;Église (optionnel)</label>
              <select
                value={fatherMemberId}
                onChange={(e) => {
                  setFatherMemberId(e.target.value);
                  const m = adultMembers.find((x) => x.id === e.target.value);
                  if (m) setFatherName(`${m.firstName} ${m.lastName}`);
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
              >
                <option value="">— Aucun membre lié —</option>
                {adultMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.lastName} {m.firstName} ({m.memberNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Nom du père (saisie libre)</label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="ex: Jean Pierre"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          {/* Mère */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-800 block">Mère de l&apos;enfant :</span>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Membre de l&apos;Église (optionnel)</label>
              <select
                value={motherMemberId}
                onChange={(e) => {
                  setMotherMemberId(e.target.value);
                  const m = adultMembers.find((x) => x.id === e.target.value);
                  if (m) setMotherName(`${m.firstName} ${m.lastName}`);
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
              >
                <option value="">— Aucun membre lié —</option>
                {adultMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.lastName} {m.firstName} ({m.memberNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Nom de la mère (saisie libre)</label>
              <input
                type="text"
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                placeholder="ex: Marie Pierre"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone de contact / Urgence *</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="ex: +509 3700-0000"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
            />
            <p className="text-[10px] text-slate-400 mt-1">Numéro joignable le dimanche matin pour contacter les parents.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Quartier à Pignon</label>
            <select
              value={neighborhoodId}
              onChange={(e) => setNeighborhoodId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
            >
              <option value="">— Choisir un quartier —</option>
              {neighborhoods.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4. PRÉSENTATION AU TEMPLE */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center uppercase tracking-wider">
            <Heart className="w-4 h-4 mr-2 text-rose-600" />
            4. Consécration & Présentation au Temple
          </h3>
          <label className="flex items-center space-x-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPresented}
              onChange={(e) => setIsPresented(e.target.checked)}
              className="rounded text-church-900 focus:ring-church-700"
            />
            <span>Enfant déjà présenté au temple</span>
          </label>
        </div>

        {isPresented && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date de la Présentation *</label>
              <input
                type="date"
                required={isPresented}
                value={presentationDate}
                onChange={(e) => setPresentationDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pasteur Consécrateur</label>
              <input
                type="text"
                value={officiatingPastor}
                onChange={(e) => setOfficiatingPastor(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">N° d&apos;Acte de Présentation</label>
              <input
                type="text"
                value={certificateNumber}
                onChange={(e) => setCertificateNumber(e.target.value)}
                placeholder="ex: PRES-2026-0042"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. NOTES PARTICULIÈRES (SANTÉ & ALLERGIES — ACCÈS PROTÉGÉ) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 uppercase tracking-wider">
          5. Remarques Particulières & Santé (Protégé)
        </h3>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Allergies, précautions médicales, école fréquentée ou consignes pour les moniteurs de l'école biblique..."
          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white"
        />
        <p className="text-[10px] text-slate-400">
          Ces informations sont strictement confidentielles et réservées au Responsable des Enfants et aux Pasteurs pour la sécurité des petits.
        </p>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.push(redirectPath)}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center space-x-2 bg-purple-800 hover:bg-purple-900 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Inscrire au Registre des Enfants</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
